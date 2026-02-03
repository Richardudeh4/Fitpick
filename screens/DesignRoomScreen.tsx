import { Dimensions, Image, StyleSheet, Text, TouchableOpacity, View } from 'react-native'
import React, { useEffect, useState } from 'react'
import { useRoute, RouteProp, useNavigation } from '@react-navigation/native';
import { NavigationProp, RootStackParamList } from '../types/navigation';
import { SafeAreaView } from 'react-native-safe-area-context';
import Animated, { useAnimatedStyle, useSharedValue } from 'react-native-reanimated';
import { Gesture, GestureDetector } from 'react-native-gesture-handler';
 
const {width,height} = Dimensions.get("window");

type DesignRoomScreenRouteProp = RouteProp<RootStackParamList, 'DesignRoomScreen'>;

interface clothingItem {
id:number;
image: string;
x: number;
y:number;
type?: "pants" | "shirt" | "skirts" | "shoes";
gender?: "m" | "f" | "unisex";

}



const DraggableClothingItem = ({item, onPositionChange}: {item: clothingItem, onPositionChange: (id: number, x: number, y: number) => void}) => {
  
    const initialX = useSharedValue(item.x);
    const initialY = useSharedValue(item.y);
    const translateX = useSharedValue(item.x);
    const translateY = useSharedValue(item.y);

    useEffect(() => {
        initialX.value = item.x;
        initialY.value = item.y;
        translateX.value = item.x;
        translateY.value = item.y;
    }, [item.x, item.y]);

    const panGesture = Gesture.Pan().onUpdate((e) => {
        translateX.value = e.translationX + initialX.value;
        translateY.value = e.translationY + initialY.value;
    }).onEnd(() => {
        initialX.value = translateX.value;
        initialY.value = translateY.value;
        onPositionChange(item.id, translateX.value, translateY.value);
    });
    const animateStyle = useAnimatedStyle(() => ({
        transform: [{translateX: translateX.value}, {translateY: translateY.value}],
        position: "absolute",
        zIndex: item.type == "shirt" || item.type == "skirts" ? 20: 10
    }))
    return (
        <GestureDetector gesture={panGesture}>
           <Animated.View style={animateStyle}>
            <Image source={{uri: item?.image}} style={{width: 240, height: item.type == "shoes" ? 180:240 }} resizeMode='contain'/>
           </Animated.View>
        </GestureDetector>
    )
}

const DesignRoomScreen = () => {
    const route = useRoute<DesignRoomScreenRouteProp >();
    const navigation  = useNavigation();
    const {selectedItems,date,savedOutfits} = route.params as {
        selectedItems: clothingItem[],
        date:string;
        savedOutfits: {[key: string]: any[]};

    };
    const [clothes, setClothes ]= useState<clothingItem[]>([]);

    useEffect(() => {
        const inititialClothes = selectedItems.map((item) => {
            const xPosition = width / 2 - 120; 
            let yPosition;
            const shirtItem = selectedItems.find((i) => i.type === "shirt"); 
            const pantsItem = selectedItems.find((i) => i.type === "pants"); 
            const shoesItem = selectedItems.find((i) => i.type === "shoes"); 
           if(item?.type == "shirt" || item?.type == "skirts"){
            yPosition = height / 2 - 240 - 100;
           }
           else if(item?.type == "pants"){
            yPosition = shirtItem ? height / 2 - 100 : height / 2;
           }
           else if(item?.type == "shoes"){
            yPosition = (pantsItem || shirtItem) ? height / 2 + 100 : height/2 + 60;
           }
           else{
            yPosition = height / 2;
           }
           return {
            ...item,
            x: xPosition,
            y: yPosition,
           }
     })
     setClothes(inititialClothes);
},[selectedItems])
  return (
    <SafeAreaView className='flex-1 bg-black'>
      <View className='flex-row justify-between items-center p-4'>
        <Text className='text-white text-lg'>{date}</Text>
        <TouchableOpacity  onPress={() => navigation.navigate("NewOutfitScreen",
            {selectedItems, date, savedOutfits})} className='bg-gray-700  p-2 rounded'>
            <Text className='text-white'>Next</Text>    
             </TouchableOpacity>
      </View>
      <View className='flex-1'>
        {clothes.map((item) => (
            <DraggableClothingItem 
                key={item.id} 
                item={item}
                onPositionChange={(id, x, y) => {
                    setClothes(prev => prev.map(cloth => 
                        cloth.id === id ? {...cloth, x, y} : cloth
                    ));
                }}
            />
        ))}
      </View>
      <View className='flex-row justify-between p-4'>
        <TouchableOpacity className='bg-gray-700 p-2 rounded'>
            <Text className='text-white'>Add clothes</Text>
        </TouchableOpacity>
        <TouchableOpacity className='bg-gray-700 p-2 rounded'>
            <Text className='text-white'>  Sticker</Text>
        </TouchableOpacity>
        <TouchableOpacity className='bg-gray-700 p-2 rounded'>
            <Text className='text-white' >Background</Text>
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  ) 
}

export default DesignRoomScreen

const styles = StyleSheet.create({})