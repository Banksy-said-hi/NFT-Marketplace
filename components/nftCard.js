export const NFTCard = ({nft}) => {

    const handleBuy = () => {
        console.log(`Token id ${nft.tokenId} on sale`);
    }

    return (
        <div className="w-1/5 flex flex-col">
            {/* <div className="rounded-md">
                <img className="object-cover h-128 w-full rounded-t-md" src={nft.media[0].gateway}></img>
            </div> */}



            <div className="flex flex-col y-gap-2 px-2 py-1.5 bg-slate-100  h-110">
                <div className="flex items-center">
                    <h2 className="text-sm text-gray-800"><b>{nft.title}</b></h2>
                    {
                        nft.balance && <p className="text-sm text-white bg-teal-300 border border-teal-300 px-2 rounded-md ml-auto">{nft.balance}</p>
                    }
                </div>
                <div>
                    <p className="text-xs">{nft.rawMetadata.properties.Artist}</p>
                </div>
                <div className="flex-grow">
                    <p className="text-gray-600 text-xs">{nft.description?.substr(0, 150)}</p>
                </div>
            </div>


            <div className="w-full bg-indigo-500 text-center">
                <button className="py-2 text-white" onClick={handleBuy}>List for sale</button>
            </div>

            <div className="flex w-full">
                <a className="w-1/2 text-xs bg-teal-300 rounded-b-md text-center inline-flex items-center px-6 py-2" target={"_blank"} href={nft.tokenUri.raw}>
                    Metadata
                    <svg aria-hidden="true" className="w-3 h-5 ml-0.5" fill="currentColor" viewBox="0 0 20 20" xmlns="http://www.w3.org/2000/svg"><path fillRule="evenodd" d="M10.293 3.293a1 1 0 011.414 0l6 6a1 1 0 010 1.414l-6 6a1 1 0 01-1.414-1.414L14.586 11H3a1 1 0 110-2h11.586l-4.293-4.293a1 1 0 010-1.414z" clipRule="evenodd"></path></svg>
                </a>

                <a className="w-1/2 text-xs bg-teal-300 rounded-b-md text-center inline-flex items-center px-6 py-2" target={"_blank"} href={`https://polygonscan.com/address/${nft.contract.address}`}>
                    Explorer
                    <svg aria-hidden="true" className="w-3 h-5 ml-0.5" fill="currentColor" viewBox="0 0 20 20" xmlns="http://www.w3.org/2000/svg"><path fillRule="evenodd" d="M10.293 3.293a1 1 0 011.414 0l6 6a1 1 0 010 1.414l-6 6a1 1 0 01-1.414-1.414L14.586 11H3a1 1 0 110-2h11.586l-4.293-4.293a1 1 0 010-1.414z" clipRule="evenodd"></path></svg>
                </a>         
            </div>
        </div>
    )
}
 
