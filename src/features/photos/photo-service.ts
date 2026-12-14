import { supabase } from '@/lib/supabase';

const BUCKET = 'memory-photos';

export function buildPhotoStoragePaths(
  coupleId: string,
  memoryId: string,
  photoId: string,
): { storagePath: string; thumbnailPath: string } {
  return {
    storagePath: `${coupleId}/${memoryId}/${photoId}.jpg`,
    thumbnailPath: `${coupleId}/${memoryId}/${photoId}_thumb.jpg`,
  };
}

async function uriToArrayBuffer(uri: string): Promise<ArrayBuffer> {
  const response = await fetch(uri);
  return response.arrayBuffer();
}

export async function uploadCompressedPhoto(params: {
  coupleId: string;
  memoryId: string;
  photoId: string;
  displayUri: string;
  thumbnailUri: string;
}): Promise<{ storagePath: string; thumbnailPath: string }> {
  const { storagePath, thumbnailPath } = buildPhotoStoragePaths(
    params.coupleId,
    params.memoryId,
    params.photoId,
  );

  const [displayBuffer, thumbBuffer] = await Promise.all([
    uriToArrayBuffer(params.displayUri),
    uriToArrayBuffer(params.thumbnailUri),
  ]);

  const [displayRes, thumbRes] = await Promise.all([
    supabase.storage.from(BUCKET).upload(storagePath, displayBuffer, {
      contentType: 'image/jpeg',
      upsert: true,
    }),
    supabase.storage.from(BUCKET).upload(thumbnailPath, thumbBuffer, {
      contentType: 'image/jpeg',
      upsert: true,
    }),
  ]);

  if (displayRes.error) {
    throw displayRes.error;
  }
  if (thumbRes.error) {
    throw thumbRes.error;
  }

  return { storagePath, thumbnailPath };
}

export async function getSignedPhotoUrls(
  paths: (string | null | undefined)[],
  expiresIn = 3600,
): Promise<Record<string, string>> {
  const uniquePaths = Array.from(
    new Set(paths.filter((p): p is string => Boolean(p && p.trim() !== ''))),
  );

  if (uniquePaths.length === 0) {
    return {};
  }

  const { data, error } = await supabase.storage
    .from(BUCKET)
    .createSignedUrls(uniquePaths, expiresIn);

  if (error) {
    throw error;
  }

  const map: Record<string, string> = {};
  for (const item of data ?? []) {
    if (item.path && item.signedUrl) {
      map[item.path] = item.signedUrl;
    }
  }
  return map;
}

export async function deletePhotoStorageObjects(
  paths: (string | null | undefined)[],
): Promise<void> {
  const validPaths = Array.from(
    new Set(paths.filter((p): p is string => Boolean(p && p.trim() !== ''))),
  );

  if (validPaths.length === 0) {
    return;
  }

  const { error } = await supabase.storage.from(BUCKET).remove(validPaths);
  if (error) {
    throw error;
  }
}
