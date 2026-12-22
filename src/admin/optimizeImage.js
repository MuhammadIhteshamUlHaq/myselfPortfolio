/**
 * Downscale large photos/screenshots in the browser before upload, so visitors
 * don't download multi-megabyte originals. SVG, GIF, ICO and PDF pass through.
 */
const MAX_EDGE = 2000;
const KEEP_BELOW = 350 * 1024;

const extensionOf = (file) =>
  (file.name.split('.').pop() || file.type.split('/').pop() || 'bin').toLowerCase().replace(/[^a-z0-9]/g, '');

export async function optimizeImage(file) {
  const original = { blob: file, extension: extensionOf(file) };
  if (!/^image\/(jpeg|png|webp)$/.test(file.type) || typeof createImageBitmap !== 'function') return original;
  try {
    const bitmap = await createImageBitmap(file, { imageOrientation: 'from-image' });
    const scale = Math.min(1, MAX_EDGE / Math.max(bitmap.width, bitmap.height));
    if (scale === 1 && file.size <= KEEP_BELOW) return original;
    const canvas = document.createElement('canvas');
    canvas.width = Math.round(bitmap.width * scale);
    canvas.height = Math.round(bitmap.height * scale);
    canvas.getContext('2d').drawImage(bitmap, 0, 0, canvas.width, canvas.height);
    bitmap.close?.();
    const blob = await new Promise((resolve) => canvas.toBlob(resolve, 'image/webp', 0.86));
    if (!blob || blob.type !== 'image/webp' || blob.size >= file.size) return original;
    return { blob, extension: 'webp' };
  } catch {
    return original;
  }
}
