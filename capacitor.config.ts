import type { CapacitorConfig } from '@capacitor/cli';

const config: CapacitorConfig = {
  appId: 'dk.fenerhotspur.holte',
  appName: 'Holte',
  webDir: 'dist',
  android: { allowMixedContent: false },
  plugins: {
    // Native HTTP lets the app download free books (Project Gutenberg) without browser CORS limits.
    CapacitorHttp: { enabled: true },
  },
};

export default config;
