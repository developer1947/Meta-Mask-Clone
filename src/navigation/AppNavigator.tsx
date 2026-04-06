import React, {useEffect} from 'react';
import {NavigationContainer} from '@react-navigation/native';
import {createNativeStackNavigator} from '@react-navigation/native-stack';
import {useDispatch, useSelector} from 'react-redux';
import {ActivityIndicator, View} from 'react-native';

import {RootState, AppDispatch} from '../store';
import {initializeApp} from '../store/slices/authSlice';
import {initNetwork} from '../store/slices/networkSlice';
import {loadWalletData} from '../store/slices/walletSlice';
import {storageService} from '../services/storageService';
import {COLORS} from '../constants/theme';

import AuthNavigator from './AuthNavigator';
import MainNavigator from './MainNavigator';
import LockScreen from '../screens/lock/LockScreen';
import AddTokenScreen from '../screens/main/AddTokenScreen';
import ChangePinScreen from '../screens/main/ChangePinScreen';
import {RootStackParamList} from './types';

const Stack = createNativeStackNavigator<RootStackParamList>();

export default function AppNavigator() {
  const dispatch = useDispatch<AppDispatch>();
  const {status, walletAddress} = useSelector((state: RootState) => state.auth);

  useEffect(() => {
    const init = async () => {
      const networkId = await storageService.getNetworkId();
      dispatch(initNetwork(networkId));
      dispatch(initializeApp());
    };
    init();
  }, [dispatch]);

  useEffect(() => {
    if (status === 'unlocked' && walletAddress) {
      dispatch(loadWalletData());
    }
  }, [status, walletAddress, dispatch]);

  if (status === 'loading') {
    return (
      <View
        style={{
          flex: 1,
          justifyContent: 'center',
          alignItems: 'center',
          backgroundColor: COLORS.background,
        }}>
        <ActivityIndicator size="large" color={COLORS.primary} />
      </View>
    );
  }

  return (
    <NavigationContainer>
      <Stack.Navigator screenOptions={{headerShown: false}}>
        {status === 'no_wallet' ? (
          <Stack.Screen name="Auth" component={AuthNavigator} />
        ) : status === 'locked' ? (
          <Stack.Screen name="Lock" component={LockScreen} />
        ) : (
          <>
            <Stack.Screen name="Main" component={MainNavigator} />
            <Stack.Screen name="AddToken" component={AddTokenScreen} />
            <Stack.Screen name="ChangePin" component={ChangePinScreen} />
          </>
        )}
      </Stack.Navigator>
    </NavigationContainer>
  );
}
