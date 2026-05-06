import React, { useState, useEffect, useContext } from 'react';
import { StatusBar } from 'expo-status-bar';
import { View, Text, Button, TextInput, Alert, TouchableOpacity } from 'react-native';
import styles from './styles'; // Import the styles
import { db } from './firebaseConfig'; // Ensure this path is correct
import { collection, getDocs, query, where, updateDoc, doc } from 'firebase/firestore';
import { UserContext } from './userContext'; // Import the UserContext

function JoinHouseScreen({ navigation }) {
  const [code, setCode] = useState('');
  const { user, setHouseId } = useContext(UserContext);

  // Checks if house exists, if so then assign user to it and update database, else error
  const handleJoinHouse = async () => {
    try {
      // Check if the house code exists in the houses collection
      const q = query(collection(db, 'houses'), where('houseCode', '==', code));
      const houseQuerySnapshot = await getDocs(q);

      // Query the users collection to find the user document
      const userQuery = query(collection(db, 'users'), where('username', '==', user));
      const userQuerySnapshot = await getDocs(userQuery);

      if (!houseQuerySnapshot.empty) {
        const userDocRef = userQuerySnapshot.docs[0].ref;
        // Update the user's houseId in the users collection
        await updateDoc(userDocRef, { houseId: code });

        // Update the houseId in the user context
        setHouseId(code);

        Alert.alert('Success', 'You have successfully joined the house!');
        navigation.replace('Main');
      } else {
        // House code does not exist
        Alert.alert('Invalid Code', 'The house code you entered does not exist.');
      }
    } catch (error) {
      console.error('Error:', error);
      Alert.alert('Error', 'There was an error joining the house. Please try again.');
    }
  };

  return (
    <View style={styles.container}>
      <View style={styles.outlineBox}>
        <Text style={styles.centerText}>Join House</Text>
        <StatusBar style="auto" />
        <Text></Text>
        <TextInput 
          secureTextEntry={false}
          style={{ padding: 8, minWidth: 100, backgroundColor: '#f5f5f5'}}
          onChangeText={text => setCode(text)}
          placeholder="House Code"
        />
        <Text></Text>
        <TouchableOpacity style={styles.buttonDark} onPress={handleJoinHouse}>
          <Text style={styles.buttonTextDark}>Join House</Text>
        </TouchableOpacity>
        <TouchableOpacity onPress={() => navigation.replace('Create House')}>
          <Text style={styles.linkText}>Create House</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}

export default JoinHouseScreen;