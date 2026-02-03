import { Alert, Dimensions, Image, Pressable, SafeAreaView, ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native'
import React, { useEffect, useState } from 'react'
import { useIsFocused, useNavigation } from '@react-navigation/native';
import { Ionicons } from '@expo/vector-icons';
import moment from 'moment';
import { NavigationProp } from '../types/navigation';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { jwtDecode } from 'jwt-decode';
import axios from 'axios';
import { addOutfitToCalendar } from '../utils/calendar';

const {width,height} =Dimensions.get('window');

 const features = [
    {
      title: "AI Suggestions",
      image:
        "https://i.pinimg.com/736x/2e/3d/d1/2e3dd14ac81b207ee6d86bc99ef576eb.jpg",
      screen: "AiChat",
    },
    {
      title: "AI Outfit Maker",
      image:
        "https://i.pinimg.com/736x/50/83/0e/50830e372ee844c1f429b8ef89e26fd1.jpg",
      screen: "AIOutfit",
    },
    {
      title: "AI Try On",
      image:
        "https://i.pinimg.com/736x/c2/78/95/c2789530a2dc8c9dbfd4aa5e2e70d608.jpg",
      screen: "AITryOn",
    },
    {
      title: "Color Analysis",
      image:
        "https://i.pinimg.com/736x/84/bf/ce/84bfce1e46977d50631c4ef2f72f83b1.jpg",
      screen: "ColorAnalysis",
    },
  ];
  
  const popularItems = [
    {
      username: "Trisha Wushres",
      profile: "https://randomuser.me/api/portraits/women/1.jpg",
      image:
        "https://res.cloudinary.com/db1ccefar/image/upload/v1753859289/skirt3_oanqxj.png",
      itemName: "Floral Skirt",
    },
    {
      username: "Anna Cris",
      profile: "https://randomuser.me/api/portraits/women/2.jpg",
      image:
        "https://res.cloudinary.com/db1ccefar/image/upload/v1753975629/Untitled_design_3_syip4x.png",
      itemName: "Mens Jeans",
    },
    {
      username: "Isabella",
      profile: "https://randomuser.me/api/portraits/women/3.jpg",
      image:
        "https://res.cloudinary.com/db1ccefar/image/upload/v1753975802/Untitled_design_11_p7t2us.png",
      itemName: "Shoes",
    },
  ];
  
  const initialStories = [
    {
      username: "Your OOTD",
      avatar: "https://picsum.photos/100/100?random=8",
      isOwn: true,
      viewed: false,
    },
    {
      username: "_trishwushres",
      avatar: "https://picsum.photos/100/100?random=10",
      isOwn: false,
      viewed: false,
    },
    {
      username: "myglam",
      avatar: "https://picsum.photos/100/100?random=11",
      isOwn: false,
      viewed: false,
    },
    {
      username: "stylist",
      avatar: "https://picsum.photos/100/100?random=12",
      isOwn: false,
      viewed: false,
    },
  ];

  // const popularItems = [
  //   {
  //    id:"1",
  //    image: "",
  //    itemName: "",
  //    userName: "",
  //   },
  // ];
  
const HomeScreen = () => {
    const navigation = useNavigation<NavigationProp>();
    const isFocused = useIsFocused(); 
    const [savedOutfits, setSavedOutfits] = useState<Record<string, any>>({});
    const [stories, setStories] = useState(initialStories);
    const [shoeStory, setShowStory] = useState(false);
    const [userId, setUserId] = useState<string | null>(null);
    const [currentStory, setCurrentStory] = useState<{
        userName: string;
        avatar: string;
        durartion :number;
    } | null>(null);
    const generateDates = () => {
        const today = moment().startOf("day");
        const dates = [];
        for (let i = -3 ; i <= 3; i++) {
          dates.push({
            label:today.clone().add(i,"days").format("ddd, Do MMM"),
            outfit:i === 1
          });
        }
        return dates;
    }
    const dates = generateDates();
    
    useEffect( () => {
      const fetchToken = async () => {
        try{
          const token = await AsyncStorage.getItem("userToken");
          if(token){
            const decoded = jwtDecode(token) as {id:string};
            setUserId(decoded.id);
          }
        }
        catch(error:any){
          console.error("Error fetching token", error);
        }
      };
      const fetchSavedOutfits = async () => {
        if(!userId){
          console.log("Skipping: userId is not  available");
          return;
        };
        try{
          const token = await AsyncStorage.getItem("userToken");
          const response = await axios.get(`http://localhost:3000/save-outfit/user/${userId}`, {
            headers: {
              Authorization: `Bearer ${token}`,
            }
          });
          const outfits = response.data.reduce((acc: {[key:string]: any[]}, outfit:any) => {
            acc[outfit.date] = outfit.items;
            return acc; 
          }, {});
          setSavedOutfits(outfits);
         
        }
        catch(error:any){
          console.error("Failed to fatch saverd outfit", error);
        }
      }

      if(isFocused){
        fetchToken().then(() => {
          if(userId){
            fetchSavedOutfits();
          }
        });
      }
      const unsubscribe = navigation.addListener("focus", () => {
        const state = navigation.getState();
        const params = state?.routes[state.index].params;
        // if(params?.savedOutfits){
        //   setSavedOutfits((prev) => ({...prev, ...params?.savedOutfits}))
        // }
      });
      return unsubscribe;
        
    },[isFocused, userId, navigation]);
    console.log("Saved outfits", savedOutfits);
  return (
    <SafeAreaView className='flex-1 bg-white'>
     <ScrollView className='flex-1 bg-white'>
        <View className='flex-row items-center justify-between px-4 pt-4'>
            <Text className='text-3xl font-bold'>Fits</Text>
            <View className='flex-row items-center gap-3'>
                <TouchableOpacity className='bg-black px-4 py-1 rounded-full '>
                    <Text className='text-white font-semibold text-sm'>Upgrade</Text>
                </TouchableOpacity>
                <Ionicons name="notifications-outline" color="black" size={24}/>
                <Ionicons name="search-outline" color="black" size={24}/>
            </View>
        </View>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} className='mt-4 pl-4'>
            {stories.map((story, index) => (
                <Pressable key={index} className='mr-4 items-center'>
                    <View 
                    className={`w-16 h-16 rounded-full items-center justify-center relative ${story.viewed ? "border-2 border-gray-200" : "border-2 border-purple-400"} ${story.isOwn ? "border-2 border-gray-300" : "" }`}
                    >
                        <Image source={{uri:story.avatar}} 
                        className='w-16 h-16 rounded-full'/>
                        {story.isOwn && (
                            <View className='absolute bottom-0 right-0 w-5 h-5 rounded-full bg-black items-center justify-center border-2'>
                                <Text className='text-white text-xs'>+</Text>
                            </View>
                        )}
                    </View>
                    <Text className='text-xs mt-1'>{story.username}</Text>
                </Pressable>
            ))}
        </ScrollView>
        <View  className='flex-row items-center justify-between px-4 mt-6'>
            <Text className='text-lg font-semibold'>Your Week</Text>
            <Text className='text-gray-500'>Planner</Text>
        </View>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} className='mt-4 pl-4'>
          {dates?.map((date,i) => {
            const today =moment().format("ddd, Do MMM");
            const outfit = savedOutfits[date.label] || (date.label == today && savedOutfits[today] ? savedOutfits[today] : null);
            const handleAddToCalendar = async () => {
              const notes = Array.isArray(outfit) ? outfit.map((o: any) => o.type).join(", ") : "";
              const id = await addOutfitToCalendar(date.label, "Fitpick: Outfit planned", notes);
              if (id) Alert.alert("Added", "Outfit added to your calendar.");
              else Alert.alert("Calendar", "Allow calendar access in Settings to add events.");
            };
            return(
              <View className='mr-3' key={i} >
                <Pressable 
                onPress={() => {
                  navigation.navigate("AddOutfitScreen", {
                    date: date.label,
                    savedOutfits,
                  });
                }}
                className={`w-24 h-40 rounded-xl items-center justify-center overflow-hidden shadow-md ${outfit ? "bg-white" : "bg-gray-50"}`}
                >
                  {
                    !outfit && (
                      <View className='w-full h-full flex items-center justify-center'>
                        <Text className='text-3xl text-gray-400'>+</Text>
                      </View>
                    )
                  }
                  {
                    outfit && (
                      <View>
                        {outfit.find((item: any) => item.type == "shirt") && (
                          <Image
                          source={{uri:outfit.find((item:any) => item.type == "shirt")?.image}}
                          className='w-20 h-20'
                          resizeMode="contain"
                          style={{maxWidth: "100%", maxHeight: "50%"}}
                          />
                        )} 
                        {outfit.find((item: any) => item.type == "pants" || item.type == "skirts") && (
                          <Image
                          source={{uri:outfit.find((item:any) => item.type == "pants" || item.type == "skirts")?.image}}
                          className='w-20 h-20'
                          resizeMode="contain"
                          style={{maxWidth: "100%", maxHeight: "50%"}}
                          />
                        )}
                      </View>
                    )
                  }
                  {outfit && (
                    <TouchableOpacity
                      onPress={handleAddToCalendar}
                      style={styles.calendarBadge}
                      hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
                    >
                      <Ionicons name="calendar-outline" size={16} color="#333" />
                    </TouchableOpacity>
                  )}
                </Pressable>
                <Text className='text-xs text-gray-700 mt-1 text-center'>
                  {date.label}
                </Text>
              </View>
            )
})}
        </ScrollView>
        <View className='flex-row flex-wrap justify-between px-4 mt-6'>
          {
            features.map((feature, index) => (
              <Pressable
              onPress={() => navigation.navigate(feature.screen)}
              style={{
                backgroundColor:["#fde8e8","#e8f0fd","#e8fdf5","#fdf4e8"][index % 4],
                elevation:3,
              }}
               key={index} className='w-[48%] h-36 mb-4 rounded-2xl shadow-md overflow-hidden'>
                <View className='p-3'>
                  <Text className='font-bold text-[16px] text-gray-800'>{feature.title}</Text>
                  <Text className='text-xs text-gray-500 mt-1'>
                    {
                      index === 0 ? "Try Outfit Vitually" : index === 1 ? "Create Outfit with AI" : index === 2 ? "Try Outfit with AI" : "Find best colors"
                    }
                  </Text>
                </View>
                  <Image
                  style={{transform: [{rotate:"12deg"}], opacity:0.9}} 
                  className='w-20 h-20 absolute bottom-[-3] -right-1 rounded-s-lg' source={{uri:feature.image}}/>
              </Pressable>
            ))
          }
        </View>
        <View className='flex-row items-center justify-between px-4 mt-6'>
           <Text className='text-lg font-semibold'>Popular this week</Text>
           <Text className='text-gray-500'>More</Text> 
          </View>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} className='mt-4 pl-4'>
            {popularItems.map((item, index) => (
              <View key={index} className='mr-4 w-36'>
                <Image source={{uri:item?.image}} className='w-36 h-44 rounded-lg'/>
              <View className='flex-row items-center mt-2'>
              <Image source={{uri:item?.profile}} className='w-6 h-6  mr-2 rounded-full'/>
              <Text className='text-xs font-medium'>{item?.username}</Text>
              </View>
              <Text className='text-xs text-gray-500 mt-1 '>
                {item?.itemName}
              </Text>
              </View>
            ))}
          </ScrollView>
     </ScrollView>
    </SafeAreaView>
  )
}

export default HomeScreen

const styles = StyleSheet.create({
  calendarBadge: {
    position: "absolute",
    top: 6,
    right: 6,
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: "rgba(255,255,255,0.9)",
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 1,
    borderColor: "rgba(0,0,0,0.08)",
  },
})