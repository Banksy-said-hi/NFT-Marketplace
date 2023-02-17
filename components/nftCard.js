import { useRouter } from 'next/router';
import { useContractWrite, usePrepareContractWrite } from 'wagmi'
import { f_nftaddress, f_nftaddress_mumbai } from "../config";
import F_NFT from "../utils/F_NFT.json";

export const NFTCard = ({nft}) => {

    const router = useRouter();

    const { config } = usePrepareContractWrite({
        address: f_nftaddress_mumbai,
        abi: F_NFT.abi,
        functionName: 'list',
        args: [nft.tokenId],
    })

    const { data, isLoading, isSuccess, write } = useContractWrite({
        ...config, 
        onError(error) {
            console.log('Error', error)
        },
        onSuccess(data) {
            console.log('Success', data)
        },
        onSettled() {
            setTimeout(() => {
                router.push("/")
            }, 8000)  
        }
    })

    return (
        <div className="w-1/5 flex flex-col py-2">
            <div className="rounded-md flex justify-center w-full">
                <img className="object-cover h-110 rounded-t-md" src={nft.metadata?.image}></img>
                {/* <div>
                    {isLoading && <div>Check Wallet</div>}
                    {isSuccess && <div>Transaction: {JSON.stringify(data)}</div>}
                </div> */}
            </div>



            <div className="flex flex-col y-gap-2 px-2 py-1.5 bg-slate-100 h-110 rounded-md">
                <div className="flex items-center pb-1">
                    <h2 className="text-sm text-gray-800"><b>{nft.metadata?.name}</b></h2>
                    {
                        nft.amount && <p className="text-sm text-white bg-teal-300 border border-teal-300 px-2 rounded-md ml-auto">{nft.amount}</p>
                    }
                </div>
                <div>
                    <p className="text-xs">{nft.metadata?.properties.Artist}</p>
                </div>
                <div className="flex-grow">
                    <p className="text-gray-600 text-xs">{nft.metadata?.description.substr(0, 150)}</p>
                </div>
            </div>

            {/* {router.pathname} */}
            <div className="w-full bg-indigo-500 hover:bg-indigo-600 text-center "> 
                {
                    router.pathname == "/my-nfts" && 
                    <button className="py-2 text-white" disabled={!write} onClick={() => write?.()}>List</button>
                }    
                {
                    router.pathname == "/" && 
                    <button className="py-2 text-white">Buy</button>
                }
            </div>

            <div className="flex w-full">
                <a className="w-1/2 text-xs bg-teal-300 rounded-b-md text-center inline-flex items-center px-6 py-2 hover:bg-teal-400" target={"_blank"} href={nft.tokenUri}>
                    Metadata
                    <svg aria-hidden="true" className="w-3 h-5 ml-0.5" fill="currentColor" viewBox="0 0 20 20" xmlns="http://www.w3.org/2000/svg"><path fillRule="evenodd" d="M10.293 3.293a1 1 0 011.414 0l6 6a1 1 0 010 1.414l-6 6a1 1 0 01-1.414-1.414L14.586 11H3a1 1 0 110-2h11.586l-4.293-4.293a1 1 0 010-1.414z" clipRule="evenodd"></path></svg>
                </a>

                <a className="w-1/2 text-xs bg-teal-300 rounded-b-md text-center inline-flex items-center px-6 py-2 hover:bg-teal-400" target={"_blank"} href={`https://mumbai.polygonscan.com/address/${nft.tokenAddress._value}`}>
                    Contract
                    <svg aria-hidden="true" className="w-3 h-5 ml-0.5" fill="currentColor" viewBox="0 0 20 20" xmlns="http://www.w3.org/2000/svg"><path fillRule="evenodd" d="M10.293 3.293a1 1 0 011.414 0l6 6a1 1 0 010 1.414l-6 6a1 1 0 01-1.414-1.414L14.586 11H3a1 1 0 110-2h11.586l-4.293-4.293a1 1 0 010-1.414z" clipRule="evenodd"></path></svg>
                </a>         
            </div>
        </div>
    )
}
 
