import { ActivityIndicator, Image, ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native'
import React, { useEffect, useState } from 'react'
import useAuthStore from '../store/auth';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import axios from 'axios';
import { mpants, mshirts, pants, shoes, skirts, tops } from '../images';


const ProfileScreen = () => {
  const [activeTab, setActiveTab] = useState("Clothes");
  const [activeCategory, setActiveCategory] = useState("All");
  const { logout, user, token, fetchUser } = useAuthStore();
  const [loading, setLoading] = useState(false);
  const [outfits, setOutfits] = useState<any[]>([]);
  const userName = user?.username || "richard";
  const email = user?.email || "richard@gmail.com";
  const followerCount = user?.followers?.length || 0;
  const followingCount = user?.following?.length || 0;
  const profileImage = user?.profileImage || "https://picsum.photos/100/100?random=1";
  const popularClothes = [...pants, ...tops, ...skirts, ...shoes, ...mpants, ...mshirts, ...shoes].filter((item) => item.image);
  
  // Fetch user if not loaded
  useEffect(() => {
    if (token && !user) {
      console.log("👤 User not loaded, fetching user...");
      fetchUser();
    }
  }, [token, user, fetchUser]);

  useEffect(() => {
    const fetchOutfits = async () => {
      console.log("🔍 Fetching outfits...");
      console.log("Full user object:", JSON.stringify(user, null, 2));
      console.log("User ID (_id):", user?._id);
      console.log("User ID (id):", user?.id);
      console.log("Token exists:", !!token);
      
      // Try both _id and id fields (MongoDB can return either)
      const userId = user?._id || user?.id;
      
      if (!userId || !token) {
        console.log("❌ Missing user ID or token, skipping fetch");
        console.log("User object keys:", user ? Object.keys(user) : "user is null");
        return;
      }
      
      setLoading(true);
      try {
        const url = `http://localhost:3000/save-outfit/user/${userId}`;
        console.log("📡 Making request to:", url);
        
        const response = await axios.get(url, {
          headers: {
            Authorization: `Bearer ${token}`,
          }
        });
        
        console.log("✅ API Response received:");
        console.log("Response status:", response.status);
        console.log("Response data:", JSON.stringify(response.data, null, 2));
        console.log("Response type:", Array.isArray(response.data));
        console.log("Response length:", Array.isArray(response.data) ? response.data.length : "Not an array");
        
        const outfitsData = Array.isArray(response.data) ? response.data : [];
        console.log("Setting outfits with:", outfitsData.length, "items");
        setOutfits(outfitsData);
      }
      catch (err: any) {
        console.error("❌ Error fetching outfits:", err);
        console.error("Error message:", err?.message);
        console.error("Error response:", err?.response?.data);
        console.error("Error status:", err?.response?.status);
        setOutfits([]);
      }
      finally {
        setLoading(false);
        console.log("🏁 Fetch complete, loading set to false");
      }
    };
    fetchOutfits();
  }, [user?._id, user?.id, token]);

  const filteredClothes = activeCategory == "All" ? popularClothes : popularClothes.filter((item) => {
    switch (activeCategory) {
      case "Tops":
        return item.type == "shirt";
      case "Bottoms":
        return item.type == "pants" || item.type == "skirts";
      case "Shoes":
        return item.type == "shoes";
      default:
        return true;
    }
  });

  useEffect(() => {
    console.log("📦 Outfits state updated:", outfits.length, "outfits");
    if (outfits.length > 0) {
      console.log("First outfit:", JSON.stringify(outfits[0], null, 2));
    }
  }, [outfits]);

  const sortItems = (items: any) => {
    if (!items || !Array.isArray(items)) {
      console.log("⚠️ sortItems received invalid items:", items);
      return [];
    }
    const order = ["shirt", "pants", "skirts", "shoes"];
    return [...items].sort((a: any, b: any) => order.indexOf(a.type) - order.indexOf(b.type));
  }

  return (
    <SafeAreaView className='flex-1 bg-gray-50'>
      <ScrollView>
        <View className='flex-row items-center justify-between px-4 pt-2'>
          <Text className='text-2xl font-bold'> richard</Text>
          <View className='flex-row gap-3 '>
            <Ionicons name="calendar-outline" size={24} color="black" />
            <Ionicons name="pie-chart-outline" size={24} color="black" />
            <Ionicons name="menu-outline" size={24} color="black" />
          </View>
        </View>

        <View className='flex-row items-center px-4 mt-4'>
          <TouchableOpacity className='relative'>
            <Image source={{ uri: profileImage }} className='w-20 h-20 rounded-full' />
            <View className='absolute bottom-0 right-0 w-6 h-6 rounded-full bg-black flex flex-row items-center justify-center border-2 text-center'>
              <Text className='text-lg text-white'>+</Text>
            </View>
          </TouchableOpacity>
          <View className='ml-4'>
            <Text className='text-lg font-semibold'>{userName}</Text>
            <Text className='text-sm text-gray-500'>{email}</Text>
            <View className='flex-row mt-1 gap-2'>
              <Text className='text-gray-600'>
                <Text className='font-bold'>{followerCount}</Text> Followers
              </Text>
              <Text className='text-gray-600'>
                <Text className='font-bold'>{followingCount}</Text> Following
              </Text>
            </View>
          </View>
        </View>
        <View className='flex-row px-4 mt-4 gap-3'>
          <TouchableOpacity className='flex-1 bg-gray-100 rounded-lg py-2 items-center'>
            <Text className='font-medium'>Edit Profile</Text>
          </TouchableOpacity>
          <TouchableOpacity className='flex-1 bg-gray-100 rounded-lg py-2 items-center'>
            <Text className='font-medium'>Share Profile</Text>
          </TouchableOpacity>
        </View>
        <View className='flex-row mt-5 border-b border-gray-200 gap-3 justify-around'>
          {["Clothes", "Outfits", "Collections"].map((tab, index) => (
            <TouchableOpacity
              onPress={() => setActiveTab(tab)}
              key={index} className='pb-2'>
              <Text className={`text-base font-medium ${activeTab === tab ? "text-black" : "text-gray-400"}`}>{tab}
              </Text>
              {activeTab == tab && (<View className='h-0.5 bg-black mt-2' />)}
            </TouchableOpacity>
          ))}
        </View>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} className='mt-3 pl-4'>
          {["All", "Tops", "Bottoms", "Shoes", "Outerwear"].map((cat, i) => (
            <TouchableOpacity onPress={() => setActiveCategory(cat)} key={i} className={`px-3 mr-4 rounded-full ${activeCategory === cat ? "text-black" : "text-gray-400"}`}>
              <Text className={`text-base font-medium ${activeCategory === cat ? "text-black" : "text-gray-400"}`}>{cat}
              </Text>
              {activeCategory == cat && (<View className='h-0.5 bg-black mt-2' />)}
            </TouchableOpacity>
          ))}
        </ScrollView>
        {
          activeTab === "Clothes" && (
            <View className='px-2'>
              {
                filteredClothes.length == 0 ? (
                  <Text>
                    No clothes available in this category
                  </Text>
                ) : (
                  <View className='flex-row flex-wrap justify-between px-4 mt-2 mb-20'>
                    {
                      filteredClothes.map((item,i) => (
                        <View key={i} className='w-1/3 p-1.5'>
                          <View
                            style={{
                              shadowColor: "#000",
                              shadowOffset: { width: 0, height: 2 },
                              shadowOpacity: 0.1,
                              shadowRadius: 4,
                              elevation: 3,
                            }}
                            className='bg-white rounded-lg shadow-sm border border-gray-100 overflow-hidden'>
                            <Image source={{ uri: item.image }} className='w-full h-32 rounded-lg' resizeMode='contain' />
                            <View >
                              <Text>{item?.type} ({item?.gender})</Text>
                            </View>
                          </View>
                        </View>
                      ))
                    }
                  </View>
                )
              }

            </View>

          )
        }

        {
          activeTab ===  "Outfits" && (
            <View className='px-2'>
              {
                loading ? (
                  <View className='items-center justify-center mt-10'>
                    <ActivityIndicator size="large" color="#000" />
                    <Text className='mt-4 text-gray-500'>Loading outfits...</Text>
                  </View>
                ) : outfits.length == 0 ? (
                  <View className='items-center justify-center mt-10'>
                    <Text className='text-gray-500 text-center'>No outfits saved</Text>
                    <Text className='text-gray-400 text-sm mt-2'>Outfits count: {outfits.length}</Text>
                  </View>
                ) : (
                  <View className='flex-row flex-wrap px-2 mb-20'>
                    {
                      outfits?.map((outfit, i) => {
                        if (!outfit || !outfit.items || !Array.isArray(outfit.items)) {
                          console.log(`⚠️ Invalid outfit at index ${i}:`, outfit);
                          return null;
                        }
                        return (
                          <View key={outfit._id || i} className='w-1/2 p-1.5'>
                            <View
                              style={{
                                shadowColor: "#000",
                                shadowOffset: { width: 0, height: 2 },
                                shadowOpacity: 0.1,
                                shadowRadius: 4,
                                elevation: 3,
                              }}
                              className='bg-white rounded-lg shadow-sm border border-gray-100 overflow-hidden'>
                              {
                                sortItems(outfit.items || []).map((item: any, index: number) => (
                                  <Image
                                    key={`${outfit._id || i}-${item.id || index}-${index}`}
                                    source={{ uri: item.image }}
                                    className='w-full h-36'
                                    resizeMode="contain"
                                    style={{ marginVertical: -20 }}
                                  />
                                ))
                              }
                             <View className="p-3">
                              <Text className='text-sm font-semibold text-gray-800'>{outfit?.date}</Text>
                              <Text className='text-xs font-medium text-gray-600'>{outfit.occasion}</Text>
                              <Text className='text-sm text-gray-500 mt-1'>
                                {outfit.items.map((item:any) => item.type).join(",  ")}
                                </Text>
                             </View>
                            </View>
                          </View>
                        );
                      })
                    } 
                  </View>
                )
              }
            </View>
          )
        }


      </ScrollView>
    </SafeAreaView>
  )
}

export default ProfileScreen

const styles = StyleSheet.create({})