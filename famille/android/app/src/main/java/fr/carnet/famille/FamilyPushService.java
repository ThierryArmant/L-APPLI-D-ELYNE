package fr.carnet.famille;

import android.Manifest;
import android.app.Notification;
import android.app.NotificationChannel;
import android.app.NotificationManager;
import android.app.PendingIntent;
import android.content.Intent;
import android.content.Context;
import android.net.Uri;
import android.content.pm.PackageManager;
import android.media.AudioAttributes;
import android.media.RingtoneManager;
import android.os.Build;
import com.google.firebase.messaging.FirebaseMessagingService;
import com.google.firebase.messaging.RemoteMessage;
import org.json.JSONObject;

/** Notification only: no automatic answer, no microphone, no personal data on the lockscreen. */
public final class FamilyPushService extends FirebaseMessagingService {
    static final int CALL_NOTIFICATION=57;
    static final String CHANNEL="family-incoming-call";
    @Override public void onNewToken(String token){
        FamilyApi api=new FamilyApi(this);if(!api.hasToken())return;
        try{api.request("push",new JSONObject().put("token",token));}catch(Exception ignored){}
    }
    @Override public void onMessageReceived(RemoteMessage message){
        try{
            String type=message.getData().get("type"),id=message.getData().get("call");
            long deadline=Long.parseLong(message.getData().get("expires")),left=deadline-System.currentTimeMillis();
            if(id==null||!id.matches("[0-9a-f]{32}")||left<=0)return;
            if("family_call".equals(type)){
                if(left<=60000&&!foregroundCanShow(this))notifyPending(this,id,true);
            }else if("family_test".equals(type)&&left<=60000){
                FamilyApi.Result result=new FamilyApi(this).request("state",new JSONObject());
                if(result.ok())notifyGeneric(this,true,Math.min(left,60000));
            }else if("family_missed".equals(type)&&left<=48L*60*60*1000){
                FamilyApi.Result result=new FamilyApi(this).request("state",new JSONObject());
                org.json.JSONArray missed=result.data.optJSONArray("missed");
                if(result.ok()&&missed!=null)for(int i=0;i<missed.length();i++){
                    JSONObject r=missed.optJSONObject(i);
                    if(r!=null&&id.equals(r.optString("id"))){notifyGeneric(this,false,left);break;}
                }
            }
        }catch(Exception ignored){}
    }

    // On some older devices the Activity remains STARTED briefly behind the keyguard.
    // Only suppress a push when the companion really can show it in the foreground.
    private static boolean foregroundCanShow(Context context){
        if(!FamilyActivity.visible)return false;
        android.os.PowerManager power=context.getSystemService(android.os.PowerManager.class);
        android.app.KeyguardManager keyguard=context.getSystemService(android.app.KeyguardManager.class);
        return (power==null||power.isInteractive())&&(keyguard==null||!keyguard.isKeyguardLocked());
    }
    static boolean fullScreenEnabled(Context context){
        return context.getSharedPreferences("family-alert-settings",Context.MODE_PRIVATE).getBoolean("fullScreen",true);
    }
    static void setFullScreenEnabled(Context context,boolean enabled){
        context.getSharedPreferences("family-alert-settings",Context.MODE_PRIVATE).edit().putBoolean("fullScreen",enabled).apply();
    }
    static boolean fullScreenAllowed(NotificationManager nm){
        try{return nm!=null&&(Build.VERSION.SDK_INT<34||nm.canUseFullScreenIntent());}
        catch(Exception ignored){return false;}
    }
    static void cancelIncoming(Context context){
        NotificationManager nm=context.getSystemService(NotificationManager.class);
        if(nm==null)return;
        try{for(android.service.notification.StatusBarNotification n:nm.getActiveNotifications()){
            if(n.getId()==CALL_NOTIFICATION)nm.cancel(n.getTag(),CALL_NOTIFICATION);
        }}catch(Exception ignored){nm.cancel(CALL_NOTIFICATION);}
    }
    static void notifyPending(Context context,String id){notifyPending(context,id,false);}
    private static void notifyPending(Context context,String id,boolean freshPush){
        try{
            if(foregroundCanShow(context))return;
            if(Build.VERSION.SDK_INT>=33&&context.checkSelfPermission(Manifest.permission.POST_NOTIFICATIONS)!=PackageManager.PERMISSION_GRANTED)return;
            FamilyApi.Result result=new FamilyApi(context).request("state",new JSONObject());
            JSONObject c=result.data.optJSONObject("call");
            if(!result.ok()||c==null||!id.equals(c.optString("id"))||!"callee".equals(c.optString("role"))||!"ringing".equals(c.optString("state")))return;
            long left=c.optLong("expires")-System.currentTimeMillis();if(left<=0||left>60000||foregroundCanShow(context))return;
            NotificationManager nm=context.getSystemService(NotificationManager.class);if(nm==null||!nm.areNotificationsEnabled())return;
            createCallChannel(nm);
            PendingIntent open=openApp(context);
            Notification.Builder builder=new Notification.Builder(context,CHANNEL).setSmallIcon(android.R.drawable.sym_call_incoming)
                .setContentTitle("Appel de la famille").setContentText("Touche ici pour ouvrir l’appel.").setCategory(Notification.CATEGORY_CALL)
                .setVisibility(Notification.VISIBILITY_PRIVATE).setContentIntent(open).setAutoCancel(true).setOnlyAlertOnce(true).setTimeoutAfter(left)
                .addAction(new Notification.Action.Builder(android.R.drawable.sym_call_incoming,"Ouvrir l’appel",open).build());
            NotificationChannel channel=nm.getNotificationChannel(CHANNEL);
            boolean fullScreen=IncomingCallPolicy.offerFullScreen(freshPush,fullScreenEnabled(context),fullScreenAllowed(nm),
                nm.getCurrentInterruptionFilter()==NotificationManager.INTERRUPTION_FILTER_ALL,
                channel!=null&&channel.getImportance()>=NotificationManager.IMPORTANCE_HIGH);
            if(fullScreen){
                Intent incoming=new Intent(context,IncomingCallActivity.class).setAction(IncomingCallActivity.ACTION)
                    .setData(Uri.parse("lilo-family-call:"+id)).putExtra(IncomingCallActivity.CALL,id)
                    .putExtra(IncomingCallActivity.EXPIRES,c.optLong("expires")).addFlags(Intent.FLAG_ACTIVITY_NEW_TASK|Intent.FLAG_ACTIVITY_SINGLE_TOP);
                PendingIntent screen=PendingIntent.getActivity(context,0,incoming,PendingIntent.FLAG_IMMUTABLE|PendingIntent.FLAG_UPDATE_CURRENT);
                builder.setFullScreenIntent(screen,true);
            }
            nm.notify(id,CALL_NOTIFICATION,builder.build());
        }catch(Exception ignored){}
    }

