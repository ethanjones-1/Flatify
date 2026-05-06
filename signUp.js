import React, { useState, useEffect, useContext } from 'react';
import { StatusBar } from 'expo-status-bar';
import { View, Text, Button, TextInput, Alert, TouchableOpacity } from 'react-native';
import styles from './styles';
import { db } from './firebaseConfig'; 
import { collection, getDocs, query, where, addDoc } from 'firebase/firestore';
import CryptoJS from 'crypto-js';
import { UserContext } from './userContext'; // Import the UserContext

function SignUpScreen({ navigation }) {
  const [userName, setUserName] = useState('');
  const [password, setPassword] = useState('');
  const [userNameValid, setUserNameValid] = useState(false);
  const [passwordValid, setPasswordValid] = useState(false);

  // Get the context values
  const { setUser, setHouseId } = useContext(UserContext);

  // Function to check if the username already exists/is unique and valid
  const isUsernameValid = async (username) => {
    const q = query(collection(db, 'users'), where('username', '==', username));
    const querySnapshot = await getDocs(q);
    return querySnapshot.empty;
  };

  // Validates username when it changes and updates userNameValid state.
  useEffect(() => {
    const validateUsername = async () => {
      if (userName.length > 0) {
        const isValid = await isUsernameValid(userName);
        setUserNameValid(isValid); // Set userNameValid to true or false
      } else {
        setUserNameValid(false); // Set to false if username is empty
      }
    };
    validateUsername();
  }, [userName]);

  // Validates password when it changes (>5) and updates the passwordValid state.
  useEffect(() => {
    setPasswordValid(password.length > 5); // Set passwordValid to true or false
  }, [password]);

  // Function to handle account creation
  const handleCreateAccount = async () => {
    if (userNameValid && passwordValid) { // Check if both userNameValid and passwordValid are true
      try {
        const hashedPassword = CryptoJS.SHA256(password).toString();
        await addDoc(collection(db, 'users'), {
          username: userName,
          hashedPassword: hashedPassword, 
          boi: "no boi",
          houseId: "null",
          profilePicture: 'https://www.pngitem.com/pimgs/m/146-1468479_my-profile-icon-blank-profile-picture-circle-hd.png' // Add a default profile picture
        });
        setUser(userName);
        setHouseId('null');
        Alert.alert('Account Created', 'Your account has been created successfully!');
        navigation.replace('Join House');
      } catch (error) {
        Alert.alert('Error', 'There was an error creating your account. Please try again.');
      }
    } else {
      Alert.alert('Invalid Input', 'Please ensure both username and password are valid.');
    }
  };

  return (
    <View style={styles.container}>
      <View style={styles.outlineBox}>
        <Text style={styles.centerText}>Sign Up</Text>
        <StatusBar style="auto" />
        <Text></Text>
        <TextInput
          secureTextEntry={false}
          style={{ padding: 8, minWidth: 100, backgroundColor: '#f5f5f5' }}
          onChangeText={text => setUserName(text)}
          placeholder="username"
        />
        {userName.length > 0 && (
          <Text style={{ color: userNameValid ? 'green' : 'red' }}>
            {userNameValid ? 'Username is valid' : 'Username is already taken or invalid'}
          </Text>
        )}
        <Text></Text>
        <TextInput
          secureTextEntry={true}
          style={{ padding: 8, minWidth: 100, backgroundColor: '#f5f5f5' }}
          onChangeText={text => setPassword(text)}
          placeholder="password"
        />
        {password.length > 0 && (
          <Text style={{ color: passwordValid ? 'green' : 'red' }}>
            {passwordValid ? 'Password is valid' : 'Password must be at least 6 characters'}
          </Text>
        )}
        <View style={{ marginTop: 10 }} />
        <TouchableOpacity style={styles.buttonDark} onPress={() => handleCreateAccount()}>
          <Text style={styles.buttonTextDark}>Create Account</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}

export default SignUpScreen;