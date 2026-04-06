export interface Network {
  id: string;
  name: string;
  chainId: number;
  rpcUrl: string;
  symbol: string;
  explorer: string;
  isTestnet?: boolean;
}

export interface Token {
  symbol: string;
  name: string;
  address: string;
  decimals: number;
  balance: string;
  isNative?: boolean;
}

export interface Transaction {
  hash: string;
  from: string;
  to: string;
  value: string;
  gasPrice?: string;
  gasUsed?: string;
  status: 'pending' | 'success' | 'failed';
  timestamp: number;
  tokenSymbol?: string;
  tokenAddress?: string;
  networkId: string;
}

export type AuthStatus = 'loading' | 'no_wallet' | 'locked' | 'unlocked';

export interface GasEstimate {
  gasPrice: string;
  gasLimit: string;
  gasFee: string;
}
