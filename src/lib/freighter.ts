/**
 * freighter.ts
 * Cowrie-Remit – Stellar Freighter Wallet Connection Boilerplate
 *
 * Provides typed helpers to:
 *  - Detect and connect the Freighter browser extension
 *  - Request the user's public key
 *  - Sign XDR transactions
 *  - Switch networks (Testnet / Mainnet)
 */

import {
  isConnected,
  getPublicKey,
  signTransaction,
  getNetworkDetails,
  setAllowed,
} from "@stellar/freighter-api";

// ─── Types ────────────────────────────────────────────────────────────────────

export type StellarNetwork = "TESTNET" | "PUBLIC" | "FUTURENET";

export interface FreighterNetworkDetails {
  network: StellarNetwork;
  networkUrl: string;
  networkPassphrase: string;
}

export interface WalletState {
  connected: boolean;
  publicKey: string | null;
  network: FreighterNetworkDetails | null;
  error: string | null;
}

// ─── Utilities ────────────────────────────────────────────────────────────────

/**
 * Checks whether the Freighter extension is installed and accessible.
 */
export async function isFreighterInstalled(): Promise<boolean> {
  try {
    const result = await isConnected();
    // isConnected returns { isConnected: boolean } or a boolean depending on version
    if (typeof result === "boolean") return result;
    return (result as { isConnected: boolean }).isConnected;
  } catch {
    return false;
  }
}

/**
 * Requests user permission and returns the connected wallet public key.
 * Opens the Freighter popup if not yet allowed.
 *
 * @throws Will throw if Freighter is not installed or user rejects.
 */
export async function connectWallet(): Promise<string> {
  const installed = await isFreighterInstalled();
  if (!installed) {
    throw new Error(
      "Freighter wallet extension not found. Please install it from https://freighter.app"
    );
  }

  // Prompt for permission (no-op if already granted)
  await setAllowed();

  const result = await getPublicKey();
  if (typeof result === "string") return result;

  // Newer SDK versions return { publicKey: string, error?: string }
  const { publicKey, error } = result as { publicKey: string; error?: string };
  if (error) throw new Error(`Freighter error: ${error}`);
  return publicKey;
}

/**
 * Fetches current Freighter network details.
 */
export async function getNetwork(): Promise<FreighterNetworkDetails> {
  const result = await getNetworkDetails();
  if ("error" in result && result.error) {
    throw new Error(`Freighter network error: ${result.error}`);
  }
  return {
    network: (result as FreighterNetworkDetails).network,
    networkUrl: (result as FreighterNetworkDetails).networkUrl,
    networkPassphrase: (result as FreighterNetworkDetails).networkPassphrase,
  };
}

/**
 * Signs a base64-encoded XDR transaction envelope using Freighter.
 *
 * @param xdr               - Base64-encoded transaction XDR string.
 * @param networkPassphrase - Stellar network passphrase (must match active network).
 * @returns Signed XDR string.
 */
export async function signXdr(
  xdr: string,
  networkPassphrase: string
): Promise<string> {
  const result = await signTransaction(xdr, { networkPassphrase });

  if (typeof result === "string") return result;

  const { signedTransaction, error } = result as {
    signedTransaction: string;
    error?: string;
  };
  if (error) throw new Error(`Freighter signing error: ${error}`);
  return signedTransaction;
}

/**
 * Full wallet connection flow: detect → request permission → get key & network.
 * Returns a `WalletState` object suitable for storing in Zustand / React state.
 */
export async function initWallet(): Promise<WalletState> {
  try {
    const publicKey = await connectWallet();
    const network = await getNetwork();
    return { connected: true, publicKey, network, error: null };
  } catch (err) {
    const message = err instanceof Error ? err.message : String(err);
    return { connected: false, publicKey: null, network: null, error: message };
  }
}

// ─── Constants ────────────────────────────────────────────────────────────────

export const NETWORK_PASSPHRASES: Record<StellarNetwork, string> = {
  TESTNET: "Test SDF Network ; September 2015",
  PUBLIC: "Public Global Stellar Network ; September 2015",
  FUTURENET: "Test SDF Future Network ; October 2022",
};
