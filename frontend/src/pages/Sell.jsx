import { useState, useEffect } from "react";
import { ethers } from "ethers";
import contractData from "../utils/BookNFT.json";

const CONTRACT_ADDRESS = "0xeF024d131E949608cEC1F4FdD82Eb5970DC93C49";
const contractABI = contractData.abi;

export default function Sell({ account }) {
  const [searchId, setSearchId] = useState("");
  const [foundBook, setFoundBook] = useState(null);
  const [newPrice, setNewPrice] = useState("");
  const [loading, setLoading] = useState(false);
  const [isListing, setIsListing] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);
  const IPFS_GATEWAY = "https://gateway.pinata.cloud/ipfs/";

  useEffect(() => {
    const delayDebounceFn = setTimeout(() => {
      if (searchId !== "" && !isNaN(searchId)) handleSearch();
      else setFoundBook(null);
    }, 500);
    return () => clearTimeout(delayDebounceFn);
  }, [searchId, account]);

  async function handleSearch() {
    try {
      setLoading(true);
      const provider = new ethers.BrowserProvider(window.ethereum);
      const contract = new ethers.Contract(CONTRACT_ADDRESS, contractABI, provider);
      const totalSupply = await contract.nextTokenId();
      if (Number(searchId) >= Number(totalSupply)) return setFoundBook(null);

      const owner = await contract.ownerOf(searchId);
      if (owner.toLowerCase() !== account?.toLowerCase()) return setFoundBook(null);

      const price = await contract.tokenPrices(searchId);
      const uri = await contract.tokenURI(searchId);
      const response = await fetch(uri.replace("ipfs://", IPFS_GATEWAY));
      const metadata = await response.json();
      const formattedPrice = ethers.formatEther(price);

      setFoundBook({
        tokenId: searchId,
        isListed: price > 0n,
        currentPrice: formattedPrice,
        ...metadata,
        coverImg: metadata.cover.replace("ipfs://", IPFS_GATEWAY)
      });
      setNewPrice(formattedPrice === "0.0" ? metadata.price : formattedPrice);
    } catch (err) { setFoundBook(null); } finally { setLoading(false); }
  }

  async function handleListing() {
    try {
      setIsListing(true);
      const provider = new ethers.BrowserProvider(window.ethereum);
      const signer = await provider.getSigner();
      const contract = new ethers.Contract(CONTRACT_ADDRESS, contractABI, signer);

      const tx = await contract.listBook(foundBook.tokenId, ethers.parseEther(newPrice));
      await tx.wait();
      
      setIsSuccess(true);
      setTimeout(() => {
        setIsSuccess(false);
        setIsListing(false);
        handleSearch();
      }, 2500);
    } catch (err) { 
      setIsListing(false);
      alert("Listing failed."); 
    }
  }

  if (!account) {
    return (
      <div className="min-h-[60vh] flex flex-col items-center justify-center p-4">
        <div className="upload-form-container p-8 rounded-3xl text-center max-w-sm w-full shadow-2xl bg-indigo-950">
          <h2 className="text-2xl font-bold text-white mb-2">Wallet Required</h2>
          <p className="text-white/60 mb-8 font-medium">Please connect via the Wallet Manager to upload.</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen py-12 px-4 max-w-4xl mx-auto">
      {isListing && (
        <div className="fixed inset-0 z-[60] flex flex-col items-center justify-center bg-black/80 backdrop-blur-sm">
          {!isSuccess ? (
            <>
              <p className="text-white font-black italic tracking-widest animate-pulse">PROCESSING LISTING...</p>
            </>
          ) : (
            alert("Listing successful!")
          )}
        </div>
      )}

      <header className="mb-12 text-center">
        <h2 className="text-4xl font-black text-white tracking-tight italic uppercase">
            <span className="text-sky-500 underline">SELL</span> YOUR BOOKS BY ID
            </h2>
      </header>

      <div className="upload-form-container p-6 mb-10 border border-white/10 relative">
        <input 
          type="number" 
          placeholder="Enter Token ID..." 
          className="upload-input w-full"
          value={searchId}
          onChange={(e) => setSearchId(e.target.value)}
        />
        {loading && <div className="absolute right-10 top-1/2 -translate-y-1/2 animate-spin h-5 w-5 border-t-2 border-sky-500 rounded-full"></div>}
      </div>

      

      {foundBook && (
        <div className="upload-form-container grid grid-cols-1 md:grid-cols-2 gap-8 p-8 border-sky-500/30">
          <img src={foundBook.coverImg} alt={foundBook.name} className="rounded-2xl w-full aspect-[3/4] object-cover" />
          <div className="flex flex-col justify-center space-y-6">
            <h3 className="text-3xl font-black text-white">{foundBook.name}</h3>
            <div className="bg-black/20 p-6 rounded-2xl border border-white/5">
              <p className="text-[10px] text-white/40 font-bold uppercase mb-2">Listing Price (ETH)</p>
              <input type="number" className="upload-input mb-4" value={newPrice} onChange={(e) => setNewPrice(e.target.value)} />
              <button onClick={handleListing} className="w-full bg-sky-500 text-white py-4 rounded-xl font-black hover:bg-sky-600 transition-all">
                {foundBook.isListed ? "UPDATE PRICE" : "CONFIRM LISTING"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}