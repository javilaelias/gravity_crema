import { Capacitor } from "@capacitor/core";
import { Share } from "@capacitor/share";

export interface SharePayload {
  text: string;
  title: string;
  url?: string;
}

// URL pública configurable (`VITE_SHARE_URL`). Sin ella no se manda URL: en Android
// `window.location.href` es `https://localhost/` y no sirve a quien recibe el mensaje.
export function buildSharePayload(text: string, shareUrl?: string): SharePayload {
  const url = shareUrl?.trim();
  return url ? { title: "gravitU", text, url } : { title: "gravitU", text };
}

export function clipboardText(payload: SharePayload): string {
  return payload.url ? `${payload.text} ${payload.url}` : payload.text;
}

export async function sharePayload(payload: SharePayload): Promise<void> {
  if (Capacitor.isNativePlatform()) {
    await Share.share({
      dialogTitle: payload.title,
      text: payload.text,
      title: payload.title,
      ...(payload.url ? { url: payload.url } : {}),
    });
    return;
  }

  if (navigator.share) {
    await navigator.share(payload);
    return;
  }

  await navigator.clipboard?.writeText(clipboardText(payload));
}
