package fr.carnet.famille;

import android.Manifest;
import android.app.Activity;
import android.app.NotificationManager;
import android.app.NotificationChannel;
import android.content.ClipData;
import android.content.ClipboardManager;
import android.content.Context;
import android.content.Intent;
import android.media.AudioManager;
import android.os.PersistableBundle;
import android.os.PowerManager;
import android.provider.Settings;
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
    private static final int MIC=51,NOTIFICATIONS=52,PREPARE_MIC=53;
    private static final java.util.Set<String> ASSETS=new java.util.HashSet<>(java.util.Arrays.asList(
        "/assets/index.html","/assets/style.css","/assets/call-engine.js","/assets/app.js"));
    private static final ExecutorService PUSH_IO=Executors.newSingleThreadExecutor();
    private final ExecutorService io=Executors.newSingleThreadExecutor();
    private FrameLayout frame;
    private volatile WebView web;
    private volatile String activeCall=null,activeState="",activeRole="";
    private PermissionRequest pendingMic;
    private JavaScriptReplyProxy prepareReply;
    private String prepareId;
    private WebView prepareView;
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
        FamilyPushService.cancelIncoming(this);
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
                if("capabilities".equals(op)){send(reply,id,new FamilyApi.Result(200,capabilities()));return;}
                if("prepareMicrophone".equals(op)){
                    if(!visible||!new FamilyApi(this).hasToken()){send(reply,id,failure(401,"Appareil non autorisé"));return;}
                    if(checkSelfPermission(Manifest.permission.RECORD_AUDIO)==PackageManager.PERMISSION_GRANTED){
                        send(reply,id,new FamilyApi.Result(200,new JSONObject().put("granted",true)));return;
                    }
                    if(prepareReply!=null||pendingMic!=null){send(reply,id,failure(409,"Autorisation déjà demandée"));return;}
                    prepareReply=reply;prepareId=id;prepareView=view;
                    requestPermissions(new String[]{Manifest.permission.RECORD_AUDIO},PREPARE_MIC);return;
                }
                if("pasteInvite".equals(op)){
                    if(!visible){send(reply,id,failure(400,"Application inactive"));return;}
                    ClipboardManager clipboard=getSystemService(ClipboardManager.class);
                    ClipData clip=clipboard==null?null:clipboard.getPrimaryClip();
                    CharSequence pasted=clip==null||clip.getItemCount()==0?null:clip.getItemAt(0).getText();
                    String code=pasted==null||pasted.length()>256?"":pasted.toString().replaceAll("\\s","");
                    if(!code.matches("[A-Za-z0-9_-]{43}")){send(reply,id,failure(400,"Le presse-papiers ne contient pas une invitation valide."));return;}
                    send(reply,id,new FamilyApi.Result(200,new JSONObject().put("code",code)));return;
                }
                if("copyInvite".equals(op)){
                    String code=b.optString("code");
                    if(!visible||!new FamilyApi(this).hasToken()||!code.matches("[A-Za-z0-9_-]{43}")){
                        send(reply,id,failure(400,"Invitation indisponible"));return;
                    }
                    ClipboardManager clipboard=getSystemService(ClipboardManager.class);
                    if(clipboard==null){send(reply,id,failure(503,"Presse-papiers indisponible"));return;}
                    ClipData clip=ClipData.newPlainText("Invitation Lilo Famille",code);
                    PersistableBundle extras=new PersistableBundle();extras.putBoolean("android.content.extra.IS_SENSITIVE",true);clip.getDescription().setExtras(extras);
                    clipboard.setPrimaryClip(clip);send(reply,id,new FamilyApi.Result(200,new JSONObject()));return;
                }
                if("setIncomingScreen".equals(op)){
                    if(!visible||!new FamilyApi(this).hasToken()){send(reply,id,failure(401,"Appareil non autorisé"));return;}
                    if(!(b.opt("enabled") instanceof Boolean)){send(reply,id,failure(400,"Préférence invalide"));return;}
                    FamilyPushService.setFullScreenEnabled(this,b.optBoolean("enabled"));
                    send(reply,id,new FamilyApi.Result(200,capabilities()));return;
                }
                if("openIncomingScreenSettings".equals(op)){
                    if(!visible||!new FamilyApi(this).hasToken()){send(reply,id,failure(401,"Appareil non autorisé"));return;}
                    if(Build.VERSION.SDK_INT<34){send(reply,id,failure(400,"Ce réglage Android n’est pas nécessaire."));return;}
                    try{
                        Intent settings=new Intent(Settings.ACTION_MANAGE_APP_USE_FULL_SCREEN_INTENT,Uri.parse("package:"+getPackageName()));
                        startActivity(settings);send(reply,id,new FamilyApi.Result(200,new JSONObject()));return;
                    }catch(Exception e){send(reply,id,failure(503,"Ouvre les paramètres Android des autorisations spéciales."));return;}
                }
                if("openNotificationSettings".equals(op)||"openAppSettings".equals(op)){
                    if(!visible||!new FamilyApi(this).hasToken()){send(reply,id,failure(401,"Appareil non autorisé"));return;}
                    Intent intent="openNotificationSettings".equals(op)?new Intent(Settings.ACTION_APP_NOTIFICATION_SETTINGS).putExtra(Settings.EXTRA_APP_PACKAGE,getPackageName()):new Intent(Settings.ACTION_APPLICATION_DETAILS_SETTINGS,Uri.parse("package:"+getPackageName()));
                    send(reply,id,new FamilyApi.Result(200,new JSONObject()));startActivity(intent);return;
                }
                if("enableNotifications".equals(op)){
                    if(new FamilyApi(this).hasToken())maybePush(true);
                    send(reply,id,new FamilyApi.Result(200,new JSONObject()));return;
                }
                if("ring".equals(op)){
                    if(b.optBoolean("on")&&"ringing".equals(activeState)&&"callee".equals(activeRole))startRing();else stopRing();
                    send(reply,id,new FamilyApi.Result(200,new JSONObject()));return;
                }
                if("push/test".equals(op)){
                    final JSONObject body=b;
                    PUSH_IO.execute(()->{
                        FamilyApi.Result result=new FamilyApi(getApplicationContext()).request(op,body);
                        runOnUiThread(()->{if(web==view)send(reply,id,result);});
                    });return;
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
    private FamilyApi.Result failure(int code,String message) throws org.json.JSONException{
        return new FamilyApi.Result(code,new JSONObject().put("error",message));
    }
    private JSONObject capabilities() throws org.json.JSONException{
        JSONObject caps=new JSONObject().put("configured",!BuildConfig.SERVER_URL.isEmpty())
            .put("pushConfigured",!FirebaseApp.getApps(this).isEmpty()).put("notifications",notificationsEnabled())
            .put("microphone",checkSelfPermission(Manifest.permission.RECORD_AUDIO)==PackageManager.PERMISSION_GRANTED)
            .put("incomingScreenEnabled",FamilyPushService.fullScreenEnabled(this))
            .put("incomingScreenAllowed",FamilyPushService.fullScreenAllowed(getSystemService(NotificationManager.class)))
            .put("incomingScreenAndroidSetting",Build.VERSION.SDK_INT>=34);
        try{
            AudioManager audio=getSystemService(AudioManager.class);
            if(audio!=null)caps.put("silent",audio.getRingerMode()==AudioManager.RINGER_MODE_SILENT||audio.getStreamVolume(AudioManager.STREAM_RING)==0)
                .put("vibrate",audio.getRingerMode()==AudioManager.RINGER_MODE_VIBRATE);
            NotificationManager nm=getSystemService(NotificationManager.class);
            if(nm!=null){
                int mode=nm.getCurrentInterruptionFilter();
                caps.put("dnd",mode!=NotificationManager.INTERRUPTION_FILTER_ALL&&mode!=NotificationManager.INTERRUPTION_FILTER_UNKNOWN);
                NotificationChannel channel=nm.getNotificationChannel(FamilyPushService.CHANNEL);
                if(channel!=null)caps.put("callChannelBlocked",channel.getImportance()==NotificationManager.IMPORTANCE_NONE)
                    .put("callChannelSilent",channel.getSound()==null);
            }
            PowerManager power=getSystemService(PowerManager.class);
            if(power!=null)caps.put("batteryRestricted",!power.isIgnoringBatteryOptimizations(getPackageName()));
        }catch(Exception ignored){}
        return caps;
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
            Context app=getApplicationContext();
            m.getToken().addOnSuccessListener(token->PUSH_IO.execute(()->{
                try{new FamilyApi(app).request("push",new JSONObject().put("token",token));}catch(Exception ignored){}
            }));
            if(prompt&&Build.VERSION.SDK_INT>=33&&checkSelfPermission(Manifest.permission.POST_NOTIFICATIONS)!=PackageManager.PERMISSION_GRANTED)
                requestPermissions(new String[]{Manifest.permission.POST_NOTIFICATIONS},NOTIFICATIONS);
        }catch(Exception ignored){}
    }
    @Override public void onRequestPermissionsResult(int code,String[] p,int[] results){
        super.onRequestPermissionsResult(code,p,results);
        if(code==NOTIFICATIONS&&web!=null)web.evaluateJavascript("window.familyPermissionChanged && window.familyPermissionChanged()",null);
        if(code==PREPARE_MIC){
            if(prepareReply!=null&&web!=null&&web==prepareView){
                try{send(prepareReply,prepareId,new FamilyApi.Result(200,new JSONObject().put("granted",results.length>0&&results[0]==PackageManager.PERMISSION_GRANTED)));}catch(Exception ignored){}
            }
            prepareReply=null;prepareId=null;prepareView=null;
        }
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
        prepareReply=null;prepareId=null;prepareView=null;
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
