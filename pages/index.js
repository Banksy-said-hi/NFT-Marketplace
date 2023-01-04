import { ethers } from "ethers";
import { useConnect, useDisconnect, useAccount } from "wagmi";
import { useRouter } from "next/router";
import { useState } from "react";
import { useContractRead, useContractWrite, usePrepareContractWrite, useWaitForTransaction } from 'wagmi';

import { f_nftaddress } from "../config";
import F_NFT from "../artifacts/contracts/F_NFT.sol/F_NFT.json";

// import { useState, useEffect } from "react";
// import axios from "axios";
// import Web3Modal from "web3modal";
// import { useConnected, ConnectButton, useConnectModal } from '@web3modal/react'

import { nftaddress, nftmarketaddress } from "../config";

import NFT from "../artifacts/contracts/NFT.sol/NFT.json";
import Market from "../artifacts/contracts/NFTMarket.sol/NFTMarket.json";


export default function Home() {

  const [mintedTokens, setMintedTokens] = useState(null);

  useContractRead({
    address: f_nftaddress,
    abi: F_NFT.abi,
    functionName: 'tokenIds',
    onError(error) {
        console.log('Error', error)
    },
    onSettled(data, error) {
        console.log(`Current token id is: ${data}`)
        setMintedTokens(data.toNumber());
    },
  })

  return (
    <div>
      <h1 className="grid place-items-center h-full text-5xl my-20 py-10"><b>{mintedTokens}</b> NFTs have been created so far</h1>
    </div>
  );
}


  // const { connectors, connect } = useConnect()
  // const { address, isConnected } = useAccount();
  // const { disconnect } = useDisconnect()
  // const router = useRouter()

  // useEffect(() => {
  //   if (isConnected) router.replace("/create-fractional-item");
  // }, [isConnected]);

  // if (isConnected)
  //   return (
  //     <div>
  //       Connected to {address}
  //     </div>
  //   )

  // const [ nfts, setNfts ] = useState([]);
  // const [ loadingState, setLoadingState ] = useState("not-loaded");
  // const { isOpen, open, close } = useConnectModal()
  // const { connected } = useConnected()

  // useEffect(() => {
  //   loadNFTs()
  // }, []);

  // async function loadNFTs() {
  //   const provider = new ethers.providers.JsonRpcProvider("https://rpc-mumbai.matic.today");

  //   const tokenContract = new ethers.Contract(nftaddress, NFT.abi, provider);
  //   const marketContract = new ethers.Contract(nftmarketaddress, Market.abi, provider);

  //   const data = await marketContract.fetchMarketItems();
  //   const items = await Promise.all(data.map(async i => {
  //     const tokenUri = await tokenContract.tokenURI(i.tokenId)
  //     const meta = await axios.get(tokenUri);
  //     let price = ethers.utils.formatUnits(i.price.toString(), "ether");
  //     let item = {
  //       price,
  //       tokenId: i.tokenId.toNumber(),
  //       seller: i.seller,
  //       owner: i.owner,
  //       image: meta.data.image,
  //       name: meta.data.name,
  //       description: meta.data.description
  //     }
  //     return item
  //   }))
  //   setNfts(items);
  //   setLoadingState("Loaded");
  // }

  // async function buyNft(nft) {
  //   const web3Modal = new Web3Modal()
  //   const connection = await web3Modal.connect()
  //   const provider = new ethers.providers.Web3Provider(connection)
  //   const signer = provider.getSigner()
  //   const contract = new ethers.Contract(nftmarketaddress, Market.abi, signer)
  //   // console.log(`Trying to buy the token number ${nft.tokenId} `);
  //   // console.log(`The price is ${nft.price}`);
  //   // console.log(nft.price.toString());
  //   const price = ethers.utils.parseUnits(nft.price.toString(), 'ether')
  //   // Problem is located here
  //   const transaction = await contract.createMarketSale(nftaddress, nft.tokenId, {
  //     value: price
  //   })
  //   await transaction.wait()
  //   loadNFTs()
  // }


  // if (loadingState == "Loaded" && !nfts.length) return (
  //   <h1 className="px-20 py-10 text-3xl">No items in marketplace</h1>
  // )
  // <div className="flex justify-center">
  //   <div className="px-4" style={{ maxWidth: "1600px"}}>
  //     <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 pt-4">
  //       {
  //         nfts.map((nft, i) => (
  //           <div key={i} className="border shadow rounded-xl overflow-hidden">
  //             <img src={nft.image}/>
  //             <div className="p-4">
  //               <p style={{ height: "64px" }} className="text-2xl font-semibold">{nft.name}</p>
  //               <div style={{ height: "70px", overflow: "hidden" }}>
  //                 <p className="text-gray-400">{nft.description}</p>
  //               </div>
  //             </div>
  //             <div className="p-4 bg-black">
  //               <p className="text-2xl mb-4 font-bold text-white">{nft.price} MATIC</p>
  //               <button className="w-full bg-pink-500 text-white font-bold py-2 px-12 rounded" onClick={() => buyNft(nft)}>Buy</button>
  //             </div>
  //           </div>
  //         ))
  //       }
  //     </div>
  //   </div>
  // </div>







