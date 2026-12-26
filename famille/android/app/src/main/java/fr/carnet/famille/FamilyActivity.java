package fr.carnet.famille;

import android.Manifest;
import android.app.Activity;
import android.app.NotificationManager;
import android.content.pm.PackageManager;
import android.media.AudioAttributes;
import android.media.Ringtone;
import android.media.RingtoneManager;
import android.net.Uri;
import android.os.Build;
import android.os.Bundle;
import android.view.WindowManager;
import android.webkit.PermissionRequest;
import android.webkit.WebChromeClient;
import android.webkit.WebResourceRequest;
import android.webkit.WebResourceResponse;
import android.webkit.WebView;
import android.webkit.WebViewClient;
import android.widget.FrameLayout;
import android.widget.TextView;
import androidx.core.view.ViewCompat;
import androidx.core.view.WindowCompat;
import androidx.core.view.WindowInsetsCompat;
import androidx.webkit.JavaScriptReplyProxy;
import androidx.webkit.WebViewAssetLoader;
import androidx.webkit.WebViewCompat;
import androidx.webkit.WebViewFeature;
import com.google.firebase.FirebaseApp;
import com.google.firebase.messaging.FirebaseMessaging;
import org.json.JSONObject;
import java.io.ByteArrayInputStream;
import java.util.Collections;
import java.util.concurrent.ExecutorService;
import java.util.concurrent.Executors;

public final class FamilyActivity extends Activity {
    private static final String ORIGIN="https://appassets.androidplatform.net";
    private static final String HOME=ORIGIN+"/assets/index.html";
    private static final int MIC=51,NOTIFICATIONS=52;
    private static final java.util.Set<String> ASSETS=new java.util.HashSet<>(java.util.Arrays.asList(
        "/assets/index.html","/assets/style.css","/assets/call-engine.js","/assets/app.js"));
    private final ExecutorService io=Executors.newSingleThreadExecutor();
    private FrameLayout frame;
    private volatile WebView web;
    private volatile String activeCall=null,activeState="",activeRole="";
    private PermissionRequest pendingMic;
    private Ringtone ringtone;
    static volatile boolean visible=false;

