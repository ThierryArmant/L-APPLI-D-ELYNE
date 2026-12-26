package com.k2fsa.sherpa.onnx;

import java.security.MessageDigest;
import javax.crypto.SecretKeyFactory;
import javax.crypto.spec.PBEKeySpec;

/** Deliberately small, offline policy: no arbitrary dial string or emergency fallback. */
public final class LiloFamilyPolicy {
    private LiloFamilyPolicy() {}
    public static final String CLIENT = "org.linphone";
    public static final int ITERATIONS = 600000;
    public static boolean validId(String id) {
        return "papa".equals(id) || "maman".equals(id) || "mamie".equals(id);
    }
    /** Only normal mainland French fixed/mobile numbers; reject short, premium, USSD and URI syntax. */
    public static String normalize(String value) {
        if (value == null || value.length() > 40 || !value.matches("[+0-9 .()-]*")) return null;
        String s = value.replaceAll("[ .()-]", "");
        if (s.matches("0[1-79][0-9]{8}")) s = "+33" + s.substring(1);
        return s.matches("\\+33[1-79][0-9]{8}") ? s : null;
    }
    public static boolean canDial(boolean confirmed, boolean online, boolean clientPresent, String id, String number) {
        return confirmed && online && clientPresent && validId(id) && normalize(number) != null;
    }
    public static boolean validSecret(String salt, String hash) {
        return salt != null && salt.matches("[0-9a-f]{32}") && hash != null && hash.matches("[0-9a-f]{64}");
    }
    public static byte[] unhex(String hex) {
        byte[] bytes = new byte[hex.length()/2];
        for (int i=0;i<bytes.length;i++) bytes[i]=(byte)Integer.parseInt(hex.substring(i*2,i*2+2),16);
        return bytes;
    }
    public static boolean verifyPin(char[] pin, String salt, String hash) {
        if (pin == null || pin.length != 6 || !validSecret(salt,hash)) return false;
        for(char c:pin) if(c<'0'||c>'9') return false;
        PBEKeySpec spec=new PBEKeySpec(pin,unhex(salt),ITERATIONS,256);
        try {
            byte[] calculated=SecretKeyFactory.getInstance("PBKDF2WithHmacSHA256").generateSecret(spec).getEncoded();
            try {return MessageDigest.isEqual(calculated,unhex(hash));}
            finally {java.util.Arrays.fill(calculated,(byte)0);}
        } catch(Exception e){return false;}
        finally {spec.clearPassword();}
    }
}
