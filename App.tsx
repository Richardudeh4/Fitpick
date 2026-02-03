import { StatusBar } from 'expo-status-bar';
import { Image, StyleSheet, View } from 'react-native';
import React, { useEffect, useState } from 'react';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withSpring,
  withTiming,
  withDelay,
} from 'react-native-reanimated';
import "./global.css";
import { NavigationContainer } from '@react-navigation/native';
import RootNavigator from './navigation/RootNavigator';
import { GestureHandlerRootView } from 'react-native-gesture-handler';

const SPLASH_DURATION_MS = 2200;

export default function App() {
  const [showSplash, setShowSplash] = useState(true);

  const logoScale = useSharedValue(0.6);
  const logoOpacity = useSharedValue(0);
  const textOpacity = useSharedValue(0);
  const textTranslateY = useSharedValue(16);
  const progressWidth = useSharedValue(0);

  useEffect(() => {
    const timer = setTimeout(() => setShowSplash(false), SPLASH_DURATION_MS);
    return () => clearTimeout(timer);
  }, []);

  useEffect(() => {
    logoOpacity.value = withTiming(1, { duration: 400 });
    logoScale.value = withSpring(1, {
      damping: 12,
      stiffness: 100,
    });

    textOpacity.value = withDelay(350, withTiming(1, { duration: 500 }));
    textTranslateY.value = withDelay(
      350,
      withSpring(0, { damping: 14, stiffness: 120 })
    );

    progressWidth.value = withDelay(
      400,
      withTiming(1, { duration: SPLASH_DURATION_MS - 600 })
    );
  }, []);

  const logoAnimatedStyle = useAnimatedStyle(() => ({
    opacity: logoOpacity.value,
    transform: [{ scale: logoScale.value }],
  }));

  const textAnimatedStyle = useAnimatedStyle(() => ({
    opacity: textOpacity.value,
    transform: [{ translateY: textTranslateY.value }],
  }));

  const progressAnimatedStyle = useAnimatedStyle(() => ({
    width: `${progressWidth.value * 100}%`,
  }));

  if (showSplash) {
    return (
      <View style={styles.splash}>
        <StatusBar style="dark" />
        <Animated.View style={[styles.splashImageWrap, logoAnimatedStyle]}>
          <Image
            source={require('./assets/wardrobe.png')}
            style={styles.splashImage}
            resizeMode="contain"
          />
        </Animated.View>
        <Animated.Text style={[styles.splashTitle, textAnimatedStyle]}>
          Fitpick
        </Animated.Text>
        <View style={styles.progressTrack}>
          <Animated.View style={[styles.progressBar, progressAnimatedStyle]} />
        </View>
      </View>
    );
  }

  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <NavigationContainer>
        <RootNavigator />
      </NavigationContainer>
    </GestureHandlerRootView>
  );
}

const styles = StyleSheet.create({
  splash: {
    flex: 1,
    backgroundColor: '#ffffff',
    alignItems: 'center',
    justifyContent: 'center',
  },
  splashImageWrap: {
    marginBottom: 24,
  },
  splashImage: {
    width: 160,
    height: 160,
  },
  splashTitle: {
    fontSize: 36,
    fontWeight: '700',
    color: '#000',
    letterSpacing: 0.5,
  },
  progressTrack: {
    position: 'absolute',
    bottom: 80,
    left: 48,
    right: 48,
    height: 3,
    backgroundColor: 'rgba(0,0,0,0.08)',
    borderRadius: 2,
    overflow: 'hidden',
  },
  progressBar: {
    height: '100%',
    backgroundColor: '#000',
    borderRadius: 2,
  },
});
