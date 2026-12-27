package android.security.keystore

import java.security.spec.AlgorithmParameterSpec

// Never used at runtime: JVM tests inject a synthetic HMAC key.
// Android production compiles against the real SDK.
object KeyProperties {
    const val KEY_ALGORITHM_HMAC_SHA256="HmacSHA256"
    const val PURPOSE_SIGN=4
}
class KeyGenParameterSpec:AlgorithmParameterSpec {
    class Builder(alias:String,purpose:Int){
        fun setKeySize(bits:Int)=this
        fun build()=KeyGenParameterSpec()
    }
}
