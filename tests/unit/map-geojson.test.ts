import { buildMarkersGeoJson } from '@/features/map/map-service';

describe('buildMarkersGeoJson', () => {
  it('converts valid markers to GeoJSON points and skips invalid coordinates', () => {
    const geojson = buildMarkersGeoJson([
      {
        id: 'p1',
        memory_id: 'm1',
        memory_title: 'Bandung Trip',
        memory_date: '2026-12-10',
        location_name: 'Braga',
        latitude: -6.9175,
        longitude: 107.6191,
        thumbnail_path: 'c1/m1/p1_thumb.jpg',
      },
      {
        id: 'p2',
        memory_id: 'm2',
        memory_title: 'Invalid',
        memory_date: '2026-12-11',
        location_name: null,
        latitude: 999,
        longitude: 107,
        thumbnail_path: null,
      },
    ]);

    expect(geojson.type).toBe('FeatureCollection');
    expect(geojson.features).toHaveLength(1);
    expect(geojson.features[0].geometry.coordinates).toEqual([
      107.6191, -6.9175,
    ]);
    expect(geojson.features[0].properties.memoryId).toBe('m1');
  });
});
