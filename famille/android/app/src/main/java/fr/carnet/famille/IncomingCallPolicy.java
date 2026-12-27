package fr.carnet.famille;

/** Pure guard shared by the push and its private lock-screen surface. */
final class IncomingCallPolicy {
    static boolean fresh(String id,long expires,long now){
        return id!=null&&id.matches("[0-9a-f]{32}")&&expires>now&&expires-now<=60000;
    }
    static boolean offerFullScreen(boolean freshPush,boolean enabled,boolean systemAllowed,
                                   boolean interruptAllowed,boolean highChannel){
        return freshPush&&enabled&&systemAllowed&&interruptAllowed&&highChannel;
    }
}
