package com.k2fsa.sherpa.onnx;

import java.util.Arrays;

/**
 * Worker-confined buffer for French capture. A full AudioRecord read reuses
 * one float array; short reads still have exactly n samples (no zero padding).
 * The conversion and RMS use the same float multiplication and ordered
 * double accumulation as the prior Kotlin implementation.
 */
final class LiloPcmFrame {
    private final float[] full;
    private double rms;
    private boolean clipped;

    LiloPcmFrame(int size) {
        if (size <= 0) throw new IllegalArgumentException("Invalid capture size");
        full = new float[size];
    }

    float[] convert(short[] pcm, int n) {
        if (n <= 0 || n > pcm.length || n > full.length)
            throw new IllegalArgumentException("Invalid capture length");
        final float[] wave = n == full.length ? full : new float[n];
        double sum = 0.0;
        boolean clip = false;
        for (int i = 0; i < n; i++) {
            final int sample = pcm[i];
            final float x = sample / 32768f;
            wave[i] = x;
            sum += (double) (x * x);
            if (sample >= 32700 || sample <= -32700) clip = true;
        }
        rms = Math.sqrt(sum / n);
        clipped = clip;
        return wave;
    }

    double rms() { return rms; }
    boolean clipped() { return clipped; }

    void clear() {
        Arrays.fill(full, 0f);
        rms = 0.0;
        clipped = false;
    }
}
