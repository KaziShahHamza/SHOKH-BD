// Admin product media manager supporting Cloudinary upload, HTTPS image URLs, and YouTube URLs.
// Validates URLs and YouTube IDs via @shokh/shared before adding to product media list.

'use client';

import {
  extractYouTubeVideoId,
  safeHttpsUrlSchema,
  type ProductMedia,
} from '@shokh/shared';
import { ImagePlus, Upload, Youtube } from 'lucide-react';
import { useState, type ChangeEvent } from 'react';
import { api, ApiError } from '@/lib/api';
import { compressImageForUpload } from '@/lib/image-compression';
import { MediaGridItem } from './MediaGridItem';

// --- Types ---

interface CloudinarySignatureResponse {
  cloudName: string;
  apiKey: string;
  timestamp: number;
  folder: string;
  signature: string;
}

interface MediaManagerProps {
  media: ProductMedia[];
  onChange: (nextMedia: ProductMedia[]) => void;
}

// --- Component ---

export function MediaManager({ media, onChange }: MediaManagerProps) {
  const [imageUrlInput, setImageUrlInput] = useState('');
  const [youtubeUrlInput, setYoutubeUrlInput] = useState('');
  const [mediaError, setMediaError] = useState('');
  const [isUploading, setIsUploading] = useState(false);

  const normalizeOrder = (items: ProductMedia[]): ProductMedia[] =>
    items.map((item, idx) => ({ ...item, sortOrder: idx }));

  const handleSetPrimary = (targetId: string) => {
    onChange(
      media.map((item) => ({
        ...item,
        isPrimary: item.id === targetId,
      })),
    );
  };

  const handleMove = (index: number, direction: -1 | 1) => {
    const target = index + direction;
    if (target < 0 || target >= media.length) {
      return;
    }
    const copy = [...media];
    const [removed] = copy.splice(index, 1);
    if (!removed) {
      return;
    }
    copy.splice(target, 0, removed);
    onChange(normalizeOrder(copy));
  };

  const handleRemove = (targetId: string) => {
    const filtered = media.filter((item) => item.id !== targetId);
    if (filtered.length > 0 && !filtered.some((item) => item.isPrimary)) {
      const firstImage = filtered.find((item) => item.type === 'IMAGE');
      if (firstImage) {
        firstImage.isPrimary = true;
      }
    }
    onChange(normalizeOrder(filtered));
  };

  const handleAddExternalImage = () => {
    setMediaError('');
    const parsed = safeHttpsUrlSchema.safeParse(imageUrlInput.trim());
    if (!parsed.success) {
      setMediaError('Enter a valid HTTPS image URL.');
      return;
    }
    const newItem: ProductMedia = {
      id: `ext-${Date.now()}`,
      type: 'IMAGE',
      source: 'EXTERNAL_URL',
      url: parsed.data,
      isPrimary: media.every((m) => m.type !== 'IMAGE'),
      sortOrder: media.length,
    };
    onChange([...media, newItem]);
    setImageUrlInput('');
  };

  const handleAddYouTube = () => {
    setMediaError('');
    const videoId = extractYouTubeVideoId(youtubeUrlInput);
    if (!videoId) {
      setMediaError(
        'Enter a valid HTTPS YouTube URL (youtube.com/watch?v=... or youtu.be/...).',
      );
      return;
    }
    const newItem: ProductMedia = {
      id: `yt-${Date.now()}`,
      type: 'YOUTUBE_VIDEO',
      source: 'YOUTUBE',
      url: youtubeUrlInput.trim(),
      youtubeId: videoId,
      isPrimary: false,
      sortOrder: media.length,
    };
    onChange([...media, newItem]);
    setYoutubeUrlInput('');
  };

  const handleCloudinaryUpload = async (
    event: ChangeEvent<HTMLInputElement>,
  ) => {
    const file = event.target.files?.[0];
    if (!file) {
      return;
    }
    setMediaError('');
    setIsUploading(true);

    try {
      const uploadFile = await compressImageForUpload(file);
      const sig = await api.post<CloudinarySignatureResponse>(
        '/admin/media/cloudinary-signature',
        { folder: 'shokh/products' },
      );

      const formData = new FormData();
      formData.append('file', uploadFile);
      formData.append('api_key', sig.apiKey);
      formData.append('timestamp', String(sig.timestamp));
      formData.append('folder', sig.folder);
      formData.append('signature', sig.signature);

      const uploadRes = await fetch(
        `https://api.cloudinary.com/v1_1/${sig.cloudName}/auto/upload`,
        { method: 'POST', body: formData },
      );

      if (!uploadRes.ok) {
        throw new Error('Cloudinary upload failed');
      }

      const uploaded = (await uploadRes.json()) as {
        secure_url: string;
        public_id: string;
        resource_type: string;
      };

      const isVideo = uploaded.resource_type === 'video';
      const newItem: ProductMedia = {
        id: `cld-${Date.now()}`,
        type: isVideo ? 'VIDEO_URL' : 'IMAGE',
        source: 'CLOUDINARY',
        url: uploaded.secure_url,
        publicId: uploaded.public_id,
        isPrimary: !isVideo && media.every((m) => m.type !== 'IMAGE'),
        sortOrder: media.length,
      };
      onChange([...media, newItem]);
    } catch (error) {
      if (error instanceof ApiError) {
        setMediaError(error.message);
      } else {
        setMediaError(
          'Cloudinary upload failed. You can still add direct HTTPS image URLs.',
        );
      }
    } finally {
      setIsUploading(false);
      event.target.value = '';
    }
  };

  return (
    <div className="space-y-4 rounded-xs border border-border-subtle bg-bg-card p-5 sm:p-6">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h2 className="text-base font-medium text-text-primary">
            Product Media (Images &amp; YouTube Video)
          </h2>
          <p className="text-xs text-text-secondary">
            Upload to Cloudinary, paste an HTTPS image URL, or attach a YouTube
            lookbook video.
          </p>
        </div>

        <label className="inline-flex h-9 cursor-pointer items-center gap-2 rounded-xs bg-accent-primary px-4 text-xs font-medium text-text-inverse hover:bg-accent-primaryHover">
          <Upload className="h-3.5 w-3.5" />
          <span>{isUploading ? 'Uploading...' : 'Upload Cloudinary'}</span>
          <input
            type="file"
            accept="image/*,video/*"
            disabled={isUploading}
            onChange={handleCloudinaryUpload}
            className="sr-only"
          />
        </label>
      </div>

      {/* URL & YouTube Inputs */}
      <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
        <div className="flex gap-2">
          <input
            type="url"
            value={imageUrlInput}
            onChange={(e) => setImageUrlInput(e.target.value)}
            placeholder="https://images.unsplash.com/..."
            aria-label="Direct HTTPS image URL"
            className="h-10 flex-1 rounded-xs border border-border-strong bg-bg-card px-3 text-xs focus:border-border-focus focus:outline-none"
          />
          <button
            type="button"
            onClick={handleAddExternalImage}
            className="inline-flex h-10 items-center gap-1.5 rounded-xs border border-border-strong bg-bg-primary px-3 text-xs font-medium text-text-primary hover:bg-bg-surface"
          >
            <ImagePlus className="h-3.5 w-3.5" />
            <span>Add Image</span>
          </button>
        </div>

        <div className="flex gap-2">
          <input
            type="url"
            value={youtubeUrlInput}
            onChange={(e) => setYoutubeUrlInput(e.target.value)}
            placeholder="https://www.youtube.com/watch?v=..."
            aria-label="YouTube video URL"
            className="h-10 flex-1 rounded-xs border border-border-strong bg-bg-card px-3 text-xs focus:border-border-focus focus:outline-none"
          />
          <button
            type="button"
            onClick={handleAddYouTube}
            className="inline-flex h-10 items-center gap-1.5 rounded-xs border border-border-strong bg-bg-primary px-3 text-xs font-medium text-text-primary hover:bg-bg-surface"
          >
            <Youtube className="h-3.5 w-3.5" />
            <span>Add Video</span>
          </button>
        </div>
      </div>

      {mediaError && (
        <p className="text-xs font-medium text-semantic-danger">{mediaError}</p>
      )}

      {/* Media List */}
      {media.length > 0 && (
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
          {media.map((item, idx) => (
            <MediaGridItem
              key={item.id}
              item={item}
              index={idx}
              totalCount={media.length}
              onSetPrimary={handleSetPrimary}
              onMove={handleMove}
              onRemove={handleRemove}
            />
          ))}
        </div>
      )}
    </div>
  );
}
