import { File } from 'expo-file-system';
import * as ImageManipulator from 'expo-image-manipulator';

export const IMAGE_COMPRESSION_CONFIG = {
  display: {
    maxDimension: 1440,
    quality: 0.72,
    format: 'jpeg' as const,
  },
  thumbnail: {
    maxDimension: 360,
    quality: 0.65,
    format: 'jpeg' as const,
  },
} as const;

export interface ProcessedImageAsset {
  uri: string;
  width: number;
  height: number;
  fileSizeBytes: number;
  mimeType: 'image/jpeg';
}

export interface CompressedPhotoPair {
  display: ProcessedImageAsset;
  thumbnail: ProcessedImageAsset;
}

/**
 * Computes target dimensions so the longest edge does not exceed maxDimension,
 * never upscaling images that are already smaller.
 */
export function computeTargetDimensions(
  width: number,
  height: number,
  maxDimension: number,
): { width: number; height: number } {
  if (width <= 0 || height <= 0 || maxDimension <= 0) {
    return { width: Math.max(0, width), height: Math.max(0, height) };
  }

  const longest = Math.max(width, height);
  if (longest <= maxDimension) {
    return { width, height };
  }

  const scale = maxDimension / longest;
  return {
    width: Math.round(width * scale),
    height: Math.round(height * scale),
  };
}

function getFileSizeBytes(uri: string): number {
  try {
    const file = new File(uri);
    return typeof file.size === 'number' ? file.size : 0;
  } catch {
    return 0;
  }
}

async function renderVariant(
  uri: string,
  target: { width: number; height: number },
  quality: number,
): Promise<ProcessedImageAsset> {
  const result = await ImageManipulator.manipulateAsync(
    uri,
    [{ resize: { width: target.width, height: target.height } }],
    {
      compress: quality,
      format: ImageManipulator.SaveFormat.JPEG,
    },
  );

  return {
    uri: result.uri,
    width: result.width,
    height: result.height,
    fileSizeBytes: getFileSizeBytes(result.uri),
    mimeType: 'image/jpeg',
  };
}

/**
 * Compresses a selected photo into an extra-lightweight cloud display copy
 * (max 1440px, JPEG 0.72) and a thumbnail (max 360px, JPEG 0.65).
 */
export async function compressPhotoForCloud(
  uri: string,
  originalWidth: number,
  originalHeight: number,
): Promise<CompressedPhotoPair> {
  const displayTarget = computeTargetDimensions(
    originalWidth,
    originalHeight,
    IMAGE_COMPRESSION_CONFIG.display.maxDimension,
  );
  const thumbTarget = computeTargetDimensions(
    originalWidth,
    originalHeight,
    IMAGE_COMPRESSION_CONFIG.thumbnail.maxDimension,
  );

  const [display, thumbnail] = await Promise.all([
    renderVariant(uri, displayTarget, IMAGE_COMPRESSION_CONFIG.display.quality),
    renderVariant(uri, thumbTarget, IMAGE_COMPRESSION_CONFIG.thumbnail.quality),
  ]);

  return { display, thumbnail };
}
