package fr.carnet.famille;

import android.app.Activity;
import android.app.KeyguardManager;
import android.app.NotificationManager;
import android.content.Intent;
import android.graphics.Color;
import android.graphics.Typeface;
import android.os.Build;
import android.os.Bundle;
import android.os.Handler;
import android.os.Looper;
import android.view.Gravity;
import android.view.WindowManager;
import android.widget.Button;
import android.widget.LinearLayout;
import android.widget.ScrollView;
import android.widget.TextView;
import org.json.JSONObject;
import java.util.concurrent.ExecutorService;
import java.util.concurrent.Executors;

/** A private, temporary call alert. No names, contacts, WebView, mic or automatic accept. */
public final class IncomingCallActivity extends Activity {
    static final String ACTION="fr.carnet.famille.SHOW_INCOMING";
    static final String CALL="call",EXPIRES="expires";
    private final Handler ui=new Handler(Looper.getMainLooper());
    private final ExecutorService io=Executors.newSingleThreadExecutor();
    private String id;
    private long expires;
    private int generation;
    private boolean started,opening,declining;
    private TextView status;
    private Button open,decline;
    private final Runnable expire=()->close(true);
    private final Runnable poll=()->checkPending();

    @Override public void onCreate(Bundle state){
        super.onCreate(state);
        getWindow().addFlags(WindowManager.LayoutParams.FLAG_SECURE);
        if(!readIntent(getIntent())){finishAndRemoveTask();return;}
        if(Build.VERSION.SDK_INT>=27){setShowWhenLocked(true);setTurnScreenOn(true);}
        else getWindow().addFlags(WindowManager.LayoutParams.FLAG_SHOW_WHEN_LOCKED|WindowManager.LayoutParams.FLAG_TURN_SCREEN_ON);
        getWindow().addFlags(WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON);
        androidx.core.view.WindowCompat.setDecorFitsSystemWindows(getWindow(),false);
        buildScreen();
    }
    private boolean readIntent(Intent intent){
        if(intent==null||!ACTION.equals(intent.getAction()))return false;
        id=intent.getStringExtra(CALL);expires=intent.getLongExtra(EXPIRES,0);
        return IncomingCallPolicy.fresh(id,expires,System.currentTimeMillis())
            &&FamilyPushService.fullScreenEnabled(this);
    }
    @Override protected void onNewIntent(Intent intent){
        super.onNewIntent(intent);setIntent(intent);generation++;ui.removeCallbacksAndMessages(null);
        opening=false;declining=false;
        if(!readIntent(intent)){close(false);return;}
        if(status!=null){status.setText("Un proche souhaite te parler.");open.setEnabled(true);decline.setEnabled(true);}
        if(started)schedule();
    }
    private int dp(int value){return Math.round(value*getResources().getDisplayMetrics().density);}
    private void buildScreen(){
        ScrollView root=new ScrollView(this);root.setFillViewport(true);root.setBackgroundColor(Color.rgb(245,248,246));
        LinearLayout box=new LinearLayout(this);box.setOrientation(LinearLayout.VERTICAL);box.setGravity(Gravity.CENTER);
        box.setPadding(dp(24),dp(28),dp(24),dp(28));root.addView(box,new ScrollView.LayoutParams(-1,-1));
        androidx.core.view.ViewCompat.setOnApplyWindowInsetsListener(root,(view,insets)->{
            androidx.core.graphics.Insets bars=insets.getInsets(androidx.core.view.WindowInsetsCompat.Type.systemBars()|androidx.core.view.WindowInsetsCompat.Type.displayCutout());
            view.setPadding(bars.left,bars.top,bars.right,bars.bottom);return insets;
        });
        androidx.core.view.ViewCompat.requestApplyInsets(root);
        TextView title=new TextView(this);title.setText("Appel de la famille");title.setTextColor(Color.rgb(22,64,53));
        title.setTextSize(30);title.setTypeface(null,Typeface.BOLD);title.setGravity(Gravity.CENTER);
        box.addView(title,new LinearLayout.LayoutParams(-1,-2));
        status=new TextView(this);status.setText("Un proche souhaite te parler.");status.setTextColor(Color.DKGRAY);
        status.setTextSize(18);status.setGravity(Gravity.CENTER);
        LinearLayout.LayoutParams lp=new LinearLayout.LayoutParams(-1,-2);lp.setMargins(0,dp(12),0,dp(28));box.addView(status,lp);
        open=new Button(this);open.setText("Ouvrir pour décrocher");open.setTextSize(18);open.setAllCaps(false);open.setMinHeight(dp(64));
        open.setBackgroundTintList(android.content.res.ColorStateList.valueOf(Color.rgb(23,99,78)));open.setTextColor(Color.WHITE);
        box.addView(open,new LinearLayout.LayoutParams(-1,-2));open.setOnClickListener(v->openCall());
        decline=new Button(this);decline.setText("Refuser l’appel");decline.setTextSize(18);decline.setAllCaps(false);decline.setMinHeight(dp(64));
        decline.setBackgroundTintList(android.content.res.ColorStateList.valueOf(Color.rgb(166,47,58)));decline.setTextColor(Color.WHITE);
        lp=new LinearLayout.LayoutParams(-1,-2);lp.topMargin=dp(12);box.addView(decline,lp);decline.setOnClickListener(v->declineCall());
        setContentView(root);
    }
    @Override protected void onStart(){
        super.onStart();if(status==null)return;started=true;schedule();
    }
    private boolean fresh(){return !isFinishing()&&IncomingCallPolicy.fresh(id,expires,System.currentTimeMillis());}
    private boolean valid(){return started&&fresh();}
    private void schedule(){
        if(!valid()){close(true);return;}
        ui.removeCallbacks(expire);ui.postDelayed(expire,Math.max(1,expires-System.currentTimeMillis()));
        ui.removeCallbacks(poll);ui.post(poll);
    }
    private boolean ringing(FamilyApi.Result result,String expected){
        JSONObject c=result.data.optJSONObject("call");
        return result.ok()&&c!=null&&expected.equals(c.optString("id"))
            &&"callee".equals(c.optString("role"))&&"ringing".equals(c.optString("state"))
            &&IncomingCallPolicy.fresh(expected,c.optLong("expires"),System.currentTimeMillis());
    }
    private void checkPending(){
        if(!valid()){close(true);return;}
        final int g=generation;final String expected=id;
        io.execute(()->{
            FamilyApi.Result result=new FamilyApi(this).request("state",new JSONObject());
            ui.post(()->{
                if(g!=generation||!valid())return;
                if((result.ok()&&!ringing(result,expected))||result.code==401){close(true);return;}
                if(!declining)ui.postDelayed(poll,1300);
            });
        });
    }
    private void openCall(){
        if(!valid()||opening||declining)return;
        opening=true;open.setEnabled(false);
        KeyguardManager keyguard=getSystemService(KeyguardManager.class);
        if(keyguard!=null&&keyguard.isKeyguardLocked()){
            // Android alone authenticates the user. Never expose the family directory on the lockscreen.
            final String expected=id;
            try{keyguard.requestDismissKeyguard(this,new KeyguardManager.KeyguardDismissCallback(){
                @Override public void onDismissSucceeded(){if(expected.equals(id)&&opening){if(fresh())launchDirectory();else close(false);}}
                @Override public void onDismissCancelled(){if(expected.equals(id))restoreOpen();}
                @Override public void onDismissError(){if(expected.equals(id))restoreOpen();}
            });}catch(Exception ignored){restoreOpen();}
        }else launchDirectory();
    }
    private void restoreOpen(){
        if(!fresh())return;opening=false;open.setEnabled(true);status.setText("Déverrouille le téléphone pour répondre.");
    }
    private void launchDirectory(){
        if(!fresh()){close(false);return;}
        startActivity(new Intent(this,FamilyActivity.class).addFlags(Intent.FLAG_ACTIVITY_NEW_TASK|Intent.FLAG_ACTIVITY_SINGLE_TOP));
        close(true);
    }
    private void declineCall(){
        if(!valid()||opening||declining)return;
        declining=true;open.setEnabled(false);decline.setEnabled(false);ui.removeCallbacks(poll);
        final int g=generation;final String expected=id;
        io.execute(()->{
            FamilyApi api=new FamilyApi(this);FamilyApi.Result state=api.request("state",new JSONObject());
            boolean finished=state.ok()&&!ringing(state,expected)||state.code==401;
            if(ringing(state,expected)){
                try{finished=api.request("hangup",new JSONObject().put("call",expected)).ok();}
                catch(Exception ignored){}
            }
            final boolean done=finished;
            ui.post(()->{
                if(g!=generation||!valid())return;
                if(done){close(true);return;}
                declining=false;open.setEnabled(true);decline.setEnabled(true);
                status.setText("Connexion interrompue. Réessaie.");ui.post(poll);
            });
        });
    }
    private void close(boolean cancel){
        if(cancel&&id!=null){
            NotificationManager nm=getSystemService(NotificationManager.class);
            if(nm!=null)nm.cancel(id,FamilyPushService.CALL_NOTIFICATION);
        }
        finishAndRemoveTask();
    }
    @Override protected void onStop(){
        started=false;generation++;ui.removeCallbacksAndMessages(null);
        // Keep a regular notification available if the user dismisses the lock-screen alert.
        super.onStop();if(!opening&&!isFinishing())finishAndRemoveTask();
    }
    @Override protected void onDestroy(){ui.removeCallbacksAndMessages(null);io.shutdownNow();super.onDestroy();}
}
