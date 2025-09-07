// Polyfills for AWS SDK and crypto support
import 'react-native-get-random-values';

// Set up global polyfills
import { Buffer } from '@craftzdog/react-native-buffer';
global.Buffer = Buffer;

import { registerRootComponent } from 'expo';

import App from './App.web';

// registerRootComponent calls AppRegistry.registerComponent('main', () => App);
// It also ensures that whether you load the app in Expo Go or in a native build,
// the environment is set up appropriately
registerRootComponent(App);
