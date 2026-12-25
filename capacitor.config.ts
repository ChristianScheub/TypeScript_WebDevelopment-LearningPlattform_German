import type { CapacitorConfig } from '@capacitor/cli';

const config: CapacitorConfig = {
  appId: 'de.scheub.webentwicklung',
  appName: 'Webentwicklung lernen',
  webDir: 'build',
  plugins: {
    // The app has a light design only: keep the icons of the system bars dark,
    // also when the phone uses dark mode.
    SystemBars: {
      style: 'LIGHT',
    },
  },
};

export default config;
