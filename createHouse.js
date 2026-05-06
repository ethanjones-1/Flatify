import React, { useContext, useEffect } from 'react';
import { StatusBar } from 'expo-status-bar';
import { View, Text, Button, TextInput, Alert, TouchableOpacity } from 'react-native';
import styles from './styles'; // Import the styles
import { db } from './firebaseConfig'; 
import { UserContext } from './userContext'; // Import the UserContext
import { collection, addDoc, query, where, getDocs, updateDoc } from 'firebase/firestore';

function CreateHouseScreen({ navigation }) {
  const [name, setName] = React.useState('');
  const [houseCode, setHouseCode] = React.useState('');
  const { user, setHouseId } = useContext(UserContext); // Get the username from the context, adn set hose id 

  // Function to generate a unique house code
  const generateHouseCode = async () => {
    let isUnique = false;
    let newHouseCode;
  
    while (!isUnique) {
      newHouseCode = Math.floor(100000 + Math.random() * 900000).toString();
      const houseQuery = query(collection(db, 'houses'), where('houseCode', '==', newHouseCode));
      const houseQuerySnapshot = await getDocs(houseQuery);
      isUnique = houseQuerySnapshot.empty;
    }
  
    return newHouseCode;
  };

  // Generate house code when page first opens 
  useEffect(() => {
    const generateAndSetHouseCode = async () => {
      const newHouseCode = await generateHouseCode();
      setHouseCode(newHouseCode);
    };
    generateAndSetHouseCode();
  }, []);

  // Function to handle house creation
  const handleCreateHouse = async () => {
    console.log(houseCode);
    if (name.trim() === '') {
      Alert.alert('Invalid Input', 'Please enter a house name.');
      return;
    }

    try {
      // Create the house document
      const houseDocRef = await addDoc(collection(db, 'houses'), {
        houseName: name,
        houseCode: houseCode
      });

      // Update the houseId in the user context
      setHouseId(houseCode);

      // Query the user's document based on the username
      const userQuery = query(collection(db, 'users'), where('username', '==', user));
      const userQuerySnapshot = await getDocs(userQuery);

      if (!userQuerySnapshot.empty) {
        const userDocRef = userQuerySnapshot.docs[0].ref;
        // Update the user's document with the house ID
        await updateDoc(userDocRef, {
          houseId: houseCode
        });

        Alert.alert('House Created', 'Your house has been created successfully!', [
          { text: 'OK', onPress: () => navigation.replace('Main') }
        ]);
      } else {
        Alert.alert('Error', 'User not found.');
      }
    } catch (error) {
      Alert.alert('Error', 'There was an error creating your house. Please try again.');
    }
  };

  return (
    <View style={styles.container}>
      <View style={styles.outlineBox}>
        <Text style={styles.centerText}>Create House</Text>
        <View style={{ marginTop: 10 }} />
        <StatusBar style="auto" />
        <TextInput
          secureTextEntry={false}
          style={{ padding: 8, minWidth: 100, backgroundColor: '#f5f5f5' }}
          onChangeText={text => setName(text)}
          placeholder="House Name"
        />
        <View style={{ marginTop: 10 }} />
        <Text>Generated House Code: {houseCode}</Text>
        <View style={{ marginTop: 10 }} />
        <TouchableOpacity style={styles.buttonDark} onPress={handleCreateHouse}>
          <Text style={styles.buttonTextDark}>Create House</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}

export default CreateHouseScreen;