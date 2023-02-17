const { expect } = require("chai");
const { ethers } = require("hardhat");

describe("LISTING", () => {
    it("User should be able to mint, then transfer the token to marketplace", async () => {
        let user;
        let NFT;
        let Marketplace;

        const response = await ethers.getSigners();
        user = response[0].address
        console.log(`User's address is => ${user}`)

        const marketplace = await ethers.getContractFactory("Marketplace");
        Marketplace = await marketplace.deploy()
        await Marketplace.deployed();
        console.log(`Marketplace smart contract => ${Marketplace.address}`);

        const nft = await ethers.getContractFactory("F_NFT");
        NFT = await nft.deploy(Marketplace.address)
        await NFT.deployed();
        console.log(`NFT creation smart contract => ${NFT.address}`);

        console.log("========================================================")


        let tokenId = await NFT.tokenIds()
        console.log(`Current token ID is => ${tokenId.toNumber()}`)

        let balance = await NFT.balanceOf(user, tokenId.toNumber())
        console.log(`Current balance of the user for token ID ${tokenId.toNumber()} is ${balance.toNumber()}`)

        console.log("========================================================")

        console.log("Minting 50 tokens for the user...");
        let receipt = await NFT.mint(50, "www.varzehs3.com", [])
        await receipt.wait()

        balance = await NFT.balanceOf(user, 0);
        console.log(`User has ${balance.toNumber()} of token ID ${tokenId.toNumber()}`)

        console.log("========================================================")

        console.log("Listing user's tokens...")
        receipt = await NFT.list(tokenId.toNumber(), balance.toNumber())
        await receipt.wait()

        console.log("========================================================")

        console.log("Checking user's balance after listing...");
        balance = await NFT.balanceOf(user, tokenId.toNumber())
        console.log(`New balance of the user for token ID ${tokenId.toNumber()} is ${balance.toNumber()}`)

        console.log("========================================================")

        console.log("Checking marketplace balance after listing...");
        balance = await NFT.balanceOf(Marketplace.address, tokenId.toNumber())
        console.log(`Marketplace has ${balance.toNumber()} tokens of the token ID ${tokenId.toNumber()}`)
    })
})