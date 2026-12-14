import type { ConfigContext, ExpoConfig } from 'expo/config';

export default ({ config }: ConfigContext): ExpoConfig => ({
  ...config,
  name: 'Our Little World',
  slug: 'our-little-world',
  scheme: 'our-little-world',
  version: '1.0.0',
  orientation: 'portrait',
  icon: './assets/icon.png',
  userInterfaceStyle: 'light',
  ios: {
    supportsTablet: false,
    bundleIdentifier: 'com.ourlittleworld.app',
  },
  android: {
    package: 'com.ourlittleworld.app',
    adaptiveIcon: {
      backgroundColor: '#FAF6F0',
      foregroundImage: './assets/android-icon-foreground.png',
      backgroundImage: './assets/android-icon-background.png',
      monochromeImage: './assets/android-icon-monochrome.png',
    },
  },
  plugins: [
    'expo-router',
    '@maplibre/maplibre-react-native',
    'expo-secure-store',
    [
      'expo-image-picker',
      {
        photosPermission:
          'Allow Our Little World to select photos for your shared memories.',
      },
    ],
    [
      'expo-location',
      {
        locationWhenInUsePermission:
          'Allow Our Little World to tag where your memories were taken. You can also enter places manually.',
      },
    ],
  ],
  experiments: {
    typedRoutes: true,
  },
});
