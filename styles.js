import { StyleSheet } from 'react-native';

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#fff',
    alignItems: 'center',
    justifyContent: 'center',
  },
  flatListContent: {
    flexGrow: 1,
    justifyContent: 'flex-end',
  },
  modalView: {
    margin: 20,
    backgroundColor: 'white',
    borderRadius: 20,
    padding: 35,
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.25,
    shadowRadius: 4,
    elevation: 5,
  },
  input: {
    padding: 8,
    minWidth: 100,
    backgroundColor: '#f5f5f5',
  },
  messageContainer: {
    marginVertical: 8, // Add vertical margin to create space between messages
    padding: 10,
    backgroundColor: '#e2ceed', // Light purple background
    borderRadius: 5,
  },
  messageText: {
    fontSize: 16,
  },
  messageTimestamp: {
    fontSize: 12,
    color: '#888',
    marginTop: 4,
  },
  choreText: {
    fontSize: 16,
    color: '#000',
  },
  choreTimestamp: {
    fontSize: 16,
    color: '#000',
    marginTop: 4,
  },
  //PROTOTYPE 7 ADDITIONS: 
  buttonDark: {
    backgroundColor: '#4B0082', // Dark purple background
    borderRadius: 10, // Rounded corners
    padding: 10,
    alignItems: 'center',
  },
  buttonTextDark: {
    color: '#fff', // White text
    fontSize: 16,
  },
  linkText: {
    color: '#000', // Black text
    textDecorationLine: 'underline', // Underlined text
    fontSize: 16,
    marginTop: 10,
  },
  outlineBox: {
    borderWidth: 1, 
    borderColor: '#808080', 
    padding: 20, // Padding inside the outline box
    borderRadius: 10, // Rounded corners for the outline box
  },
  centerText: {
    textAlign: 'center', 
    fontSize: 16, 
    fontWeight: '500', // Make the text bold
  },
  modalView: {
    margin: 20,
    backgroundColor: 'white',
    borderRadius: 20,
    padding: 35,
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.25,
    shadowRadius: 4,
    elevation: 5,
  },
  input: {
    height: 40,
    borderColor: 'gray',
    borderWidth: 1,
    marginBottom: 20,
    paddingHorizontal: 10,
    width: '80%',
  },
  infoContainer: {
    width: '100%',
    padding: 20,
  },
  infoBox: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: '#D8BFD8', // Light purple background
    padding: 10,
    borderRadius: 10,
    marginBottom: 10,
  },
  picker:{
    padding: 8,
    minWidth: 100,
    backgroundColor: '#f5f5f5',
  },
});

export default styles;