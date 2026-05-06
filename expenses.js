import React, { useState, useEffect, useContext } from 'react';
import { Text, View, Button, FlatList, Modal, TextInput, TouchableOpacity } from 'react-native';
import DateTimePicker from '@react-native-community/datetimepicker';
import { Picker } from '@react-native-picker/picker';
import { collection, query, orderBy, onSnapshot, addDoc, where, deleteDoc, doc } from 'firebase/firestore';
import { db } from './firebaseConfig'; // Make sure to configure Firebase
import { Timestamp } from 'firebase/firestore';
import styles from './styles'; // Import your styles file
import { UserContext } from './userContext'; // Ensure the path is correct

const ExpensesScreen = () => {
  const { houseId, user } = useContext(UserContext); // Get houseId and username from UserContext
  const [expenses, setExpenses] = useState([]);
  const [users, setUsers] = useState([]);
  const [modalVisible, setModalVisible] = useState(false);
  const [expenseName, setExpenseName] = useState('');
  const [description, setDescription] = useState(''); // New state for description
  const [amount, setAmount] = useState('');
  const [dueDate, setDueDate] = useState(new Date());
  const [assignedTo, setAssignedTo] = useState(user); // Default to current user
  const [isAmountValid, setIsAmountValid] = useState(true); // State to track amount validity

  useEffect(() => {      //updates list of expenses 
    if (houseId !== 'null') {
      const expensesQuery = query(
        collection(db, 'expenses'),
        where('houseId', '==', houseId), 
        orderBy('dueDate', 'desc') 
      );
      const unsubscribe = onSnapshot(expensesQuery, (snapshot) => {
        const expensesArray = snapshot.docs.map(doc => ({
          id: doc.id,
          ...doc.data()
        }));
        setExpenses(expensesArray);
      });
      return () => unsubscribe();
    }
  }, [houseId]);

  useEffect(() => {            //updates list of users in the house.
    if (houseId !== 'null') {
      const usersQuery = query(
        collection(db, 'users'),
        where('houseId', '==', houseId) 
      );
      const unsubscribe = onSnapshot(usersQuery, (snapshot) => {
        const usersArray = snapshot.docs.map(doc => ({
          id: doc.id,
          ...doc.data()
        }));
        setUsers(usersArray);
      });
      return () => unsubscribe();
    }
  }, [houseId]);

  const addExpense = async () => {
    try {
      console.log('Adding expense with assignedTo:', assignedTo); // check assignedTo value
      await addDoc(collection(db, 'expenses'), {
        assignedTo: assignedTo,
        expenseName: expenseName,
        description: description, 
        amount: parseFloat(amount.replace('£', '')), // Convert amount to a number and remove £
        dueDate: Timestamp.fromDate(dueDate), // Use selected due date
        houseId: houseId 
      });
      setModalVisible(false);
      setExpenseName('');
      setDescription(''); // Reset description, amount, everything  
      setAmount('');
      setDueDate(new Date());
      setAssignedTo(user); 
      setIsAmountValid(true); 
    } catch (error) {
      console.error('Error adding expense: ', error);
    }
  };

  const deleteExpense = async (expenseId) => {
    try {
      await deleteDoc(doc(db, 'expenses', expenseId));
    } catch (error) {
      console.error('Error deleting expense: ', error);
    }
  };

  const formatDate = (date) => {
    return date.toLocaleDateString(); // Format date to display only the date
  };

  const getUserByUsername = (username) => {
    const user = users.find(user => user.username === username);
    return user ? user.username : 'Unknown';
  };

  const isValidAmount = (amount) => {
    const amountWithoutCurrency = amount.replace('£', '');
    return !isNaN(amountWithoutCurrency) && parseFloat(amountWithoutCurrency) > 0;
  };

  const handleAmountChange = (text) => {
    const formattedText = text.startsWith('£') ? text : '£' + text;
    setAmount(formattedText);
    setIsAmountValid(isValidAmount(formattedText));
  };

  return(
    <View style={styles.container}>
      <View style={{ marginTop: 10 }} />
      <TouchableOpacity style={styles.buttonDark} onPress={() => setModalVisible(true)}>
        <Text style={styles.buttonTextDark}>Add Expense</Text>
      </TouchableOpacity>
      <FlatList
        data={expenses}
        renderItem={({ item }) => (
          <View style={styles.messageContainer}>
            <Text style={styles.choreText}>Assigned To: {getUserByUsername(item.assignedTo)}</Text>
            <Text style={styles.choreText}>Expense Name: {item.expenseName}</Text>
            <Text style={styles.choreText}>Description: {item.description}</Text>
            <Text style={styles.choreText}>Amount: £{item.amount.toFixed(2)}</Text>
            <Text style={styles.choreTimestamp}>Due Date: {formatDate(new Date(item.dueDate.toDate()))}</Text>
            <View style={{ marginTop: 10 }} />
            <TouchableOpacity style={styles.buttonDark} onPress={() => deleteExpense(item.id)}>
              <Text style={styles.buttonTextDark}>Delete Expense</Text>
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
            style={[styles.input, { marginBottom: 10 }]}
            placeholder="Expense Name"
            value={expenseName}
            onChangeText={setExpenseName}
          />
          <TextInput
            style={[styles.input, { marginBottom: 10 }]}
            placeholder="Description"
            value={description}
            onChangeText={setDescription}
          />
          <TextInput
            style={[styles.input, { marginBottom: 10 }]}
            placeholder="Amount"
            value={amount}
            onChangeText={handleAmountChange}
            keyboardType="numeric"
          />
          {!isAmountValid && <Text style={{ color: 'red' }}>Invalid amount</Text>}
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
          <TouchableOpacity style={styles.buttonDark} onPress={addExpense} disabled={!expenseName || !isAmountValid}>
            <Text style={styles.buttonTextDark}>Add Expense</Text>
          </TouchableOpacity>
          <View style={{ marginTop: 10 }} />
          <TouchableOpacity style={styles.buttonDark} onPress={() => setModalVisible(false)}>
            <Text style={styles.buttonTextDark}>Cancel</Text>
          </TouchableOpacity>
        </View>
      </Modal>
    </View>
  );


  return (
    <View style={styles.container}>
      <Button title="Add Expense" onPress={() => setModalVisible(true)} />
      <FlatList
        data={expenses}
        renderItem={({ item }) => (
          <View style={styles.messageContainer}>
            <Text style={styles.choreText}>Assigned To: {getUserByUsername(item.assignedTo)}</Text>
            <Text style={styles.choreText}>Expense Name: {item.expenseName}</Text>
            <Text style={styles.choreText}>Description: {item.description}</Text> 
            <Text style={styles.choreText}>Amount: £{item.amount.toFixed(2)}</Text>
            <Text style={styles.choreTimestamp}>Due Date: {formatDate(new Date(item.dueDate.toDate()))}</Text>
            <Button title="Delete Expense" onPress={() => deleteExpense(item.id)} />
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
            style={[styles.input, { marginBottom: 10 }]} 
            placeholder="Expense Name"
            value={expenseName}
            onChangeText={setExpenseName}
          />
          <TextInput
            style={[styles.input, { marginBottom: 10 }]} 
            placeholder="Description"
            value={description}
            onChangeText={setDescription}
          />
          <TextInput
            style={[styles.input, { marginBottom: 10 }]}
            placeholder="Amount"
            value={amount}
            onChangeText={handleAmountChange}
            keyboardType="numeric" 
          />
          {!isAmountValid && <Text style={{ color: 'red' }}>Invalid amount</Text>}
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
            style={[styles.input, { marginBottom: 10, width: 250 }]} 
          >
            {users.map(user => (
              <Picker.Item 
                key={user.username} 
                label={user.username} 
                value={user.username} 
                style={{ fontSize: 16, width: 250 }} 
              />
            ))}
          </Picker>
          <Button 
            title="Add Expense" 
            onPress={addExpense} 
            disabled={!expenseName || !isValidAmount(amount)} 
          />
          <Button title="Cancel" onPress={() => setModalVisible(false)} />
        </View>
      </Modal>
    </View>
  );
};

export default ExpensesScreen;
