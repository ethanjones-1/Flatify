import React, { useContext, useState, useEffect } from 'react';
import { Text, View, Button, Modal, TextInput, Alert, Image, TouchableOpacity  } from 'react-native';
import { FontAwesome } from '@expo/vector-icons'; // Import FontAwesome for the pen icon
import { UserContext } from './userContext'; 
import styles from './styles';
import { db } from './firebaseConfig'; 
import { collection, getDocs, query, where, updateDoc } from 'firebase/firestore';


const AccountScreen = ({ navigation }) => {
  const { user, setUser, houseId, setHouseId } = useContext(UserContext);
  const [bioModalVisible, setBioModalVisible] = useState(false);
  const [usernameModalVisible, setUsernameModalVisible] = useState(false);
  const [bio, setBio] = useState('');
  const [newBio, setNewBio] = useState(''); // Temporary state for bio
  const [newUsername, setNewUsername] = useState('');
  const [usernameValid, setUsernameValid] = useState(false);
  const [profilePicture, setProfilePicture] = useState('https://i.pinimg.com/736x/ae/5a/4d/ae5a4d17dfba68ad76566f1d4910068e.jpg');


  useEffect(() => {
    //sets bio and pfp as page loads
    const fetchUserData = async () => {
      try {
        const userQuery = query(collection(db, 'users'), where('username', '==', user));
        const userQuerySnapshot = await getDocs(userQuery);
        if (!userQuerySnapshot.empty) {
          const userDoc = userQuerySnapshot.docs[0];
          //setProfilePicture(userDoc.data().profilePicture);
          setBio(userDoc.data().bio);
        }
      } catch (error) {
        console.error('Error uploading test image:', error);
        console.error('Error payload:', error.serverResponse);
      }
    };
    fetchUserData();
  }, [user]);
  
  const handleLeaveHouse = async () => {
    // Leave house
    setHouseId('null');
    // Update db 
    const userQuery = query(collection(db, 'users'), where('username', '==', user));
    const userQuerySnapshot = await getDocs(userQuery);
    const userDocRef = userQuerySnapshot.docs[0].ref;
    await updateDoc(userDocRef, { houseId: 'null' });

    navigation.replace('Join House');
  };

  const handleChangeBio = async () => {
    try {
      const userQuery = query(collection(db, 'users'), where('username', '==', user));
      const userQuerySnapshot = await getDocs(userQuery);
      const userDocRef = userQuerySnapshot.docs[0].ref;
      await updateDoc(userDocRef, { bio: newBio });
      setBio(newBio);
      setBioModalVisible(false);
    } catch (error) {
      console.error('Error updating document:', error);
      Alert.alert('Error', 'Failed to update bio. Please try again later.');
    }
  };

  const isUsernameValid = async (username) => {
    const q = query(collection(db, 'users'), where('username', '==', username));
    const querySnapshot = await getDocs(q);
    return querySnapshot.empty;
  };

  useEffect(() => {
    const validateUsername = async () => {
      if (newUsername.length > 0) {
        const isValid = await isUsernameValid(newUsername);
        setUsernameValid(isValid);
      } else {
        setUsernameValid(false);
      }
    };
    validateUsername();
  }, [newUsername]);

  const handleChangeUsername = async () => {
    if (usernameValid) {
      try {
        const userQuery = query(collection(db, 'users'), where('username', '==', user));
        const userQuerySnapshot = await getDocs(userQuery);
        const userDocRef = userQuerySnapshot.docs[0].ref;
        await updateDoc(userDocRef, { username: newUsername });
        setUser(newUsername);
        setUsernameModalVisible(false);
      } catch (error) {
        console.error('Error updating document:', error);
        Alert.alert('Error', 'Failed to update username. Please try again later.');
      }
    } else {
      Alert.alert('Invalid Username', 'The username is already taken or invalid.');
    }
  };

  return (
    <View style={styles.container}>
      <Text style={styles.centerText}>profile picture: </Text>
      <View style={{ marginTop: 10 }} />
      {profilePicture ? (
        <Image source={{ uri: profilePicture }} style={{ width: 200, height: 200, borderRadius: 75 }} />
      ) : (
        <Text>Loading profile picture...</Text>
      )}
      <View style={styles.infoContainer}>
        <View style={styles.infoBox}>
          <Text>username: {user}</Text>
          <TouchableOpacity onPress={() => setUsernameModalVisible(true)}>
            <FontAwesome name="pencil" size={24} color="black" />
          </TouchableOpacity>
        </View>
        <View style={styles.infoBox}>
          <Text>bio: {bio}</Text>
          <TouchableOpacity onPress={() => {
            setNewBio(bio);
            setBioModalVisible(true);
          }}>
            <FontAwesome name="pencil" size={24} color="black" />
          </TouchableOpacity>
        </View>
        <View style={styles.infoBox}>
          <Text>house ID: {houseId}</Text>
        </View>
      </View>
      <TouchableOpacity style={styles.buttonDark} onPress={handleLeaveHouse}>
        <Text style={styles.buttonTextDark}>Leave House</Text>
      </TouchableOpacity>
      <View style={{ marginTop: 10 }} />
      <TouchableOpacity style={styles.buttonDark} onPress={() => navigation.replace('Login')}>
        <Text style={styles.buttonTextDark}>Log Out</Text>
      </TouchableOpacity>
  
      <Modal
        animationType="slide"
        transparent={true}
        visible={bioModalVisible}
        onRequestClose={() => {
          setBioModalVisible(!bioModalVisible);
        }}
      >
        <View style={styles.modalView}>
          <TextInput
            style={styles.input}
            placeholder="Enter new bio"
            value={newBio}
            onChangeText={setNewBio}
          />
          <TouchableOpacity style={styles.buttonDark} onPress={handleChangeBio}>
            <Text style={styles.buttonTextDark}>Save</Text>
          </TouchableOpacity>
          <View style={{ marginTop: 10 }} />
          <TouchableOpacity style={styles.buttonDark} onPress={() => setBioModalVisible(false)}>
            <Text style={styles.buttonTextDark}>Cancel</Text>
          </TouchableOpacity>
        </View>
      </Modal>
  
      <Modal
        animationType="slide"
        transparent={true}
        visible={usernameModalVisible}
        onRequestClose={() => {
          setUsernameModalVisible(!usernameModalVisible);
        }}
      >
        <View style={styles.modalView}>
          <TextInput
            style={styles.input}
            placeholder="Enter new username"
            value={newUsername}
            onChangeText={setNewUsername}
          />
          {newUsername.length > 0 && (
            <Text style={{ color: usernameValid ? 'green' : 'red' }}>
              {usernameValid ? 'Username is valid' : 'Username is already taken or invalid'}
            </Text>
          )}
          <TouchableOpacity style={styles.buttonDark} onPress={handleChangeUsername}>
            <Text style={styles.buttonTextDark}>Save</Text>
          </TouchableOpacity>
          <View style={{ marginTop: 10 }} />
          <TouchableOpacity style={styles.buttonDark} onPress={() => setUsernameModalVisible(false)}>
            <Text style={styles.buttonTextDark}>Cancel</Text>
          </TouchableOpacity>
        </View>
      </Modal>
    </View>
  );
};

export default AccountScreen;