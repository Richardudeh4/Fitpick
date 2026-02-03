import { Alert, Image, StyleSheet, Switch, Text, TextInput, TouchableOpacity, View } from 'react-native'
import React, { useEffect, useState } from 'react'
import { useNavigation, useRoute } from '@react-navigation/native'
import { SafeAreaView } from 'react-native-safe-area-context';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { jwtDecode } from 'jwt-decode';
import axios from 'axios';
import { addOutfitToCalendar } from '../utils/calendar';


const  BASE_URL = "http://localhost:3000";
interface clothingItem {
    id:number;
    image: string;
    x: number;
    y:number;
    type?: "pants" | "shirt" | "skirts" | "shoes";
    gender?: "m" | "f" | "unisex";
    
    }
const NewOutfitScreen = () => {
    const route = useRoute();
     const {selectedItems, date, savedOutfits} = route.params as {
        selectedItems: clothingItem[],
        date:string;
        savedOutfits: {[key: string]: any[]};
     }
     const navigation = useNavigation();
     const [caption, setCaption] = useState("");
     const [isOotd, setIsOotd] = useState(false);
     const [occasion, setOccasion] = useState("work");
     const [loading, setLoading] = useState<boolean>(false);
     const [visibility, setVisibility] = useState("everyone");
     const [userId, setUserId] = useState<string | null>(null);

     useEffect(() => {
      const fetchToken = async () => {
        try{
          const token = await AsyncStorage.getItem("userToken");
          if(token){
            const decoded = jwtDecode(token) as {id: string};
            setUserId(decoded.id);
          }
          else{
            Alert.alert("Error", "No token found");
          }
        }
        catch(error: any){
          console.log("Error fetching token", error);
          Alert.alert("Error", error?.message || "Failed to fetch token");
        }
      }
      fetchToken();
     },[]);

     const convertToBase64 = async(image: string) => {
      return image;
    }
   
     const handleSave = async() => {
      if(!userId){
        Alert.alert("Error", "User not Authenticated");
        return;   
      }
      setLoading(true);
      try{
        const validateItems = await Promise.all(
          selectedItems.map(async(item) => {
            const base64Image = await convertToBase64(item?.image);
            return{
              id: item.id,
              type:item?.type || "Unknown",
              image: base64Image,
              x: item.x || 0,
              y: item.y || 0
            }
          })
        );
        const validItems =validateItems.filter((item) => item !== null);
        if(validItems.length === 0){
          throw new Error("No valid items to save");
        }
        const outfitData = {
          userId, 
          date,
          items: validItems,
          caption,
          occasion,
          visibility,
          isOotd,
        };
        const token = await AsyncStorage.getItem("userToken");
        console.log("📤 Sending save outfit request to:", `${BASE_URL}/save-outfit`);
        console.log("Token exists:", !!token);
        console.log("Outfit data:", JSON.stringify(outfitData, null, 2));
        
        const response = await axios.post(`${BASE_URL}/save-outfit`, outfitData,{
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`
          }
        });
        console.log("✅ Response received:", response.status);
        const updatedOutfits = {...savedOutfits, [date]: response.data.outfit.items};
        const goHome = () =>
          navigation.reset({
            index: 0,
            routes: [{name: "Tabs", params: {
             screen: "Home",
             params: {savedOutfits: updatedOutfits},
            },
            } as never],
          });
        const notes = caption
          ? caption
          : selectedItems.map((i) => i.type).join(", ");
        Alert.alert(
          "Outfit saved",
          "Add this outfit to your calendar? (Apple Calendar / Google Calendar)",
          [
            { text: "Not now", onPress: goHome },
            {
              text: "Add to Calendar",
              onPress: async () => {
                const id = await addOutfitToCalendar(
                  date,
                  `Fitpick: ${occasion}`,
                  notes
                );
                if (id) Alert.alert("Done", "Added to your calendar.");
                else
                  Alert.alert(
                    "Calendar access",
                    "Allow calendar access in Settings to add outfit events."
                  );
                goHome();
              },
            },
          ]
        );
      }
      catch(error: any){
        console.log("❌ Error saving outfit", error);
        console.log("Error response:", error.response?.data);
        console.log("Error status:", error.response?.status);
        console.log("Error config URL:", error.config?.url);
        const errorMessage = error.response?.data?.error || error.message || "Failed to save outfit";
        Alert.alert("Error", errorMessage);
      }
      finally{
        setLoading(false);
      }
     }
  return (
    <SafeAreaView  className='flex-1 bg-white'>
      <View className='flex-row justify-between items-center p-4 '>
        <TouchableOpacity onPress={() => navigation.goBack()}>
            <Text className='text-black '>Back</Text> 
        </TouchableOpacity>
        <Text className='text-black text-lg font-semibold'>New Outfit</Text>
      </View>
      <View className='flex-1 items-center justify-center '>
        {
            selectedItems.sort((a,b) => {
              const order: Record<string, number> =  {shirt: 1, skirt: 2, pants:3, shoes: 4};
              return (order[a.type || ""] || 5) - (order[b.type || ""] || 5);
            }).map((item, index) => (
                <Image
                key={index}
                resizeMode='contain'
                source={{uri: item?.image}}
                style={{width:240, height: item?.type == "shoes" ? 180:240, marginBottom: index < selectedItems.length - 1 ? 60 : 0 }}
                /> 
         ))
        }
      </View>
      <View className='p-4'>
        <TextInput className='border-b border-gray-300 pb-2 text-gray-500' placeholder='Add a caption...' value={caption} onChangeText={setCaption} />
        <View className='mt-4'>
            <View className='flex-row items-center justify-between'>
                <Text className='text-gray-500'>Date</Text>
                <Text className='text-black'>{date || "Today"}</Text>
            </View>
            <View className='flex-row items-center justify-between mt-2'>
                <Text className='text-gray-500'>Add to OOTD story</Text>
                <Switch value={isOotd} onValueChange={setIsOotd} />
            </View>
            <View className='flex-row items-center justify-between mt-2 '>
                <Text className='text-gray-500'>Occasion</Text>
                <Text className='text-black'>{occasion}</Text>
            </View>
            <View className='flex-row items-center justify-between mt-2 '>
                <Text className='text-gray-500'>Visibility</Text>
                <Text className='text-black'>{visibility}</Text>
            </View>
        </View>
      </View>
      <TouchableOpacity 
        onPress={handleSave}
        disabled={loading}
        className='bg-black py-3 rounded-lg mx-4'>
            <Text className='text-white font-semibold text-center'>
              {loading ? "Saving..." : "Save outfit"}
            </Text>
        </TouchableOpacity>
    </SafeAreaView>
  )
 }

export default NewOutfitScreen

const styles = StyleSheet.create({})