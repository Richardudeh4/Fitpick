import { create } from "zustand";
import axios from "axios";
import AsyncStorage from "@react-native-async-storage/async-storage";



const BASE_URL = "http://localhost:3000";

const useAuthStore = create((set) => ({
    user: null,
    token : null,
    loading: false,
    error: null,
    isAuthenticated: false,

    initializeAuth: async() => {
        try{
            const token = await AsyncStorage.getItem("userToken");
            if (token){
                set({token, isAuthenticated: true});
                
            }
        }
        catch(err){
            console.error("Auth intialization failed", err);
        }},
        register: async(email, password, userName, gender, profileImage) => {
            set({loading: true, error: null});
            try{
                const response = await axios.post(`${BASE_URL}/register`, {email, password, username: userName, gender, profileImage});
                const {token} = response.data;
                await AsyncStorage.setItem("userToken", token);
                set({token, loading: false, isAuthenticated: true});
                await useAuthStore.getState().fetchUser();
            }
            catch(error){
                set({error: error.response?.data?.error || error.message || "Registration failed", loading: false})
            }
        },
        login: async(email, password) => {
            set({loading: true, error: null});
            try{
            const response = await axios.post(`${BASE_URL}/login`, {email, password});
            const {token} = response.data;
            await AsyncStorage.setItem("userToken", token);
            set({token, loading: false, isAuthenticated: true});
              await useAuthStore.getState().fetchUser();
            }catch(err){
                set({error: err.response?.data?.error || err.message || "Login failed", loading: false})
            }
        },
        logout: async() => {
           await AsyncStorage.removeItem("userToken");
           set({token: null, user: null, isAuthenticated: false});
        },
        fetchUser: async() => {
            try{
                const token = await AsyncStorage.getItem("userToken");
                console.log("data fetched", token);
                if(!token){
                    set({user: null, error: "No token available"});
                    return;
                }
                const response = await axios.get(`${BASE_URL}/me`, {headers: {Authorization: `Bearer ${token}`},    
                });
                set({user: response.data, error: null});
            }
            catch(err){
                console.error("Failed to fetch user:", err);
                set({
                    user: null,
                    error: err.response?.data?.error || "Failed to fetch user",
                }); 
            }
        }
    }));

    export default useAuthStore;
