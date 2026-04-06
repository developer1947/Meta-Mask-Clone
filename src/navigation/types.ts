import {NavigatorScreenParams} from '@react-navigation/native';

export type AuthStackParamList = {
  Welcome: undefined;
  CreateWallet: undefined;
  ShowMnemonic: {mnemonic: string};
  ConfirmMnemonic: {mnemonic: string};
  ImportWallet: undefined;
  SetPin: {mnemonic?: string; privateKey?: string; mode: 'create' | 'change'};
};

export type MainTabParamList = {
  Dashboard: undefined;
  Send: {tokenAddress?: string; tokenSymbol?: string; decimals?: number};
  Receive: undefined;
  History: undefined;
  Settings: undefined;
};

export type RootStackParamList = {
  Auth: NavigatorScreenParams<AuthStackParamList>;
  Main: NavigatorScreenParams<MainTabParamList>;
  Lock: undefined;
  AddToken: undefined;
  ChangePin: undefined;
};

declare global {
  namespace ReactNavigation {
    interface RootParamList extends RootStackParamList {}
  }
}
