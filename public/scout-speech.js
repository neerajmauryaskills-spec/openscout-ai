// Loaded only after the user chooses multilingual on-device recognition.
let model;
async function load() {
  const { pipeline, env } =
    await import("https://cdn.jsdelivr.net/npm/@huggingface/transformers@3.8.1/dist/transformers.min.js");
  env.allowLocalModels = false;
  env.backends.onnx.wasm.numThreads = 1;
  return pipeline("automatic-speech-recognition", "Xenova/whisper-base", {
    revision: "64da57285918e20ea79ea5c88eed7197933abaa8",
    dtype: "q8",
    device: "wasm",
  });
}
self.onmessage = async ({ data }) => {
  try {
    model ??= load();
    const transcribe = await model;
    if (!data.audio) {
      self.postMessage({ ready: true });
      return;
    }
    const result = await transcribe(data.audio, {
      task: "transcribe",
      max_new_tokens: 96,
      do_sample: false,
    });
    self.postMessage({
      requestId: data.requestId,
      text: /^(you|thank you|thanks for watching|music)[.!]?$/i.test(
        result.text.trim(),
      )
        ? ""
        : result.text.trim(),
    });
  } catch {
    self.postMessage({ requestId: data.requestId, failed: true });
  }
};
