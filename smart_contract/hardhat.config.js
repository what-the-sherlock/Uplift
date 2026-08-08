require("@nomicfoundation/hardhat-toolbox");
require("dotenv").config();

// --- START OF "BULLETPROOF" CONFIGURATION ---

console.log("Loading hardhat.config.js...");

// 1. Explicitly load and verify the RPC URL
const sepoliaRpcUrl = process.env.SEPOLIA_RPC_URL;
console.log(`Found RPC URL: ${sepoliaRpcUrl}`); // This will print your URL or "undefined"
if (!sepoliaRpcUrl) {
  throw new Error("\n\n*** ERROR: SEPOLIA_RPC_URL is missing from your .env file! ***\n");
}

// 2. Explicitly load and verify the Private Key
const privateKey = process.env.PRIVATE_KEY;
if (!privateKey) {
  throw new Error("\n\n*** ERROR: PRIVATE_KEY is missing from your .env file! ***\n");
}

console.log("Configuration loaded successfully.");

// --- END OF "BULLETPROOF" CONFIGURATION ---


/** @type import('hardhat/config').HardhatUserConfig */
module.exports = {
  solidity: "0.8.18",
  networks: {
    sepolia: {
      url: sepoliaRpcUrl,
      accounts: [privateKey],
    },
    localhost: {
      url: "http://127.0.0.1:8545",
    },
  },
};