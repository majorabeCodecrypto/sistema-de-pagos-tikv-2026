import { createPublicClient, http } from 'viem';
import { mainnet } from 'viem/chains';

const ACCOUNT_0 = '0xf39Fd6e51aad88F6F4ce6aB8827279cffFb92266';
const DAI_ADDRESS = '0x6B175474E89094C44Da98b954EedeAC495271d0F';

const DAI_ABI = [
  {
    inputs: [{ name: 'account', type: 'address' }],
    name: 'balanceOf',
    outputs: [{ name: '', type: 'uint256' }],
    type: 'function',
    stateMutability: 'view',
  },
] as const;

async function checkDaiBalance() {
  console.log('🔍 Checking Account 0 DAI balance...\n');

  const publicClient = createPublicClient({
    chain: mainnet,
    transport: http('http://localhost:8545'),
  });

  try {
    const balance = (await publicClient.readContract({
      address: DAI_ADDRESS as `0x${string}`,
      abi: DAI_ABI,
      functionName: 'balanceOf',
      args: [ACCOUNT_0 as `0x${string}`],
    })) as bigint;

    const formattedBalance = (balance / BigInt(10 ** 18)).toString();
    const balanceNum = parseFloat(formattedBalance);

    console.log('📊 Balance Details:');
    console.log(`   Account: ${ACCOUNT_0}`);
    console.log(`   DAI Balance: ${formattedBalance} DAI`);
    console.log(`   Raw Balance: ${balance.toString()} wei\n`);

    if (balanceNum >= 1000) {
      console.log('✅ SUCCESS! Account 0 has at least 1000 DAI!');
      console.log(`   You can swap for approximately ${(balanceNum / 3000).toFixed(2)} WETH\n`);
    } else if (balanceNum > 0) {
      console.log(`⚠️  Account has ${formattedBalance} DAI (less than 1000)`);
      console.log('   Run: npm run fund-dai\n');
    } else {
      console.log('❌ Account has 0 DAI');
      console.log('   Run: npm run fund-dai\n');
    }
  } catch (error) {
    console.error('❌ Error checking balance:', error);
    console.error(
      '\n   Make sure Anvil is running:\n' +
      '   anvil --fork-url https://eth-mainnet.g.alchemy.com/v2/URwVUZzOCPXdBVPURkr_6 ...\n'
    );
    process.exit(1);
  }
}

checkDaiBalance();
