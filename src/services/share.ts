import { Capacitor } from "@capacitor/core";
import { Share } from "@capacitor/share";

interface SharePayload {
  text: string;
  title: string;
  url: string;
}

export async function sharePayload(payload: SharePayload): Promise<void> {
  if (Capacitor.isNativePlatform()) {
    await Share.share({
      dialogTitle: payload.title,
      text: payload.text,
      title: payload.title,
      url: payload.url,
    });
    return;
  }

  if (navigator.share) {
    await navigator.share(payload);
    return;
  }

  await navigator.clipboard?.writeText(payload.text);
}
