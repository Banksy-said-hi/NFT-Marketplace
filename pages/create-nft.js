import { Fragment, useEffect, useState } from "react";
import { Listbox, Transition, Dialog } from '@headlessui/react';
import { CheckIcon, ChevronUpDownIcon } from '@heroicons/react/20/solid'
import { create } from 'ipfs-http-client';
import { useDebounce } from 'use-debounce'
import { useContractRead, useContractWrite, usePrepareContractWrite, useWaitForTransaction } from 'wagmi';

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

const fields = [
    { name: 'Painting' },
    { name: 'Sculpture' },
    { name: 'Photography' },
]

const painting_Types = [
    { name: 'Portrait Painting'},
    { name: 'Landscape Painting'},
    { name: 'Still Life'},
    { name: 'Abstract Painting'},
    { name: 'History Painting'},
    { name: 'Religious Painting'},
    { name: 'Allegory Painting'},
] 

// Implement alphebatic order on drop down
const painting_Styles = [
    { name: 'Renaissance'},
    { name: 'Mannerism'},
    { name: 'Baroque'},
    { name: 'Neoclassicism'},
    { name: 'Surrealism'},
    { name: 'Oil Painting'},
    { name: 'Pastel Painting'},
    { name: 'Pencil Sketch'},
    { name: 'Symbolism'},
    { name: 'Art Nouveau'},
    { name: 'Fauvism'},
    { name: 'Expressionism'},
    { name: 'Abstract Expressionism'},
    { name: 'Cubism'},
    { name: 'Constrcutivism'},
    { name: 'Futurism'},
    { name: 'Dadaism'},
    { name: 'Photorealism'},
    { name: 'Minimalism'},
] 

const painting_Techniques = [
    { name: 'Arcrylic Painting'},
    { name: 'Digital Painting'},
    { name: 'Graffiti'},
    { name: 'Miniature Painting'},
    { name: 'Romanticism'},
    { name: 'Realism'},
    { name: 'Impressionism'},
    { name: 'Pointillism/ Divisionism'},
    { name: 'Pop Art'},
    { name: 'ETC'},
]

const photography_Types = [
    { name: 'Landscape Photography'},
    { name: 'Portrait Photography'},
    { name: 'Documentary Photography'},
    { name: 'Street Photography'},
    { name: 'Still Life Photography'},
    { name: 'Abstract Photography'},
    { name: 'Surreal Photography'},
] 

