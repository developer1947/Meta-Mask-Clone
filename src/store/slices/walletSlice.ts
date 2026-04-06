import {createSlice, createAsyncThunk, PayloadAction} from '@reduxjs/toolkit';
import {Token, Transaction} from '../../types';
import {blockchainService} from '../../services/blockchainService';
import {walletService} from '../../services/walletService';
import {storageService} from '../../services/storageService';
import {RootState} from '../index';

interface WalletState {
  address: string;
  balance: string;
  tokens: Token[];
  transactions: Transaction[];
  isLoadingBalance: boolean;
  isSending: boolean;
  sendStatus: 'idle' | 'pending' | 'success' | 'failed';
  sendError: string | null;
  pendingTxHash: string | null;
}

const initialState: WalletState = {
  address: '',
  balance: '0',
  tokens: [],
  transactions: [],
  isLoadingBalance: false,
  isSending: false,
  sendStatus: 'idle',
  sendError: null,
  pendingTxHash: null,
};

export const loadWalletData = createAsyncThunk(
  'wallet/loadData',
  async (_, {getState}) => {
    const address = await storageService.getWalletAddress();
    const [customTokens, transactions] = await Promise.all([
      storageService.getCustomTokens(),
      storageService.getTransactions(),
    ]);
    return {address: address || '', customTokens, transactions};
  },
);

export const fetchBalance = createAsyncThunk(
  'wallet/fetchBalance',
  async (address: string, {getState}) => {
    const state = getState() as RootState;
    const symbol = state.network.currentNetwork.symbol;
    const balance = await blockchainService.getBalance(address);
    return {balance, symbol};
  },
);

export const fetchTokenBalances = createAsyncThunk(
  'wallet/fetchTokenBalances',
  async (_, {getState}) => {
    const state = getState() as RootState;
    const {address, tokens} = state.wallet;
    const nonNative = tokens.filter(t => !t.isNative);
    if (!nonNative.length) {
      return tokens;
    }
    return blockchainService.refreshTokenBalances(address, nonNative);
  },
);

export const sendTransaction = createAsyncThunk(
  'wallet/send',
  async (
    params: {
      to: string;
      amount: string;
      tokenAddress?: string;
      decimals?: number;
      networkId: string;
      symbol: string;
    },
    {getState, rejectWithValue},
  ) => {
    try {
      const wallet = await walletService.loadWallet();
      if (!wallet) {
        return rejectWithValue('Wallet not found');
      }
      const {to, amount, tokenAddress, decimals, networkId, symbol} = params;
      let tx: any;

      if (tokenAddress && decimals !== undefined) {
        tx = await blockchainService.sendToken(
          wallet,
          tokenAddress,
          to,
          amount,
          decimals,
        );
      } else {
        tx = await blockchainService.sendNative(wallet, to, amount);
      }

      const transaction: Transaction = {
        hash: tx.hash,
        from: wallet.address,
        to,
        value: amount,
        status: 'pending',
        timestamp: Date.now(),
        tokenSymbol: symbol,
        tokenAddress,
        networkId,
      };

      return transaction;
    } catch (e: any) {
      return rejectWithValue(e.message || 'Transaction failed');
    }
  },
);

export const confirmTransaction = createAsyncThunk(
  'wallet/confirmTx',
  async (txHash: string, {getState}) => {
    const receipt = await blockchainService.waitForTransaction(txHash);
    return {
      txHash,
      status: receipt.status === 1 ? 'success' : 'failed',
      gasUsed: receipt.gasUsed.toString(),
    };
  },
);

export const addCustomToken = createAsyncThunk(
  'wallet/addToken',
  async (tokenAddress: string, {getState}) => {
    const state = getState() as RootState;
    const {address} = state.wallet;
    const info = await blockchainService.getTokenInfo(tokenAddress);
    const balance = await blockchainService.getTokenBalance(
      tokenAddress,
      address,
      info.decimals,
    );
    const token: Token = {
      ...info,
      address: tokenAddress,
      balance,
    };

    const existingTokens = await storageService.getCustomTokens();
    const updated = [...existingTokens, token];
    await storageService.saveCustomTokens(updated);
    return token;
  },
);

