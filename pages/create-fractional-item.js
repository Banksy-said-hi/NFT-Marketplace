import { useEffect, useState } from "react";
import { ethers } from "ethers";
import { create } from 'ipfs-http-client';
// import { useRouter } from "next/router";
import Web3Modal from "web3modal";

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


let balance;

export default function CreateNFT () {

    const [ formInput, updateFormInput ] = useState({ quantity: "", name: "", description: "" });
    const [ fileUrl, setFileUrl ] = useState(null);

    // const [ address, setAddress ] = useState(null);
    // const router = useRouter();

    useEffect(() => {
        loadNFTs()
    }, []);

    async function onChange(e) {
        console.log("Uploading the image to the IPFS...")
        const file = e.target.files[0];
        try {
            const added = await client.add(file, {
                progress: (prog) => console.log(`received: ${prog}`)
            })
            const url = `https://infura-ipfs.io/ipfs/${added.path}`
            console.log(`IPFS URI: \n\n ${url}`);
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

        console.log(data);

        try {
            const added = await client.add(data);
            const url = `https://infura-ipfs.io/ipfs/${added.path}`;
            console.log(`The NFT token URI: \n ${url}`);
            createToken(url)
        } catch (error) {
            console.log("Error uploading file: ", error)
        }
    }   

    async function createToken(_url) {
        const web3Modal = new Web3Modal();
        const connection = await web3Modal.connect()

        const provider = new ethers.providers.Web3Provider(connection);
        const signer = provider.getSigner();

        let contract = new ethers.Contract(f_nftaddress, F_NFT.abi, signer);
        let transaction = await contract.mint(formInput.quantity, []);
        await transaction.wait();
    }


    async function loadNFTs() {

        const web3Modal = new Web3Modal();
        const connection = await web3Modal.connect()

        const provider = new ethers.providers.Web3Provider(connection);
        const signer = provider.getSigner();
        const address = await signer.getAddress();

        let contract = new ethers.Contract(f_nftaddress, F_NFT.abi, signer);
        let transaction = await contract.tokenIds();
        let tokenId = transaction.toNumber()

        console.log(`Current tokenid : ${tokenId}`);

        // for (let i=0; i< counter; i++) {
        //     array.push(i);
        //     console.log(array)
        // }

        for (let i=0; i < tokenId; i++) {
            let tx = await contract.balanceOf(address, i);
            // console.log(tx)
            let tokens = await tx.toNumber();
            console.log(`User has ${tokens} tokens of the token ID ${i}`);
        }
    }


    //     counter +=1;

    //     console.log(`${quantity} tokens were succesfuly minted`);
    // }

    // async function loadNFTs() {
    //     const provider = new ethers.providers.JsonRpcProvider();
    
    //     const f_nftContract = new ethers.Contract(f_nftaddress, F_NFT.abi, provider);
    
    //     const data = await marketContract.fetchMarketItems();
    //     const items = await Promise.all(data.map(async i => {
    //       const tokenUri = await tokenContract.tokenURI(i.tokenId)
    //       const meta = await axios.get(tokenUri);
    
    //       let price = ethers.utils.formatUnits(i.price.toString(), "ether");
    //       let item = {
    //         price,
    //         tokenId: i.tokenId.toNumber(),
    //         seller: i.seller,
    //         owner: i.owner,
    //         image: meta.data.image,
    //         name: meta.data.name,
    //         description: meta.data.description
    //       }
    //       return item
    //     }))
    //     setNfts(items);
    //     setLoadingState("Loaded");
    //   }


    return (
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
                    className="font-bold mt-4 bg-pink-500 text-white rounded p-4 shadow-lg">Create {formInput.quantity} Tokens
                </button>
            </div>
            <div>{balance}</div>
        </div>
    )
}