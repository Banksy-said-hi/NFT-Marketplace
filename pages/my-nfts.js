// import { Network, Alchemy } from "alchemy-sdk";
import { useAccount, useConnect, useDisconnect } from 'wagmi';
import { useEffect, useState } from "react";
import React from 'react'
import { f_nftaddress_mumbai, marketplace_mumbai } from "../config";
import { NFTCard } from "../components/nftCard";
import Moralis  from 'moralis';
import { EvmChain } from '@moralisweb3/common-evm-utils';
import MyModal from './test';



// Simple and Sweat

const MyNFTs = () => {

  const { address, isConnected } = useAccount();
  const [ nfts, setNfts ] = useState(null)

  // console.log(address)
  // // console.log(process.env.ALCHEMY_ID);
  // const settings = {
  //   apiKey: 'LyM0bTSwrI9D3Y9d2FbR62Guwf1LAO9B', // Replace with your Alchemy API Key.
  //   network: Network.MATIC_MUMBAI, // Replace with your network.
  // };

  // const alchemy = new Alchemy(settings);

  useEffect(() => {
    fetchNfts()
  }, [])

  const fetchNfts = async () => {
    try {  
      console.log(`Fetching NFTs for the connected address...`);
      const chain = EvmChain.MUMBAI;
      
      if(!Moralis.Core.isStarted) {
        await Moralis.start({apiKey: 'S2G6FIbQHlDdSnQrNEf0n8l3hBUgbM6vtrQDvnn81SohpinvCgAMwBy90ZKXytpd'});
      }
      
      const response = await Moralis.EvmApi.nft.getWalletNFTs({
          address,
          chain,
      });
      console.log(`All nfts: ${response?.result.length}`);
      // console.log(response?.result)

      const array = response.result.filter((nft) => checkNft(nft))
      console.log(`NFTs in collection: ${array.length}`);
      console.log("Done")
      setNfts(array);
    } catch (e) {
      console.error(e);
    }  
  }

  const checkNft = (nft) => {
    if(nft.tokenAddress._value.toLowerCase() == f_nftaddress_mumbai.toLowerCase()) {
      return nft
    }
  }

  
    return (
      <div className="flex flex-wrap gap-y-6 my-10 w-full gap-x-8 justify-center">
        { nfts && nfts.map((nft, index) => {
              return (
                <NFTCard nft={nft} key={index}></NFTCard>
              )
          })
        }
      </div>

    )
} 


export default MyNFTs

