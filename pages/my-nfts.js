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
        {/* {isConnected ? 
          nfts ? nfts.map((nft, index) => {
              return (
                <NFTCard nft={nft} key={index}></NFTCard>
              )
          }) :
          <div className="grid h-screen place-items-center" role="status">
              <svg aria-hidden="true" className="inline w-20 h-20 text-gray-200 animate-spin dark:text-gray-600 fill-blue-600" viewBox="0 0 100 101" fill="none" xmlns="http://www.w3.org/2000/svg">
                  <path d="M100 50.5908C100 78.2051 77.6142 100.591 50 100.591C22.3858 100.591 0 78.2051 0 50.5908C0 22.9766 22.3858 0.59082 50 0.59082C77.6142 0.59082 100 22.9766 100 50.5908ZM9.08144 50.5908C9.08144 73.1895 27.4013 91.5094 50 91.5094C72.5987 91.5094 90.9186 73.1895 90.9186 50.5908C90.9186 27.9921 72.5987 9.67226 50 9.67226C27.4013 9.67226 9.08144 27.9921 9.08144 50.5908Z" fill="currentColor"/>
                  <path d="M93.9676 39.0409C96.393 38.4038 97.8624 35.9116 97.0079 33.5539C95.2932 28.8227 92.871 24.3692 89.8167 20.348C85.8452 15.1192 80.8826 10.7238 75.2124 7.41289C69.5422 4.10194 63.2754 1.94025 56.7698 1.05124C51.7666 0.367541 46.6976 0.446843 41.7345 1.27873C39.2613 1.69328 37.813 4.19778 38.4501 6.62326C39.0873 9.04874 41.5694 10.4717 44.0505 10.1071C47.8511 9.54855 51.7191 9.52689 55.5402 10.0491C60.8642 10.7766 65.9928 12.5457 70.6331 15.2552C75.2735 17.9648 79.3347 21.5619 82.5849 25.841C84.9175 28.9121 86.7997 32.2913 88.1811 35.8758C89.083 38.2158 91.5421 39.6781 93.9676 39.0409Z" fill="currentFill"/>
              </svg>
              <span className="sr-only">Loading...</span>
          </div>
          :
          <div>
            <h2 className="text-center">Please connect your wallet first</h2>
          </div>
        }  */}
        {/* <MyModal text="salam"></MyModal> */}
      </div>

    )
} 


export default MyNFTs

