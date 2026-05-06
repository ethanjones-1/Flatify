import React, { useContext, useState, useEffect, useRef } from 'react';
import { Text, View, TextInput, Button, FlatList, StyleSheet, TouchableOpacity  } from 'react-native';
import styles from './styles';
import { UserContext } from './userContext';
import { db } from './firebaseConfig'; 
import { collection, getDocs, query, where, addDoc, serverTimestamp, orderBy, onSnapshot } from 'firebase/firestore';


const ChatScreen = () => {
  const { user, houseId } = useContext(UserContext);
  const [currentMessage, setCurrentMessage] = useState('');
  const [messages, setMessages] = useState([]);
  const flatListRef = useRef(null);

  // Fetch messages from Firestore
  useEffect(() => {
    const messageQuery = query(
      collection(db, 'messages'),
      where('houseId', '==', houseId),
      orderBy('timestamp', 'asc')
    );

    // Real-time listener
    const unsubscribe = onSnapshot(messageQuery, (snapshot) => {
      const messageArray = snapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      }));
      setMessages(messageArray);
      console.log('Updated messages:', messageArray);
    });
    return () => unsubscribe(); // Cleanup the listener when component unmounts
  }, [houseId]);

  // Scroll to bottom when messages change
  useEffect(() => {
    if (flatListRef.current) {
      flatListRef.current.scrollToEnd({ animated: true });
    }
  }, [messages]);

  // Send a new message to Firestore
  const sendMessage = async () => {
    if (currentMessage.trim()) {
      try {
        await addDoc(collection(db, 'messages'), {
          houseId,
          message: currentMessage,
          timestamp: serverTimestamp(),
          sentBy: user
        });
        setCurrentMessage('');
      } catch (error) {
        console.error('Error sending message:', error);
      }
    }
  };

  return (
    <View style={styles.container}>
      <FlatList
        ref={flatListRef}
        data={messages}
        renderItem={({ item }) => (
          <View style={styles.messageContainer}>
            <Text style={styles.messageText}>{item.sentBy}: {item.message}</Text>
            <Text style={styles.messageTimestamp}>
              {item.timestamp ? new Date(item.timestamp.toDate()).toLocaleString() : 'Sending...'}
            </Text>
          </View>
        )}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.flatListContent}
      />
      <View style={styles.inputContainer}>
        <TextInput
          style={styles.input}
          value={currentMessage}
          onChangeText={setCurrentMessage}
          placeholder="Type a message"
        />
        <TouchableOpacity style={styles.buttonDark} onPress={sendMessage}>
          <Text style={styles.buttonTextDark}>Send</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
  
};



export default ChatScreen;