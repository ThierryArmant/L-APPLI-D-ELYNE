// JNI bridge for llama.cpp b13709. No network, no transcript logging.
#include <jni.h>
#include <android/log.h>
#include <memory>
#include <atomic>
#include <algorithm>
#include <chrono>
#include <cstdint>
#include <sys/auxv.h>
#include <string>
#include <vector>
#include "llama.h"
#include "ggml-backend.h"

namespace {
struct Resident {
    llama_model *model = nullptr;
    llama_context *ctx = nullptr;
    std::vector<llama_token> cached;
    ~Resident() { if (ctx) llama_free(ctx); if (model) llama_model_free(model); }
};
std::atomic<bool> cancelled{false};
bool backend_ready = false;  // all load/generate/free operations on one Java worker
void quiet_log(ggml_log_level, const char *, void *) {}
void load_stage(const char *msg) { __android_log_print(ANDROID_LOG_INFO, "StitchAI", "%s", msg); }
bool abort_decode(void *) { return cancelled.load(); }
std::string bytes(JNIEnv *env, jbyteArray arr) {
    if (!arr) return {};
    std::string s(env->GetArrayLength(arr), '\0');
    env->GetByteArrayRegion(arr, 0, static_cast<jsize>(s.size()), reinterpret_cast<jbyte *>(s.data()));
    return s;
}
bool emit(JNIEnv *env, jobject callback, jmethodID method, const std::string &s) {
    jbyteArray a = env->NewByteArray(static_cast<jsize>(s.size()));
    if (!a) return false;
    env->SetByteArrayRegion(a, 0, static_cast<jsize>(s.size()), reinterpret_cast<const jbyte *>(s.data()));
    env->CallVoidMethod(callback, method, a);
    env->DeleteLocalRef(a);
    return !env->ExceptionCheck();
}
// Token pieces can contain partial UTF-8. Emit complete codepoints only.
size_t utf8_complete(const std::string &s) {
    size_t i = 0;
    while (i < s.size()) {
        unsigned char c = static_cast<unsigned char>(s[i]);
        size_t n = c < 0x80 ? 1 : (c & 0xe0) == 0xc0 ? 2 : (c & 0xf0) == 0xe0 ? 3 : (c & 0xf8) == 0xf0 ? 4 : 1;
        if (i + n > s.size()) break;
        i += n;
    }
    return i;
}
}
extern "C" JNIEXPORT jlong JNICALL
Java_com_k2fsa_sherpa_onnx_LiloResident_nativeLoad(JNIEnv *env, jobject, jbyteArray model_path, jbyteArray libdir) {
    try {
        // Linux AArch64 HWCAP_ASIMDDP is bit 20. This build targets the
        // verified Lenovo CPU; refuse to enter the optimized backend on
        // other devices without Dot Product rather than execute it blindly.
        #if defined(__aarch64__)
        if ((getauxval(AT_HWCAP) & (1UL << 20)) == 0) { load_stage("resident CPU dotprod unavailable"); return 0; }
        #endif
        if (!backend_ready) {
            llama_log_set(quiet_log, nullptr);
            // The CPU backend is statically linked: no plugin search in Android's filesystem.
            (void)libdir;
            llama_backend_init();
            if (ggml_backend_dev_count() == 0) { load_stage("resident backend missing"); return 0; }
            backend_ready = true;
            load_stage("resident CPU backend ready (dotprod)");
        }
        auto r = std::make_unique<Resident>();
        load_stage("resident model loading");
        auto mp = llama_model_default_params();
        mp.n_gpu_layers = 0;
        mp.load_mode = LLAMA_LOAD_MODE_MMAP;
        r->model = llama_model_load_from_file(bytes(env, model_path).c_str(), mp);
        if (!r->model) { load_stage("resident model load failed"); return 0; }
        load_stage("resident model loaded; creating context");
        auto cp = llama_context_default_params();
        cp.n_ctx = 2048; cp.n_batch = 128; cp.n_ubatch = 128;
        cp.n_threads = 4; cp.n_threads_batch = 4;
        r->ctx = llama_init_from_model(r->model, cp);
        if (!r->ctx) { load_stage("resident context creation failed"); return 0; }
        llama_set_abort_callback(r->ctx, abort_decode, nullptr);
        load_stage("resident context ready");
        return reinterpret_cast<jlong>(r.release());
    } catch (...) { load_stage("resident native load exception"); return 0; }
}
extern "C" JNIEXPORT void JNICALL
Java_com_k2fsa_sherpa_onnx_LiloResident_nativeCancel(JNIEnv *, jobject) { cancelled.store(true); }
extern "C" JNIEXPORT void JNICALL
Java_com_k2fsa_sherpa_onnx_LiloResident_nativeResetCancel(JNIEnv *, jobject) { cancelled.store(false); }
extern "C" JNIEXPORT void JNICALL
Java_com_k2fsa_sherpa_onnx_LiloResident_nativeClose(JNIEnv *, jobject, jlong handle) { delete reinterpret_cast<Resident *>(handle); }

