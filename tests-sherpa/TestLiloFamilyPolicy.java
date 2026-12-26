package com.k2fsa.sherpa.onnx;
public final class TestLiloFamilyPolicy {
    static void check(boolean ok) { if(!ok) throw new AssertionError(); }
    public static void main(String[] args) {
        check("+33612345678".equals(LiloFamilyPolicy.normalize("06 12 34 56 78")));
        check("+33412345678".equals(LiloFamilyPolicy.normalize("+33 (4) 12 34 56 78")));
        for(String bad:new String[]{"112","15","17","18","114","08 12 34 56 78","tel:0612345678","0612345678;112","0612345678#","*123#","0612345678\n","0033612345678","+33612345678@example.org","+336123456789","",null}) check(LiloFamilyPolicy.normalize(bad)==null);
        for(String id:new String[]{"papa","maman","mamie"}) check(LiloFamilyPolicy.canDial(true,true,true,id,"0612345678"));
        for(String id:new String[]{"112","15","unknown","PAPA",null}) check(!LiloFamilyPolicy.canDial(true,true,true,id,"0612345678"));
        check(!LiloFamilyPolicy.canDial(false,true,true,"papa","0612345678"));
        check(!LiloFamilyPolicy.canDial(true,false,true,"papa","0612345678"));
        check(!LiloFamilyPolicy.canDial(true,true,false,"papa","0612345678"));
        check(!LiloFamilyPolicy.canDial(true,true,true,"papa","112"));
        check(!LiloFamilyPolicy.verifyPin("123456".toCharArray(),"zz","zz"));
        check(LiloFamilyPolicy.verifyPin("123456".toCharArray(),args[0],args[1]));
        check(!LiloFamilyPolicy.verifyPin("123457".toCharArray(),args[0],args[1]));
        System.out.println("LiloFamilyPolicy: normalization, fail-closed routing, short-number rejection, PIN OK");
    }
}
