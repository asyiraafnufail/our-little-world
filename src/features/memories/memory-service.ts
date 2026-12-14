import { formatMonthYearLabel, getYearMonthKey } from '@/lib/dates';
import { supabase } from '@/lib/supabase';
import {
  deletePhotoStorageObjects,
  getSignedPhotoUrls,
} from '@/features/photos/photo-service';
import type {
  Memory,
  MemoryWithPhotos,
  Photo,
  PhotoWithUrls,
} from '@/types/database.types';

export interface MemoryGroup {
  key: string;
  label: string;
  items: MemoryWithPhotos[];
}

export function groupMemoriesByYearMonth(
  memories: MemoryWithPhotos[],
): MemoryGroup[] {
  const sorted = [...memories].sort((a, b) =>
    b.memory_date.localeCompare(a.memory_date),
  );

  const groups = new Map<string, MemoryGroup>();
  for (const memory of sorted) {
    const key = getYearMonthKey(memory.memory_date);
    const existing = groups.get(key);
    if (existing) {
      existing.items.push(memory);
    } else {
      groups.set(key, {
        key,
        label: formatMonthYearLabel(memory.memory_date),
        items: [memory],
      });
    }
  }

  return Array.from(groups.values());
}

export async function fetchMemoriesPage(params: {
  coupleId: string;
  pageParam: number;
  pageSize?: number;
  year?: number | null;
}): Promise<{ items: MemoryWithPhotos[]; nextPage: number | null }> {
  const pageSize = params.pageSize ?? 20;
  const from = params.pageParam * pageSize;
  const to = from + pageSize - 1;

  let query = supabase
    .from('memories')
    .select('*, photos(*)')
    .eq('couple_id', params.coupleId)
    .order('memory_date', { ascending: false })
    .order('created_at', { ascending: false })
    .range(from, to);

  if (params.year) {
    query = query
      .gte('memory_date', `${params.year}-01-01`)
      .lte('memory_date', `${params.year}-12-31`);
  }

  const { data, error } = await query;
  if (error) {
    throw error;
  }

  const rows = (data ?? []) as (Memory & { photos: Photo[] })[];
  const thumbPaths = rows.flatMap((m) =>
    (m.photos ?? []).map((p) => p.thumbnail_path ?? p.storage_path),
  );
  const signedMap = await getSignedPhotoUrls(thumbPaths);

  const items: MemoryWithPhotos[] = rows.map((row) => ({
    id: row.id,
    couple_id: row.couple_id,
    title: row.title,
    description: row.description,
    memory_date: row.memory_date,
    created_by: row.created_by,
    created_at: row.created_at,
    updated_at: row.updated_at,
    albumIds: [],
    photos: (row.photos ?? []).map((p) => {
      const thumbKey = p.thumbnail_path ?? p.storage_path;
      return {
        ...p,
        thumbUrl: signedMap[thumbKey],
      };
    }),
  }));

  return {
    items,
    nextPage: rows.length === pageSize ? params.pageParam + 1 : null,
  };
}

export async function fetchMemoryDetail(
  memoryId: string,
): Promise<MemoryWithPhotos | null> {
  const [memRes, albumRes] = await Promise.all([
    supabase
      .from('memories')
      .select('*, photos(*)')
      .eq('id', memoryId)
      .maybeSingle(),
    supabase
      .from('album_memories')
      .select('album_id')
      .eq('memory_id', memoryId),
  ]);

  if (memRes.error) throw memRes.error;
  if (albumRes.error) throw albumRes.error;
  if (!memRes.data) return null;

  const row = memRes.data as Memory & { photos: Photo[] };
  const allPaths = (row.photos ?? []).flatMap((p) => [
    p.storage_path,
    p.thumbnail_path,
  ]);
  const signedMap = await getSignedPhotoUrls(allPaths);

  const photos: PhotoWithUrls[] = (row.photos ?? []).map((p) => ({
    ...p,
    displayUrl: signedMap[p.storage_path],
    thumbUrl: signedMap[p.thumbnail_path ?? p.storage_path],
  }));

  return {
    id: row.id,
    couple_id: row.couple_id,
    title: row.title,
    description: row.description,
    memory_date: row.memory_date,
    created_by: row.created_by,
    created_at: row.created_at,
    updated_at: row.updated_at,
    photos,
    albumIds: (albumRes.data ?? []).map((a) => a.album_id as string),
  };
}

