import { Capacitor } from "@capacitor/core";
import { Haptics, ImpactStyle, NotificationType } from "@capacitor/haptics";

interface FeedbackOptions {
  merged: boolean;
  milestone: boolean;
}

type AudioWindow = Window &
  typeof globalThis & {
    webkitAudioContext?: typeof AudioContext;
  };

let audioContext: AudioContext | null = null;

function getAudioContext(): AudioContext | null {
  const AudioContextConstructor =
    window.AudioContext ?? (window as AudioWindow).webkitAudioContext;

  if (!AudioContextConstructor) {
    return null;
  }

  audioContext ??= new AudioContextConstructor();
  return audioContext;
}

function playTone(frequency: number, durationMs: number, gainValue: number): void {
  const context = getAudioContext();

  if (!context) {
    return;
  }

  void context.resume().then(() => {
    const oscillator = context.createOscillator();
    const gain = context.createGain();
    const now = context.currentTime;

    oscillator.type = "sine";
    oscillator.frequency.setValueAtTime(frequency, now);
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.exponentialRampToValueAtTime(gainValue, now + 0.012);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + durationMs / 1000);

    oscillator.connect(gain);
    gain.connect(context.destination);
    oscillator.start(now);
    oscillator.stop(now + durationMs / 1000 + 0.02);
  });
}

export function playMoveFeedback({ merged, milestone }: FeedbackOptions): void {
  if (milestone) {
    playTone(523.25, 86, 0.035);
    window.setTimeout(() => playTone(659.25, 100, 0.03), 58);
    return;
  }

  playTone(merged ? 392 : 246.94, merged ? 70 : 38, merged ? 0.026 : 0.014);
}

export function vibrateMove({ merged, milestone }: FeedbackOptions): void {
  if (Capacitor.isNativePlatform()) {
    if (milestone) {
      void Haptics.notification({ type: NotificationType.Success });
      return;
    }

    void Haptics.impact({
      style: merged ? ImpactStyle.Medium : ImpactStyle.Light,
    });
    return;
  }

  if (!navigator.vibrate) {
    return;
  }

  if (milestone) {
    navigator.vibrate([18, 24, 36]);
    return;
  }

  navigator.vibrate(merged ? 18 : 8);
}
