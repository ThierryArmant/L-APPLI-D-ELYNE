package fr.carnet.famille;

import android.Manifest;
import android.app.Notification;
import android.app.NotificationChannel;
import android.app.NotificationManager;
import android.app.PendingIntent;
import android.content.Intent;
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
                if(left<=60000&&!FamilyActivity.visible)notifyPending(this,id);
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

    static void notifyPending(android.content.Context context,String id){
        try{
            if(FamilyActivity.visible)return;
            if(Build.VERSION.SDK_INT>=33&&context.checkSelfPermission(Manifest.permission.POST_NOTIFICATIONS)!=PackageManager.PERMISSION_GRANTED)return;
            FamilyApi.Result result=new FamilyApi(context).request("state",new JSONObject());
            JSONObject c=result.data.optJSONObject("call");
            if(!result.ok()||c==null||!id.equals(c.optString("id"))||!"callee".equals(c.optString("role"))||!"ringing".equals(c.optString("state")))return;
            long left=c.optLong("expires")-System.currentTimeMillis();if(left<=0||left>60000||FamilyActivity.visible)return;
            NotificationManager nm=context.getSystemService(NotificationManager.class);if(nm==null||!nm.areNotificationsEnabled())return;
            createCallChannel(nm);
            PendingIntent open=openApp(context);
            Notification notification=new Notification.Builder(context,CHANNEL).setSmallIcon(android.R.drawable.sym_call_incoming)
                .setContentTitle("Appel de la famille").setContentText("Ouvre Lilo Famille pour décrocher.").setCategory(Notification.CATEGORY_CALL)
                .setVisibility(Notification.VISIBILITY_PRIVATE).setContentIntent(open).setAutoCancel(true).setTimeoutAfter(left).build();
            nm.notify(CALL_NOTIFICATION,notification);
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