const walletSlice = createSlice({
  name: 'wallet',
  initialState,
  reducers: {
    setAddress(state, action: PayloadAction<string>) {
      state.address = action.payload;
    },
    setNativeToken(
      state,
      action: PayloadAction<{symbol: string; balance: string}>,
    ) {
      const {symbol, balance} = action.payload;
      const nativeIndex = state.tokens.findIndex(t => t.isNative);
      const nativeToken: Token = {
        symbol,
        name: symbol === 'ETH' ? 'Ethereum' : 'BNB',
        address: 'native',
        decimals: 18,
        balance,
        isNative: true,
      };
      if (nativeIndex >= 0) {
        state.tokens[nativeIndex] = nativeToken;
      } else {
        state.tokens.unshift(nativeToken);
      }
    },
    resetSendStatus(state) {
      state.sendStatus = 'idle';
      state.sendError = null;
      state.pendingTxHash = null;
      state.isSending = false;
    },
    clearWallet() {
      return initialState;
    },
  },
  extraReducers: builder => {
    builder
      .addCase(loadWalletData.fulfilled, (state, action) => {
        const {address, customTokens, transactions} = action.payload;
        state.address = address;
        state.tokens = customTokens;
        state.transactions = transactions;
      })
      .addCase(fetchBalance.pending, state => {
        state.isLoadingBalance = true;
      })
      .addCase(fetchBalance.fulfilled, (state, action) => {
        state.balance = action.payload.balance;
        state.isLoadingBalance = false;
        const nativeIndex = state.tokens.findIndex(t => t.isNative);
        const nativeToken: Token = {
          symbol: action.payload.symbol,
          name:
            action.payload.symbol === 'ETH' ? 'Ethereum' : 'BNB Smart Chain',
          address: 'native',
          decimals: 18,
          balance: action.payload.balance,
          isNative: true,
        };
        if (nativeIndex >= 0) {
          state.tokens[nativeIndex] = nativeToken;
        } else {
          state.tokens.unshift(nativeToken);
        }
      })
      .addCase(fetchBalance.rejected, state => {
        state.isLoadingBalance = false;
      })
      .addCase(fetchTokenBalances.fulfilled, (state, action) => {
        const nonNative = action.payload.filter(t => !t.isNative);
        const native = state.tokens.find(t => t.isNative);
        state.tokens = native ? [native, ...nonNative] : nonNative;
      })
      .addCase(sendTransaction.pending, state => {
        state.isSending = true;
        state.sendStatus = 'pending';
        state.sendError = null;
      })
      .addCase(sendTransaction.fulfilled, (state, action) => {
        const tx = action.payload as Transaction;
        state.isSending = false;
        state.pendingTxHash = tx.hash;
        state.transactions.unshift(tx);
        storageService.saveTransactions([...state.transactions]);
      })
      .addCase(sendTransaction.rejected, (state, action) => {
        state.isSending = false;
        state.sendStatus = 'failed';
        state.sendError = action.payload as string;
      })
      .addCase(confirmTransaction.fulfilled, (state, action) => {
        const {txHash, status, gasUsed} = action.payload;
        const tx = state.transactions.find(t => t.hash === txHash);
        if (tx) {
          tx.status = status as 'success' | 'failed';
          tx.gasUsed = gasUsed;
        }
        state.sendStatus = status as 'success' | 'failed';
        storageService.saveTransactions([...state.transactions]);
      })
      .addCase(addCustomToken.fulfilled, (state, action) => {
        state.tokens.push(action.payload);
      });
  },
});

export const {setAddress, setNativeToken, resetSendStatus, clearWallet} =
  walletSlice.actions;
export default walletSlice.reducer;
