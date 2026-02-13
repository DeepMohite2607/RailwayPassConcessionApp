import 'react-native-gesture-handler'
import React from 'react'
import { StatusBar } from 'react-native'
import { Provider as PaperProvider } from 'react-native-paper'
import AppNavigator from './src/navigation/AppNavigator'
import { theme } from './src/constants/theme'

import { SafeAreaProvider } from 'react-native-safe-area-context'
import { MaterialCommunityIcons } from '@expo/vector-icons'

export default function App() {
  return (
    <SafeAreaProvider>
      <StatusBar barStyle="light-content" />
      <PaperProvider
        theme={theme}
        settings={{
          icon: (props: any) => {
            const { pointerEvents, style, ...rest } = props;
            return <MaterialCommunityIcons {...rest} style={[style, pointerEvents ? { pointerEvents } as any : {}]} />;
          },
        }}
      >
        <AppNavigator />
      </PaperProvider>
    </SafeAreaProvider>
  )
}

