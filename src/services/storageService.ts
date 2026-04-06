import AsyncStorage from '@react-native-async-storage/async-storage';
import EncryptedStorage from 'react-native-encrypted-storage';
import {Token, Transaction} from '../types';

const KEYS = {
  WALLET_ADDRESS: 'wallet_address',
  WALLET_EXISTS: 'wallet_exists',
  SELECTED_NETWORK: 'selected_network',
  CUSTOM_TOKENS: 'custom_tokens',
  TRANSACTIONS: 'transactions',
  PIN_SALT: 'pin_salt',
  BIOMETRIC_ENABLED: 'biometric_enabled',
  PRIVATE_KEY: 'wallet_private_key',
  MNEMONIC: 'wallet_mnemonic',
  PIN_HASH: 'pin_hash',
};

export const storageService = {
  // Wallet existence
  async setWalletExists(address: string): Promise<void> {
    await AsyncStorage.setItem(KEYS.WALLET_EXISTS, 'true');
    await AsyncStorage.setItem(KEYS.WALLET_ADDRESS, address);
  },

  async getWalletAddress(): Promise<string | null> {
    return AsyncStorage.getItem(KEYS.WALLET_ADDRESS);
  },

  async walletExists(): Promise<boolean> {
    const val = await AsyncStorage.getItem(KEYS.WALLET_EXISTS);
    return val === 'true';
  },

  // Network
  async saveNetwork(networkId: string): Promise<void> {
    await AsyncStorage.setItem(KEYS.SELECTED_NETWORK, networkId);
  },

  async getNetworkId(): Promise<string | null> {
    return AsyncStorage.getItem(KEYS.SELECTED_NETWORK);
  },

  // Custom tokens
  async saveCustomTokens(tokens: Token[]): Promise<void> {
    await AsyncStorage.setItem(KEYS.CUSTOM_TOKENS, JSON.stringify(tokens));
  },

  async getCustomTokens(): Promise<Token[]> {
    const data = await AsyncStorage.getItem(KEYS.CUSTOM_TOKENS);
    return data ? JSON.parse(data) : [];
  },

  // Transactions
  async saveTransactions(transactions: Transaction[]): Promise<void> {
    await AsyncStorage.setItem(KEYS.TRANSACTIONS, JSON.stringify(transactions));
  },

  async getTransactions(): Promise<Transaction[]> {
    const data = await AsyncStorage.getItem(KEYS.TRANSACTIONS);
    return data ? JSON.parse(data) : [];
  },

  // PIN
  async savePinData(hash: string, salt: string): Promise<void> {
    await EncryptedStorage.setItem(KEYS.PIN_HASH, hash);
    await AsyncStorage.setItem(KEYS.PIN_SALT, salt);
  },

  async getPinHash(): Promise<string | null> {
    return EncryptedStorage.getItem(KEYS.PIN_HASH);
  },

  async getPinSalt(): Promise<string | null> {
    return AsyncStorage.getItem(KEYS.PIN_SALT);
  },

  // Biometric
  async setBiometricEnabled(enabled: boolean): Promise<void> {
    await AsyncStorage.setItem(KEYS.BIOMETRIC_ENABLED, enabled ? 'true' : 'false');
  },

  async isBiometricEnabled(): Promise<boolean> {
    const val = await AsyncStorage.getItem(KEYS.BIOMETRIC_ENABLED);
    return val === 'true';
  },

  // Private key (encrypted)
  async savePrivateKey(privateKey: string): Promise<void> {
    await EncryptedStorage.setItem(KEYS.PRIVATE_KEY, privateKey);
  },

  async getPrivateKey(): Promise<string | null> {
    return EncryptedStorage.getItem(KEYS.PRIVATE_KEY);
  },

  // Mnemonic (encrypted)
  async saveMnemonic(mnemonic: string): Promise<void> {
    await EncryptedStorage.setItem(KEYS.MNEMONIC, mnemonic);
  },

  async getMnemonic(): Promise<string | null> {
    return EncryptedStorage.getItem(KEYS.MNEMONIC);
  },

  // Clear all wallet data
  async clearAll(): Promise<void> {
    await EncryptedStorage.removeItem(KEYS.PRIVATE_KEY);
    await EncryptedStorage.removeItem(KEYS.MNEMONIC);
    await EncryptedStorage.removeItem(KEYS.PIN_HASH);
    await AsyncStorage.multiRemove([
      KEYS.WALLET_ADDRESS,
      KEYS.WALLET_EXISTS,
      KEYS.SELECTED_NETWORK,
      KEYS.CUSTOM_TOKENS,
      KEYS.TRANSACTIONS,
      KEYS.PIN_SALT,
      KEYS.BIOMETRIC_ENABLED,
    ]);
  },
};
