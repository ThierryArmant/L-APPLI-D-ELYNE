package com.k2fsa.sherpa.onnx;

import java.util.Arrays;
import java.util.Random;

/** JVM equivalence test, no Android dependency or captured speech. */
public final class TestLiloPcmFrame {
    private static void check(boolean ok, String msg) {
        if (!ok) throw new AssertionError(msg);
    }
    private static float[] reference(short[] pcm, int n) {
        float[] wave = new float[n];
        for (int i = 0; i < n; i++) wave[i] = pcm[i] / 32768f;
        return wave;
    }
    private static void compare(LiloPcmFrame frame, short[] pcm, int n) {
        float[] want = reference(pcm, n);
        double total = 0.0;
        boolean clipped = false;
        for (float x : want) total += (double) (x * x);
        for (int i = 0; i < n; i++) {
            if (pcm[i] >= 32700 || pcm[i] <= -32700) clipped = true;
        }
        float[] got = frame.convert(pcm, n);
        check(Arrays.equals(want, got), "PCM changed");
        check(Double.doubleToLongBits(frame.rms()) ==
                Double.doubleToLongBits(Math.sqrt(total / n)), "RMS changed");
        check(frame.clipped() == clipped, "clipping changed");
        Arrays.fill(got, 0f); // same lifetime as the capture's finally block
    }
    public static void main(String[] args) {
        final int samples = 1600;
        short[] pcm = new short[samples];
        LiloPcmFrame frame = new LiloPcmFrame(samples);
        // Exhaust the full signed 16-bit domain, not only random samples.
        for (int v = -32768; v <= 32767;) {
            int n = Math.min(samples, 32768 - v);
            for (int i = 0; i < n; i++) pcm[i] = (short)(v++);
            compare(frame, pcm, n);
        }
        Random rng = new Random(20261226);
        for (int i = 0; i < 10_000; i++) {
            for (int j = 0; j < samples; j++) pcm[j] = (short)rng.nextInt(65536);
            compare(frame, pcm, i % 2 == 0 ? samples : 1 + rng.nextInt(samples));
        }
        float[] full = frame.convert(pcm, samples);
        check(frame.convert(pcm, samples) == full, "allocation on full read");
        check(frame.convert(pcm, 17).length == 17, "short read was padded");
        check(frame.convert(pcm, samples) == full, "full scratch discarded");
        frame.clear();
        for (float x : full) check(x == 0f, "uncleared sample");
        check(frame.rms() == 0.0 && !frame.clipped(), "uncleared metrics");
        System.out.println("PCM exact: 65536 signed samples + 10000 random full/short blocks; full buffer reused and cleared.");
    }
}
