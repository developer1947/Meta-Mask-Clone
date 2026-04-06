import {Network} from '../types';

export const NETWORKS: Record<string, Network> = {
  sepolia: {
    id: 'sepolia',
    name: 'Sepolia Testnet',
    chainId: 11155111,
    rpcUrl: 'https://ethereum-sepolia-rpc.publicnode.com',
    symbol: 'ETH',
    explorer: 'https://sepolia.etherscan.io',
    isTestnet: true,
  },
  bsc_testnet: {
    id: 'bsc_testnet',
    name: 'BSC Testnet',
    chainId: 97,
    rpcUrl: 'https://data-seed-prebsc-1-s1.binance.org:8545',
    symbol: 'BNB',
    explorer: 'https://testnet.bscscan.com',
    isTestnet: true,
  },
  ethereum: {
    id: 'ethereum',
    name: 'Ethereum Mainnet',
    chainId: 1,
    rpcUrl: 'https://eth.public-rpc.com',
    symbol: 'ETH',
    explorer: 'https://etherscan.io',
    isTestnet: false,
  },
  bsc: {
    id: 'bsc',
    name: 'BNB Smart Chain',
    chainId: 56,
    rpcUrl: 'https://bsc-dataseed.binance.org',
    symbol: 'BNB',
    explorer: 'https://bscscan.com',
    isTestnet: false,
  },
};

export const DEFAULT_NETWORK = NETWORKS.sepolia;
