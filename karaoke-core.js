/* Offline karaoke format helpers: supplied LRC / Enhanced LRC and CD+G only. */
(function(root){
  'use strict';
  const sections=['enfant','maman','mamie','famille'];
  const normalize=s=>String(s??'').normalize('NFD').replace(/\p{M}+/gu,'').toLowerCase().replace(/[^\p{L}\p{N}]+/gu,' ').trim();
  const key=(a,t)=>normalize(a)+'|'+normalize(t);
  const stamp=/\[(\d{1,3}):(\d{2})(?:[.:](\d{1,3}))?\]/g;
  const wordStamp=/<(\d{1,3}):(\d{2})(?:[.:](\d{1,3}))?>/g;
  function seconds(m,s,f){return +s<60?+m*60+ +s+Number('0.'+(f||'0')):NaN}
  function parseLrc(source){
    if(typeof source!=='string'||source.length>1024*1024)throw Error('Fichier LRC trop volumineux.');
    const offsetMatch=/^\s*\[offset\s*:\s*([+-]?\d+)\s*\]/im.exec(source);
    // Positive LRC offset advances the displayed lyrics.
    const delta=offsetMatch?Math.max(-60,Math.min(60,-Number(offsetMatch[1])/1000)):0;
    const rows=[];
    for(const line of source.replace(/^\uFEFF/,'').split(/\r?\n/)){
      const matches=[...line.matchAll(stamp)];
      if(!matches.length||matches[0].index!==0)continue;
      let p=0;const times=[];
      for(const match of matches){if(match.index!==p)break;p+=match[0].length;const at=seconds(...match.slice(1));if(Number.isFinite(at))times.push(at)}
      const body=line.slice(p).trim();
      const voiceMatch=/^\[(A|B|AB)\]\s*/i.exec(body);
      const voice=voiceMatch?voiceMatch[1].toUpperCase():'';
      const text=body.slice(voiceMatch?.[0].length||0);
      const markers=[...text.matchAll(wordStamp)];
      const plain=text.replace(wordStamp,'').trim();
      if(plain.length>500)throw Error('Une ligne LRC dépasse 500 caractères.');
      for(const at of times){
        const words=[];
        if(markers.length&&times.length===1){
          const intro=text.slice(0,markers[0].index);
          if(intro)words.push({at:Math.max(0,at+delta),text:intro});
          for(let i=0;i<markers.length;i++){
            const start=seconds(...markers[i].slice(1)),end=markers[i+1]?.index??text.length;
            const value=text.slice(markers[i].index+markers[i][0].length,end);
            if(value&&Number.isFinite(start))words.push({at:Math.max(0,start+delta),text:value});
          }
        }
        rows.push({at:Math.max(0,at+delta),text:plain,voice,words});
        if(rows.length>10000)throw Error('Trop de lignes synchronisées.');
      }
    }
    rows.sort((a,b)=>a.at-b.at);
    // Merge simultaneous lines, maintaining their own voice labels in display.
    return rows;
  }
  function activeLine(rows,t){
    let lo=0,hi=rows.length;
    while(lo<hi){const m=(lo+hi)>>1;if(rows[m].at<=t)lo=m+1;else hi=m}
    let i=lo-1;
    while(i>0&&rows[i-1].at===rows[i].at)i--;
    return i;
  }
  function validMedia(file,kind){
    if(!file||!file.size)return false;
    const suffix=kind==='video'?/\.mp4$/i:/\.(mp3|m4a|wav|ogg|opus|aac|flac|webm)$/i;
    return suffix.test(file.name||'')&&file.size<=(kind==='video'?1024:300)*1024*1024;
  }
  // Match explicitly selected local files by identical base name. Never infer a different recording.
  function planBatch(files){
    const groups=new Map(),errors=[];
    if(files.length>600)throw Error('Sélectionnez 600 fichiers au maximum par lot.');
    for(const file of files){
      const name=String(file.name||''),match=/^(.*)\.([^.]+)$/.exec(name);
      if(!match){errors.push(name+': extension absente');continue}
      const stem=match[1].trim(),ext=match[2].toLowerCase();
      if(!stem){errors.push(name+': nom vide');continue}
      let kind=validMedia(file,'video')?'video':validMedia(file,'audio')?'instrumental':ext==='lrc'&&file.size>0&&file.size<=1024*1024?'lrc':ext==='cdg'&&file.size>0&&file.size<=20*1024*1024&&file.size%24===0?'cdg':'';
      if(!kind){errors.push(name+': format ou taille non accepté');continue}
      const k=stem.normalize('NFKC').toLowerCase(),group=groups.get(k)||{stem,files:{},conflict:false};
      if(group.files[kind])group.conflict=true;else group.files[kind]=file;
      groups.set(k,group);
    }
    const tracks=[];
    for(const {stem,files:f,conflict} of groups.values()){
      let format='';
      if(!conflict&&f.video&&!f.instrumental&&!f.lrc&&!f.cdg)format='video';
      else if(!conflict&&!f.video&&f.instrumental&&!!f.lrc!==!!f.cdg)format=f.lrc?'lrc':'cdg';
      if(!format){errors.push(stem+': fichiers incomplets ou ambigus (MP4 seul ou audio + LRC/CDG de même nom)');continue}
      const split=stem.match(/^(.+?)\s+[-–—]\s+(.+)$/);
      tracks.push({stem,artist:split?split[1].trim():'',title:split?split[2].trim():stem,format,...f});
    }
    return {tracks,errors};
  }
  class CDG {
    constructor(bytes){
      this.bytes=bytes;this.pixels=new Uint8Array(300*216);this.palette=new Uint8Array(16*3);this.cursor=0;this.xoff=0;this.yoff=0;
    }
    reset(){this.pixels.fill(0);this.palette.fill(0);this.cursor=0;this.xoff=0;this.yoff=0}
    apply(p){
      const b=this.bytes;if((b[p]&63)!==9)return false;
      const instruction=b[p+1]&63,d=p+4,x=this.pixels;
      if(instruction===1){if((b[d+1]&15)===0)x.fill(b[d]&15)}
      else if(instruction===2){const c=b[d]&15;for(let y=0;y<216;y++)for(let i=0;i<300;i++)if(y<12||y>=204||i<6||i>=294)x[y*300+i]=c}
      else if(instruction===6||instruction===38){
        const c0=b[d]&15,c1=b[d+1]&15,row=(b[d+2]&31)*12,col=(b[d+3]&63)*6;
        if(row>=216||col>=300)return false;
        for(let y=0;y<12;y++)for(let i=0;i<6;i++){const c=(b[d+4+y]&(32>>i))?c1:c0;const j=(row+y)*300+col+i;x[j]=instruction===38?(x[j]^c):c}
      }else if(instruction===30||instruction===31){
        const start=instruction===30?0:8;
        for(let i=0;i<8;i++){const v=((b[d+i*2]&63)<<6)|(b[d+i*2+1]&63),j=(start+i)*3;this.palette[j]=((v>>8)&15)*17;this.palette[j+1]=((v>>4)&15)*17;this.palette[j+2]=(v&15)*17}
      }else if(instruction===20||instruction===24){
        const h=b[d+1]&63,v=b[d+2]&63,dx=(h>>4)===1?6:(h>>4)===2?-6:0,dy=(v>>4)===1?12:(v>>4)===2?-12:0;
        this.xoff=Math.min(5,h&7);this.yoff=Math.min(11,v&15);
        if(dx||dy){const old=x.slice(),c=b[d]&15;for(let y=0;y<216;y++)for(let i=0;i<300;i++){let ox=i-dx,oy=y-dy;const outside=ox<0||ox>=300||oy<0||oy>=216;if(outside&&instruction===20)x[y*300+i]=c;else x[y*300+i]=old[((oy+216)%216)*300+(ox+300)%300]}}
      }else return false;
      return true;
    }
    seek(seconds){
      const packet=Math.min(Math.floor(this.bytes.length/24),Math.max(0,Math.floor(seconds*300)));
      let changed=false;
      if(packet<this.cursor){this.reset();changed=true}
      while(this.cursor<packet)changed=this.apply(this.cursor++*24)||changed;
      return changed;
    }
    rgba(target){
      for(let y=0;y<192;y++)for(let i=0;i<288;i++){
        const color=this.pixels[(y+12+this.yoff)*300+i+6+this.xoff]*3,j=(y*288+i)*4;
        target[j]=this.palette[color];target[j+1]=this.palette[color+1];target[j+2]=this.palette[color+2];target[j+3]=255;
      }
    }
  }
  const api={sections,normalize,key,parseLrc,activeLine,validMedia,planBatch,CDG};
  if(typeof module!=='undefined'&&module.exports)module.exports=api;else root.karaokeCore=api;
})(globalThis);
