import { useEffect, useState } from "react";
import { ethers } from "ethers";
import { create } from 'ipfs-http-client';
import { useRouter } from "next/router";
import Web3Modal from "web3modal";
import { useContractRead, useContractWrite, usePrepareContractWrite, useWaitForTransaction } from 'wagmi'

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
    const [ tokenUrl, setTokenUrl ] = useState(null);
    // const { address, isConnected } = useAccount()
    // const router = useRouter()

    useContractRead({
        address: f_nftaddress,
        abi: F_NFT.abi,
        functionName: 'tokenIds',
        onError(error) {
            console.log('Error', error)
        },
        onSettled(data, error) {
            console.log(`Current token id is: ${data}`)
        },
    })


    const { config } = usePrepareContractWrite({
        address: f_nftaddress,
        abi: F_NFT.abi,
        functionName: 'mint',
        args: [101, "", []]
        // args: [formInput.quantity.toString(), tokenUrl, []],
    })
    const { data, write } = useContractWrite(config)
    const { isLoading, isSuccess } = useWaitForTransaction({hash: data?.hash});



    async function onChange(e) {
        console.log("Uploading the image to the IPFS...")
        const file = e.target.files[0];
        try {
            const added = await client.add(file, {
                progress: (prog) => console.log(`received: ${prog}`)
            })
            const url = `https://infura-ipfs.io/ipfs/${added.path}`
            console.log(`Image's URL: \n\n ${url}`);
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
        console.log(`Metadata created for ${name}`);
        try {
            const added = await client.add(data);
            const url = `https://infura-ipfs.io/ipfs/${added.path}`;
            setTokenUrl(url);
            write()
        } catch (error) {
            console.log("Error uploading file: ", error)
        }
    }   


    // async function createToken() {
    //     console.log("Minting...");

    //     //   onSuccess(data) {
    //     //     console.log('Success', data)
    //     //   },
    //     //   onError(error) {
    //     //     console.log('Error', error)
    //     //   },
    //     console.log(isLoading);
    //     console.log(isSuccess);
    // }









    //     try {
    //         const web3Modal = new Web3Modal();
    //         const connection = await web3Modal.connect()
    
    //         const provider = new ethers.providers.Web3Provider(connection);
    //         const signer = provider.getSigner();
    
    //         let contract = new ethers.Contract(f_nftaddress, F_NFT.abi, signer);

    //         // const tokenId = await contract.tokenIds();

    //         let transaction = await contract.mint(formInput.quantity, _url, []);
    //         let receipt = await transaction.wait();
    //         console.log(`${formInput.quantity} Tokens was minted for ${formInput.name}`);
    //         console.log(`Transaction hash: \n ${transaction.hash}`);
    //         console.log(`Consumed gas fee: \n ${receipt.gasUsed}`);
    //         console.log(`Token's URI: \n ${_url}`);
    //     } catch(e) {
    //         console.log(e);
    //     }
    // }





    return (
        <div>
            <div className="flex justify-center">
                <div className="flex flex-col pb-12">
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
                        className="font-bold mt-4 mb-10 bg-pink-500 text-white rounded p-4 shadow-lg">Mint {formInput.quantity} Token
                    </button>
                    <button className="font-bold mt-4 mb-10 bg-blue-500 text-white rounded p-4 shadow-lg" disabled={!write} onClick={() => write?.()}>Mint</button>
                    {/* <p>{isLoading}</p>
                    <p>{isSuccess.}</p> */}
                    {/* <p>{data}</p> */}
                    {isLoading && <div>Check Wallet</div>}
                    {isSuccess && <div>Transaction: {JSON.stringify(data)}</div>}
                </div>
                {/* <div>
                    <button disabled={!write} onClick={() => write()}>Mint</button>
                </div> */}
            </div>
        </div>
    )
}