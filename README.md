# Uniswap Token Swapping dApp

A Next.js web application that enables token swapping using Uniswap V3 on a local Ethereum fork.

## Quick Start

### 1. Copy Environment Variables
```bash
cp .env.local.example .env.local
```

### 2. Start Anvil (Terminal 1)
```bash
anvil --fork-url https://eth-mainnet.g.alchemy.com/v2/URwVUZzOCPXdBVPURkr_6 \
      --fork-block-number 21000000 \
      --accounts 5 \
      --balance 100
```

### 3. Start Dev Server (Terminal 2)
```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

## Features

✅ Swap tokens using Uniswap V3  
✅ Real-time token balance fetching  
✅ Dark/Light mode support  
✅ Responsive design (mobile → desktop)  
✅ Transaction status tracking  
✅ Full TypeScript support  
✅ Wagmi + Viem integration  
✅ shadcn/ui components  

## Project Structure

```
├── app/                    # Next.js app directory
│   ├── layout.tsx         # Root layout with Providers
│   ├── page.tsx           # Main swap interface
│   └── providers.tsx      # Wagmi configuration
├── components/            # React components
│   ├── SwapForm.tsx       # Swap form component
│   ├── TokenSelector.tsx  # Token selection
│   ├── TokenBalances.tsx  # Balance display
│   ├── TransactionStatus.tsx # Tx status
│   └── WalletButton.tsx   # Wallet connection
├── hooks/                 # Custom React hooks
│   └── useTokenBalance.ts # Fetch token balance
├── lib/                   # Utilities
│   ├── tokens.ts          # Token definitions
│   └── uniswap.ts         # Uniswap utilities
├── types/                 # TypeScript types
└── scripts/               # Helper scripts
    └── fund-accounts.ts   # Fund test accounts
```

## Commands

```bash
npm run dev    # Start dev server
npm run build  # Production build
npm run start  # Start prod server
npm run lint   # Run ESLint
```

## Setup MetaMask

Add Anvil network to MetaMask:
- **Name**: Anvil
- **RPC URL**: http://localhost:8545
- **Chain ID**: 31337
- **Currency**: ETH

## Token Addresses

- DAI: `0x6B175474E89094C44Da98b954EedeAC495271d0F`
- WETH: `0xC02aaA39b223FE8D0A0e5C4F27eAD9083C756Cc2`
- USDC: `0xA0b86991c6218b36c1d19D4a2e9Eb0cE3606eB48`

## Troubleshooting

**MetaMask won't connect?**
- Verify Anvil is running on `http://localhost:8545`
- Add Anvil network to MetaMask

**No token balance?**
- Refresh the page
- Ensure you're connected to the right account

**Swap fails?**
- Check your token balance
- Verify slippage tolerance is reasonable
