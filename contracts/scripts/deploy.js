const { ethers } = require("hardhat");

async function main() {
  const [deployer] = await ethers.getSigners();
  console.log("Deploying contracts with account:", deployer.address);
  console.log("Account balance:", ethers.formatEther(await ethers.provider.getBalance(deployer.address)), "ETH");

  // Deploy StreamToken
  console.log("\n--- Deploying StreamToken ---");
  const StreamToken = await ethers.getContractFactory("StreamToken");
  const streamToken = await StreamToken.deploy();
  await streamToken.waitForDeployment();
  const tokenAddress = await streamToken.getAddress();
  console.log("StreamToken deployed to:", tokenAddress);

  // Deploy StreamX
  console.log("\n--- Deploying StreamX ---");
  const StreamX = await ethers.getContractFactory("StreamX");
  const streamX = await StreamX.deploy();
  await streamX.waitForDeployment();
  const streamXAddress = await streamX.getAddress();
  console.log("StreamX deployed to:", streamXAddress);

  // Seed example streams
  console.log("\n--- Seeding example streams ---");

  const now = Math.floor(Date.now() / 1000);

  // Stream 1: 1000 STRM over 30 days to dummy address 0x0...01
  const deposit1 = ethers.parseEther("1000");
  const start1 = now + 60; // starts in 1 minute
  const stop1 = start1 + 30 * 24 * 60 * 60; // 30 days
  const recipient1 = "0x0000000000000000000000000000000000000001";

  // Stream 2: 500 STRM over 7 days to dummy address 0x0...02
  const deposit2 = ethers.parseEther("500");
  const start2 = now + 60;
  const stop2 = start2 + 7 * 24 * 60 * 60; // 7 days
  const recipient2 = "0x0000000000000000000000000000000000000002";

  // Stream 3: 200 STRM over 1 day, starts now
  const deposit3 = ethers.parseEther("200");
  const start3 = now + 5; // starts in 5 seconds
  const stop3 = start3 + 24 * 60 * 60; // 1 day
  const recipient3 = "0x0000000000000000000000000000000000000003";

  const totalNeeded = deposit1 + deposit2 + deposit3;

  // Approve StreamX to spend tokens
  console.log("Approving StreamX to spend", ethers.formatEther(totalNeeded), "STRM...");
  const approveTx = await streamToken.approve(streamXAddress, totalNeeded);
  await approveTx.wait();
  console.log("Approved.");

  // Create Stream 1
  console.log("Creating Stream 1: 1000 STRM over 30 days to", recipient1);
  const tx1 = await streamX.createStream(recipient1, deposit1, tokenAddress, start1, stop1);
  await tx1.wait();
  console.log("Stream 1 created (ID: 1)");

  // Create Stream 2
  console.log("Creating Stream 2: 500 STRM over 7 days to", recipient2);
  const tx2 = await streamX.createStream(recipient2, deposit2, tokenAddress, start2, stop2);
  await tx2.wait();
  console.log("Stream 2 created (ID: 2)");

  // Create Stream 3
  console.log("Creating Stream 3: 200 STRM over 1 day to", recipient3);
  const tx3 = await streamX.createStream(recipient3, deposit3, tokenAddress, start3, stop3);
  await tx3.wait();
  console.log("Stream 3 created (ID: 3)");

  console.log("\n========================================");
  console.log("DEPLOYMENT COMPLETE");
  console.log("========================================");
  console.log("StreamToken:", tokenAddress);
  console.log("StreamX:    ", streamXAddress);
  console.log("========================================");
  console.log("Update src/lib/contracts.ts with these addresses!");
  console.log("STREAM_TOKEN_ADDRESS =", tokenAddress);
  console.log("STREAMX_ADDRESS =", streamXAddress);
}

main()
  .then(() => process.exit(0))
  .catch((err) => {
    console.error(err);
    process.exit(1);
  });
