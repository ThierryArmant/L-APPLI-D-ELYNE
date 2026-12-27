package fr.carnet.famille;

import android.content.Context;
import android.content.SharedPreferences;
import android.security.keystore.KeyGenParameterSpec;
import android.security.keystore.KeyProperties;
import android.util.Base64;
import org.json.JSONObject;
import java.io.ByteArrayOutputStream;
import java.io.InputStream;
import java.net.URI;
import java.net.URL;
import java.nio.charset.StandardCharsets;
import java.security.KeyStore;
import javax.crypto.Cipher;
import javax.crypto.KeyGenerator;
import javax.crypto.SecretKey;
import javax.crypto.spec.GCMParameterSpec;
import javax.net.ssl.HttpsURLConnection;
import java.util.Set;

final class FamilyApi {
    private static final String KEY="lilo-family-device-v1";
    private static final Set<String> GET=new java.util.HashSet<>(java.util.Arrays.asList("state","ice","admin/state"));
    private static final Set<String> POST=new java.util.HashSet<>(java.util.Arrays.asList("enroll","dial","accept","signal","hangup","push","missed/ack","push/test","admin/invite","admin/modify","admin/revoke"));
    private final Context context;
    FamilyApi(Context c){context=c.getApplicationContext();}
    static final class Result {
        final int code; final JSONObject data;
        Result(int code,JSONObject data){this.code=code;this.data=data;}
        boolean ok(){return code>=200&&code<300;}
    }
    private static Result error(int code,String text){JSONObject o=new JSONObject();try{o.put("error",text);}catch(org.json.JSONException ignored){}return new Result(code,o);}
    private SharedPreferences prefs(){return context.getSharedPreferences("private-family",Context.MODE_PRIVATE);}
    private static synchronized SecretKey key() throws Exception{
        KeyStore ks=KeyStore.getInstance("AndroidKeyStore");ks.load(null);
        if(ks.containsAlias(KEY))return (SecretKey)ks.getKey(KEY,null);
        KeyGenerator g=KeyGenerator.getInstance(KeyProperties.KEY_ALGORITHM_AES,"AndroidKeyStore");
        g.init(new KeyGenParameterSpec.Builder(KEY,KeyProperties.PURPOSE_ENCRYPT|KeyProperties.PURPOSE_DECRYPT)
            .setBlockModes(KeyProperties.BLOCK_MODE_GCM).setEncryptionPaddings(KeyProperties.ENCRYPTION_PADDING_NONE)
            .setKeySize(256).build());
        return g.generateKey();
    }
    boolean hasToken(){return token()!=null;}
    private String token(){
        try{
            String iv=prefs().getString("iv",null),encrypted=prefs().getString("token",null);
            if(iv==null||encrypted==null)return null;
            Cipher c=Cipher.getInstance("AES/GCM/NoPadding");
            c.init(Cipher.DECRYPT_MODE,key(),new GCMParameterSpec(128,Base64.decode(iv,Base64.NO_WRAP)));
            String t=new String(c.doFinal(Base64.decode(encrypted,Base64.NO_WRAP)),StandardCharsets.UTF_8);
            return t.matches("[A-Za-z0-9_-]{43}")?t:null;
        }catch(Exception e){return null;}
    }
    private void save(String t)throws Exception{
        if(!t.matches("[A-Za-z0-9_-]{43}"))throw new IllegalArgumentException();
        Cipher c=Cipher.getInstance("AES/GCM/NoPadding");c.init(Cipher.ENCRYPT_MODE,key());
        String encrypted=Base64.encodeToString(c.doFinal(t.getBytes(StandardCharsets.UTF_8)),Base64.NO_WRAP);
        if(!prefs().edit().putString("iv",Base64.encodeToString(c.getIV(),Base64.NO_WRAP)).putString("token",encrypted).commit())throw new IllegalStateException();
    }
    Result request(String action,JSONObject body){
        if(!GET.contains(action)&&!POST.contains(action))return error(400,"Action inconnue");
        HttpsURLConnection con=null;
        try{
            String endpoint=BuildConfig.SERVER_URL;
            if(endpoint.isEmpty())return error(503,"Serveur familial non configuré");
            URI uri=URI.create(endpoint);
            if(!"https".equals(uri.getScheme())||uri.getHost()==null||uri.getUserInfo()!=null||uri.getQuery()!=null||uri.getFragment()!=null||!uri.getPath().isEmpty())return error(503,"Serveur familial invalide");
            String t=token();
            if("enroll".equals(action)&&t!=null)return error(409,"Appareil déjà relié");
            if(!"enroll".equals(action)&&t==null)return error(401,"Appareil non autorisé");
            URL url=new URL(endpoint+"/v1/"+action);
            con=(HttpsURLConnection)url.openConnection();
            con.setConnectTimeout(5000);con.setReadTimeout("push/test".equals(action)?22000:6000);con.setInstanceFollowRedirects(false);
            con.setRequestProperty("Accept","application/json");
            if(t!=null)con.setRequestProperty("Authorization","Bearer "+t);
            if(POST.contains(action)){
                byte[] bytes=body.toString().getBytes(StandardCharsets.UTF_8);
                if(bytes.length>32768)return error(413,"Requête trop grande");
                con.setRequestMethod("POST");con.setDoOutput(true);con.setRequestProperty("Content-Type","application/json");
                con.setFixedLengthStreamingMode(bytes.length);
                try(java.io.OutputStream out=con.getOutputStream()){out.write(bytes);}
            }
            int code=con.getResponseCode();
            if(code>=300&&code<400)return error(503,"Redirection refusée");
            InputStream in=code>=400?con.getErrorStream():con.getInputStream();
            if(in==null)return error(503,"Service indisponible");
            byte[] data;
            try(InputStream s=in;ByteArrayOutputStream out=new ByteArrayOutputStream()){
                byte[] b=new byte[4096];int n,total=0;
                while((n=s.read(b))!=-1){total+=n;if(total>700000)return error(503,"Réponse trop grande");out.write(b,0,n);}data=out.toByteArray();
            }
            JSONObject result=new JSONObject(new String(data,StandardCharsets.UTF_8));
            if(code==401)prefs().edit().remove("iv").remove("token").commit();
            if(code>=200&&code<300&&"enroll".equals(action)){save(result.getString("token"));result.remove("token");}
            return new Result(code,result);
        }catch(Exception e){return error(503,"Connexion au serveur familial impossible");}
        finally{if(con!=null)con.disconnect();}
    }
}
