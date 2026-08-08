const hre = require("hardhat");

async function main() {
  console.log("Deploying contracts...");
  const [deployer] = await hre.ethers.getSigners();
  console.log("Deploying contracts with the account:", deployer.address);

  // 1. Deploy the Campaign implementation
  const Campaign = await hre.ethers.getContractFactory("Campaign");
  const campaignImplementation = await Campaign.deploy();
  await campaignImplementation.deployed();
  console.log("Campaign implementation deployed to:", campaignImplementation.address);

  // 2. Deploy the CampaignFactory, passing the implementation address
  const CampaignFactory = await hre.ethers.getContractFactory("CampaignFactory");
  const factory = await CampaignFactory.deploy(campaignImplementation.address);
  await factory.deployed();

  console.log("--- DEPLOYMENT COMPLETE ---");
  console.log("CampaignFactory deployed to:", factory.address);
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});