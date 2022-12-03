import { useEffect, useState } from "react";
import { ethers } from "ethers";
import { create } from 'ipfs-http-client';
import { useRouter } from "next/router";
import Web3Modal from "web3modal";
import { useAccount } from "wagmi";
import { useContractRead } from 'wagmi'

import { f_nftaddress } from "../config";

import F_NFT from "../artifacts/contracts/F_NFT.sol/F_NFT.json";

const projectId = "2HflEh1RkD6PNf3zJemWJkOaxeR"
const projectSecret = "0bd137ef81a88899c21d41b4618a1b94"

const auth =
'Basic ' + Buffer.from(projectId + ':' + projectSecret).toString('base64');

const client = create({
    host: 'infura-ipfs.io',
    port: 5001,
    protocol: 'https',
    headers: {
        authorization: auth,
    },
    });

// wagmi integration should also work fine while minting the nft s
// Meaning that the wallet that has approved the pop up from a mobile 
// should be the owner of the nft, 

export default function CreateNFT () {

    const [ formInput, updateFormInput ] = useState({ quantity: "", name: "", description: "" });
    const [ fileUrl, setFileUrl ] = useState(null);
    const { address, isConnected } = useAccount()
    const router = useRouter()
    // const [ nfts, setNfts ] = useState([]);


    const { data, isError, isLoading } = useContractRead({
        address: f_nftaddress,
        abi: F_NFT.abi,
        functionName: 'tokenIds',
        onError(error) {
            console.log('Error', error)
        },
        onSettled(data, error) {
            console.log(`Current token id: ${data}`)
        },
    })



    //   // Reading from the contract
    // const readGreeting = async () => {
    //     const greeting = await contract.tokenIds()
    //     console.log(`Greeting: ${greeting}`)
    // }
    // useEffect(() => {
    //     // loadNFTs()
    //     if (!isConnected) router.replace("/")
    // }, [isConnected]);

    async function onChange(e) {
        console.log("Uploading the image to the IPFS...")
        const file = e.target.files[0];
        try {
            const added = await client.add(file, {
                progress: (prog) => console.log(`received: ${prog}`)
            })
            const url = `https://infura-ipfs.io/ipfs/${added.path}`
            console.log(`Image's URI: \n\n ${url}`);
            setFileUrl(url);
        } catch (e) {
            console.log(e);
        }
    }

    async function createMetadata() {
        const { name, description, quantity } = formInput;
        console.log(`Creating metadata for ${name}...`)
        if (!quantity || !description || !name || !fileUrl) return

        const data = JSON.stringify({
            name, description, image: fileUrl, properties: {}
        })
        console.log(`Metadata was created for ${name}`);
        try {
            const added = await client.add(data);
            const url = `https://infura-ipfs.io/ipfs/${added.path}`;
            createToken(url)
        } catch (error) {
            console.log("Error uploading file: ", error)
        }
    }   

    async function createToken(_url) {
        console.log("Minting...")
        try {
            const web3Modal = new Web3Modal();
            const connection = await web3Modal.connect()
    
            const provider = new ethers.providers.Web3Provider(connection);
            const signer = provider.getSigner();
    
            let contract = new ethers.Contract(f_nftaddress, F_NFT.abi, signer);

            // const tokenId = await contract.tokenIds();

            let transaction = await contract.mint(formInput.quantity, _url, []);
            let receipt = await transaction.wait();
            console.log(`${formInput.quantity} Tokens was minted for ${formInput.name}`);
            console.log(`Transaction hash: \n ${transaction.hash}`);
            console.log(`Consumed gas fee: \n ${receipt.gasUsed}`);
            console.log(`Token's URI: \n ${_url}`);
        } catch(e) {
            console.log(e);
        }
    }


    async function loadNFTs() {
        const web3Modal = new Web3Modal();
        const connection = await web3Modal.connect()

        const provider = new ethers.providers.Web3Provider(connection);
        const signer = provider.getSigner();
        const address = await signer.getAddress();

        let contract = new ethers.Contract(f_nftaddress, F_NFT.abi, signer);
        let transaction = await contract.tokenIds();
        let tokenId = transaction.toNumber();

        console.log(`${tokenId} ERC1155 tokens have been created`);

        // for (let i=0; i < tokenId; i++) {
        //     let tx = await contract.balanceOf(address, i);
        //     let quantity = await tx.toNumber();
        //     let token = {
        //         id: i,
        //         quantity
        //     }
        //     nfts.push(token)
        //     console.log(token)
        // }
    }


    return (
        <div>
            <div className="flex justify-center">
                <div className="w-1/2 flex flex-col pb-12">
                    <input
                        type="file"
                        name="Asset"
                        className="mt-20"
                        onChange={onChange}
                    />
                    <input 
                        placeholder="Asset Name" 
                        className="mt-2 border rounded p-4" 
                        onChange={e => updateFormInput({ ...formInput, name: e.target.value })}
                    />
                    <textarea
                        placeholder="Asset Description" 
                        className="mt-2 border rounded p-4" 
                        onChange={e => updateFormInput({ ...formInput, description: e.target.value })}
                    />                
                    <input 
                        placeholder="Quantity" 
                        className="mt-2 border rounded p-4" 
                        onChange={e => updateFormInput({ ...formInput, quantity: e.target.value })}
                    />
                    {
                        fileUrl && (
                            <img className="rounded mt-4" width="250" src={fileUrl} />
                        )
                    }
                    <button
                        onClick={createMetadata}
                        className="font-bold mt-4 mb-10 bg-pink-500 text-white rounded p-4 shadow-lg">Create {formInput.quantity} Token
                    </button>
                </div>
            </div>
            {/* {
                nfts.map((nft, i) => (
                    <div key={i} className="border shadow rounded-xl py-3 px-3 my-4 bg-blue-200">
                        <p>Token ID: {nft.id}</p>
                        <p>Token Quantity: {nft.quantity}</p>
                    </div>
                ))
            } */}
        </div>
    )
}