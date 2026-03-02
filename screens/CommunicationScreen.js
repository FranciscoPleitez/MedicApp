import React from 'react';
import { StyleSheet, View } from 'react-native';
import { WebView } from 'react-native-webview';

export default function CommunicationScreen() {
  const hideButtonScript = `
    const button = document.querySelector('[data-slot="button"]');
    if (button) {
      button.style.display = 'none';
    }
    true;
  `;

  return (
    <View style={styles.container}>
      <WebView
        source={{ uri: 'https://www.chatbase.co/jp2ONoLYXAaJO1Q5APO1u/help' }}
        style={{ flex: 1 }}
        startInLoadingState
        injectedJavaScript={hideButtonScript}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#fff',
  },
});
