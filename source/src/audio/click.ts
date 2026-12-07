import { frequency } from "../domain/scale";

export interface Voice {
  stop: (time: number) => void;
  disconnect: () => void;
}
/** One identical tonal click voice, differentiated only by pitch and velocity. */
export function click(
  context: BaseAudioContext, destination: AudioNode, note: number,
  time: number, duration: number, interval: number, amplitude: number,
  ended: (voice: Voice) => void = () => {},
): Voice {
  const length = Math.min(duration / 1000, interval * 0.8);
  const attack = Math.min(0.002, length * 0.1);
  const envelope = context.createGain();
  const harmonicGain = context.createGain();
  const fundamental = context.createOscillator();
  const harmonic = context.createOscillator();
  fundamental.type = "sine";
  harmonic.type = "sine";
  fundamental.frequency.value = frequency(note);
  harmonic.frequency.value = frequency(note) * 2;
  harmonicGain.gain.value = 0.22;
  fundamental.connect(envelope);
  harmonic.connect(harmonicGain).connect(envelope);
  envelope.connect(destination);
  envelope.gain.setValueAtTime(0, time);
  envelope.gain.linearRampToValueAtTime(0.6 * amplitude, time + attack);
  envelope.gain.linearRampToValueAtTime(0.13 * amplitude, time + length * 0.4);
  envelope.gain.linearRampToValueAtTime(0, time + length);
  let disconnected = false;
  const voice: Voice = {
    stop: (at) => { fundamental.stop(at); harmonic.stop(at); },
    disconnect: () => {
      if (disconnected) return;
      disconnected = true;
      fundamental.disconnect(); harmonic.disconnect(); harmonicGain.disconnect(); envelope.disconnect();
      ended(voice);
    },
  };
  fundamental.onended = voice.disconnect;
  fundamental.start(time); harmonic.start(time);
  fundamental.stop(time + length); harmonic.stop(time + length);
  return voice;
}
