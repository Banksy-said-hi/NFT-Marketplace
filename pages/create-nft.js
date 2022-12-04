import { useEffect, useState } from "react";
import { ethers } from "ethers";
import { create } from 'ipfs-http-client';
import { useRouter } from "next/router";
import { useDebounce } from 'use-debounce'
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

    const [ name, setName ] = useState(null)
    const [ artist, setArtist ] = useState(null)
    const [ description, setDescription ] = useState(null);
    const [ quantity, setQuantity ] = useState(null);

    // const [ formInput, updateFormInput ] = useState({ quantity: "", name: "", description: "" });
    const [ imageUrl, setImageUrl ] = useState(null);
    const [ tokenUrl, setTokenUrl ] = useState(null);

    const [ metadataButton, setMetadataButton ] = useState("Create Metadata");

    const debouncedQuantity = useDebounce(quantity, 500)

    // const [ param, setParam ] = useState();
    // const { address, isConnected } = useAccount()
    // const router = useRouter()
    // const debouncedFormData = useDebounce(formInput, 500)
    // const debouncedFormData2 = useDebounce(formInput, 500)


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

        // args: [
        //     (BigInt(debouncedFormData.quantity) * BigInt(10 ** 18)).toString(),
        //     debouncedFormData2.tokenUrl,
        //     [],
        // ],


    const { config } = usePrepareContractWrite({
        address: f_nftaddress,
        abi: F_NFT.abi,
        functionName: 'mint',
        args: [ parseInt(quantity), "", []],
        enabled: Boolean(quantity),
    })
    const { data, write } = useContractWrite(config)
    const { isLoading, isSuccess } = useWaitForTransaction({hash: data?.hash});



    async function onChange(e) {
        console.log("Uploading the image to IPFS...")
        const file = e.target.files[0];
        try {
            const added = await client.add(file, {
                progress: (prog) => console.log(`received: ${prog}`)
            })
            const url = `https://infura-ipfs.io/ipfs/${added.path}`
            console.log(`Image's URL: \n\n ${url}`);
            setImageUrl(url);
            // createMetadata(url)
        } catch (e) {
            console.log(e);
        }
    }

    async function createMetadata() {
        // const { name, description, quantity } = formInput;
        // console.log(`Creating metadata for ${name}...`);
        console.log(`ImageUrl exists: ${imageUrl}`);
        console.log(`Name exists: ${name}`);
        console.log(`Description exists: ${description}`);
        console.log(`Quantity exists: ${quantity}`);
        console.log(`Artist exists: ${artist}`);

        if (!quantity || !description || !name || !imageUrl) return

        const metadata = JSON.stringify({
            name, description, image: imageUrl, properties: { artist }
        })

        console.log(`Metadata created: \n\n ${metadata}`);

        try {
            const added = await client.add(metadata);
            const url = `https://infura-ipfs.io/ipfs/${added.path}`;
            setTokenUrl(url);
            setMetadataButton("Metadata created! Now mint")
            console.log(`Token URL: \n\n ${url}`);
        } catch (error) {
            console.log("Error uploading file: ", error)
        }
    }   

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
                        placeholder="Artwork Name" 
                        className="mt-2 border rounded p-4" 
                        onChange={e => setName(e.target.value)}
                    />
                    <input 
                        placeholder="Artist Name" 
                        className="mt-2 border rounded p-4" 
                        onChange={e => setArtist(e.target.value)}
                    />
                    <textarea
                        placeholder="Artwork Description" 
                        className="mt-2 border rounded p-4" 
                        onChange={e => setDescription(e.target.value)}
                    /> 
                    <input 
                        placeholder="Number of tokens" 
                        className="mt-2 border rounded p-4" 
                        onChange={(e) => setQuantity(e.target.value)} 
                    />
                    <button 
                        className="font-bold mt-4 mb-10 bg-blue-500 text-white rounded p-4 shadow-lg"
                        onClick={createMetadata}
                    >
                        (1) {metadataButton}
                    </button>
                    {/* <input 
                        placeholder="Quantity" 
                        className="mt-2 border rounded p-4" 
                        onChange={e => updateFormInput({ ...formInput, quantity: e.target.value })}
                    />

                    {/* <button
                        onClick={createMetadata}
                        className="font-bold mt-4 mb-10 bg-pink-500 text-white rounded p-4 shadow-lg">Mint {formInput.quantity} Token
                    </button> */}
                    {/* <button className="font-bold mt-4 mb-10 bg-blue-500 text-white rounded p-4 shadow-lg" disabled={!write} onClick={() => write?.()}>Mint</button> */}
                    {/* <p>{isLoading}</p>
                    <p>{isSuccess.}</p> */}
                    {/* <p>{data}</p> */}
                    {/* {isLoading && <div>Check Wallet</div>}
                    {isSuccess && <div>Transaction: {JSON.stringify(data)}</div>} */}
                    {
                        imageUrl && ( <img className="rounded mt-4" width="250" src={imageUrl} />)
                    }
                    <button 
                        className="font-bold mt-4 mb-10 bg-pink-500 text-white rounded p-4 shadow-lg" 
                        disabled={!write}
                        onClick={(e) => {
                            e.preventDefault()
                            write?.()
                        }}>
                        (2) Mint
                    </button>
                </div>
            </div>
        </div>
    )
}