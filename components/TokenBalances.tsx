'use client';

import { useEffect, useState } from 'react';
import { useAccount } from 'wagmi';
import { useTokenBalance } from '@/hooks/useTokenBalance';
import { MAINNET_TOKENS } from '@/lib/tokens';

export function TokenBalances() {
  const [mounted, setMounted] = useState(false);
  const { address, isConnected } = useAccount();
  const daiBalance = useTokenBalance(MAINNET_TOKENS.DAI, address);
  const wethBalance = useTokenBalance(MAINNET_TOKENS.WETH, address);
  const usdcBalance = useTokenBalance(MAINNET_TOKENS.USDC, address);

  useEffect(() => {
    setMounted(true);
  }, []);

  if (!mounted) {
    return (
      <div className="text-center py-8">
        <p className="text-zinc-500 dark:text-zinc-400">Loading...</p>
      </div>
    );
  }

  if (!isConnected) {
    return (
      <div className="text-center py-8">
        <p className="text-zinc-500 dark:text-zinc-400">Connect wallet to see balances</p>
      </div>
    );
  }

  const balances = [
    { name: 'DAI', balance: daiBalance, loading: false },
    { name: 'WETH', balance: wethBalance, loading: false },
    { name: 'USDC', balance: usdcBalance, loading: false },
  ];

  return (
    <div>
      <h2 className="text-xl font-semibold text-zinc-900 dark:text-white mb-6">
        Token Balances
      </h2>
      <div className="space-y-4">
        {balances.map((token) => (
          <div
            key={token.name}
            className="flex items-center justify-between p-4 bg-zinc-50 dark:bg-zinc-800 rounded-lg border border-zinc-200 dark:border-zinc-700"
          >
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-full bg-gradient-to-br from-blue-400 to-blue-600 flex items-center justify-center">
                <span className="text-white font-semibold text-sm">{token.name[0]}</span>
              </div>
              <div>
                <p className="font-semibold text-zinc-900 dark:text-white">{token.name}</p>
                <p className="text-sm text-zinc-500 dark:text-zinc-400">{token.name}</p>
              </div>
            </div>
            <div className="text-right">
              {token.loading ? (
                <div className="animate-pulse">
                  <div className="h-6 w-24 bg-zinc-200 dark:bg-zinc-700 rounded"></div>
                </div>
              ) : (
                <p className="font-semibold text-zinc-900 dark:text-white">{token.balance}</p>
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
