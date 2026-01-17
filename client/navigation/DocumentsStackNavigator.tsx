import React from "react";
import { createNativeStackNavigator } from "@react-navigation/native-stack";
import DocumentsScreen from "@/screens/DocumentsScreen";
import SettingsScreen from "@/screens/SettingsScreen";
import { HeaderTitle } from "@/components/HeaderTitle";
import { useScreenOptions } from "@/hooks/useScreenOptions";

export type DocumentsStackParamList = {
  Documents: undefined;
  Settings: undefined;
};

const Stack = createNativeStackNavigator<DocumentsStackParamList>();

export default function DocumentsStackNavigator() {
  const screenOptions = useScreenOptions();

  return (
    <Stack.Navigator screenOptions={screenOptions}>
      <Stack.Screen
        name="Documents"
        component={DocumentsScreen}
        options={{
          headerTitle: () => <HeaderTitle title="NotebookLM" />,
        }}
      />
      <Stack.Screen
        name="Settings"
        component={SettingsScreen}
        options={{
          headerTitle: "Settings",
        }}
      />
    </Stack.Navigator>
  );
}