    @Override public void onCreate(Bundle state){
        super.onCreate(state);WindowCompat.setDecorFitsSystemWindows(getWindow(),false);
        getWindow().addFlags(WindowManager.LayoutParams.FLAG_SECURE);
        frame=new FrameLayout(this);setContentView(frame);
        ViewCompat.setOnApplyWindowInsetsListener(frame,(v,insets)->{
            androidx.core.graphics.Insets bars=insets.getInsets(WindowInsetsCompat.Type.systemBars()|WindowInsetsCompat.Type.displayCutout()|WindowInsetsCompat.Type.ime());
            v.setPadding(bars.left,bars.top,bars.right,bars.bottom);return insets;
        });
        ViewCompat.requestApplyInsets(frame);
    }
    private boolean local(Uri u){return u!=null&&"https".equals(u.getScheme())&&"appassets.androidplatform.net".equals(u.getHost())&&u.getPort()==-1&&u.getUserInfo()==null&&ASSETS.contains(u.getPath())&&u.getQuery()==null;}
    private WebResourceResponse denied(){return new WebResourceResponse("text/plain","UTF-8",403,"Forbidden",Collections.emptyMap(),new ByteArrayInputStream(new byte[0]));}
    @Override public void onStart(){
        super.onStart();visible=true;if(web==null)setupWeb();
        NotificationManager nm=getSystemService(NotificationManager.class);if(nm!=null)nm.cancel(FamilyPushService.CALL_NOTIFICATION);
        maybePush(false);
    }
    private void setupWeb(){
        frame.removeAllViews();
        if(!WebViewFeature.isFeatureSupported(WebViewFeature.WEB_MESSAGE_LISTENER)){
            TextView t=new TextView(this);t.setText("Lilo Famille nécessite une version récente du composant Android WebView.");frame.addView(t);return;
        }
        final WebView view=new WebView(this);web=view;frame.addView(view,new FrameLayout.LayoutParams(-1,-1));
        WebView.setWebContentsDebuggingEnabled(false);
        android.webkit.WebSettings s=view.getSettings();s.setJavaScriptEnabled(true);s.setDomStorageEnabled(false);s.setAllowFileAccess(false);s.setAllowContentAccess(false);s.setJavaScriptCanOpenWindowsAutomatically(false);s.setSupportMultipleWindows(false);s.setMixedContentMode(android.webkit.WebSettings.MIXED_CONTENT_NEVER_ALLOW);s.setMediaPlaybackRequiresUserGesture(false);
        WebViewAssetLoader loader=new WebViewAssetLoader.Builder().addPathHandler("/assets/",new WebViewAssetLoader.AssetsPathHandler(this)).build();
        view.setWebViewClient(new WebViewClient(){
            @Override public WebResourceResponse shouldInterceptRequest(WebView v,WebResourceRequest r){if(!local(r.getUrl()))return denied();WebResourceResponse x=loader.shouldInterceptRequest(r.getUrl());return x==null?denied():x;}
            @Override public boolean shouldOverrideUrlLoading(WebView v,WebResourceRequest r){return !local(r.getUrl())||!"/assets/index.html".equals(r.getUrl().getPath());}
        });
        view.setWebChromeClient(new WebChromeClient(){
            @Override public void onPermissionRequest(PermissionRequest request){
                runOnUiThread(()->{
                    Uri o=request.getOrigin();
                    boolean valid=web==view&&"accepted".equals(activeState)&&activeCall!=null&&o!=null&&ORIGIN.equals(o.toString().replaceAll("/$",""))&&request.getResources().length==1&&PermissionRequest.RESOURCE_AUDIO_CAPTURE.equals(request.getResources()[0]);
                    if(!valid){request.deny();return;}
                    if(checkSelfPermission(Manifest.permission.RECORD_AUDIO)==PackageManager.PERMISSION_GRANTED){request.grant(new String[]{PermissionRequest.RESOURCE_AUDIO_CAPTURE});return;}
                    if(pendingMic!=null){request.deny();return;}
                    pendingMic=request;requestPermissions(new String[]{Manifest.permission.RECORD_AUDIO},MIC);
                });
            }
            @Override public void onPermissionRequestCanceled(PermissionRequest request){runOnUiThread(()->{if(pendingMic==request)pendingMic=null;});}
        });
        WebViewCompat.addWebMessageListener(view,"FamilyNative",Collections.singleton(ORIGIN),(v,message,origin,main,reply)->{
            if(!main||web!=view||origin==null||!ORIGIN.equals(origin.toString().replaceAll("/$","")))return;
            String raw=message.getData();if(raw==null||raw.length()>33000)return;
            try{
                JSONObject o=new JSONObject(raw);String id=o.getString("id"),op=o.getString("op");JSONObject b=o.optJSONObject("body");if(b==null||!id.matches("r[0-9]{1,12}"))return;
                if("capabilities".equals(op)){
                    JSONObject caps=new JSONObject().put("configured",!BuildConfig.SERVER_URL.isEmpty())
                        .put("pushConfigured",!FirebaseApp.getApps(this).isEmpty())
                        .put("notifications",notificationsEnabled());
                    send(reply,id,new FamilyApi.Result(200,caps));return;
                }
                if("enableNotifications".equals(op)){
                    if(new FamilyApi(this).hasToken())maybePush(true);
                    send(reply,id,new FamilyApi.Result(200,new JSONObject()));return;
                }
                if("ring".equals(op)){
                    if(b.optBoolean("on")&&"ringing".equals(activeState)&&"callee".equals(activeRole))startRing();else stopRing();
                    send(reply,id,new FamilyApi.Result(200,new JSONObject()));return;
                }
                io.execute(()->{
                    FamilyApi.Result result=new FamilyApi(this).request(op,b);
                    JSONObject received=result.ok()?result.data.optJSONObject("call"):null;
                    if(web!=view){
                        if(received!=null){
                            String late=received.optString("id",null);
                            if(late!=null){
                                if("ringing".equals(received.optString("state"))&&"callee".equals(received.optString("role")))FamilyPushService.notifyPending(this,late);
                                else hangupNative(late);
                            }
                        }
                        return;
                    }
                    if(result.ok()&&("state".equals(op)||"dial".equals(op)||"accept".equals(op))){
                        activeCall=received==null?null:received.optString("id",null);
                        activeState=received==null?"":received.optString("state");
                        activeRole=received==null?"":received.optString("role");
                    }else if((result.ok()&&"hangup".equals(op))||result.code==401){activeCall=null;activeState="";activeRole="";}
                    runOnUiThread(()->{if(web==view){
                        if(!"ringing".equals(activeState)||!"callee".equals(activeRole))stopRing();
                        if("accepted".equals(activeState))getWindow().addFlags(WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON);else getWindow().clearFlags(WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON);
                        send(reply,id,result);
                        if(result.ok()&&"enroll".equals(op))maybePush(true);
                    }});
                });
            }catch(Exception ignored){}
        });
        view.loadUrl(HOME);
    }
    private void send(JavaScriptReplyProxy reply,String id,FamilyApi.Result r){
        try{
            JSONObject out=new JSONObject().put("id",id).put("ok",r.ok()).put("code",r.code);
            if(r.ok())out.put("data",r.data);else out.put("error",r.data.optString("error","Service indisponible"));
            reply.postMessage(out.toString());
        }catch(Exception ignored){}
    }
    private boolean notificationsEnabled(){
        NotificationManager nm=getSystemService(NotificationManager.class);
        return nm!=null&&nm.areNotificationsEnabled()&&(Build.VERSION.SDK_INT<33||checkSelfPermission(Manifest.permission.POST_NOTIFICATIONS)==PackageManager.PERMISSION_GRANTED);
    }
    private void maybePush(boolean prompt){
        if(!new FamilyApi(this).hasToken())return;
        try{
            if(FirebaseApp.getApps(this).isEmpty())return;
            FirebaseMessaging m=FirebaseMessaging.getInstance();m.setAutoInitEnabled(true);
            m.getToken().addOnSuccessListener(this,token->io.execute(()->{
                try{new FamilyApi(this).request("push",new JSONObject().put("token",token));}catch(Exception ignored){}
            }));
            if(prompt&&Build.VERSION.SDK_INT>=33&&checkSelfPermission(Manifest.permission.POST_NOTIFICATIONS)!=PackageManager.PERMISSION_GRANTED)
                requestPermissions(new String[]{Manifest.permission.POST_NOTIFICATIONS},NOTIFICATIONS);
        }catch(Exception ignored){}
    }
    @Override public void onRequestPermissionsResult(int code,String[] p,int[] results){
        super.onRequestPermissionsResult(code,p,results);
        if(code==NOTIFICATIONS&&web!=null)web.evaluateJavascript("window.familyPermissionChanged && window.familyPermissionChanged()",null);
        if(code==MIC&&pendingMic!=null){
            PermissionRequest r=pendingMic;pendingMic=null;
            try{if(web!=null&&activeCall!=null&&"accepted".equals(activeState)&&results.length>0&&results[0]==PackageManager.PERMISSION_GRANTED)r.grant(new String[]{PermissionRequest.RESOURCE_AUDIO_CAPTURE});else r.deny();}
            catch(Exception ignored){}
        }
    }
    private void startRing(){
        if(ringtone!=null)return;
        try{
            ringtone=RingtoneManager.getRingtone(this,RingtoneManager.getDefaultUri(RingtoneManager.TYPE_RINGTONE));
            if(ringtone!=null){ringtone.setAudioAttributes(new AudioAttributes.Builder().setUsage(AudioAttributes.USAGE_NOTIFICATION_RINGTONE).build());if(Build.VERSION.SDK_INT>=28)ringtone.setLooping(true);ringtone.play();}
        }catch(Exception ignored){}
    }
    private void stopRing(){if(ringtone!=null){try{ringtone.stop();}catch(Exception ignored){}ringtone=null;}}
    private void hangupNative(String id){try{new FamilyApi(this).request("hangup",new JSONObject().put("call",id));}catch(Exception ignored){}}
    @Override public void onStop(){
        visible=false;getWindow().clearFlags(WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON);
        stopRing();if(pendingMic!=null){try{pendingMic.deny();}catch(Exception ignored){}pendingMic=null;}
        WebView old=web;web=null;
        if(old!=null){try{old.stopLoading();frame.removeView(old);old.destroy();}catch(Exception ignored){}}
        String id=activeCall;boolean incoming="ringing".equals(activeState)&&"callee".equals(activeRole);
        activeCall=null;activeState="";activeRole="";
        if(id!=null){
            if(incoming)io.execute(()->FamilyPushService.notifyPending(this,id));
            else io.execute(()->hangupNative(id));
        }
        super.onStop();
    }
    @Override public void onDestroy(){io.shutdown();super.onDestroy();}
}
