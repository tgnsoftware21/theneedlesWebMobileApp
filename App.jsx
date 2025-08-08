import React, { useEffect, useRef } from 'react';
import { StatusBar, BackHandler, Platform, ToastAndroid, Alert } from 'react-native';
import WebView from 'react-native-webview';
import SplashScreen from 'react-native-splash-screen';
import { PermissionsAndroid } from 'react-native';
import RNFS from 'react-native-fs';

const App = () => {
  const webviewRef = useRef(null);

  useEffect(() => {
    SplashScreen.hide();

    if (Platform.OS === 'android') {
      requestStoragePermission();
    }

    const backHandler = BackHandler.addEventListener('hardwareBackPress', () => {
      if (webviewRef.current) {
        webviewRef.current.goBack();
        return true;
      }
      return false;
    });

    return () => backHandler.remove();
  }, []);

  const requestStoragePermission = async () => {
    try {
      await PermissionsAndroid.request(
        PermissionsAndroid.PERMISSIONS.WRITE_EXTERNAL_STORAGE,
        {
          title: 'Storage Permission',
          message: 'App needs access to your storage to download files.',
          buttonNeutral: 'Ask Me Later',
          buttonNegative: 'Cancel',
          buttonPositive: 'OK',
        },
      );
    } catch (err) {
      console.warn(err);
    }
  };

  const handleFileDownload = ({ nativeEvent }) => {
    const { downloadUrl } = nativeEvent;
    const fileName = downloadUrl.split('/').pop();
    const path = RNFS.DownloadDirectoryPath + '/' + fileName;

    RNFS.downloadFile({
      fromUrl: downloadUrl,
      toFile: path,
    }).promise.then(() => {
      ToastAndroid.show('Download complete!', ToastAndroid.SHORT);
    }).catch((error) => {
      console.warn('Download error:', error);
    });
  };

  const handleWebViewError = ({ nativeEvent }) => {
    console.warn('WebView Load Error:', nativeEvent);
    Alert.alert('WebView Load Error', nativeEvent.description);
  };

  const handleHttpError = ({ nativeEvent }) => {
    console.warn('WebView HTTP Error:', nativeEvent.statusCode, nativeEvent.description);
    Alert.alert(
      'HTTP Error',
      `Status Code: ${nativeEvent.statusCode}\n${nativeEvent.description}`
    );
  };

  return (
    <>
      <StatusBar barStyle="dark-content" />
      <WebView
        ref={webviewRef}
        source={{ uri: 'http://app.theneedles.in/Account/Login?ReturnUrl=%2F' }}
        style={{ flex: 1 }}
        javaScriptEnabled={true}
        domStorageEnabled={true}
        allowsBackForwardNavigationGestures
        startInLoadingState={true}
        onFileDownload={handleFileDownload}
        allowFileAccess={true}
        mixedContentMode="always"
        onError={handleWebViewError}
        onHttpError={handleHttpError}
      />
    </>
  );
};

export default App;
