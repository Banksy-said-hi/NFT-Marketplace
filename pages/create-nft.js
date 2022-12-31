import { Fragment, useEffect, useState } from "react";
import { Listbox, Transition } from '@headlessui/react';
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

    const [ field, setField ] = useState("Not Selected");
    const [ type, setType ] = useState("Not Selected");
    const [ style, setStyle ] = useState("Not Selected");
    const [ technique, setTechnique] = useState("Not Selected");

    const [ name, setName ] = useState(null);
    const [ artist, setArtist ] = useState(null);
    const [ country, setCountry] = useState(null);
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
        const metadata = JSON.stringify({ 
            name, 
            description, 
            image: imageUrl,
            properties: {
                Field: field.name,
                Technique: technique,
                Type: type.name,
                Style: style,
                Artist: artist,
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



    return (
        <div>
            <p>Selected field: {field.name}</p>
            <p>Selected type: {type.name}</p>
            <div className="flex bg-cyan-100">
                <div className="flex flex-col ml-10">
                    <input 
                        type="file" 
                        name="Asset" 
                        className="mt-20" 
                        onChange={onChange}
                    />
                    <input 
                        placeholder="Name" 
                        className="mt-1 widthborder rounded p-4 h-1.5" 
                        onChange={e => setName(e.target.value)}
                    />
                    <input 
                        placeholder="Artist" 
                        className="mt-1 border rounded p-4 h-1.5" 
                        onChange={e => setArtist(e.target.value)}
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

                    <Listbox value={field} onChange={setField}>
                        <div className="relative my-3">
                            <Listbox.Label className="mx-5">Field</Listbox.Label>
                            <Listbox.Button className="relative w-3/4 cursor-default rounded-lg bg-white py-2 pl-3 pr-10 text-left shadow-md focus:outline-none focus-visible:border-indigo-500 focus-visible:ring-2 focus-visible:ring-white focus-visible:ring-opacity-75 focus-visible:ring-offset-2 focus-visible:ring-offset-orange-300 sm:text-sm">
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
                        <div className="relative my-3">
                            <Listbox.Label className="mx-5">Type</Listbox.Label>
                            <Listbox.Button className="relative w-3/4 cursor-default rounded-lg bg-white py-2 pl-3 pr-10 text-left shadow-md focus:outline-none focus-visible:border-indigo-500 focus-visible:ring-2 focus-visible:ring-white focus-visible:ring-opacity-75 focus-visible:ring-offset-2 focus-visible:ring-offset-orange-300 sm:text-sm">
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
                                <Listbox.Label className="mx-5">Style</Listbox.Label>
                                <Listbox.Button className="relative w-3/4 cursor-default rounded-lg bg-white py-2 pl-3 pr-10 text-left shadow-md focus:outline-none focus-visible:border-indigo-500 focus-visible:ring-2 focus-visible:ring-white focus-visible:ring-opacity-75 focus-visible:ring-offset-2 focus-visible:ring-offset-orange-300 sm:text-sm">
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
                                <Listbox.Label className="mx-5">Technique</Listbox.Label>
                                <Listbox.Button className="relative w-3/4 cursor-default rounded-lg bg-white py-2 pl-3 pr-10 text-left shadow-md focus:outline-none focus-visible:border-indigo-500 focus-visible:ring-2 focus-visible:ring-white focus-visible:ring-opacity-75 focus-visible:ring-offset-2 focus-visible:ring-offset-orange-300 sm:text-sm">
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

                    {/* {field.name == "Sculpture" && <input placeholder="Type" className="mt-1 border rounded p-4 h-1.5" onChange={e => setType(e.target.value)}/>} */}

                    {field.name == "Photography" &&
                    <Listbox value={type} onChange={setType}>
                        <div className="relative my-3">
                            <Listbox.Label className="mx-5">Type</Listbox.Label>
                            <Listbox.Button className="relative w-3/4 cursor-default rounded-lg bg-white py-2 pl-3 pr-10 text-left shadow-md focus:outline-none focus-visible:border-indigo-500 focus-visible:ring-2 focus-visible:ring-white focus-visible:ring-opacity-75 focus-visible:ring-offset-2 focus-visible:ring-offset-orange-300 sm:text-sm">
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


                    {/* <input 
                        placeholder="Style" 
                        className="mt-1 border rounded p-4 h-1.5" 
                        onChange={e => setStyle(e.target.value)}
                    />
                    <input 
                        placeholder="Technique" 
                        className="mt-1 border rounded p-4 h-1.5" 
                        onChange={e => setTechnique(e.target.value)}
                    /> */}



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
                {/* <div className="flex mx-10 w-2/3">
                    {
                        imageUrl && ( <img className="rounded-lg content-center justify-center scale-75 border-4 border-solid border-blue-500" src={imageUrl} />)
                    }
                </div> */}
            </div>
        </div>
    )
}