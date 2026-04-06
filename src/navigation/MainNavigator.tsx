import React from 'react';
import {createBottomTabNavigator} from '@react-navigation/bottom-tabs';
import {Text, View} from 'react-native';
import {MainTabParamList} from './types';
import {COLORS, FONT_SIZE} from '../constants/theme';

import DashboardScreen from '../screens/main/DashboardScreen';
import SendScreen from '../screens/main/SendScreen';
import ReceiveScreen from '../screens/main/ReceiveScreen';
import TransactionHistoryScreen from '../screens/main/TransactionHistoryScreen';
import SettingsScreen from '../screens/main/SettingsScreen';

const Tab = createBottomTabNavigator<MainTabParamList>();

const TabIcon = ({
  label,
  focused,
  emoji,
}: {
  label: string;
  focused: boolean;
  emoji: string;
}) => (
  <View style={{alignItems: 'center', paddingTop: 4, width: 60}}>
    <Text style={{fontSize: 22}}>{emoji}</Text>
    <Text
      numberOfLines={1}
      style={{
        fontSize: 10,
        color: focused ? COLORS.primary : COLORS.textMuted,
        marginTop: 2,
      }}>
      {label}
    </Text>
  </View>
);

export default function MainNavigator() {
  return (
    <Tab.Navigator
      screenOptions={{
        headerShown: false,
        tabBarStyle: {
          backgroundColor: COLORS.surface,
          borderTopColor: COLORS.border,
          borderTopWidth: 1,
          height: 70,
          paddingBottom: 8,
        },
        tabBarShowLabel: false,
      }}>
      <Tab.Screen
        name="Dashboard"
        component={DashboardScreen}
        options={{
          tabBarIcon: ({focused}) => (
            <TabIcon label="Wallet" focused={focused} emoji="💰" />
          ),
        }}
      />
      <Tab.Screen
        name="Send"
        component={SendScreen}
        initialParams={{}}
        options={{
          tabBarIcon: ({focused}) => (
            <TabIcon label="Send" focused={focused} emoji="📤" />
          ),
        }}
      />
      <Tab.Screen
        name="Receive"
        component={ReceiveScreen}
        options={{
          tabBarIcon: ({focused}) => (
            <TabIcon label="Receive" focused={focused} emoji="📥" />
          ),
        }}
      />
      <Tab.Screen
        name="History"
        component={TransactionHistoryScreen}
        options={{
          tabBarIcon: ({focused}) => (
            <TabIcon label="History" focused={focused} emoji="📋" />
          ),
        }}
      />
      <Tab.Screen
        name="Settings"
        component={SettingsScreen}
        options={{
          tabBarIcon: ({focused}) => (
            <TabIcon label="Settings" focused={focused} emoji="⚙️" />
          ),
        }}
      />
    </Tab.Navigator>
  );
}
