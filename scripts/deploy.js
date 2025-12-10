const hre = require("hardhat");

async function main() {
  const [deployer] = await hre.ethers.getSigners();

  console.log("Deploying contracts with the account:", deployer.address);
  console.log("Account balance:", (await hre.ethers.provider.getBalance(deployer.address)).toString());

  // Deploy MockNFT
  console.log("\nDeploying MockNFT...");
  const MockNFT = await hre.ethers.getContractFactory("MockNFT");
  const mockNFT = await MockNFT.deploy(deployer.address);
  await mockNFT.waitForDeployment();
  const mockNFTAddress = await mockNFT.getAddress();
  console.log("MockNFT deployed to:", mockNFTAddress);

  // Deploy BlindNFTAuction
  console.log("\nDeploying BlindNFTAuction...");
  const BlindNFTAuction = await hre.ethers.getContractFactory("BlindNFTAuction");
  const auction = await BlindNFTAuction.deploy(deployer.address);
  await auction.waitForDeployment();
  const auctionAddress = await auction.getAddress();
  console.log("BlindNFTAuction deployed to:", auctionAddress);

  console.log("\n=== Deployment Summary ===");
  console.log("Network:", hre.network.name);
  console.log("MockNFT:", mockNFTAddress);
  console.log("BlindNFTAuction:", auctionAddress);
  console.log("\nSave these addresses for your frontend configuration!");

  // Verify contracts on Etherscan (if on testnet/mainnet)
  if (hre.network.name !== "hardhat" && hre.network.name !== "localhost") {
    console.log("\nWaiting for block confirmations...");
    await auction.deploymentTransaction().wait(5);

    console.log("\nVerifying MockNFT...");
    try {
      await hre.run("verify:verify", {
        address: mockNFTAddress,
        constructorArguments: [deployer.address],
      });
    } catch (error) {
      console.log("Error verifying MockNFT:", error.message);
    }

    console.log("\nVerifying BlindNFTAuction...");
    try {
      await hre.run("verify:verify", {
        address: auctionAddress,
        constructorArguments: [deployer.address],
      });
    } catch (error) {
      console.log("Error verifying BlindNFTAuction:", error.message);
    }
  }
}

main()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error(error);
    process.exit(1);
  });

