import { supabase } from '@/lib/supabase';
import type { MapPhotoMarker } from '@/types/database.types';

export interface MarkerFeatureProperties {
  photoId: string;
  memoryId: string;
  memoryTitle: string;
  memoryDate: string;
  locationName: string;
  thumbnailPath: string | null;
}

export function buildMarkersGeoJson(
  markers: MapPhotoMarker[],
): GeoJSON.FeatureCollection<GeoJSON.Point, MarkerFeatureProperties> {
  const features: GeoJSON.Feature<GeoJSON.Point, MarkerFeatureProperties>[] =
    [];

  for (const m of markers) {
    if (
      !Number.isFinite(m.latitude) ||
      !Number.isFinite(m.longitude) ||
      m.latitude < -90 ||
      m.latitude > 90 ||
      m.longitude < -180 ||
      m.longitude > 180
    ) {
      continue;
    }

    features.push({
      type: 'Feature',
      id: m.id,
      geometry: {
        type: 'Point',
        coordinates: [m.longitude, m.latitude],
      },
      properties: {
        photoId: m.id,
        memoryId: m.memory_id,
        memoryTitle: m.memory_title,
        memoryDate: m.memory_date,
        locationName: m.location_name ?? 'Pinned place',
        thumbnailPath: m.thumbnail_path,
      },
    });
  }

  return {
    type: 'FeatureCollection',
    features,
  };
}

export async function fetchMapPhotoMarkers(
  coupleId: string,
  year?: number | null,
): Promise<MapPhotoMarker[]> {
  let query = supabase
    .from('photos')
    .select(
      'id, memory_id, location_name, latitude, longitude, thumbnail_path, memories!inner(title, memory_date)',
    )
    .eq('couple_id', coupleId)
    .not('latitude', 'is', null)
    .not('longitude', 'is', null);

  if (year) {
    query = query
      .gte('memories.memory_date', `${year}-01-01`)
      .lte('memories.memory_date', `${year}-12-31`);
  }

  const { data, error } = await query;
  if (error) throw error;

  return (data ?? []).map((row) => {
    const mem = row.memories as unknown as {
      title: string;
      memory_date: string;
    };
    return {
      id: row.id as string,
      memory_id: row.memory_id as string,
      memory_title: mem?.title ?? 'Memory',
      memory_date: mem?.memory_date ?? '',
      location_name: row.location_name as string | null,
      latitude: Number(row.latitude),
      longitude: Number(row.longitude),
      thumbnail_path: row.thumbnail_path as string | null,
    };
  });
}
