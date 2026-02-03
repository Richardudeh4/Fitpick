import { Alert, Text, TextInput, TouchableOpacity, View } from 'react-native'
import React, { useState } from 'react'
import { useNavigation } from '@react-navigation/native'
import { SafeAreaView } from 'react-native-safe-area-context';
import useAuthStore from '../store/auth';

const SignInScreen = () => {
     const navigation = useNavigation();
     const [email, setEmail] = useState("");
     const [password, setPassword] = useState("");
     const {login, error: authError, loading, isAuthenticated} = useAuthStore();

     const handleSignIn = async() => {
       if(!email || !password){
        Alert.alert("Error", "Email and password are required"); 
        return;
       }
       try{
        await login(email, password);
       }catch(error:any){
        Alert.alert("Error", error.message || "Login failed");
       }
     }

     React.useEffect(() => {
        if(authError){
            Alert.alert("Error", authError);
        }
     }, [authError]);

     React.useEffect(() => {
        if(isAuthenticated){
            // Navigation will happen automatically via RootNavigator
            console.log("✅ User authenticated, navigating...");
        }
     }, [isAuthenticated]);
  return (
    <SafeAreaView className='flex-1 bg-white justify-center p-4 '>
      <Text className='text-2xl font-bold text-center mb-6'>Sign In</Text>
    <TextInput
    className='border border-gray-300 p-3 mb-4 rounded-lg'
    value={email}
    onChangeText={setEmail}
    placeholder='Email'
    />
    <TextInput
    className='border border-gray-300 p-3 mb-4 rounded-lg'
    value={password}
    onChangeText={setPassword}
    placeholder='Password'
    secureTextEntry={true}
    />
    <TouchableOpacity 
    onPress={handleSignIn}
    className='bg-blue-500 p-3 rounded-lg mb-4 '>
    <Text className='text-white text-center text-lg'>Sign In</Text>
    </TouchableOpacity>
    <TouchableOpacity onPress={() => (navigation as any).navigate("SignUp")} className=''>
        <Text className='text-blue-500 text-center  text-lg'>Don't have an account? <Text className=''>Sign Up</Text></Text>
    </TouchableOpacity> 
    </SafeAreaView>
  )
}

export default SignInScreen    