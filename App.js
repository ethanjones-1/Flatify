import 'react-native-gesture-handler'; 
import React, { useEffect } from 'react';
import AppNavigator from './navigation.js';
import { UserProvider } from './userContext';
//import uploadFile from './test'; //delete this later

export default function App() {

  /*
  const fileUri = 'path/to/your/file.jpg';
  const fileName = 'testImage.jpg';

  //delete this later
  useEffect(() => {
    uploadFile(fileUri, fileName);
  }, []);
  */

  return (
    // lets global variables be accessed when imported (userContext.js)
    <UserProvider> 
      <AppNavigator />
    </UserProvider>
  );
}
