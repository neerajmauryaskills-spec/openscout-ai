// No microphone access during model download. Audio is decoded on this device.
export function prepare(ready: () => void, fail: () => void) {
  const worker = new Worker("/scout-speech.js", { type: "module" });
  const timeout = setTimeout(() => {
    worker.terminate();
    fail();
  }, 120000);
  worker.onerror = () => {
    clearTimeout(timeout);
    fail();
  };
  worker.onmessage = ({ data }) => {
    clearTimeout(timeout);
    if (data.ready) ready();
    else fail();
  };
  worker.postMessage({});
  return {
    worker,
    dispose: () => {
      clearTimeout(timeout);
      worker.terminate();
    },
  };
}
export function capture(
  worker: Worker,
  status: (message: string) => void,
  finish: (text: string) => void,
  fail: () => void,
) {
  let stream: MediaStream | undefined,
    rec: MediaRecorder | undefined,
    context: AudioContext | undefined;
  let timer: ReturnType<typeof setInterval> | undefined;
  const requestId = crypto.randomUUID();
  let cancelled = false;
  const release = () => {
    clearInterval(timer);
    stream?.getTracks().forEach((t) => t.stop());
    void context?.close();
    context = undefined;
  };
  const error = () => {
    release();
    if (!cancelled) fail();
  };
  worker.onerror = error;
  worker.onmessage = ({ data }) => {
    if (!cancelled && data.requestId === requestId) {
      if (data.failed) error();
      else finish(data.text);
    }
  };
  const stop = () => {
    if (rec?.state === "recording") {
      clearInterval(timer);
      rec.stop();
      status("Recognizing Hindi or English…");
    }
  };
  async function start() {
    context = new AudioContext();
    await context.resume();
    if (cancelled) return;
    stream = await navigator.mediaDevices.getUserMedia({ audio: true });
    if (cancelled) {
      release();
      return;
    }
    const analyser = context!.createAnalyser();
    context!.createMediaStreamSource(stream).connect(analyser);
    const buf = new Float32Array(analyser.fftSize);
    rec = new MediaRecorder(stream);
    const chunks: Blob[] = [];
    rec.ondataavailable = (e) => chunks.push(e.data);
    rec.onerror = error;
    rec.onstop = async () => {
      release();
      if (cancelled) return;
      try {
        const audio = new OfflineAudioContext(1, 1, 16000);
        const decoded = await audio.decodeAudioData(
          await new Blob(chunks).arrayBuffer(),
        );
        const samples = decoded.getChannelData(0);
        if (!cancelled)
          worker.postMessage({ requestId, audio: samples }, [samples.buffer]);
      } catch {
        error();
      }
    };
    rec.start();
    status("Listening…");
    const started = Date.now();
    let heard = 0;
    timer = setInterval(() => {
      analyser.getFloatTimeDomainData(buf);
      if (buf.some((v) => Math.abs(v) > 0.035)) heard = Date.now();
      if (!heard && Date.now() - started > 8000) {
        if (rec) rec.onstop = null;
        release();
        finish("");
        return;
      }
      if ((heard && Date.now() - heard > 1550) || Date.now() - started > 20000)
        stop();
    }, 100);
  }
  void start().catch(error);
  return {
    stop,
    abort: () => {
      cancelled = true;
      if (rec?.state === "recording") rec.stop();
      release();
    },
  };
}
