package com.k2fsa.sherpa.onnx

import android.app.Activity
import android.content.Intent
import android.content.pm.PackageManager
import android.os.Bundle
import android.graphics.Color
import android.widget.Button
import android.widget.LinearLayout
import android.widget.TextView

/** The carnet never receives network access. Only the same-signed companion may be launched. */
class LiloFamilyActivity : Activity() {
    private val companionId = "fr.carnet.famille"
    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        val box = LinearLayout(this).apply {
            orientation = LinearLayout.VERTICAL
            val pad = (24 * resources.displayMetrics.density).toInt()
            setPadding(pad, pad, pad, pad)
            setBackgroundColor(Color.WHITE)
        }
        fun line(text: String, size: Float) = TextView(this).apply {
            this.text = text; textSize = size; setTextColor(Color.rgb(27, 35, 54))
            setPadding(0, 12, 0, 12)
        }
        box.addView(line("Lilo Famille", 28f))
        val info = line("Appelle tes proches avec Lilo Famille.", 19f)
        box.addView(info)
        val open = Button(this).apply { text = "Ouvrir Lilo Famille" }
        box.addView(open)
        fun launch() {
            try {
                if (packageManager.checkSignatures(packageName, companionId) != PackageManager.SIGNATURE_MATCH)
                    throw SecurityException("Compagnon absent ou signature différente")
                val intent = Intent().setClassName(companionId, "fr.carnet.famille.FamilyActivity")
                startActivity(intent)
                finish()
            } catch (_: Exception) {
                info.text = "Lilo Famille n’est pas encore installé et autorisé. Demande à un parent."
            }
        }
        open.setOnClickListener { launch() }
        box.addView(line("En cas d’urgence, demande à un adulte d’appeler le 112 ou le 15 depuis un téléphone. Lilo Famille ne peut pas appeler les secours.", 16f))
        box.addView(Button(this).apply { text = "Retour au carnet"; setOnClickListener { finish() } })
        setContentView(box)
        launch()
    }
}
