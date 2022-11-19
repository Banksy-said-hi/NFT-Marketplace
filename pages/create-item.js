import { useState } from "react";
import { ethers } from "ethers";
import { create } from 'ipfs-http-client';
import { useRouter } from "next/router";
import Web3Modal from "web3modal";

import { nftaddress, nftmarketaddress } from "../config";

import NFT from "../artifacts/contracts/NFT.sol/NFT.json";
import Market from "../artifacts/contracts/NFTMarket.sol/NFTMarket.json";

// Why do we need to do as below to connect to IPFS
// ??????
// What is IPFS endpoint? What they actually do for us?
// ??????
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

// const client = ipfsHttpClient("https://ipfs.infura.io:5001");

export default function CreateItem () {

    const [fileUrl, setFileUrl] = useState(null);
    const [formInput, updateFormInput] = useState({ price: "", name: "", description: "" });
    const router = useRouter();

    async function onChange(e) {
        const file = e.target.files[0];
        try {
            const added = await client.add(file, {
                progress: (prog) => console.log(`received: ${prog}`)
            })
            const url = `https://infura-ipfs.io/ipfs/${added.path}`
            console.log(`The image is stored at the address below: \n ${url}`);
            setFileUrl(url);
        } catch (e) {
            console.log(e);
        }
    }

    async function createItem() {
        const { name, description, price } = formInput;
        if (!name || !description || !price || !fileUrl) return
        // What actually JSON.stringify does here
        // ??????
        // What is callback in JS
        // ???????
        const data = JSON.stringify({
            name, description, image: fileUrl
        })

        try {
            const added = await client.add(data);
            const url = `https://infura-ipfs.io/ipfs/${added.path}`;
            console.log(`The file is stored at the address below: \n ${url}`);
            createSale(url)
        } catch (error) {
            console.log("Error uploading file: ", error)
        }
    }

    async function createSale(url) {
        const web3Modal = new Web3Modal();
        const connection = await web3Modal.connect()
        // What is the difference between the provider below and the one defined 
        // at top of the script 
        // ?????

        const provider = new ethers.providers.Web3Provider(connection);
        const signer = provider.getSigner();

        let contract = new ethers.Contract(nftaddress, NFT.abi, signer)
        let transaction = await contract.createToken(url);
        let tx = await transaction.wait()

        // Read more about how to read data from emitted events on JS
        // ??????
        let event = tx.events[0]
        let value = event.args[2]
        let tokenId = value.toNumber()

        // What parseUnits() does actually
        // What is their difference?
        // ?????
        const price = ethers.utils.parseUnits(formInput.price, "ether");

        contract = new ethers.Contract(nftmarketaddress, Market.abi, signer)

        let listingPrice = await contract.getListingPrice();
        // Specified value with the transactions must be of type string 
        // Very important
        // !!!!!
        listingPrice = listingPrice.toString();
        
        transaction = await contract.createMarketItem(nftaddress, tokenId, price, { value: listingPrice });
        await transaction.wait();
        router.push("/");
    }

    // You need to familiarize yourself to the tailwind css rules
    // ??????
    // Make sure to do it and make your custom modifications to the project before deliver it to Media
    // ?????

    return (
        <div className="flex justify-center">
            <div className="w-1/2 flex flex-col pb-12">
                <input 
                    placeholder="Asset Name" 
                    className="mt-8 border rounded p-4" 
                    onChange={e => updateFormInput({...formInput, name: e.target.value})}
                />
                <textarea
                    placeholder="Asset Description" 
                    className="mt-2 border rounded p-4" 
                    onChange={e => updateFormInput({ ...formInput, description: e.target.value })}
                />
                <input 
                    placeholder="Asset Price in Matic" 
                    className="mt-2 border rounded p-4" 
                    onChange={e => updateFormInput({...formInput, price: e.target.value})}
                />
                <input 
                    type="file" 
                    name="Asset" 
                    className="my-4" 
                    onChange={onChange}
                />
                {
                    fileUrl && (
                        <img className="rounded mt-4" width="350" src={fileUrl} />
                    )
                }
                <button
                    onClick={createItem}
                    className="font-bold mt-4 bg-pink-500 text-white rounded p-4 shadow-lg">Create Digital Asset
                </button>
            </div>
        </div>
    )
}