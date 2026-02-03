import { NativeStackNavigationProp } from '@react-navigation/native-stack';

export type RootStackParamList = {
  Tabs: undefined;
  AddOutfitScreen: {
    date: string;
    savedOutfits: Record<string, any>;
  };
  DesignRoomScreen: {
    selectedItems: Array<{ id: number; image: string; type: string; gender: string; }>;
    date: string;
    savedOutfits: Record<string, any>;
  };
};

export type NavigationProp = NativeStackNavigationProp<RootStackParamList>;



