// install: npm i viem
import * as dotenv from "dotenv";
dotenv.config();
import { privateKeyToAccount } from "viem/accounts";
import { createWalletClient, http } from "viem";
import { encodeFunctionData } from "viem";
import type { Abi } from "viem";
import { sepolia } from "viem/chains";

// ---------------- CONFIG ----------------
const RPC = "https://ethereum-sepolia-rpc.publicnode.com";

// Test PKs (for demo) — replace with real ones
const ALICE_PK = process.env.ALICE_PK as `0x${string}`; // Alice — has no ETH
const SPONSOR_PK = process.env.SPONSOR_PK as `0x${string}`; // Sponsor — pays the gas

const DELEGATION_ADDRESS = "0x94e10cb89b66899cc39dc363fbb1162300f3f138"; // Delegation contract address
const TOKEN_ADDRESS = "0x1c7d4b196cb0c7b01d743fbc6116a902379c7238"; // ERC20 address (e.g. testnet USDT)
const BOB_ADDRESS = "0x7deB9522d2a9e4A2eE9E16c5A9d79eC9439D5ba1"; // Recipient address
const AMOUNT = 3n * 10n ** 6n; // 3 USDT (decimals=6)
const FEE = 1n * 10n ** 6n; // 1 USDT sponsor fee
// -----------------------------------------

// Simple ABI of Delegation contract
const delegationAbi: Abi = [
    {
        inputs: [
            { internalType: "address", name: "token", type: "address" },
            { internalType: "address", name: "to", type: "address" },
            { internalType: "uint256", name: "amount", type: "uint256" },
            { internalType: "address", name: "sponsor", type: "address" },
            { internalType: "uint256", name: "fee", type: "uint256" },
        ],
        name: "sendWithFee",
        outputs: [],
        stateMutability: "nonpayable",
        type: "function",
    },
];

async function main() {
    // Accounts
    const alice = privateKeyToAccount(ALICE_PK);
    const sponsor = privateKeyToAccount(SPONSOR_PK);

    // Sponsor client (pays gas) — Sepolia network
    const walletClient = createWalletClient({
        account: sponsor,
        chain: sepolia,
        transport: http(RPC),
    });

    // 1) Alice signs the authorization
    // ================ THIS HAPPENS ON FRONT-END =======================
    const authorization = await walletClient.signAuthorization({
        account: alice,
        contractAddress: DELEGATION_ADDRESS,
        executor: sponsor,
    });

    // 2) calldata for sendWithFee function
    const data = encodeFunctionData({
        abi: delegationAbi,
        functionName: "sendWithFee",
        args: [TOKEN_ADDRESS, BOB_ADDRESS, AMOUNT, sponsor.address, FEE],
    });

    // 3) Sponsor sends the transaction (with Alice's authorization)
    const txHash = await walletClient.sendTransaction({
        authorizationList: [authorization],
        to: alice.address,
        data,
    });

    console.log("Transaction hash:", txHash);
}

main().catch(console.error);
