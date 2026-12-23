/* Local audio metadata. No external lookup, no upload. */
const musicKey=f=>JSON.stringify([f.name,f.size]);
function musicGuess(f){
 const base=f.name.replace(/\.[^.]+$/,'').replace(/_/g,' ').trim();
 const album=base.match(/^(.+?)\s+album\s+(.+)$/i), parts=base.split(/\s+[-–—]\s+/);
 if(album)return {artist:album[1].trim(),album:album[2].trim(),title:album[2].trim()+' · album complet',track:0};
 if(parts.length>=2)return {artist:parts.shift(),album:'',title:parts.join(' – '),track:0};
 return {artist:'',album:'',title:base,track:0};
}
const musicClean=(v,max=180)=>String(v||'').replace(/[\x00-\x1f\x7f]/g,' ').trim().slice(0,max);
function musicSynch(b,p){return (b[p]&127)*2097152+(b[p+1]&127)*16384+(b[p+2]&127)*128+(b[p+3]&127)}
function musicText(bytes){
 if(bytes.length<2)return '';
 try{const e=bytes[0],slice=bytes.subarray(1),value=new TextDecoder(e===0?'windows-1252':e===1?'utf-16':e===2?'utf-16be':'utf-8').decode(slice);return musicClean(value.split('\0')[0]);}catch{return ''}
}
function musicPicture(bytes,legacy){
 try{let i=1;const enc=bytes[0];let mime;
 if(legacy){const type=String.fromCharCode(...bytes.slice(i,i+3));i+=3;mime=type==='PNG'?'image/png':type==='JPG'?'image/jpeg':'';}
 else{let j=bytes.indexOf(0,i);if(j<0||j>50)return null;mime=new TextDecoder().decode(bytes.slice(i,j));i=j+1;}
 const kind=bytes[i++];if(enc===1||enc===2){while(i+1<bytes.length&&!(bytes[i]===0&&bytes[i+1]===0))i+=2;i+=2;}else{const j=bytes.indexOf(0,i);if(j<0)return null;i=j+1;}
 if(!['image/jpeg','image/png','image/webp'].includes(mime)||bytes.length-i<10||bytes.length-i>5_000_000)return null;
 return {kind,blob:new Blob([bytes.slice(i)],{type:mime})};
 }catch{return null}
}
async function musicReadTags(f){
 const m=musicGuess(f);if(!/\.mp3$/i.test(f.name))return m;
 try{
  const header=new Uint8Array(await f.slice(0,10).arrayBuffer()),tagged={};
  if(header.length===10&&String.fromCharCode(...header.slice(0,3))==='ID3'&&[2,3,4].includes(header[3])){
   const ver=header[3],size=Math.min(musicSynch(header,6),f.size-10,8_000_000),raw=new Uint8Array(await f.slice(10,10+size).arrayBuffer());
   let b=raw;if(header[5]&128&&ver<4){const out=[];for(let i=0;i<raw.length;i++){out.push(raw[i]);if(raw[i]===255&&raw[i+1]===0)i++;}b=Uint8Array.from(out);}
   let i=0,pic=null;const view=new DataView(b.buffer,b.byteOffset,b.byteLength);if(header[5]&64&&ver>=3&&b.length>=4)i=ver===4?musicSynch(b,0):4+view.getUint32(0);
   while(i+(ver===2?6:10)<=b.length){
    const len=ver===2?6:10,code=String.fromCharCode(...b.slice(i,i+(ver===2?3:4)));
    if(!/^[A-Z0-9]{3,4}$/.test(code))break;
    const n=ver===2?b[i+3]*65536+b[i+4]*256+b[i+5]:ver===4?musicSynch(b,i+4):view.getUint32(i+4);
    if(n<=0||i+len+n>b.length)break;
    const flags=ver===2?0:b[i+9];let bytes=b.subarray(i+len,i+len+n);i+=len+n;
    if((ver===3&&(flags&0xe0))||(ver===4&&(flags&0x4d)))continue;
    if(ver===4&&(flags&2||header[5]&128)){const out=[];for(let j=0;j<bytes.length;j++){out.push(bytes[j]);if(bytes[j]===255&&bytes[j+1]===0)j++;}bytes=Uint8Array.from(out);}
    const fields={TIT2:'title',TT2:'title',TPE1:'artist',TP1:'artist',TPE2:'albumArtist',TP2:'albumArtist',TALB:'album',TAL:'album',TRCK:'track',TRK:'track'};
    if(fields[code]){const value=musicText(bytes);if(value)tagged[fields[code]]=value;}
    if(code==='APIC'||code==='PIC'){const image=musicPicture(bytes,code==='PIC');if(image&&(!pic||image.kind===3))pic=image;}
   }
   if(pic)tagged.cover=pic.blob;
  }
  if(f.size>=128){const tail=new Uint8Array(await f.slice(-128).arrayBuffer());if(String.fromCharCode(...tail.slice(0,3))==='TAG'){
   const read=(a,b)=>musicClean(new TextDecoder('windows-1252').decode(tail.slice(a,b)).split('\0')[0]);tagged.title||=read(3,33);tagged.artist||=read(33,63);tagged.album||=read(63,93);if(!tagged.track&&tail[125]===0)tagged.track=tail[126];
  }}
  return {...m,...Object.fromEntries(Object.entries(tagged).filter(([,v])=>v)),artist:tagged.artist||tagged.albumArtist||m.artist,track:parseInt(tagged.track,10)||0};
 }catch{return m}
}
async function musicImage(f){
 if(!f||!['image/jpeg','image/png','image/webp'].includes(f.type)||f.size>15_000_000)throw Error('Choisis une image JPG, PNG ou WebP de moins de 15 Mo.');
 const url=URL.createObjectURL(f);try{const img=new Image();img.src=url;await img.decode();const canvas=document.createElement('canvas'),ratio=Math.min(1,640/Math.max(img.naturalWidth,img.naturalHeight));canvas.width=Math.max(1,Math.round(img.naturalWidth*ratio));canvas.height=Math.max(1,Math.round(img.naturalHeight*ratio));canvas.getContext('2d').drawImage(img,0,0,canvas.width,canvas.height);return await new Promise((ok,no)=>canvas.toBlob(b=>b?ok(b):no(Error('Image illisible')),'image/jpeg',.86));}finally{URL.revokeObjectURL(url)}
}