extern "C" JNIEXPORT jint JNICALL
Java_com_k2fsa_sherpa_onnx_LiloResident_nativeGenerate(JNIEnv *env, jobject, jlong handle, jbyteArray sys,
        jbyteArray input, jint requested, jobject callback) {
    auto *r = reinterpret_cast<Resident *>(handle);
    if (!r || !r->ctx || !callback) return 3;
    auto clear = [&]() { llama_memory_clear(llama_get_memory(r->ctx), false); r->cached.clear(); };
    try {
        const auto system = bytes(env, sys), user = bytes(env, input);
        const auto *tmpl = llama_model_chat_template(r->model, nullptr);
        if (!tmpl) return 4;
        llama_chat_message msgs[] = {{"system", system.c_str()}, {"user", user.c_str()}};
        int n = llama_chat_apply_template(tmpl, msgs, 2, true, nullptr, 0);
        if (n <= 0 || n > 24000) return 4;
        std::vector<char> prompt(n + 1);
        if (llama_chat_apply_template(tmpl, msgs, 2, true, prompt.data(), prompt.size()) != n) return 4;
        const auto *vocab = llama_model_get_vocab(r->model);
        std::vector<llama_token> tokens(2048);
        int nt = llama_tokenize(vocab, prompt.data(), n, tokens.data(), tokens.size(), true, true);
        int maxout = std::clamp(static_cast<int>(requested), 1, 260);
        if (nt <= 0) return 5;
        maxout = std::min(maxout, static_cast<int>(llama_n_ctx(r->ctx)) - nt - 8);
        // Les choix structurés demandent volontairement 8 ou 12 tokens.
        // L'ancien minimum fixe de 32 rejetait toutes ces demandes avant le calcul.
        if (maxout < std::min(std::clamp(static_cast<int>(requested), 1, 260), 32)) return 5;
        tokens.resize(nt);
        if (cancelled.load()) return 1;
        // Exact token-prefix reuse only; invalidate on a failed/aborted decode.
        size_t prefix = 0;
        while (prefix < r->cached.size() && prefix + 1 < tokens.size() && r->cached[prefix] == tokens[prefix]) ++prefix;
        if (!prefix || !llama_memory_seq_rm(llama_get_memory(r->ctx), 0, prefix, -1)) { clear(); prefix = 0; }
        r->cached.resize(prefix);
        const auto prefill_start = std::chrono::steady_clock::now();
        __android_log_print(ANDROID_LOG_INFO, "StitchAI", "resident prefill tokens=%d reused=%zu maxout=%d", nt, prefix, maxout);
        for (size_t i = prefix; i < tokens.size();) {
            if (cancelled.load()) { clear(); return 1; }
            int count = std::min<size_t>(128, tokens.size() - i);
            if (llama_decode(r->ctx, llama_batch_get_one(tokens.data() + i, count)) != 0) { clear(); return cancelled.load() ? 1 : 3; }
            r->cached.insert(r->cached.end(), tokens.begin() + i, tokens.begin() + i + count);
            i += count;
        }
        const auto prefill_ms = std::chrono::duration_cast<std::chrono::milliseconds>(std::chrono::steady_clock::now()-prefill_start).count();
        __android_log_print(ANDROID_LOG_INFO, "StitchAI", "resident prefill_done ms=%lld", static_cast<long long>(prefill_ms));
        jclass cls = env->GetObjectClass(callback);
        jmethodID method = env->GetMethodID(cls, "onBytes", "([B)V");
        env->DeleteLocalRef(cls);
        if (!method || env->ExceptionCheck()) { clear(); return 3; }
        auto *sampler = llama_sampler_chain_init(llama_sampler_chain_default_params());
        llama_sampler_chain_add(sampler, llama_sampler_init_top_k(30));
        llama_sampler_chain_add(sampler, llama_sampler_init_top_p(0.9f, 1));
        llama_sampler_chain_add(sampler, llama_sampler_init_temp(0.25f));
        llama_sampler_chain_add(sampler, llama_sampler_init_dist(LLAMA_DEFAULT_SEED));
        std::string pending;
        int result = 0;
        for (int i = 0; i < maxout; ++i) {
            if (cancelled.load()) { result = 1; break; }
            llama_token t = llama_sampler_sample(sampler, r->ctx, -1);
            if (llama_vocab_is_eog(vocab, t)) break;
            char buf[256];
            int len = llama_token_to_piece(vocab, t, buf, sizeof(buf), 0, false);
            if (len < 0) { result = 3; break; }
            pending.append(buf, len);
            size_t ready = utf8_complete(pending);
            if (ready && !emit(env, callback, method, pending.substr(0, ready))) { result = 3; break; }
            pending.erase(0, ready);
            if (llama_decode(r->ctx, llama_batch_get_one(&t, 1)) != 0) { result = cancelled.load() ? 1 : 3; break; }
            r->cached.push_back(t);
        }
        llama_sampler_free(sampler);
        if (result != 0) clear();
        return result;
    } catch (...) { clear(); return 3; }
}
