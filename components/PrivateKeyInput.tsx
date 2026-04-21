'use client';

import { useState } from 'react';
import { privateKeyToAccount } from 'viem/accounts';

interface PrivateKeyInputProps {
  onAccountSet: (account: ReturnType<typeof privateKeyToAccount>) => void;
}

const DEFAULT_PRIVATE_KEY = '0xac0974bec39a17e36ba4a6b4d238ff944bacb478cbed5efcae784d7bf4f2ff80';

export function PrivateKeyInput({ onAccountSet }: PrivateKeyInputProps) {
  const [privateKey, setPrivateKey] = useState(DEFAULT_PRIVATE_KEY);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');

  const handleConnect = async () => {
    setError('');
    setIsLoading(true);

    try {
      if (!privateKey.trim()) {
        throw new Error('Please enter a private key');
      }

      let key = privateKey.trim();
      if (!key.startsWith('0x')) {
        key = `0x${key}`;
      }

      if (!/^0x[a-fA-F0-9]{64}$/.test(key)) {
        throw new Error('Invalid private key format');
      }

      const account = privateKeyToAccount(key as `0x${string}`);

      // Fund the account with ETH for gas
      try {
        const response = await fetch('http://localhost:8545', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            jsonrpc: '2.0',
            method: 'anvil_setBalance',
            params: [account.address, '0x56BC75E2D63100000'], // 100 ETH
            id: 1,
          }),
        });
        const data = await response.json();
        if (data.error) {
          console.error('Failed to fund account:', data.error);
        }
      } catch (err) {
        console.error('Error funding account:', err);
      }

      onAccountSet(account);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to set account');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="space-y-3">
      <label className="block text-sm font-medium text-zinc-700 dark:text-zinc-300">
        Private Key (Anvil Account 0)
      </label>
      <textarea
        value={privateKey}
        onChange={(e) => setPrivateKey(e.target.value)}
        placeholder="0xac0974bec39a17e36ba4a6b4d238ff944bacb476cadcccea5967f6456925f9a6"
        className="w-full px-3 py-2 bg-white dark:bg-zinc-800 border border-zinc-300 dark:border-zinc-600 rounded-lg text-zinc-900 dark:text-white placeholder-zinc-400 dark:placeholder-zinc-500 focus:outline-none focus:ring-2 focus:ring-blue-500 font-mono text-sm"
        rows={3}
      />
      {error && <p className="text-sm text-red-600 dark:text-red-400">{error}</p>}
      <button
        onClick={handleConnect}
        disabled={isLoading || !privateKey.trim()}
        className="w-full py-2 bg-blue-600 hover:bg-blue-700 dark:bg-blue-700 dark:hover:bg-blue-600 disabled:opacity-50 disabled:cursor-not-allowed text-white font-semibold rounded-lg transition-colors"
      >
        {isLoading ? 'Setting up...' : 'Use This Account'}
      </button>
    </div>
  );
}
