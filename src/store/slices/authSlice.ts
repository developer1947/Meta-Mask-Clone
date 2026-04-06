import {createSlice, createAsyncThunk, PayloadAction} from '@reduxjs/toolkit';
import {AuthStatus} from '../../types';
import {storageService} from '../../services/storageService';
import {walletService} from '../../services/walletService';

interface AuthState {
  status: AuthStatus;
  walletAddress: string | null;
  error: string | null;
}

const initialState: AuthState = {
  status: 'loading',
  walletAddress: null,
  error: null,
};

export const initializeApp = createAsyncThunk(
  'auth/initialize',
  async () => {
    const exists = await storageService.walletExists();
    if (!exists) {
      return {status: 'no_wallet' as AuthStatus, address: null};
    }
    const address = await storageService.getWalletAddress();
    return {status: 'locked' as AuthStatus, address};
  },
);

export const unlockWithPin = createAsyncThunk(
  'auth/unlockWithPin',
  async (pin: string, {rejectWithValue}) => {
    const valid = await walletService.verifyPin(pin);
    if (!valid) {
      return rejectWithValue('Invalid PIN');
    }
    return true;
  },
);

export const setupWallet = createAsyncThunk(
  'auth/setupWallet',
  async (
    params: {
      mnemonic?: string;
      privateKey?: string;
      pin: string;
    },
    {rejectWithValue},
  ) => {
    try {
      let address: string;
      let pk: string;
      const {mnemonic, privateKey, pin} = params;

      if (mnemonic) {
        const result = walletService.importFromMnemonic(mnemonic);
        address = result.address;
        pk = result.privateKey;
      } else if (privateKey) {
        const result = walletService.importFromPrivateKey(privateKey);
        address = result.address;
        pk = privateKey;
      } else {
        return rejectWithValue('Missing credentials');
      }

      await walletService.saveWallet({
        privateKey: pk,
        mnemonic,
        address,
        pin,
      });

      return address;
    } catch (e: any) {
      return rejectWithValue(e.message || 'Failed to setup wallet');
    }
  },
);

const authSlice = createSlice({
  name: 'auth',
  initialState,
  reducers: {
    lock(state) {
      state.status = 'locked';
    },
    setNoWallet(state) {
      state.status = 'no_wallet';
      state.walletAddress = null;
    },
    clearError(state) {
      state.error = null;
    },
    unlockDirect(state) {
      state.status = 'unlocked';
      state.error = null;
    },
  },
  extraReducers: builder => {
    builder
      .addCase(initializeApp.fulfilled, (state, action) => {
        state.status = action.payload.status;
        state.walletAddress = action.payload.address;
      })
      .addCase(unlockWithPin.fulfilled, state => {
        state.status = 'unlocked';
        state.error = null;
      })
      .addCase(unlockWithPin.rejected, (state, action) => {
        state.error = action.payload as string;
      })
      .addCase(setupWallet.fulfilled, (state, action) => {
        state.status = 'unlocked';
        state.walletAddress = action.payload as string;
        state.error = null;
      })
      .addCase(setupWallet.rejected, (state, action) => {
        state.error = action.payload as string;
      });
  },
});

export const {lock, setNoWallet, clearError, unlockDirect} = authSlice.actions;
export default authSlice.reducer;
