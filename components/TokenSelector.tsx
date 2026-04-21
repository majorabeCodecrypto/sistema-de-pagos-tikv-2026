'use client';

import { useState } from 'react';
import { Token } from '@uniswap/sdk-core';
import { MAINNET_TOKENS } from '@/lib/tokens';

interface TokenSelectorProps {
  token: Token;
  onSelect: (token: Token) => void;
}

export function TokenSelector({ token, onSelect }: TokenSelectorProps) {
  const [isOpen, setIsOpen] = useState(false);

  const tokens = [MAINNET_TOKENS.DAI, MAINNET_TOKENS.WETH, MAINNET_TOKENS.USDC];

  return (
    <div className="relative">
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="w-full px-3 py-2 bg-white dark:bg-zinc-800 border border-zinc-300 dark:border-zinc-600 rounded-lg flex items-center justify-between text-zinc-900 dark:text-white hover:bg-zinc-50 dark:hover:bg-zinc-700 transition-colors"
      >
        <span className="font-medium">{token.symbol}</span>
        <span>▼</span>
      </button>

      {isOpen && (
        <div className="absolute top-full left-0 right-0 mt-2 bg-white dark:bg-zinc-800 border border-zinc-300 dark:border-zinc-600 rounded-lg shadow-lg z-10">
          {tokens.map((t) => (
            <button
              key={t.symbol}
              onClick={() => {
                onSelect(t);
                setIsOpen(false);
              }}
              className="w-full px-3 py-2 text-left hover:bg-zinc-100 dark:hover:bg-zinc-700 text-zinc-900 dark:text-white transition-colors first:rounded-t-lg last:rounded-b-lg"
            >
              {t.symbol} - {t.name}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
