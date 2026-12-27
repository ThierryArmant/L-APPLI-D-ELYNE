package android.util

import java.io.File
import java.io.FileOutputStream
import java.nio.file.Files
import java.nio.file.StandardCopyOption

// Test-only adapter: actual production Android uses android.util.AtomicFile.
class AtomicFile(private val file:File) {
    private val pending=File(file.path+".new")
    fun readFully():ByteArray=file.readBytes()
    fun startWrite():FileOutputStream=FileOutputStream(pending)
    fun finishWrite(out:FileOutputStream){
        out.close()
        Files.move(pending.toPath(),file.toPath(),StandardCopyOption.REPLACE_EXISTING,StandardCopyOption.ATOMIC_MOVE)
    }
    fun failWrite(out:FileOutputStream){out.close();pending.delete()}
}
object Base64 {
    const val URL_SAFE=8
    const val NO_WRAP=2
    const val NO_PADDING=1
    fun encodeToString(bytes:ByteArray,flags:Int):String=java.util.Base64.getUrlEncoder().withoutPadding().encodeToString(bytes)
    fun decode(text:String,flags:Int):ByteArray=java.util.Base64.getUrlDecoder().decode(text)
}
