import { StyleSheet, Text, View } from 'react-native'
import React, { useEffect } from 'react'
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import TabNavigator from './TabNavigator';
import AddOutfitScreen from '../screens/AddOutfitScreen';
import DesignRoomScreen from '../screens/DesignRoomScreen';
import NewOutfitScreen from '../screens/NewOutfitScreen';
import SignInScreen from '../screens/SignInScreen';
import SignUpScreen from '../screens/SignUpScreen';
import useAuthStore from '../store/auth';
import AiAssistant from '../screens/AiAssistant';

const RootNavigator = () => {
    const Stack = createNativeStackNavigator();
    const {isAuthenticated, initializeAuth} = useAuthStore();
    useEffect(() => {
        initializeAuth();
    }, [initializeAuth]);
    return (
        <Stack.Navigator screenOptions={{ headerShown: false }}>
            {
            isAuthenticated? (
               <>
            <Stack.Screen name="Tabs" component={TabNavigator} />
            <Stack.Screen name="AddOutfitScreen" component={AddOutfitScreen}/>
            <Stack.Screen name="DesignRoomScreen" component={DesignRoomScreen}/>
            <Stack.Screen name="NewOutfitScreen" component={NewOutfitScreen}/>
            <Stack.Screen name="AiChat" component={AiAssistant}/>
               </> 
            ): (
                <>
        <Stack.Screen name="SignIn" component={SignInScreen} />
        <Stack.Screen name="SignUp" component={SignUpScreen} />
                </>
            )
            }
            
        </Stack.Navigator>
    )
}

export default RootNavigator

const styles = StyleSheet.create({}) 