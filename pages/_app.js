import Link from "next/link";
import '../styles/globals.css'
// import { Web3Modal } from "@web3modal/react";
// import { chains, providers } from "@web3modal/ethereum"
import { chain, configureChains, createClient, WagmiConfig } from "wagmi";
import { publicProvider } from "wagmi/providers/public";
import { WalletConnectConnector } from "wagmi/connectors/walletConnect";
import { CoinbaseWalletConnector } from "wagmi/connectors/coinbaseWallet";
import { InjectedConnector } from "wagmi/connectors/injected";
import { MetaMaskConnector } from "wagmi/connectors/metaMask";



const { chains, provider, webSocketProvider } = configureChains([chain.polygonMumbai], [publicProvider()])

const client = createClient({
  autoConnect: true,
  provider, webSocketProvider, 
  connectors: [
    new WalletConnectConnector({ chains }),
    new CoinbaseWalletConnector({ chains }),
    new InjectedConnector({ chains, options: { name: "Injected"} }),
    new MetaMaskConnector({ chains })
  ],
})


function MyApp({ Component, pageProps }) {
  return (
    <WagmiConfig client={client}>
      <div>
        <nav className="border-b p-6">
          <p className="text-4xl font-bold">NFT Marketplace</p>
          <div className="flex mt-4">
            <Link href="/" className="mr-12 text-pink-500">
              (1) Wallet Connection
            </Link>
            <Link href="/create-fractional-item" className="mr-12 text-pink-500">
              (2) NFT Creation
            </Link>
          </div>
        </nav>
        <Component {...pageProps} /> 
      </div>
    </WagmiConfig>
  )
}

export default MyApp
