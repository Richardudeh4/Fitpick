import { ActivityIndicator, Linking, ScrollView, StyleSheet, Text, TextInput, TouchableOpacity, View } from 'react-native'
import React, { useState } from 'react'
import { useNavigation } from '@react-navigation/native'
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import Constants from "expo-constants";

const AiAssistant = () => {
    const navigation = useNavigation();
    const [query,setQuery] = useState("");
    const [isLoading,setIsLoading] = useState(false);
    const [messages,setMessages] = useState([
        {
            id: "1",
            text: "Hello, how can I help you today with your outfit?",
            sender: "ai",
        }
    ])

    const suggestions = [
        {
            id: "1",
            text: "What should I wear for a job interview?",
            icon: "briefcase-outline"
        },
        {
            id: "2",
            text: "Outfit ideas for a first date",
            icon: "heart-outline"
        },
        {
            id: "3",
            text: "Casual outfit for coffee",
            icon: "cafe-outline"
        },
        {
            id: "4",
            text: "Dress code for a wedding",
            icon: "rose-outline"
        },
        {
            id: "5",
            text: "What to wear in summer?",
            icon: "sunny-outline"
        },
        {
            id: "6",
            text: "Office-appropriate outfit",
            icon: "business-outline"
        },
        {
            id: "7",
            text: "Gym outfit recommendations",
            icon: "fitness-outline"
        },
        {
            id: "8",
            text: "Evening party outfit ideas",
            icon: "sparkles-outline"
        },
        {
            id: "9",
            text: "Comfortable travel outfit",
            icon: "airplane-outline"
        },
        {
            id: "10",
            text: "Mix and match my clothes",
            icon: "shuffle-outline"
        }
    ];

    const OpenAiApiKey = Constants.expoConfig?.extra?.openaiApiKey as string  | undefined;
    const OpenAiUrl =  `${Constants.expoConfig?.extra?.openaiUrl}/chat/completions` as string;

    const handleSend = async() => {

       if(!query.trim()) return; 
       const userMessage = {id: Date.now().toString(), text:query, sender: "user"};
       setMessages((prev) => [...prev, userMessage]);
       setQuery("");
       setIsLoading(true);
       try{
        const response = await fetch(OpenAiUrl, {
            method: "POST",
            headers: {
                "Content-Type": "application/json",
                "Authorization": `Bearer ${OpenAiApiKey}`,
            },
            body: JSON.stringify({
                model: "llama-3.3-70b-versatile",
                messages: [
                    {role: "system", content: "You are a helpful assistant that provides fashion advice and outfit sugesstions.also provide links when needed"},
                    {role: "user", content: query},
                ],
                max_tokens: 150,
            }),
        });
        if(!response.ok){
         throw new Error(`HTTP error: ${response.status}`);   
        };
        const data = await response.json();
        if(!data.choices || !data.choices[0] || !data.choices[0].message || !data.choices[0].message.content){
            throw new Error("Invalid response from OpenAI");
        }
        const aiResponse = data.choices[0].message.content;
        const enhancedResponse = aiResponse.replace("dress", "dress 👗")
        .replace("shoes", "shoes 👟")
        .replace("shirt", "shirt 👕")
        .replace("pants", "pants 👖")
        .replace("skirt", "skirt 👗")
        .replace("http", "[link](")
        .replace("party", "party 🎉");

        setMessages((prev) => [
            ...prev,
            {id: Date.now().toString() + 1, text: enhancedResponse, sender: "ai"},
        ])
       }
       catch(error:any){
        console.log("Error sending message to OpenAI", error);
        setMessages((prev) => [
            ...prev,
            {
            id: (Date.now() + 1).toString(),
            text: `Sorry we are having issues getting suggestions. Try again (${error.message})`,
            sender: "ai",
            },
        ]);
       }
       finally{
        setIsLoading(false);
       }
    };
    const handleSuggestion = (suggestion : string) => {

        setQuery(suggestion);
        handleSend();
    }
  return (
    <SafeAreaView className='flex-1 bg-gray-100'>
        <View className='flex flex-row justify-between items-center p-4 bg-white border-b border-gray-200'>
            <TouchableOpacity onPress={() => navigation.goBack()}>
            <Ionicons name="chevron-back" size={24} color="#333"/>    
            </TouchableOpacity>
            <Text className='text-xl font-bold text-gray-800'>Ai Fashion Assistant</Text>
            <View className='w-6'/>
        </View>
        <ScrollView className='flex-1 p-4' contentContainerStyle={{paddingBottom:20}}>
{
    messages.map((message) => (
        <View key={message.id} className={`mb-3 p-3 rounded-lg max-w-[80%] ${message.sender == "user" ? "bg-cyan-200 slef-end" : "bg-cyan-100"}`}>
           <Text className='text-base text-gray-800'>{message.text}</Text>
           {
            message.sender == "ai" && message.text.includes("[link]") && message.text.split("[link](").slice(1).map((part, index) => {
                const [url,rest] = part.split(")");
                if(url){
                    return (
                    <TouchableOpacity key={index}
                    onPress={() => Linking.openURL(url)}
                    className='mt-2'
                    >
                        <Text className='text-blue-600 text-sm'>
                            visit {url}
                        </Text>

                    </TouchableOpacity>);
                }
            })}
           {/* {
            message.sender == "ai" && message.text.includes("[link](") && message.text.split(["[link]("].slice(1).map((part, index) => {
                const [url,rest] = part.split(") ");
                if(url){
                    return (
                    <TouchableOpacity key={index}
                    onPress={() => Linking.openURL(url)}
                    className='mt-2'
                    >
                        <Text className='text-blue-600 text-sm'>
                            visit {url}
                        </Text>

                    </TouchableOpacity>);
                }
            }))
           } */}
        </View>
    ))
}

{ 
isLoading && (
    <View className='flex items-center mt-4'>
        <ActivityIndicator
        size={"large"}
        color="#1e90ff"
        />
        <Text className='text-gray-600 mt-2'>Fetching Suggestions for the day </Text>
    </View>
)
    
}

        </ScrollView>
        <View className='px-4 py-3 bg-white border-t border-gray-200'>
            <Text className='text-lg font-bold text-gray-700 mb-3'>Quick Suggestions:</Text>
            <ScrollView horizontal showsHorizontalScrollIndicator={false} className='flex-row'>
                {suggestions.map((suggestion, index) => (
                    <TouchableOpacity
                        key={suggestion.id}
                        onPress={() => handleSuggestion(suggestion.text)}
                        className='bg-gray-100 px-4 py-2 rounded-full mr-2 flex-row items-center'
                    >
                        <Ionicons name={suggestion.icon as any} size={16} color="#666" />
                        <Text className='text-sm text-gray-700 ml-2'>{suggestion.text}</Text>
                    </TouchableOpacity>
                ))}
            </ScrollView>
        </View> 
        <View className='flex-row items-center p-4 bg-white border-t border-gray-200'>
            <TextInput
            className='flex-1 h-10 bg-gray-100 rounded-full px-4 text-base text-gray-800'
            value={query}
            onChangeText={setQuery}
            placeholder='Ask me anything about your outfit...'
            placeholderTextColor="#999"
            returnKeyType='send'
            />
            <TouchableOpacity
            onPress={handleSend}
            disabled={isLoading}
             className={`ml-2 w-10 h-10 bg-blue-500 rounded-full items-center justify-center`}>
                <Ionicons name="send" size={20}  color={isLoading ? "#ccc" : "#fff"} />
            </TouchableOpacity>
        </View>
    </SafeAreaView>
  )
}

export  default AiAssistant

const styles = StyleSheet.create({})