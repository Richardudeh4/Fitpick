import { Alert, StyleSheet, Text, TextInput, TouchableOpacity, View } from 'react-native'
import React, { useState } from 'react'
import { useNavigation } from '@react-navigation/native';
import { SafeAreaView } from 'react-native-safe-area-context';
import useAuthStore from '../store/auth';

const SignUpScreen = () => {
    // #region agent log
    fetch('http://127.0.0.1:7243/ingest/8e1530ef-18e1-4c59-a666-f1aa31263314',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({location:'SignUpScreen.tsx:8',message:'Component render start',data:{},timestamp:Date.now(),sessionId:'debug-session',runId:'run1',hypothesisId:'B'})}).catch(()=>{});
    // #endregion
    const navigation = useNavigation();
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [gender, setGender] = useState("");
    const [userName, setUserName] = useState("");
    const [profileImage, setProfileImage] = useState("");
    const {register, error: authError, loading} = useAuthStore();

    const handleSignup = async() => {
        if(!email || !password || !userName || !gender){
            Alert.alert("Error", "All fields are required except profile image");
            return; 
        }
        try{
            await register(email, password, userName, gender);
        }
        catch(error: any){
            Alert.alert("Error", error.message || "Registration failed");
        }
    }

    React.useEffect(() => {
        if(authError){
            Alert.alert("Error", authError);
        }
    }, [authError]);
    // #region agent log
    fetch('http://127.0.0.1:7243/ingest/8e1530ef-18e1-4c59-a666-f1aa31263314',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({location:'SignUpScreen.tsx:27',message:'Function definitions check',data:{handleSignupExists:typeof handleSignup,handleSignUpExists:typeof (window as any)?.handleSignUp},timestamp:Date.now(),sessionId:'debug-session',runId:'run1',hypothesisId:'A'})}).catch(()=>{});
    // #endregion
  return (
    <SafeAreaView className='flex-1 bg-white justify-center p-4 '>
    <Text className='text-2xl font-bold text-center mb-6'>Sign Up</Text>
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
    <TextInput
    className='border border-gray-300 p-3 mb-4 rounded-lg'
    value={userName}
    onChangeText={setUserName}
    placeholder='User Name'
    />
  <TextInput
    className='border border-gray-300 p-3 mb-4 rounded-lg'
    value={gender}
    onChangeText={setGender}
    placeholder='Gender'
    />
  <TextInput
    className='border border-gray-300 p-3 mb-4 rounded-lg'
    value={profileImage}
    onChangeText={setProfileImage}
    placeholder='Profile Image URL (optional)'
    />
  
  <TouchableOpacity 
  onPress={handleSignup}
  className='bg-blue-500 p-3 rounded-lg mb-4 '>
  <Text className='text-white text-center text-lg'>Sign Up</Text>
  </TouchableOpacity>
  <TouchableOpacity onPress={() => navigation.goBack()} className=''>
      <Text className='text-blue-500 text-center  text-lg'>Already have an account? <Text className=''>Sign In  </Text></Text>
  </TouchableOpacity> 
  </SafeAreaView>
  )
}

export default SignUpScreen

const styles = StyleSheet.create({})




