package fr.carnet.famille;
public final class IncomingCallPolicyTest {
    private static void test(boolean v){if(!v)throw new AssertionError();}
    public static void main(String[] args){
        long now=200000;
        String id="a".repeat(32);
        test(IncomingCallPolicy.fresh(id,now+1,now));
        test(IncomingCallPolicy.fresh(id,now+60000,now));
        test(!IncomingCallPolicy.fresh(id,now,now));
        test(!IncomingCallPolicy.fresh(id,now+60001,now));
        test(!IncomingCallPolicy.fresh("invalid",now+1,now));
        test(!IncomingCallPolicy.fresh(null,now+1,now));
        for(int mask=0;mask<32;mask++){
            boolean permitted=IncomingCallPolicy.offerFullScreen((mask&1)!=0,(mask&2)!=0,(mask&4)!=0,(mask&8)!=0,(mask&16)!=0);
            test(permitted==(mask==31));
        }
        System.out.println("Fresh call deadlines and 32 fullscreen permission combinations OK");
    }
}
