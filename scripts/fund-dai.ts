import {
  createPublicClient,
  createWalletClient,
  http,
  parseUnits,
  publicActions,
} from 'viem';
import { mainnet } from 'viem/chains';

const ACCOUNT_0 = '0xf39Fd6e51aad88F6F4ce6aB8827279cffFb92266';
const DAI_ADDRESS = '0x6B175474E89094C44Da98b954EedeAC495271d0F';

// Extended list of potential DAI holders (protocols, exchanges, etc)
const DAI_HOLDERS = [
  '0x1E7ce8D7491dFAa04E75efA3F58097e2dE1BB6F6',
  '0x68b3465833fb72B5A828cCCAC310db3c856DaAd2',
  '0x075b1bb99792c9E1041bA13afEfC75603d8aBd9f',
  '0xd8dA6BF26964aF9D7eEd9e03E53415D37AA96045', // vitalik.eth
  '0xF0c6e40A760850fD6B0c07f0FA8dfe51fC4B6c56', // Aave
  '0x26fc1f11e612366d5c69adf1d66d42be123d37ac', // Sablier
  '0xC67e6B05A3F1557cEa212d96e1aB57e0ee40b88e', // Uniswap
  '0x6B175474E89094C44Da98b954EedeAC495271d0F', // DAI contract itself (has DAI)
];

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
  {
    inputs: [{ name: 'account', type: 'address' }],
    name: 'balanceOf',
    outputs: [{ name: '', type: 'uint256' }],
    type: 'function',
    stateMutability: 'view',
  },
] as const;

async function fundDaiToAccount0() {
  const publicClient = createPublicClient({
    chain: mainnet,
    transport: http('http://localhost:8545'),
  });

  const walletClient = createWalletClient({
    chain: mainnet,
    transport: http('http://localhost:8545'),
  }).extend(publicActions);

  console.log('🔄 DAI Funding Process\n');

  const daiAmount = parseUnits('1000', 18);
  console.log(`📊 Target: 1,000 DAI\n`);

  console.log('1️⃣  Searching for DAI holders with funds...');
  let daiHolder = '';

  for (const holder of DAI_HOLDERS) {
    try {
      const balance = (await publicClient.readContract({
        address: DAI_ADDRESS as `0x${string}`,
        abi: DAI_ABI,
        functionName: 'balanceOf',
        args: [holder as `0x${string}`],
      })) as bigint;

      if (balance >= daiAmount) {
        daiHolder = holder;
        const formattedBal = (balance / BigInt(10 ** 18)).toString();
        console.log(`   ✓ Found holder: ${holder}`);
        console.log(`   ✓ Available: ${formattedBal} DAI\n`);
        break;
      }
    } catch {
      continue;
    }
  }

  if (!daiHolder) {
    console.error('❌ Error: No DAI holders found with sufficient balance');
    console.error('\n🔍 Diagnostics:');
    console.error('   1. Verify Anvil fork is working');
    console.error('   2. Check Alchemy API key: URwVUZzOCPXdBVPURkr_6');
    console.error('   3. Verify fork includes mainnet data');
    console.error('   4. Try restarting Anvil:\n');
    console.error(
      '      anvil --fork-url https://eth-mainnet.g.alchemy.com/v2/URwVUZzOCPXdBVPURkr_6 ' +
      '--fork-block-number 21000000 --accounts 5 --balance 100\n'
    );
    process.exit(1);
  }

  try {
    console.log('2️⃣  Impersonating DAI holder...');
    await (walletClient.request as any)({
      method: 'anvil_impersonateAccount',
      params: [daiHolder],
    });
    console.log('   ✓ Ready');

    console.log('2️⃣.5️⃣  Funding impersonated account with ETH for gas...');
    await (walletClient.request as any)({
      method: 'anvil_setBalance',
      params: [daiHolder, '0xDE0B6B3A7640000'], // 1 ETH
    });
    console.log('   ✓ Funded\n');

    console.log('3️⃣  Transferring 1000 DAI...');
    const hash = await walletClient.writeContract({
      address: DAI_ADDRESS as `0x${string}`,
      abi: DAI_ABI,
      functionName: 'transfer',
      args: [ACCOUNT_0 as `0x${string}`, daiAmount],
      account: daiHolder as `0x${string}`,
    });

    console.log(`   ✓ TX: ${hash}\n`);

    console.log('4️⃣  Waiting for confirmation...');
    const receipt = await publicClient.waitForTransactionReceipt({ hash });
    console.log(`   ✓ Block ${receipt.blockNumber}\n`);

    console.log('5️⃣  Verifying balance...');
    const finalBalance = (await publicClient.readContract({
      address: DAI_ADDRESS as `0x${string}`,
      abi: DAI_ABI,
      functionName: 'balanceOf',
      args: [ACCOUNT_0 as `0x${string}`],
    })) as bigint;

    const formattedBalance = (finalBalance / BigInt(10 ** 18)).toString();
    console.log(`   ✓ Balance: ${formattedBalance} DAI\n`);

    console.log('6️⃣  Cleaning up...');
    await (walletClient.request as any)({
      method: 'anvil_stopImpersonatingAccount',
      params: [daiHolder],
    });
    console.log('   ✓ Done\n');

    console.log('✅ SUCCESS!\n');
    console.log('📊 Summary:');
    console.log(`   Account: ${ACCOUNT_0}`);
    console.log(`   DAI: ${formattedBalance} DAI\n`);
  } catch (error) {
    console.error('❌ Error:', error);
    process.exit(1);
  }
}

fundDaiToAccount0();
