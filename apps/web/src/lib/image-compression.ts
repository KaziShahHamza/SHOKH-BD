// Client-side image resizing and compression helper for admin Cloudinary uploads.
// Scales raster images down to a max 1600px edge at 85% quality (WebP/JPEG).

// --- Constants ---

const DEFAULT_MAX_DIMENSION = 1600;
const DEFAULT_QUALITY = 0.85;
const SKIP_IMAGE_TYPES = new Set(['image/gif', 'image/svg+xml']);

export interface ImageCompressionOptions {
  maxDimension?: number;
  quality?: number;
}

// --- Helpers ---

function loadImageElement(file: File): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const objectUrl = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => {
      URL.revokeObjectURL(objectUrl);
      resolve(img);
    };
    img.onerror = () => {
      URL.revokeObjectURL(objectUrl);
      reject(new Error('Failed to decode image'));
    };
    img.src = objectUrl;
  });
}

function canvasToBlob(
  canvas: HTMLCanvasElement,
  mimeType: string,
  quality: number,
): Promise<Blob | null> {
  return new Promise((resolve) => {
    canvas.toBlob((blob) => resolve(blob), mimeType, quality);
  });
}

function buildCompressedName(originalName: string, mimeType: string): string {
  const ext = mimeType === 'image/webp' ? '.webp' : '.jpg';
  const base = originalName.replace(/\.[^/.]+$/, '') || 'upload';
  return `${base}${ext}`;
}

// --- Main Compression Utility ---

export async function compressImageForUpload(
  file: File,
  options: ImageCompressionOptions = {},
): Promise<File> {
  if (!file.type.startsWith('image/') || SKIP_IMAGE_TYPES.has(file.type)) {
    return file;
  }

  const maxDimension = options.maxDimension ?? DEFAULT_MAX_DIMENSION;
  const quality = options.quality ?? DEFAULT_QUALITY;

  let bitmap: ImageBitmap | null = null;
  try {
    let source: CanvasImageSource;
    let width: number;
    let height: number;

    if (typeof createImageBitmap === 'function') {
      bitmap = await createImageBitmap(file);
      source = bitmap;
      width = bitmap.width;
      height = bitmap.height;
    } else {
      const img = await loadImageElement(file);
      source = img;
      width = img.naturalWidth || img.width;
      height = img.naturalHeight || img.height;
    }

    if (width <= 0 || height <= 0) {
      return file;
    }

    const longestEdge = Math.max(width, height);
    const scale = longestEdge > maxDimension ? maxDimension / longestEdge : 1;
    const targetWidth = Math.max(1, Math.round(width * scale));
    const targetHeight = Math.max(1, Math.round(height * scale));

    const canvas = document.createElement('canvas');
    canvas.width = targetWidth;
    canvas.height = targetHeight;

    const ctx = canvas.getContext('2d');
    if (!ctx) {
      return file;
    }

    ctx.imageSmoothingEnabled = true;
    ctx.imageSmoothingQuality = 'high';
    ctx.drawImage(source, 0, 0, targetWidth, targetHeight);

    const webpBlob = await canvasToBlob(canvas, 'image/webp', quality);
    const blob =
      webpBlob && webpBlob.type === 'image/webp'
        ? webpBlob
        : await canvasToBlob(canvas, 'image/jpeg', quality);

    if (!blob || blob.size >= file.size) {
      return file;
    }

    const nextName = buildCompressedName(file.name, blob.type);
    return new File([blob], nextName, {
      type: blob.type,
      lastModified: Date.now(),
    });
  } catch {
    return file;
  } finally {
    bitmap?.close();
  }
}
