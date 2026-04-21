import { useEffect, useState } from 'react';
import { useAccount } from 'wagmi';
import { Token } from '@uniswap/sdk-core';
import { getTokenBalance, formatTokenAmount } from '@/lib/uniswap';

export function useTokenBalance(token: Token | null, address?: string) {
  const account = useAccount();
  const userAddress = address || account.address;
  const [balance, setBalance] = useState<string>('0');

  useEffect(() => {
    if (!userAddress || !token) {
      setBalance('0');
      return;
    }

    getTokenBalance(token.address, userAddress)
      .then((rawBalance) => {
        const formatted = formatTokenAmount(rawBalance, token.decimals);
        setBalance(formatted);
      })
      .catch((error) => {
        console.error('Error fetching balance:', error);
        setBalance('0');
      });
  }, [userAddress, token]);

  return balance;
}
