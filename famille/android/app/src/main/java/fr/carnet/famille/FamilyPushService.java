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
    private static final String CHANNEL="family-incoming-call";
    @Override public void onNewToken(String token){
        FamilyApi api=new FamilyApi(this);if(!api.hasToken())return;
        try{api.request("push",new JSONObject().put("token",token));}catch(Exception ignored){}
    }
    @Override public void onMessageReceived(RemoteMessage message){
        try{
            if(!"family_call".equals(message.getData().get("type")))return;
            String id=message.getData().get("call");long deadline=Long.parseLong(message.getData().get("expires"));
            long left=deadline-System.currentTimeMillis();
            if(id==null||!id.matches("[0-9a-f]{32}")||left<=0||left>60000)return;
            if(FamilyActivity.visible)return;
            notifyPending(this,id);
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
            NotificationChannel channel=new NotificationChannel(CHANNEL,"Appels de la famille",NotificationManager.IMPORTANCE_HIGH);
            channel.setSound(RingtoneManager.getDefaultUri(RingtoneManager.TYPE_RINGTONE),new AudioAttributes.Builder().setUsage(AudioAttributes.USAGE_NOTIFICATION_RINGTONE).build());
            channel.setLockscreenVisibility(Notification.VISIBILITY_PRIVATE);nm.createNotificationChannel(channel);
            PendingIntent open=PendingIntent.getActivity(context,0,new Intent(context,FamilyActivity.class).addFlags(Intent.FLAG_ACTIVITY_NEW_TASK|Intent.FLAG_ACTIVITY_SINGLE_TOP),PendingIntent.FLAG_IMMUTABLE|PendingIntent.FLAG_UPDATE_CURRENT);
            Notification notification=new Notification.Builder(context,CHANNEL).setSmallIcon(android.R.drawable.sym_call_incoming)
                .setContentTitle("Appel de la famille").setContentText("Ouvre Lilo Famille pour décrocher.").setCategory(Notification.CATEGORY_CALL)
                .setVisibility(Notification.VISIBILITY_PRIVATE).setContentIntent(open).setAutoCancel(true).setTimeoutAfter(left).build();
            nm.notify(CALL_NOTIFICATION,notification);
        }catch(Exception ignored){}
    }
}
