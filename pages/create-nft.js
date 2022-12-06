import { useEffect, useState } from "react";
import { create } from 'ipfs-http-client';
import { useDebounce } from 'use-debounce'
import { useContractRead, useContractWrite, usePrepareContractWrite, useWaitForTransaction } from 'wagmi'
// import { ethers } from "ethers";
// import { useRouter } from "next/router";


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

export default function CreateNFT () {

    const [ name, setName ] = useState(null);
    const [ artist, setArtist ] = useState(null);
    const [ field, setField] = useState(null);
    const [ type, setType ] = useState(null);
    const [ style, setStyle ] = useState(null);
    const [ country, setCountry] = useState(null);
    const [ technique, setTechnique] = useState(null);
    const [ year, setYear ] = useState(null);
    const [ description, setDescription ] = useState(null);
    const [ quantity, setQuantity ] = useState(null);

    const [ imageUrl, setImageUrl ] = useState(null);
    const [ tokenUrl, setTokenUrl ] = useState(null);

    const [ metadataButton, setMetadataButton ] = useState("Create Metadata");

    const debouncedQuantity = useDebounce(quantity, 500)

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
        args: [ parseInt(quantity), tokenUrl, []],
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
        } catch (e) {
            console.log(e);
        }
    }

    async function createMetadata() {
        if (!country || !type || !field || !style || !technique || !quantity || !description || !artist || !year || !name || !imageUrl) return
        // Artist name should be added one Opensea compatiblity is reached
        const metadata = JSON.stringify({ 
            name, 
            description, 
            image: imageUrl,
            properties: {
                Field: field,
                Artist: artist,
                Type: type,
                Style: style,
                Technique: technique,
                Year: year,
                Country: country
            }
        })
        console.log(`Metadata created: \n\n ${metadata}`);
        try {
            const added = await client.add(metadata);
            const url = `https://infura-ipfs.io/ipfs/${added.path}`;
            setTokenUrl(url);
            console.log(`Token URL: \n\n ${url}`);
            setMetadataButton("Metadata created! Now mint")
        } catch (error) {
            console.log("Error uploading file: ", error)
        }
    }   
//bg-teal-50
    return (
        <div>
            <div className="flex bg-cyan-100">
                <div className="flex flex-col pb-12 w-1/3 mr-50 ml-10">
                    <input 
                        type="file" 
                        name="Asset" 
                        className="mt-20" 
                        onChange={onChange}
                    />
                    <input 
                        placeholder="Name" 
                        className="mt-1 border rounded p-4 h-1.5" 
                        onChange={e => setName(e.target.value)}
                    />
                    <input 
                        placeholder="Field" 
                        className="mt-1 border rounded p-4 h-1.5" 
                        onChange={e => setField(e.target.value)}
                    />
                    <input 
                        placeholder="Artist" 
                        className="mt-1 border rounded p-4 h-1.5" 
                        onChange={e => setArtist(e.target.value)}
                    />
                    <input 
                        placeholder="Type" 
                        className="mt-1 border rounded p-4 h-1.5" 
                        onChange={e => setType(e.target.value)}
                    />
                    <input 
                        placeholder="Style" 
                        className="mt-1 border rounded p-4 h-1.5" 
                        onChange={e => setStyle(e.target.value)}
                    />
                    <input 
                        placeholder="Technique" 
                        className="mt-1 border rounded p-4 h-1.5" 
                        onChange={e => setTechnique(e.target.value)}
                    />
                    <input 
                        placeholder="Year" 
                        className="mt-1 border rounded p-4 h-1.5" 
                        onChange={e => setYear(e.target.value)}
                    />
                    <input 
                        placeholder="Country" 
                        className="mt-1 border rounded p-4 h-1.5" 
                        onChange={e => setCountry(e.target.value)}
                    />
                    <input 
                        placeholder="Number of tokens" 
                        className="mt-1 border rounded p-4 h-1.5" 
                        onChange={e => setQuantity(e.target.value)}
                    />
                    <textarea
                        placeholder="Description" 
                        className="mt-1 border rounded p-4" 
                        onChange={e => setDescription(e.target.value)}
                    /> 
                    <button 
                        className="font-bold mt-4 mb-10 bg-blue-500 text-white rounded p-4 shadow-lg"
                        onClick={createMetadata}
                    >
                        {metadataButton}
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

                    <button 
                        className="font-bold mt-4 mb-10 bg-pink-500 text-white rounded p-4 shadow-lg" 
                        disabled={!write}
                        onClick={(e) => {
                            e.preventDefault()
                            write?.()
                        }}>
                        Mint
                    </button>
                    {isLoading && <div>Transaction in process</div>}
                    {isSuccess && <div>Transaction: {JSON.stringify(data)}</div>}
                </div>
                <div className="flex mr-10 w-2/3">
                    {
                        imageUrl && ( <img className="rounded-lg content-center justify-center scale-75 border-4 border-solid border-blue-500" src={imageUrl} />)
                    }
                </div>
            </div>
        </div>
    )
}