export default function CreateNFT () {

    const [ field, setField ] = useState({ name: 'Choose Field' });
    const [ type, setType ] = useState({ name: 'Choose Type' });
    const [ style, setStyle ] = useState({ name: 'Choose Style' });
    const [ technique, setTechnique] = useState({ name: 'Choose Technique' });

    const [ name, setName ] = useState(null);
    const [ artist, setArtist ] = useState(null);
    const [ country, setCountry] = useState(null);
    const [ year, setYear ] = useState(null);
    const [ description, setDescription ] = useState(null);
    const [ quantity, setQuantity ] = useState(null);

    const [ imageUrl, setImageUrl ] = useState(null);
    const [ tokenUrl, setTokenUrl ] = useState(null);

    const [ minting, setMinting ] = useState(false);
    const [ hintMessage, setHintMessage ] = useState("CONNECT YOUR WALLET AND UPLOAD THE IMAGE");

    // const [isOpen, setIsOpen] = useState(false)

    const debouncedQuantity = useDebounce(quantity, 500)

    // function closeModal() {
    //     setIsOpen(false)
    // }
    
    // function openModal() {
    //     setIsOpen(true)
    // }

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
        setHintMessage("UPLOADING THE IMAGE...")
        console.log("Uploading the image to IPFS...")
        const file = e.target.files[0];
        try {
            const added = await client.add(file, {
                progress: (prog) => console.log(`received: ${prog}`)
            })
            const url = `https://infura-ipfs.io/ipfs/${added.path}`
            console.log(`Image's URL: \n\n ${url}`);
            setImageUrl(url);
            setHintMessage("IMAGE SUCCESSFULLY UPLOADED :)")
            setTimeout(() => {setHintMessage("FILL OUT THE FORM AND MINT ;)")}, 6000);
        } catch (e) {
            console.log(e);
            setHintMessage("AN ERROR HAPPENED :( CHECK THE CONSOLE")
        }
    }
    // Create metadata button does not work
    // Return statements should be more precise for existense check
    // After the createmetadata button is clicked, It should be checked that whether jpeg file and all other information are provided
    async function createMetadata() {
        setMinting(true);
        setHintMessage("CREATING METADATA...");
        // if (!country || !type || !field || !style || !technique || !quantity || !description || !artist || !year || !name || !imageUrl) return
        const metadata = JSON.stringify({ 
            name, 
            description, 
            image: imageUrl,
            properties: {
                Field: field.name,
                Technique: technique.name,
                Type: type.name,
                Style: style.name,
                Artist: artist,
                Year: year,
                Country: country
            }
        })
        console.log(`Metadata created: \n\n ${metadata}`);
        setHintMessage("METADATA CREATED")
        try {
            setHintMessage("TRYING TO UPLOAD METADATA TO IPFS")
            const added = await client.add(metadata);
            const url = `https://infura-ipfs.io/ipfs/${added.path}`;
            setTokenUrl(url);
            setHintMessage("DONE")
            console.log(`Token URL: \n\n ${url}`);
            console.log("Token's Metadata created!")
            console.log("Minting...")
            // Ask roham what this question mark means?
            // ?????
            write?.()
            setHintMessage("MINTING...");

            while(!isSuccess) {
                return
            } 
            setHintMessage("MINTING IS DONE!")
            // setTimeout(() => {setMinting(false)}, 25000)
        } catch (error) {
            console.log("Error happened: ", error);
            setHintMessage("AN ERROR HAPPENED! CHECK CONSOLE")
            setMinting(false)
        }
    }   

    const openInNewTab = url => {
        window.open(url, '_blank', 'noopener,noreferrer');
    };


    return (
        <div>
            <div className="flex bg-cyan-100">
                <div className="flex flex-col ml-10 mr-5 my-10 w-3/5">
                    <p className="grid place-items-center border-4 border-black text-sm bg-slate-900 text-white rounded px-2 py-2 mb-8 w-full">{hintMessage}</p>
                    <input 
                        placeholder="Name" 
                        className="my-1 border rounded p-3 h-1.5 ring-1 ring-blue-300" 
                        onChange={e => setName(e.target.value)}
                    />
                    <input 
                        placeholder="Artist" 
                        className="my-1 border rounded p-3 h-1.5 ring-1 ring-blue-300" 
                        onChange={e => setArtist(e.target.value)}
                    />
                    <input 
                        placeholder="Year" 
                        className="my-1 border rounded p-3 h-1.5 ring-1 ring-blue-300" 
                        onChange={e => setYear(e.target.value)}
                    />
                    <input 
                        placeholder="Country" 
                        className="my-1 border rounded p-3 h-1.5 ring-1 ring-blue-300" 
                        onChange={e => setCountry(e.target.value)}
                    />

                    <Listbox value={field} onChange={setField}>
                        <div className="relative my-1">
                            <Listbox.Button className="relative cursor-default w-full rounded-lg bg-white py-2 pl-3 text-left shadow-md focus:outline-none focus-visible:border-indigo-500 focus-visible:ring-2 focus-visible:ring-white focus-visible:ring-opacity-75 focus-visible:ring-offset-2 focus-visible:ring-offset-orange-300 sm:text-sm">
                                <span className="block truncate">{field.name}</span>
                                <span className="pointer-events-none absolute inset-y-0 right-0 flex items-center pr-2">
                                    <ChevronUpDownIcon className="h-5 w-5 text-gray-400" aria-hidden="true"/>
                                </span>
                            </Listbox.Button>
                            <Transition as={Fragment} leave="transition ease-in duration-100" leaveFrom="opacity-100" leaveTo="opacity-0">
                                <Listbox.Options className="absolute mt-1 max-h-60 w-full overflow-auto rounded-md bg-white py-1 text-base shadow-lg ring-1 ring-black ring-opacity-5 focus:outline-none sm:text-sm">
                                    {fields.map((field, fieldIdx) => (
                                        <Listbox.Option
                                        key={fieldIdx}
                                        className={({ active }) =>
                                            `relative cursor-default select-none py-2 pl-10 pr-4 ${
                                            active ? 'bg-amber-100 text-amber-900' : 'text-gray-900'
                                            }`
                                        }
                                        value={field}
                                        >
                                        {({ selected }) => (
                                            <>
                                            <span
                                                className={`block truncate ${
                                                selected ? 'font-medium' : 'font-normal'
                                                }`}
                                            >
                                                {field.name}
                                            </span>
                                            {selected ? (
                                                <span className="absolute inset-y-0 left-0 flex items-center pl-3 text-amber-600">
                                                <CheckIcon className="h-5 w-5" aria-hidden="true" />
                                                </span>
                                            ) : null}
                                            </>
                                        )}
                                        </Listbox.Option>
                                    ))}
                                </Listbox.Options>
                            </Transition>
                        </div>
                    </Listbox>

                    {field.name == "Painting" && 
                    <div>
                        <Listbox value={type} onChange={setType}>
                        <div className="relative my-1">
                            <Listbox.Button className="relative w-full cursor-default rounded-lg bg-white py-2 pl-3 pr-10 text-left shadow-md focus:outline-none focus-visible:border-indigo-500 focus-visible:ring-2 focus-visible:ring-white focus-visible:ring-opacity-75 focus-visible:ring-offset-2 focus-visible:ring-offset-orange-300 sm:text-sm">
                                <span className="block truncate">{type.name}</span>
                                <span className="pointer-events-none absolute inset-y-0 right-0 flex items-center pr-2">
                                    <ChevronUpDownIcon
                                        className="h-5 w-5 text-gray-400"
                                        aria-hidden="true"
                                    />
                                </span>
                            </Listbox.Button>
                            <Transition
                                as={Fragment}
                                leave="transition ease-in duration-100"
                                leaveFrom="opacity-100"
                                leaveTo="opacity-0"
                            >
                                <Listbox.Options className="absolute mt-1 max-h-60 w-full overflow-auto rounded-md bg-white py-1 text-base shadow-lg ring-1 ring-black ring-opacity-5 focus:outline-none sm:text-sm">
                                    {painting_Types.map((type, typeIdx) => (
                                        <Listbox.Option
                                        key={typeIdx}
                                        className={({ active }) =>
                                            `relative cursor-default select-none py-2 pl-10 pr-4 ${
                                            active ? 'bg-amber-100 text-amber-900' : 'text-gray-900'
                                            }`
                                        }
                                        value={type}
                                        >
                                        {({ selected }) => (
                                            <>
                                            <span
                                                className={`block truncate ${
                                                selected ? 'font-medium' : 'font-normal'
                                                }`}
                                            >
                                                {type.name}
                                            </span>
                                            {selected ? (
                                                <span className="absolute inset-y-0 left-0 flex items-center pl-3 text-amber-600">
                                                <CheckIcon className="h-5 w-5" aria-hidden="true" />
                                                </span>
                                            ) : null}
                                            </>
                                        )}
                                        </Listbox.Option>
                                    ))}
                                </Listbox.Options>
                            </Transition>
                        </div>
                        </Listbox>
                        <Listbox value={style} onChange={setStyle}>
                            <div className="relative my-3">
                                <Listbox.Button className="relative w-full cursor-default rounded-lg bg-white py-2 pl-3 pr-10 text-left shadow-md focus:outline-none focus-visible:border-indigo-500 focus-visible:ring-2 focus-visible:ring-white focus-visible:ring-opacity-75 focus-visible:ring-offset-2 focus-visible:ring-offset-orange-300 sm:text-sm">
                                    <span className="block truncate">{style.name}</span>
                                    <span className="pointer-events-none absolute inset-y-0 right-0 flex items-center pr-2">
                                        <ChevronUpDownIcon
                                            className="h-5 w-5 text-gray-400"
                                            aria-hidden="true"
                                        />
                                    </span>
                                </Listbox.Button>
                                <Transition
                                    as={Fragment}
                                    leave="transition ease-in duration-100"
                                    leaveFrom="opacity-100"
                                    leaveTo="opacity-0"
                                >
                                    <Listbox.Options className="absolute mt-1 max-h-60 w-full overflow-auto rounded-md bg-white py-1 text-base shadow-lg ring-1 ring-black ring-opacity-5 focus:outline-none sm:text-sm">
                                        {painting_Styles.map((style, styleIdx) => (
                                            <Listbox.Option
                                            key={styleIdx}
                                            className={({ active }) =>
                                                `relative cursor-default select-none py-2 pl-10 pr-4 ${
                                                active ? 'bg-amber-100 text-amber-900' : 'text-gray-900'
                                                }`
                                            }
                                            value={style}
                                            >
                                            {({ selected }) => (
                                                <>
                                                <span
                                                    className={`block truncate ${
                                                    selected ? 'font-medium' : 'font-normal'
                                                    }`}
                                                >
                                                    {style.name}
                                                </span>
                                                {selected ? (
                                                    <span className="absolute inset-y-0 left-0 flex items-center pl-3 text-amber-600">
                                                    <CheckIcon className="h-5 w-5" aria-hidden="true" />
                                                    </span>
                                                ) : null}
                                                </>
                                            )}
                                            </Listbox.Option>
                                        ))}
                                    </Listbox.Options>
                                </Transition>
                            </div>
                        </Listbox>
                        <Listbox value={technique} onChange={setTechnique}>
                            <div className="relative my-3">
                                <Listbox.Button className="relative w-full cursor-default rounded-lg bg-white py-2 pl-3 pr-10 text-left shadow-md focus:outline-none focus-visible:border-indigo-500 focus-visible:ring-2 focus-visible:ring-white focus-visible:ring-opacity-75 focus-visible:ring-offset-2 focus-visible:ring-offset-orange-300 sm:text-sm">
                                    <span className="block truncate">{technique.name}</span>
                                    <span className="pointer-events-none absolute inset-y-0 right-0 flex items-center pr-2">
                                        <ChevronUpDownIcon
                                            className="h-5 w-5 text-gray-400"
                                            aria-hidden="true"
                                        />
                                    </span>
                                </Listbox.Button>
                                <Transition
                                    as={Fragment}
                                    leave="transition ease-in duration-100"
                                    leaveFrom="opacity-100"
                                    leaveTo="opacity-0"
                                >
                                    <Listbox.Options className="absolute mt-1 max-h-60 w-full overflow-auto rounded-md bg-white py-1 text-base shadow-lg ring-1 ring-black ring-opacity-5 focus:outline-none sm:text-sm">
                                        {painting_Techniques.map((technique, techniqueIdx) => (
                                            <Listbox.Option
                                            key={techniqueIdx}
                                            className={({ active }) =>
                                                `relative cursor-default select-none py-2 pl-10 pr-4 ${
                                                active ? 'bg-amber-100 text-amber-900' : 'text-gray-900'
                                                }`
                                            }
                                            value={technique}
                                            >
                                            {({ selected }) => (
                                                <>
                                                <span
                                                    className={`block truncate ${
                                                    selected ? 'font-medium' : 'font-normal'
                                                    }`}
                                                >
                                                    {technique.name}
                                                </span>
                                                {selected ? (
                                                    <span className="absolute inset-y-0 left-0 flex items-center pl-3 text-amber-600">
                                                    <CheckIcon className="h-5 w-5" aria-hidden="true" />
                                                    </span>
                                                ) : null}
                                                </>
                                            )}
                                            </Listbox.Option>
                                        ))}
                                    </Listbox.Options>
                                </Transition>
                            </div>
                        </Listbox>
                    </div>
                    }

                    {field.name == "Photography" &&
                    <Listbox value={type} onChange={setType}>
                        <div className="relative my-3">
                            <Listbox.Button className="relative w-full cursor-default rounded-lg bg-white py-2 pl-3 pr-10 text-left shadow-md focus:outline-none focus-visible:border-indigo-500 focus-visible:ring-2 focus-visible:ring-white focus-visible:ring-opacity-75 focus-visible:ring-offset-2 focus-visible:ring-offset-orange-300 sm:text-sm">
                                <span className="block truncate">{type.name}</span>
                                <span className="pointer-events-none absolute inset-y-0 right-0 flex items-center pr-2">
                                    <ChevronUpDownIcon
                                        className="h-5 w-5 text-gray-400"
                                        aria-hidden="true"
                                    />
                                </span>
                            </Listbox.Button>
                            <Transition
                                as={Fragment}
                                leave="transition ease-in duration-100"
                                leaveFrom="opacity-100"
                                leaveTo="opacity-0"
                            >
                                <Listbox.Options className="absolute mt-1 max-h-60 w-full overflow-auto rounded-md bg-white py-1 text-base shadow-lg ring-1 ring-black ring-opacity-5 focus:outline-none sm:text-sm">
                                    {photography_Types.map((type, typeIdx) => (
                                        <Listbox.Option
                                        key={typeIdx}
                                        className={({ active }) =>
                                            `relative cursor-default select-none py-2 pl-10 pr-4 ${
                                            active ? 'bg-amber-100 text-amber-900' : 'text-gray-900'
                                            }`
                                        }
                                        value={type}
                                        >
                                        {({ selected }) => (
                                            <>
                                            <span
                                                className={`block truncate ${
                                                selected ? 'font-medium' : 'font-normal'
                                                }`}
                                            >
                                                {type.name}
                                            </span>
                                            {selected ? (
                                                <span className="absolute inset-y-0 left-0 flex items-center pl-3 text-amber-600">
                                                <CheckIcon className="h-5 w-5" aria-hidden="true" />
                                                </span>
                                            ) : null}
                                            </>
                                        )}
                                        </Listbox.Option>
                                    ))}
                                </Listbox.Options>
                            </Transition>
                        </div>
                    </Listbox>
                    }

                    <textarea
                        placeholder="Description" 
                        className="mt-1 border rounded p-3 ring-1 ring-blue-300" 
                        onChange={e => setDescription(e.target.value)}
                    /> 

                    <input 
                        placeholder="Number of tokens" 
                        className="my-4 border rounded p-3 h-1.5 ring-1 ring-blue-300" 
                        onChange={e => setQuantity(e.target.value)}
                    />          
                    <div>
                        {minting ? 
                        <button disabled type="button" class="py-2.5 px-5 mr-2 text-lg w-full text-gray-900 bg-white rounded-lg border border-gray-200 hover:bg-gray-100 hover:text-blue-700 focus:z-10 focus:ring-4 focus:outline-none focus:ring-blue-700 focus:text-blue-700 dark:bg-gray-800 dark:text-gray-400 dark:border-gray-600 dark:hover:text-white dark:hover:bg-gray-700 inline-flex items-center">
                            <svg aria-hidden="true" role="status" className="inline w-4 h-4 mr-2 text-gray-200 animate-spin dark:text-gray-600" viewBox="0 0 100 101" fill="none" xmlns="http://www.w3.org/2000/svg">
                                <path d="M100 50.5908C100 78.2051 77.6142 100.591 50 100.591C22.3858 100.591 0 78.2051 0 50.5908C0 22.9766 22.3858 0.59082 50 0.59082C77.6142 0.59082 100 22.9766 100 50.5908ZM9.08144 50.5908C9.08144 73.1895 27.4013 91.5094 50 91.5094C72.5987 91.5094 90.9186 73.1895 90.9186 50.5908C90.9186 27.9921 72.5987 9.67226 50 9.67226C27.4013 9.67226 9.08144 27.9921 9.08144 50.5908Z" fill="currentColor"/>
                                <path d="M93.9676 39.0409C96.393 38.4038 97.8624 35.9116 97.0079 33.5539C95.2932 28.8227 92.871 24.3692 89.8167 20.348C85.8452 15.1192 80.8826 10.7238 75.2124 7.41289C69.5422 4.10194 63.2754 1.94025 56.7698 1.05124C51.7666 0.367541 46.6976 0.446843 41.7345 1.27873C39.2613 1.69328 37.813 4.19778 38.4501 6.62326C39.0873 9.04874 41.5694 10.4717 44.0505 10.1071C47.8511 9.54855 51.7191 9.52689 55.5402 10.0491C60.8642 10.7766 65.9928 12.5457 70.6331 15.2552C75.2735 17.9648 79.3347 21.5619 82.5849 25.841C84.9175 28.9121 86.7997 32.2913 88.1811 35.8758C89.083 38.2158 91.5421 39.6781 93.9676 39.0409Z" fill="#1C64F2"/>
                            </svg>
                        Loading...
                        </button> :
                        <button className="text-white text-lg bg-gradient-to-br my-10 w-full from-green-400 to-blue-600 hover:bg-gradient-to-bl focus:ring-4 focus:outline-none focus:ring-green-200 dark:focus:ring-green-800 font-medium rounded-lg px-5 py-2.5 text-center" onClick={createMetadata} disabled={!imageUrl}>Mint</button>
                        }
                    </div>

                    {tokenUrl && 

                    <button className="text-gray-900 bg-gradient-to-r w-full text-lg from-lime-200 via-lime-400 to-lime-500 hover:bg-gradient-to-br focus:ring-4 focus:outline-none focus:ring-lime-300 dark:focus:ring-lime-800 font-medium rounded-lg px-5 py-2.5 text-center mt-8 mb-1" onClick={() => openInNewTab(tokenUrl)}>
                        Token's Metadata
                    </button>
                    }

                    {data && <button onClick={() => openInNewTab(`https://polygonscan.com/tx/${data.hash}`)}>Block Explorer</button>}

                    {/* <button type="button" class=>Lime</button> */}

                    {/* <a href="google.com"><button>Click to move</button></a> */}
                    {/* <button onClick={(e) => {
                        e.preventDefault()
                        write?.() 
                        }}>
                        Mint
                    </button> */}
                    {/* <button 
                        className="font-bold mt-4 mb-10 bg-pink-500 text-white rounded p-4 shadow-lg" 
                        // disabled={!write}
                        onClick={(e) => {
                            e.preventDefault()
                            write?.()
                        }}>
                        Mint
                    </button> */}
                    {isLoading && <div className="p-4 mb-4 text-green-700 bg-green-100 rounded-lg dark:bg-gray-800 dark:text-green-400" role="alert"><span class="font-medium">Please be patient!</span> Your transaction is in process ...</div> }
                    {/* <div>Transaction in process</div>} */}
                    {isSuccess && <div>Transaction: {JSON.stringify(data)}</div>}
                    {/* <h2>{data}</h2> */}
                    {/* <div>
                        {tokenUrl && <button>IPFS</button>}
                    </div> */}
                </div>
                
                {
                imageUrl ? <img className="rounded mr-10 ml-5 my-10 w-full h-auto content-center justify-center" src={imageUrl}/> : 
                <div className="flex items-center justify-center ml-5 mr-10 my-10 w-full">
                    <label className="flex flex-col items-center justify-center h-full w-full border-2 border-gray-300 border-dashed rounded-lg cursor-pointer bg-gray-50 dark:hover:bg-bray-800 dark:bg-gray-700 hover:bg-gray-100 dark:border-gray-600 dark:hover:border-gray-500 dark:hover:bg-gray-600">
                        <div className="flex flex-col items-center justify-center pt-5 pb-6">
                            <svg aria-hidden="true" className="w-10 h-10 mb-3 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12"></path></svg>
                            <p className="mb-2 text-sm text-gray-500 dark:text-gray-400"><span className="font-semibold">Click to upload</span> or drag and drop</p>
                            <p className="text-xs text-gray-500 dark:text-gray-400">SVG, PNG, JPG or GIF (MAX. 800x400px)</p>
                        </div>
                        <input id="dropzone-file" type="file" className="hidden" onChange={onChange}/>
                    </label>
                </div>
                }

                {/* <Transition appear show={isOpen} as={Fragment}>
                    <Dialog as="div" className="relative z-10" onClose={closeModal}>
                        <Transition.Child
                            as={Fragment}
                            enter="ease-out duration-300"
                            enterFrom="opacity-0"
                            enterTo="opacity-100"
                            leave="ease-in duration-200"
                            leaveFrom="opacity-100"
                            leaveTo="opacity-0"
                        >
                <div className="fixed inset-0 bg-black bg-opacity-25" />
                    </Transition.Child>
                <div className="fixed inset-0 overflow-y-auto">

                <div className="flex min-h-full items-center justify-center p-4 text-center">
                    <Transition.Child
                        as={Fragment}
                        enter="ease-out duration-300"
                        enterFrom="opacity-0 scale-95"
                        enterTo="opacity-100 scale-100"
                        leave="ease-in duration-200"
                        leaveFrom="opacity-100 scale-100"
                        leaveTo="opacity-0 scale-95"
                    >
                <Dialog.Panel className="w-full max-w-md transform overflow-hidden rounded-2xl bg-white p-6 text-left align-middle shadow-xl transition-all">
                    <Dialog.Title
                        as="h3"
                        className="text-lg font-medium leading-6 text-gray-900"
                    >
                    Minting successful
                </Dialog.Title>
                <div className="mt-2">
                    <p className="text-sm text-gray-500">
                        Yout transaction has been completed. Thanks for your patience!
                    </p>
                </div>

                <div className="mt-4">
                    <button
                      type="button"
                      className="inline-flex justify-center rounded-md border border-transparent bg-blue-100 px-4 py-2 text-sm font-medium text-blue-900 hover:bg-blue-200 focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 focus-visible:ring-offset-2"
                      onClick={closeModal}
                    >
                      Got it, thanks!
                    </button>
                </div>
                </Dialog.Panel>
              </Transition.Child>
            </div>
          </div>
        </Dialog>
      </Transition> */}
        </div>
    </div>
    )
}