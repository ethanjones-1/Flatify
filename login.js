import React, { useState, useContext } from 'react';
import { StatusBar } from 'expo-status-bar';
import { View, Text, Button, TextInput, Alert, TouchableOpacity } from 'react-native';
import { db } from './firebaseConfig'; 
import { collection, getDocs, query, where } from 'firebase/firestore';
import styles from './styles'; // Import the styles
import CryptoJS from 'crypto-js';
import { UserContext } from './userContext'; // Import the UserContext

const LoginScreen = ({ navigation }) => {
  // Variables to hold username and password
  const [userName, setUserName] = useState('');
  const [password, setPassword] = useState('');

  // Get the context values
  const { setUser, setHouseId } = useContext(UserContext);

  // Function to handle login
  const handleLogin = async () => {
    try {
      const hashedPassword = CryptoJS.SHA256(password).toString();

      const q = query(
        collection(db, 'users'),
        where('username', '==', userName),
        where('hashedPassword', '==', hashedPassword)
      );
      const querySnapshot = await getDocs(q);    //info abt user
      //checks if a user/document with the given username and password exists
  
      if (!querySnapshot.empty) {
        const userDoc = querySnapshot.docs[0].data();

        if (userDoc.houseId !== 'null') {
          setUser(userName);
          setHouseId(userDoc.houseId);
          Alert.alert('Login Successful', `Welcome ${userName}!`);
          navigation.replace('Main');
        } else {
          setUser(userName);
          setHouseId('null');
          Alert.alert('Login Successful', 'Please join a house.');
          navigation.replace('Join House');
        }
      } else {
        Alert.alert('Login Failed', 'Invalid username or password');
      }
    }catch (error) {
      console.error('Error:', error);
      Alert.alert('Error', 'There was an error logging in. Please try again.');
    }
  };


  return (
    <View style={styles.container}>
      <View style={styles.outlineBox}>
        <Text style={styles.centerText}>Log In</Text>
        <StatusBar style="auto" /> 
        <Text></Text>
        <TextInput
          secureTextEntry={false}
          style={{ padding: 8, minWidth: 100, backgroundColor: '#f5f5f5' }}
          onChangeText={text => setUserName(text)} // Update the name state variable on text change
          placeholder="username"
        />
        <Text></Text>
        <TextInput
          secureTextEntry={true}
          style={{ padding: 8, minWidth: 100, backgroundColor: '#f5f5f5' }}
          onChangeText={text => setPassword(text)} // Update the password state on text change
          placeholder="password"
        />
        <View style={{ marginTop: 10 }} />
        <TouchableOpacity style={styles.buttonDark} onPress={() => handleLogin()}>
          <Text style={styles.buttonTextDark}>Login</Text>
        </TouchableOpacity>
        <TouchableOpacity onPress={() => navigation.replace('Sign Up')}>
          <Text style={styles.linkText}>Create Account</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
};

export default LoginScreen;
