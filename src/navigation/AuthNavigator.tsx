import React from 'react';
import {createNativeStackNavigator} from '@react-navigation/native-stack';
import {AuthStackParamList} from './types';

import WelcomeScreen from '../screens/auth/WelcomeScreen';
import CreateWalletScreen from '../screens/auth/CreateWalletScreen';
import ShowMnemonicScreen from '../screens/auth/ShowMnemonicScreen';
import ConfirmMnemonicScreen from '../screens/auth/ConfirmMnemonicScreen';
import ImportWalletScreen from '../screens/auth/ImportWalletScreen';
import SetPinScreen from '../screens/auth/SetPinScreen';

const Stack = createNativeStackNavigator<AuthStackParamList>();

export default function AuthNavigator() {
  return (
    <Stack.Navigator
      screenOptions={{
        headerShown: false,
        animation: 'slide_from_right',
      }}>
      <Stack.Screen name="Welcome" component={WelcomeScreen} />
      <Stack.Screen name="CreateWallet" component={CreateWalletScreen} />
      <Stack.Screen name="ShowMnemonic" component={ShowMnemonicScreen} />
      <Stack.Screen name="ConfirmMnemonic" component={ConfirmMnemonicScreen} />
      <Stack.Screen name="ImportWallet" component={ImportWalletScreen} />
      <Stack.Screen name="SetPin" component={SetPinScreen} />
    </Stack.Navigator>
  );
}
