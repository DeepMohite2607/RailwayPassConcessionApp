import { registerRootComponent } from 'expo';

import App from './App';

// registerRootComponent calls AppRegistry.registerComponent('main', () => App);
// It also ensures that whether you load the app in Expo Go or in a native build,
// the environment is set up appropriately
registerRootComponent(App);

import { Platform } from 'react-native';

if (Platform.OS === 'web') {
    const style = document.createElement('style');
    style.textContent = `
    html, body, #root {
      height: 100%;
      height: 100vh;
      width: 100%;
    }
    #root {
      display: flex;
      flex-direction: column;
    }
  `;
    document.head.appendChild(style);
}
