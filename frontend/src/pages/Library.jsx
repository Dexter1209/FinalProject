import { useState, useEffect } from "react";
import { ethers } from "ethers";
import contractData from "../utils/BookNFT.json";

const CONTRACT_ADDRESS = "0xeF024d131E949608cEC1F4FdD82Eb5970DC93C49";
const contractABI = contractData.abi;

export default function Library({ account }) {
  const [books, setBooks] = useState([]);
  const [loading, setLoading] = useState(true);
  const IPFS_GATEWAY = "https://gateway.pinata.cloud/ipfs/";

  useEffect(() => {
    if (account) fetchLibrary();
  }, [account]);

  async function fetchLibrary() {
    try {
      setLoading(true);
      const provider = new ethers.BrowserProvider(window.ethereum);
      const contract = new ethers.Contract(CONTRACT_ADDRESS, contractABI, provider);

      const balance = await contract.balanceOf(account);
      const userBooks = [];

      for (let i = 0; i < Number(balance); i++) {
        const tokenId = await contract.tokenOfOwnerByIndex(account, i);
        const uri = await contract.tokenURI(tokenId);
        
        const response = await fetch(uri.replace("ipfs://", IPFS_GATEWAY));
        const metadata = await response.json();

        userBooks.push({
          tokenId: tokenId.toString(),
          ...metadata,
          coverImg: metadata.cover.replace("ipfs://", IPFS_GATEWAY),
          pdfUrl: metadata.pdf.replace("ipfs://", IPFS_GATEWAY)
        });
      }
      setBooks(userBooks);
    } catch (err) {
      console.error("Library fetch error:", err);
    } finally {
      setLoading(false);
    }
  }

  const openPDF = (url) => { window.open(url, "_blank", "noopener,noreferrer"); };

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
    <div className="min-h-screen py-12 px-4">
      <div className="max-w-7xl mx-auto">
        <header className="mb-12 text-center">
          <h2 className="text-4xl font-black text-white tracking-tight italic uppercase">
            Your <span className="text-sky-500 underline">Library</span>
          </h2>
        </header>

        {loading ? (
          <div className="flex justify-center items-center h-48">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-sky-500"></div>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {books.map((book) => (
              <div key={book.tokenId} className="upload-form-container flex flex-col h-full border border-white/10 overflow-hidden hover:border-sky-500/30 transition-all">
                
                <div className="relative aspect-[3/4]">
                  <img src={book.coverImg} alt={book.name} className="w-full h-full object-cover" />
                  <div className="absolute top-3 right-3 bg-sky-500 px-2 py-1 rounded text-[10px] font-black text-white shadow-lg">
                    {book.price} ETH
                  </div>
                </div>

                <div className="p-5 flex flex-col gap-3">
                  <div>
                    <h3 className="text-lg font-black text-white truncate">{book.name}</h3>
                    <p className="text-sky-500 text-xs font-bold italic">{book.author}</p>
                  </div>

                  <div className="space-y-3 pt-2 border-t border-white/5">
                    <div className="flex flex-col">
                      <span className="text-[8px] text-white/30 font-bold uppercase tracking-widest">Contract Address</span>
                      <span className="text-[10px] text-white/70 font-mono truncate">{CONTRACT_ADDRESS}</span>
                    </div>

                    <div className="flex flex-col">
                      <span className="text-[8px] text-white/30 font-bold uppercase tracking-widest">Uploader Wallet</span>
                      <span className="text-[10px] text-white/70 font-mono truncate">{book.author_wallet_address || "N/A"}</span>
                    </div>

                    <div className="grid grid-cols-2 gap-2">
                      <div className="flex flex-col">
                        <span className="text-[8px] text-white/30 font-bold uppercase">Genre</span>
                        <span className="text-white text-[10px] font-medium truncate">{book.genre}</span>
                      </div>
                      <div className="flex flex-col">
                        <span className="text-[8px] text-white/30 font-bold uppercase">ISBN</span>
                        <span className="text-white text-[10px] font-mono truncate">{book.isbn || "N/A"}</span>
                      </div>
                    </div>

                    <div className="grid grid-cols-2 gap-2 mt-2 pt-2 border-t border-white/5">
                       <div className="bg-white/5 p-2 rounded text-center">
                          <p className="text-[8px] text-white/30 font-bold uppercase">Token ID</p>
                          <p className="text-white text-xs font-mono">#{book.tokenId}</p>
                       </div>
                       <button 
                        onClick={() => openPDF(book.pdfUrl)}
                        className="bg-white text-indigo-950 hover:bg-sky-500 hover:text-white text-[10px] font-black rounded uppercase transition-all shadow-lg"
                       >
                        Read Now
                       </button>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}