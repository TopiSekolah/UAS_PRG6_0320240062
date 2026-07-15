import Constants from 'expo-constants';
import { NativeModules, Platform } from 'react-native';

const getBaseUrl = () => {
  if (Platform.OS === 'web') {
    return "http://localhost:8080/api";
  }
  try {
    const debuggerHost = 
      Constants.expoConfig?.hostUri || 
      Constants.manifest?.debuggerHost || 
      Constants.manifest2?.extra?.expoGo?.debuggerHost;
    
    if (debuggerHost) {
      const ipAddress = debuggerHost.split(':')[0];
      return `http://${ipAddress}:8080/api`;
    }

    const scriptURL = NativeModules.SourceCode?.scriptURL;
    if (scriptURL) {
      const match = scriptURL.match(/http:\/\/([^:]+):/);
      if (match && match[1]) {
        const ipAddress = match[1];
        return `http://${ipAddress}:8080/api`;
      }
    }
  } catch (error) {
    // Silent catch
  }
  
  // Fallback to local dev IP or localhost
  return "http://10.0.2.2:8080/api"; 
};

const Config = {
  BASE_URL: getBaseUrl(),
  // Function to format static image URLs from backend
  getImageUrl: (fileName) => {
    if (!fileName) return null;
    // Replace /api with empty string to get root backend url, then add uploads/
    const baseUrl = getBaseUrl().replace('/api', '');
    return `${baseUrl}/uploads/${fileName}`;
  }
};

export default Config;
