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
  console.log("*************************************");
  console.log(`NFT Marketplace is deployed on the address below: \n${nftmarket.address}`);
  console.log("*************************************");

  console.log("*************************************");
  const NFT = await ethers.getContractFactory("NFT");
  const nft = await NFT.deploy(nftmarket.address);
  await nft.deployed();
  console.log(`NFT minting smart contract is deployed on the address below: \n${nft.address}`);
  console.log("*************************************");

  console.log("*************************************");
  const F_NFT = await ethers.getContractFactory("F_NFT");
  const f_nft = await F_NFT.deploy();
  await f_nft.deployed();
  console.log(`Fractional NFT minting smart contract is deployed on the address below: \n${f_nft.address}`);
  console.log("*************************************");
  ;
}

// We recommend this pattern to be able to use async/await everywhere
// and properly handle errors.
main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
