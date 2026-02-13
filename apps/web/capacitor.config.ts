import type { CapacitorConfig } from '@capacitor/cli';

const config: CapacitorConfig = {
	appId: 'app.flowdesk.client',
	appName: 'FlowDesk',
	webDir: 'build',
	server: {
		androidScheme: 'https',
		iosScheme: 'https'
	},
	plugins: {
		SplashScreen: {
			launchShowDuration: 2000,
			launchAutoHide: true,
			backgroundColor: '#4f46e5',
			showSpinner: false,
			androidSplashResourceName: 'splash',
			iosSplashResourceName: 'Default'
		},
		StatusBar: {
			style: 'LIGHT',
			backgroundColor: '#4f46e5'
		},
		Keyboard: {
			resize: 'body',
			resizeOnFullScreen: true
		},
		PushNotifications: {
			presentationOptions: ['badge', 'sound', 'alert']
		}
	}
};

export default config;
