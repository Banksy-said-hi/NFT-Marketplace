const hre = require("hardhat");
const { ethers } = require("hardhat");
require("@nomiclabs/hardhat-ethers");
require("@nomiclabs/hardhat-waffle");

// Make sure to use localhost while runnning this script to prevent chaos
// Also pay attention to the node terminal
// *******


async function main() {

  const NFTMarket = await hre.ethers.getContractFactory("NFTMarket");
  const nftmarket = await NFTMarket.deploy();
  await nftmarket.deployed();
  console.log(`NFT Marketplace contract address is: \n${nftmarket.address}`);
  console.log("*************************************");

  const NFT = await ethers.getContractFactory("NFT");
  const nft = await NFT.deploy(nftmarket.address);
  await nft.deployed();
  console.log(`NFT contract address is: \n${nft.address}`);
  console.log("*************************************");

  const F_NFT = await ethers.getContractFactory("F_NFT");
  const f_nft = await F_NFT.deploy();
  await f_nft.deployed();
  console.log(`F_NFT contract address is: \n${f_nft.address}`);
  console.log("*************************************");
  ;
}

// We recommend this pattern to be able to use async/await everywhere
// and properly handle errors.
main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
