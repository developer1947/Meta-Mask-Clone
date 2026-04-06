import {ethers} from 'ethers';
import {storageService} from './storageService';

export const walletService = {
  createWallet(): {address: string; mnemonic: string; privateKey: string} {
    const wallet = ethers.Wallet.createRandom();
    return {
      address: wallet.address,
      mnemonic: wallet.mnemonic.phrase,
      privateKey: wallet.privateKey,
    };
  },

  importFromMnemonic(mnemonic: string): {address: string; privateKey: string} {
    const wallet = ethers.Wallet.fromMnemonic(mnemonic.trim());
    return {address: wallet.address, privateKey: wallet.privateKey};
  },

  importFromPrivateKey(privateKey: string): {address: string} {
    const wallet = new ethers.Wallet(privateKey.trim());
    return {address: wallet.address};
  },

  async saveWallet(params: {
    privateKey: string;
    mnemonic?: string;
    address: string;
    pin: string;
  }): Promise<void> {
    const {privateKey, mnemonic, address, pin} = params;
    const salt = ethers.utils.hexlify(ethers.utils.randomBytes(16));
    const hash = ethers.utils.id(pin + salt);
    await storageService.savePinData(hash, salt);
    await storageService.savePrivateKey(privateKey);
    if (mnemonic) {
      await storageService.saveMnemonic(mnemonic);
    }
    await storageService.setWalletExists(address);
  },

  async loadWallet(): Promise<ethers.Wallet | null> {
    const pk = await storageService.getPrivateKey();
    if (!pk) {
      return null;
    }
    return new ethers.Wallet(pk);
  },

  async verifyPin(pin: string): Promise<boolean> {
    const [hash, salt] = await Promise.all([
      storageService.getPinHash(),
      storageService.getPinSalt(),
    ]);
    if (!hash || !salt) {
      return false;
    }
    const computed = ethers.utils.id(pin + salt);
    return computed === hash;
  },

  async changePin(oldPin: string, newPin: string): Promise<boolean> {
    const valid = await this.verifyPin(oldPin);
    if (!valid) {
      return false;
    }
    const salt = ethers.utils.hexlify(ethers.utils.randomBytes(16));
    const hash = ethers.utils.id(newPin + salt);
    await storageService.savePinData(hash, salt);
    return true;
  },

  isValidAddress(address: string): boolean {
    return ethers.utils.isAddress(address);
  },

  isValidMnemonic(mnemonic: string): boolean {
    try {
      ethers.Wallet.fromMnemonic(mnemonic.trim());
      return true;
    } catch {
      return false;
    }
  },

  isValidPrivateKey(key: string): boolean {
    try {
      new ethers.Wallet(key.trim());
      return true;
    } catch {
      return false;
    }
  },

  truncateAddress(address: string): string {
    if (!address || address.length < 10) {
      return address;
    }
    return `${address.slice(0, 6)}...${address.slice(-4)}`;
  },
};
