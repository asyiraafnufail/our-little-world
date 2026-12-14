export interface Couple {
  id: string;
  name: string | null;
  relationship_start_date: string | null;
  created_by: string;
  created_at: string;
}

export interface Profile {
  id: string;
  couple_id: string | null;
  display_name: string;
  avatar_path: string | null;
  created_at: string;
  updated_at: string;
}

export interface CoupleInvitation {
  id: string;
  couple_id: string;
  token_hash: string;
  created_by: string;
  expires_at: string;
  used_at: string | null;
  used_by: string | null;
  created_at: string;
}

export interface Memory {
  id: string;
  couple_id: string;
  title: string;
  description: string | null;
  memory_date: string;
  created_by: string;
  created_at: string;
  updated_at: string;
}

export interface Photo {
  id: string;
  memory_id: string;
  couple_id: string;
  storage_path: string;
  thumbnail_path: string | null;
  mime_type: string;
  width: number | null;
  height: number | null;
  file_size_bytes: number | null;
  caption: string | null;
  location_name: string | null;
  latitude: number | null;
  longitude: number | null;
  taken_at: string | null;
  created_at: string;
}

export interface Album {
  id: string;
  couple_id: string;
  title: string;
  description: string | null;
  cover_photo_id: string | null;
  created_by: string;
  created_at: string;
  updated_at: string;
}

export interface AlbumMemory {
  album_id: string;
  memory_id: string;
  created_at: string;
}

export interface SpecialDate {
  id: string;
  couple_id: string;
  title: string;
  event_date: string;
  repeat_yearly: boolean;
  created_by: string;
  created_at: string;
  updated_at: string;
}

export interface PhotoWithUrls extends Photo {
  displayUrl?: string;
  thumbUrl?: string;
}

export interface MemoryWithPhotos extends Memory {
  photos: PhotoWithUrls[];
  albumIds: string[];
}

export interface AlbumWithMeta extends Album {
  memoryCount: number;
  coverThumbUrl?: string;
}

export interface MapPhotoMarker {
  id: string;
  memory_id: string;
  memory_title: string;
  memory_date: string;
  location_name: string | null;
  latitude: number;
  longitude: number;
  thumbnail_path: string | null;
}
