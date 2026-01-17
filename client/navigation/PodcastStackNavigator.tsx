import React from "react";
import { createNativeStackNavigator } from "@react-navigation/native-stack";
import PodcastScreen from "@/screens/PodcastScreen";
import { useScreenOptions } from "@/hooks/useScreenOptions";

export type PodcastStackParamList = {
  Podcast: undefined;
};

const Stack = createNativeStackNavigator<PodcastStackParamList>();

export default function PodcastStackNavigator() {
  const screenOptions = useScreenOptions();

  return (
    <Stack.Navigator screenOptions={screenOptions}>
      <Stack.Screen
        name="Podcast"
        component={PodcastScreen}
        options={{
          headerTitle: "Podcast",
        }}
      />
    </Stack.Navigator>
  );
}