export async function createMemoryRecord(params: {
  coupleId: string;
  userId: string;
  title: string;
  description: string | null;
  memoryDate: string;
  albumIds: string[];
}): Promise<Memory> {
  const { data, error } = await supabase
    .from('memories')
    .insert({
      couple_id: params.coupleId,
      created_by: params.userId,
      title: params.title,
      description: params.description,
      memory_date: params.memoryDate,
    })
    .select('*')
    .single();

  if (error) throw error;
  const memory = data as Memory;

  if (params.albumIds.length > 0) {
    const links = params.albumIds.map((albumId) => ({
      album_id: albumId,
      memory_id: memory.id,
    }));
    const { error: linkErr } = await supabase
      .from('album_memories')
      .insert(links);
    if (linkErr) throw linkErr;
  }

  return memory;
}

export async function insertPhotoRecord(params: {
  id: string;
  memoryId: string;
  coupleId: string;
  storagePath: string;
  thumbnailPath: string;
  mimeType: string;
  width: number;
  height: number;
  fileSizeBytes: number;
  caption: string | null;
  locationName: string | null;
  latitude: number | null;
  longitude: number | null;
  takenAt: string | null;
}): Promise<Photo> {
  const { data, error } = await supabase
    .from('photos')
    .insert({
      id: params.id,
      memory_id: params.memoryId,
      couple_id: params.coupleId,
      storage_path: params.storagePath,
      thumbnail_path: params.thumbnailPath,
      mime_type: params.mimeType,
      width: params.width,
      height: params.height,
      file_size_bytes: params.fileSizeBytes,
      caption: params.caption,
      location_name: params.locationName,
      latitude: params.latitude,
      longitude: params.longitude,
      taken_at: params.takenAt,
    })
    .select('*')
    .single();

  if (error) throw error;
  return data as Photo;
}

export async function updateMemory(
  memoryId: string,
  patch: {
    title: string;
    description: string | null;
    memoryDate: string;
    albumIds: string[];
  },
): Promise<void> {
  const { error } = await supabase
    .from('memories')
    .update({
      title: patch.title,
      description: patch.description,
      memory_date: patch.memoryDate,
    })
    .eq('id', memoryId);

  if (error) throw error;

  const { error: delErr } = await supabase
    .from('album_memories')
    .delete()
    .eq('memory_id', memoryId);
  if (delErr) throw delErr;

  if (patch.albumIds.length > 0) {
    const { error: insErr } = await supabase.from('album_memories').insert(
      patch.albumIds.map((albumId) => ({
        album_id: albumId,
        memory_id: memoryId,
      })),
    );
    if (insErr) throw insErr;
  }
}

export async function updatePhotoMetadata(
  photoId: string,
  patch: {
    caption?: string | null;
    location_name?: string | null;
    latitude?: number | null;
    longitude?: number | null;
  },
): Promise<void> {
  const { error } = await supabase
    .from('photos')
    .update(patch)
    .eq('id', photoId);

  if (error) throw error;
}

export async function deletePhoto(photo: Photo): Promise<void> {
  const { error } = await supabase.from('photos').delete().eq('id', photo.id);
  if (error) throw error;
  await deletePhotoStorageObjects([photo.storage_path, photo.thumbnail_path]);
}

export async function deleteMemory(memoryId: string): Promise<void> {
  const { data: photos, error: fetchErr } = await supabase
    .from('photos')
    .select('storage_path, thumbnail_path')
    .eq('memory_id', memoryId);

  if (fetchErr) throw fetchErr;

  const { error } = await supabase.from('memories').delete().eq('id', memoryId);
  if (error) throw error;

  const paths = (photos ?? []).flatMap((p) => [
    p.storage_path as string,
    p.thumbnail_path as string | null,
  ]);
  await deletePhotoStorageObjects(paths);
}
