import { useState } from "react";
import { ethers } from "ethers";
import { create } from 'ipfs-http-client';
import { useRouter } from "next/router";
import Web3Modal from "web3modal";

// Why using brackets for importing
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

export default function CreateItem () {
    const [ quantity, setQuantity ] = useState(null);
    const [fileUrl, setFileUrl] = useState(null);
    const router = useRouter();

    async function onChange(e) {
        console.log("Uploading the image to the IPFS...")
        const file = e.target.files[0];
        try {
            const added = await client.add(file, {
                progress: (prog) => console.log(`received: ${prog}`)
            })
            const url = `https://infura-ipfs.io/ipfs/${added.path}`
            console.log(`The image has been stored at IPFS with the address below: \n\n ${url}`);
            setFileUrl(url);
        } catch (e) {
            console.log(e);
        }
    }

    async function createItem() {
        console.log(`Creating ${quantity} NFT tokens...`)
        if (!quantity) return
        const web3Modal = new Web3Modal();
        const connection = await web3Modal.connect()

        const provider = new ethers.providers.Web3Provider(connection);
        const signer = provider.getSigner();

        let contract = new ethers.Contract(f_nftaddress, F_NFT.abi, signer);

        let transaction = await contract.mint(quantity, []);
        let tx = await transaction.wait()

        console.log(tx);
    }


    return (
        <div className="flex justify-center">
            <div className="w-1/2 flex flex-col pb-12">
                <input 
                    placeholder="Quantity" 
                    className="mt-20 border rounded p-4" 
                    onChange={e => setQuantity(e.target.value)}
                />
                <input
                type="file"
                name="Asset"
                className="my-4"
                onChange={onChange}
                />
                {
                    fileUrl && (
                        <img className="rounded mt-4" width="250" src={fileUrl} />
                    )
                }
                <button
                    onClick={createItem}
                    className="font-bold mt-4 bg-pink-500 text-white rounded p-4 shadow-lg">Create {quantity} NFT Tokens
                </button>
            </div>
        </div>
    )
}