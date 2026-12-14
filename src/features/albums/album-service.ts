import { supabase } from '@/lib/supabase';
import { getSignedPhotoUrls } from '@/features/photos/photo-service';
import type {
  Album,
  AlbumWithMeta,
  Memory,
  MemoryWithPhotos,
  Photo,
} from '@/types/database.types';

export const ALBUM_STARTER_IDEAS = [
  'Our Firsts',
  'Weekend Getaways',
  'Birthday Memories',
  'Food Adventures',
  'Random Little Moments',
] as const;

export async function fetchAlbums(coupleId: string): Promise<AlbumWithMeta[]> {
  const { data: albums, error } = await supabase
    .from('albums')
    .select('*, album_memories(memory_id)')
    .eq('couple_id', coupleId)
    .order('created_at', { ascending: false });

  if (error) throw error;

  const rows = (albums ?? []) as (Album & {
    album_memories: { memory_id: string }[];
  })[];

  const coverIds = rows
    .map((a) => a.cover_photo_id)
    .filter((id): id is string => Boolean(id));

  const coverPathByPhotoId: Record<string, string> = {};
  if (coverIds.length > 0) {
    const { data: photos, error: photoErr } = await supabase
      .from('photos')
      .select('id, thumbnail_path, storage_path')
      .in('id', coverIds);
    if (photoErr) throw photoErr;

    for (const p of photos ?? []) {
      coverPathByPhotoId[p.id as string] =
        (p.thumbnail_path as string | null) ?? (p.storage_path as string);
    }
  }

  const signedMap = await getSignedPhotoUrls(Object.values(coverPathByPhotoId));

  return rows.map((row) => {
    const coverPath = row.cover_photo_id
      ? coverPathByPhotoId[row.cover_photo_id]
      : undefined;
    return {
      id: row.id,
      couple_id: row.couple_id,
      title: row.title,
      description: row.description,
      cover_photo_id: row.cover_photo_id,
      created_by: row.created_by,
      created_at: row.created_at,
      updated_at: row.updated_at,
      memoryCount: row.album_memories?.length ?? 0,
      coverThumbUrl: coverPath ? signedMap[coverPath] : undefined,
    };
  });
}

export async function fetchAlbumDetail(albumId: string): Promise<{
  album: Album;
  memories: MemoryWithPhotos[];
} | null> {
  const { data: album, error } = await supabase
    .from('albums')
    .select('*')
    .eq('id', albumId)
    .maybeSingle();

  if (error) throw error;
  if (!album) return null;

  const { data: links, error: linkErr } = await supabase
    .from('album_memories')
    .select('memory_id')
    .eq('album_id', albumId);

  if (linkErr) throw linkErr;

  const memoryIds = (links ?? []).map((l) => l.memory_id as string);
  if (memoryIds.length === 0) {
    return { album: album as Album, memories: [] };
  }

  const { data: memRows, error: memErr } = await supabase
    .from('memories')
    .select('*, photos(*)')
    .in('id', memoryIds)
    .order('memory_date', { ascending: false });

  if (memErr) throw memErr;

  const rows = (memRows ?? []) as (Memory & { photos: Photo[] })[];
  const thumbPaths = rows.flatMap((m) =>
    (m.photos ?? []).map((p) => p.thumbnail_path ?? p.storage_path),
  );
  const signedMap = await getSignedPhotoUrls(thumbPaths);

  const memories: MemoryWithPhotos[] = rows.map((row) => ({
    id: row.id,
    couple_id: row.couple_id,
    title: row.title,
    description: row.description,
    memory_date: row.memory_date,
    created_by: row.created_by,
    created_at: row.created_at,
    updated_at: row.updated_at,
    albumIds: [albumId],
    photos: (row.photos ?? []).map((p) => {
      const key = p.thumbnail_path ?? p.storage_path;
      return { ...p, thumbUrl: signedMap[key] };
    }),
  }));

  return { album: album as Album, memories };
}

export async function createAlbum(params: {
  coupleId: string;
  userId: string;
  title: string;
  description: string | null;
}): Promise<Album> {
  const { data, error } = await supabase
    .from('albums')
    .insert({
      couple_id: params.coupleId,
      created_by: params.userId,
      title: params.title,
      description: params.description,
    })
    .select('*')
    .single();

  if (error) throw error;
  return data as Album;
}

export async function updateAlbum(
  albumId: string,
  patch: { title?: string; description?: string | null; cover_photo_id?: string | null },
): Promise<void> {
  const { error } = await supabase
    .from('albums')
    .update(patch)
    .eq('id', albumId);

  if (error) throw error;
}

export async function deleteAlbum(albumId: string): Promise<void> {
  const { error } = await supabase.from('albums').delete().eq('id', albumId);
  if (error) throw error;
}
