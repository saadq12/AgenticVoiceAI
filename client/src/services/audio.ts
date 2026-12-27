const INPUT_SAMPLE_RATE = 16000;
const OUTPUT_SAMPLE_RATE = 24000;

let outputContext: AudioContext | null = null;
let nextPlaybackTime = 0;
const activeSources = new Set<AudioBufferSourceNode>();

function getOutputContext() {
  if (!outputContext || outputContext.state === "closed") {
    outputContext = new AudioContext();
    nextPlaybackTime = outputContext.currentTime;
  }
  return outputContext;
}

export async function createMicrophone(onAudioData: (base64: string) => void) {
  const stream = await navigator.mediaDevices.getUserMedia({
    audio: {
      channelCount: 1,
      sampleRate: INPUT_SAMPLE_RATE,
      echoCancellation: true,
      noiseSuppression: true,
      autoGainControl: true
    }
  });

  const context = new AudioContext({ sampleRate: INPUT_SAMPLE_RATE });
  await context.resume();

  const source = context.createMediaStreamSource(stream);
  const processor = context.createScriptProcessor(4096, 1, 1);
  const silentGain = context.createGain();
  silentGain.gain.value = 0;

  processor.onaudioprocess = (event) => {
    const input = event.inputBuffer.getChannelData(0);
    const pcm = new Int16Array(input.length);

    for (let i = 0; i < input.length; i++) {
      const sample = Math.max(-1, Math.min(1, input[i]));
      pcm[i] = sample < 0 ? sample * 32768 : sample * 32767;
    }

    const bytes = new Uint8Array(pcm.buffer);
    let binary = "";
    const chunkSize = 0x8000;

    for (let i = 0; i < bytes.length; i += chunkSize) {
      binary += String.fromCharCode(...bytes.subarray(i, i + chunkSize));
    }

    onAudioData(btoa(binary));
  };

  source.connect(processor);
  processor.connect(silentGain);
  silentGain.connect(context.destination);

  return {
    stop: () => {
      processor.onaudioprocess = null;
      processor.disconnect();
      source.disconnect();
      silentGain.disconnect();
      stream.getTracks().forEach(track => track.stop());
      void context.close();
    }
  };
}

export function playAudio(base64: string) {
  if (!base64) return;

  const binary = atob(base64);
  const bytes = new Uint8Array(binary.length);

  for (let i = 0; i < binary.length; i++) {
    bytes[i] = binary.charCodeAt(i);
  }

  if (bytes.length < 2 || bytes.length % 2 !== 0) return;

  const pcm = new Int16Array(bytes.buffer);
  const context = getOutputContext();

  void context.resume();

  const buffer = context.createBuffer(1, pcm.length, OUTPUT_SAMPLE_RATE);
  const channel = buffer.getChannelData(0);

  for (let i = 0; i < pcm.length; i++) {
    channel[i] = pcm[i] / 32768;
  }

  const source = context.createBufferSource();
  source.buffer = buffer;
  source.connect(context.destination);

  const startAt = Math.max(nextPlaybackTime, context.currentTime + 0.025);

  source.start(startAt);
  nextPlaybackTime = startAt + buffer.duration;
  activeSources.add(source);

  source.onended = () => {
    activeSources.delete(source);
    source.disconnect();
  };
}

export function stopAudioPlayback() {
  if (!outputContext || outputContext.state === "closed") return;

  for (const source of activeSources) {
    try {
      source.stop();
    } catch {
      // Source may already have finished.
    }
  }

  activeSources.clear();
  nextPlaybackTime = outputContext.currentTime;
}
