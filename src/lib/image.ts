/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

// Resize an uploaded image to a small square JPEG data URL, in the browser.
// We store this string on the profile (Firestore) instead of uploading to
// Storage, so it works without student write access to Storage.
export function fileToAvatarDataUrl(file: File, size = 256): Promise<string> {
  return new Promise((resolve, reject) => {
    const url = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => {
      URL.revokeObjectURL(url);
      const canvas = document.createElement('canvas');
      canvas.width = size;
      canvas.height = size;
      const ctx = canvas.getContext('2d');
      if (!ctx) return reject(new Error('no canvas'));
      // Cover-crop to a centred square.
      const scale = Math.max(size / img.width, size / img.height);
      const w = img.width * scale;
      const h = img.height * scale;
      ctx.drawImage(img, (size - w) / 2, (size - h) / 2, w, h);
      resolve(canvas.toDataURL('image/jpeg', 0.82));
    };
    img.onerror = () => { URL.revokeObjectURL(url); reject(new Error('bad image')); };
    img.src = url;
  });
}

// Best thumbnail for a YouTube video, from an id or a watch/share URL.
export function youtubeThumb(videoId?: string, url?: string): string | undefined {
  let id = videoId;
  if (!id && url) {
    const m = url.match(/(?:v=|youtu\.be\/|embed\/)([A-Za-z0-9_-]{11})/);
    if (m) id = m[1];
  }
  return id ? `https://img.youtube.com/vi/${id}/hqdefault.jpg` : undefined;
}
