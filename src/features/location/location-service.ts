import * as Location from 'expo-location';

export type GpsCaptureResult =
  | {
      status: 'granted';
      latitude: number;
      longitude: number;
      locationName: string;
    }
  | { status: 'denied' }
  | { status: 'error'; message: string };

export async function captureCurrentGpsLocation(): Promise<GpsCaptureResult> {
  try {
    const { status } = await Location.requestForegroundPermissionsAsync();
    if (status !== 'granted') {
      return { status: 'denied' };
    }

    const position = await Location.getCurrentPositionAsync({
      accuracy: Location.Accuracy.Balanced,
    });

    const { latitude, longitude } = position.coords;
    let locationName = `${latitude.toFixed(4)}, ${longitude.toFixed(4)}`;

    try {
      const places = await Location.reverseGeocodeAsync({
        latitude,
        longitude,
      });
      if (places.length > 0) {
        const place = places[0];
        const parts = [
          place.name || place.street,
          place.city || place.subregion,
          place.region,
        ].filter(Boolean);
        if (parts.length > 0) {
          locationName = parts.slice(0, 2).join(', ');
        }
      }
    } catch {
      // Keep coordinate fallback if reverse geocoding is unavailable
    }

    return {
      status: 'granted',
      latitude,
      longitude,
      locationName,
    };
  } catch (err) {
    return {
      status: 'error',
      message:
        err instanceof Error ? err.message : 'Unable to read GPS location.',
    };
  }
}
