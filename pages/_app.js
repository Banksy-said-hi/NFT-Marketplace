import Link from "next/link";
import '../styles/globals.css';
import '@rainbow-me/rainbowkit/styles.css';
import { alchemyProvider } from 'wagmi/providers/alchemy';
import { publicProvider } from "wagmi/providers/public";
import { ConnectButton } from '@rainbow-me/rainbowkit';

import { getDefaultWallets, RainbowKitProvider } from '@rainbow-me/rainbowkit';

import { chain, configureChains, createClient, WagmiConfig } from "wagmi";

// import { alchemyProvider } from 'wagmi/providers/alchemy';

// Add a url for the polygon Mumbai network according to the 
// RainbowKit documentation

// You may want to use Alchemy provider later beside publicProvider( )
// alchemyProvider({ apiKey: process.env.ALCHEMY_ID })
const { chains, provider } = configureChains(
  [ chain.polygonMumbai ],
  [
    publicProvider()
  ]
)

const { connectors } = getDefaultWallets({
  appName: 'NFT Marketplace',
  chains
});

const wagmiClient = createClient({
  autoConnect: true,
  connectors,
  provider
})


function MyApp({ Component, pageProps }) {
  return (
    <WagmiConfig client={wagmiClient}>
      <RainbowKitProvider chains={chains}>
        <div>
          <nav className="border-b p-6">
            <p className="text-4xl font-bold">NFT Marketplace</p>
            <div className="flex mt-4">
              <div className="grow flex">
                <Link href="/" className="mr-12 text-pink-500 hover:text-sky-700">
                  Home
                </Link>
                <Link href="/create-nft" className="mr-12 text-pink-500 hover:text-sky-700">
                  Create your NFT
                </Link>
              </div>
              <ConnectButton className="grow-0" chainStatus="name" accountStatus="full" />
            </div>
          </nav>
          <Component {...pageProps} /> 
        </div>
      </RainbowKitProvider>
    </WagmiConfig>
  );
}

export default MyApp
