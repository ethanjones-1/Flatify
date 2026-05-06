import React, { useState, useEffect, useContext } from 'react';
import { Text, View, Button, FlatList, Modal, TextInput, TouchableOpacity } from 'react-native';
import DateTimePicker from '@react-native-community/datetimepicker';
import { Picker } from '@react-native-picker/picker';
import { collection, query, orderBy, onSnapshot, addDoc, where, deleteDoc, doc } from 'firebase/firestore';
import { db } from './firebaseConfig'; // Make sure to configure Firebase
import { Timestamp } from 'firebase/firestore';
import styles from './styles'; // Import your styles file
import { UserContext } from './userContext'; // Ensure the path is correct

const ChoresScreen = () => {
  const { houseId, user } = useContext(UserContext); // Get houseId and username from UserContext
  const [chores, setChores] = useState([]);
  const [users, setUsers] = useState([]);
  const [modalVisible, setModalVisible] = useState(false);
  const [choreName, setChoreName] = useState('');
  const [description, setDescription] = useState('');
  const [dueDate, setDueDate] = useState(new Date());
  const [assignedTo, setAssignedTo] = useState(user); // Default to current user

  useEffect(() => {      //updates list of chores 
    if (houseId !== 'null') {
      const choresQuery = query(
        collection(db, 'chores'),
        where('houseId', '==', houseId), // Filter by houseId
        orderBy('dueDate', 'desc') // Order by due date
      );

      const unsubscribe = onSnapshot(choresQuery, (snapshot) => {
        const choresArray = snapshot.docs.map(doc => ({
          id: doc.id,
          ...doc.data()
        }));
        setChores(choresArray);
      });

      return () => unsubscribe();
    }
  }, [houseId]);

  useEffect(() => {            //updates list of users in the house.
    if (houseId !== 'null') {
      const usersQuery = query(
        collection(db, 'users'),
        where('houseId', '==', houseId) // Filter by houseId
      );

      const unsubscribe = onSnapshot(usersQuery, (snapshot) => {
        const usersArray = snapshot.docs.map(doc => ({ 
          id: doc.id,
          ...doc.data()
        }));
        setUsers(usersArray);
        console.log(usersArray); // Debugging: Check if users array is populated
      });

      return () => unsubscribe();
    }
  }, [houseId]);

  const addChore = async () => {
    try {
      console.log('Adding chore with assignedTo:', assignedTo); // check assignedTo value
      await addDoc(collection(db, 'chores'), {
        assignedTo: assignedTo,
        choreName: choreName,
        description: description,
        dueDate: Timestamp.fromDate(dueDate), // Use selected due date
        houseId: houseId 
      });
      setModalVisible(false);
      setChoreName('');
      setDescription('');
      setDueDate(new Date());
      setAssignedTo(user); // Reset to current user
    } catch (error) {
      console.error('Error adding chore: ', error);
    }
  };

  const deleteChore = async (choreId) => {
    try {
      await deleteDoc(doc(db, 'chores', choreId));
    } catch (error) {
      console.error('Error deleting chore: ', error);
    }
  };

  const formatDate = (date) => {
    return date.toLocaleDateString(); // Format date to display only the date
  };

  const getUserByUsername = (username) => {
    const user = users.find(user => user.username === username);
    return user ? user.username : 'Unknown';
  };

  return (
    <View style={styles.container}>
      <View style={{ marginTop: 10 }} />
      <TouchableOpacity style={styles.buttonDark} onPress={() => setModalVisible(true)}>
        <Text style={styles.buttonTextDark}>Add Chore</Text>
      </TouchableOpacity>
      <FlatList
        data={chores}
        renderItem={({ item }) => (
          <View style={styles.messageContainer}>
            <Text style={styles.choreText}>Assigned To: {getUserByUsername(item.assignedTo)}</Text>
            <Text style={styles.choreText}>Chore Name: {item.choreName}</Text>
            <Text style={styles.choreText}>Description: {item.description}</Text>
            <Text style={styles.choreTimestamp}>Due Date: {formatDate(new Date(item.dueDate.toDate()))}</Text>
            <View style={{ marginTop: 10 }} />
            <TouchableOpacity style={styles.buttonDark} onPress={() => deleteChore(item.id)}>
              <Text style={styles.buttonTextDark}>Completed Chore</Text>
            </TouchableOpacity>
          </View>
        )}
        keyExtractor={(item) => item.id}
      />
      <Modal
        animationType="slide"
        transparent={true}
        visible={modalVisible}
        onRequestClose={() => setModalVisible(false)}
      >
        <View style={styles.modalView}>
          <TextInput
            style={[styles.input, { marginBottom: 10 }]} // Added marginBottom for spacing
            placeholder="Chore Name"
            value={choreName}
            onChangeText={setChoreName}
          />
          <TextInput
            style={[styles.input, { marginBottom: 10 }]} // Added marginBottom for spacing
            placeholder="Description"
            value={description}
            onChangeText={setDescription}
          />
          <Text style={styles.choreText}>Due Date:</Text>
          <DateTimePicker
            value={dueDate}
            mode="date"
            display="default"
            onChange={(event, selectedDate) => {
              const currentDate = selectedDate || dueDate;
              setDueDate(currentDate);
            }}
          />
          <Text style={styles.choreText}>Assign To:</Text>
          <Picker
            selectedValue={assignedTo}
            onValueChange={(itemValue) => setAssignedTo(itemValue)}
            style={[styles.picker, { marginBottom: 10, width: '100%' }]} 
          >
            {users.map(user => (
              <Picker.Item 
                key={user.username} 
                label={user.username} 
                value={user.username} 
                style={{ fontSize: 16 }} 
              />
            ))}
          </Picker>
          <TouchableOpacity style={styles.buttonDark} onPress={addChore} disabled={!choreName}>
            <Text style={styles.buttonTextDark}>Add Chore</Text>
          </TouchableOpacity>
          <View style={{ marginTop: 10 }} />
          <TouchableOpacity style={styles.buttonDark} onPress={() => setModalVisible(false)}>
            <Text style={styles.buttonTextDark}>Cancel</Text>
          </TouchableOpacity>
        </View>
      </Modal>
    </View>
  );
};

export default ChoresScreen;