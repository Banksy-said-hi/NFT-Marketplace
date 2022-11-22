import Link from "next/link";
import '../styles/globals.css'

function MyApp({ Component, pageProps }) {
  return (
    <div>
      <nav className="border-b p-6">
        <p className="text-4xl font-bold">NFT Marketplace</p>
        <div className="flex mt-4">
          <Link href="/" className="mr-12 text-pink-500">
            Home
          </Link>
          <Link href="/create-item" className="mr-12 text-pink-500">
            Create NFT 
          </Link>
          <Link href="/create-fractional-item" className="mr-12 text-pink-500">
            Create Fractional NFT 
          </Link>
          {/* <Link href="/my-assets" className="mr-12 text-pink-500">
            My NFTs
          </Link>
          <Link href="/creator-dashboard" className="mr-12 text-pink-500">
            Creator Dashboard
          </Link> */}
        </div>
      </nav>
      <Component {...pageProps} /> 
    </div>
  )
}

export default MyApp
