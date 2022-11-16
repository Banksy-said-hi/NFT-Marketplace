const hre = require("hardhat");
const { ethers } = require("hardhat");

async function main() {
  const NFTMarket = await ethers.getContractFactory("NFTMarket");
  const nftmarket = await NFTMarket.deploy();
  await nftmarket.deployed();

  console.log(`NFT Market deployed to: \n ${nftmarket.address}`);
  console.log("*************************************");

  const NFT = await ethers.getContractFactory("NFT");
  const nft = await NFT.deploy(nftmarket.address);
  await nft.deployed();

  console.log(`NFT deployed to: \n ${nft.address}`);
  console.log("*************************************");
  // const provider = ethers.getDefaultProvider();
  // console.log(provider.chainId);
  ;
}

// We recommend this pattern to be able to use async/await everywhere
// and properly handle errors.
main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
