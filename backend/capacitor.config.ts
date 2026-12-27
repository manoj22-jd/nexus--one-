import type { CapacitorConfig } from '@capacitor/cli'

const config: CapacitorConfig = {
  appId: 'com.nexusone.app',
  appName: 'Nexus One',
  webDir: 'dist',
  server: {
    androidScheme: 'https',
  },
}

export default config