    private static PendingIntent openApp(android.content.Context context){
        return PendingIntent.getActivity(context,0,new Intent(context,FamilyActivity.class).addFlags(Intent.FLAG_ACTIVITY_NEW_TASK|Intent.FLAG_ACTIVITY_SINGLE_TOP),PendingIntent.FLAG_IMMUTABLE|PendingIntent.FLAG_UPDATE_CURRENT);
    }
    private static void createCallChannel(NotificationManager nm){
        NotificationChannel channel=new NotificationChannel(CHANNEL,"Appels de la famille",NotificationManager.IMPORTANCE_HIGH);
        channel.setSound(RingtoneManager.getDefaultUri(RingtoneManager.TYPE_RINGTONE),new AudioAttributes.Builder().setUsage(AudioAttributes.USAGE_NOTIFICATION_RINGTONE).build());
        channel.setLockscreenVisibility(Notification.VISIBILITY_PRIVATE);nm.createNotificationChannel(channel);
    }
    private static void notifyGeneric(android.content.Context context,boolean test,long left){
        try{
            if(Build.VERSION.SDK_INT>=33&&context.checkSelfPermission(Manifest.permission.POST_NOTIFICATIONS)!=PackageManager.PERMISSION_GRANTED)return;
            NotificationManager nm=context.getSystemService(NotificationManager.class);
            if(nm==null||!nm.areNotificationsEnabled())return;
            String channel=test?CHANNEL:"family-missed-call";
            if(test)createCallChannel(nm);
            else{NotificationChannel missed=new NotificationChannel(channel,"Appels manqués",NotificationManager.IMPORTANCE_DEFAULT);missed.setLockscreenVisibility(Notification.VISIBILITY_PRIVATE);nm.createNotificationChannel(missed);}
            Notification n=new Notification.Builder(context,channel).setSmallIcon(android.R.drawable.sym_call_incoming)
                .setContentTitle(test?"Test de sonnerie Lilo Famille":"Appel manqué")
                .setContentText(test?"Ce test utilise le canal des appels entrants.":"Ouvre Lilo Famille pour consulter tes appels.")
                .setVisibility(Notification.VISIBILITY_PRIVATE).setContentIntent(openApp(context)).setAutoCancel(true)
                .setTimeoutAfter(left).build();
            nm.notify(test?59:58,n);
        }catch(Exception ignored){}
    }
}
