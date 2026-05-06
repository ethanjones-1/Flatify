import * as React from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { createStackNavigator } from '@react-navigation/stack';
import ChatScreen from './chat';
import ChoresScreen from './chores';
import ExpensesScreen from './expenses';
import AccountScreen from './account';
import LoginScreen from './login'; 
import SignUpScreen from './signUp';
import JoinHouseScreen from './joinHouse';
import CreateHouseScreen from './createHouse.js';
import Ionicons from 'react-native-vector-icons/Ionicons';

const Tabs = createBottomTabNavigator();
const Stack = createStackNavigator();

function TabNavigator() {
    return (
        <Tabs.Navigator
            screenOptions={({ route }) => ({
                tabBarIcon: ({ focused, color, size }) => {
                    let iconName;

                    if (route.name === 'Chat') {
                        iconName = focused ? 'chatbubble' : 'chatbubble-outline';
                    } else if (route.name === 'Chores') {
                        iconName = focused ? 'list' : 'list-outline';
                    } else if (route.name === 'Expenses') {
                        iconName = focused ? 'cash' : 'cash-outline';
                    } else if (route.name === 'Account') {
                        iconName = focused ? 'person' : 'person-outline';
                    }

                    return <Ionicons name={iconName} size={size} color={color} />;
                },
                tabBarActiveTintColor: 'purple',
                tabBarInactiveTintColor: 'gray', 
            })}
        >
            <Tabs.Screen name="Chat" component={ChatScreen} />
            <Tabs.Screen name="Chores" component={ChoresScreen} />
            <Tabs.Screen name="Expenses" component={ExpensesScreen} />
            <Tabs.Screen name="Account" component={AccountScreen} />
        </Tabs.Navigator>
    );
}

function AppNavigator() {
    return (
        <NavigationContainer>
            <Stack.Navigator>
                <Stack.Screen name="Login" component={LoginScreen} />
                <Stack.Screen name="Sign Up" component={SignUpScreen} />
                <Stack.Screen name="Join House" component={JoinHouseScreen} />
                <Stack.Screen name="Create House" component={CreateHouseScreen} />
                <Stack.Screen 
                    name="Main" 
                    component={TabNavigator} 
                    options={{ headerShown: false }} // Hides header for "Main" screen
                />
            </Stack.Navigator>
        </NavigationContainer>
    );
}

export default AppNavigator;

