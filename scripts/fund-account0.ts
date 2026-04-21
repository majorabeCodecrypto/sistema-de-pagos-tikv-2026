import { createPublicClient, createWalletClient, http, parseUnits, publicActions } from 'viem';
import { mainnet } from 'viem/chains';

const ACCOUNT_0 = '0xf39Fd6e51aad88F6F4ce6aB8827279cffFb92266';
const DAI_ADDRESS = '0x6B175474E89094C44Da98b954EedeAC495271d0F';
const DAI_CONTRACT = '0x6B175474E89094C44Da98b954EedeAC495271d0F';

const DAI_ABI = [
  {
    inputs: [
      { name: 'to', type: 'address' },
      { name: 'amount', type: 'uint256' },
    ],
    name: 'transfer',
    outputs: [{ name: '', type: 'bool' }],
    type: 'function',
    stateMutability: 'nonpayable',
  },
] as const;

async function fundAccount0() {
  const publicClient = createPublicClient({
    chain: mainnet,
    transport: http('http://localhost:8545'),
  });

  const walletClient = createWalletClient({
    chain: mainnet,
    transport: http('http://localhost:8545'),
  }).extend(publicActions);

  console.log('💰 Funding Account 0 with 1000 DAI...\n');

  // Impersonate DAI contract
  await (walletClient.request as any)({
    method: 'anvil_impersonateAccount',
    params: [DAI_CONTRACT],
  });

  // Fund DAI contract with ETH for gas
  await (walletClient.request as any)({
    method: 'anvil_setBalance',
    params: [DAI_CONTRACT, '0xDE0B6B3A7640000'],
  });

  // Transfer DAI to Account 0
  const hash = await walletClient.writeContract({
    address: DAI_ADDRESS as `0x${string}`,
    abi: DAI_ABI,
    functionName: 'transfer',
    args: [ACCOUNT_0 as `0x${string}`, parseUnits('1000', 18)],
    account: DAI_CONTRACT as `0x${string}`,
  });

  await publicClient.waitForTransactionReceipt({ hash });

  await (walletClient.request as any)({
    method: 'anvil_stopImpersonatingAccount',
    params: [DAI_CONTRACT],
  });

  console.log('✅ Account 0 now has 1000 DAI');
  console.log(`TX: ${hash}\n`);
}

fundAccount0().catch(console.error);
