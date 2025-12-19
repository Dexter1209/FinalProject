import { useState, useEffect } from "react";
import { ethers } from "ethers";
import contractData from "../utils/BookNFT.json";

const CONTRACT_ADDRESS = "0xeF024d131E949608cEC1F4FdD82Eb5970DC93C49";
const contractABI = contractData.abi;

export default function Purchase({ account }) {
  const [listings, setListings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [txStatus, setTxStatus] = useState("idle");
  const IPFS_GATEWAY = "https://gateway.pinata.cloud/ipfs/";

  useEffect(() => { fetchMarketplace(); }, [account]);

  async function fetchMarketplace() {
    try {
      setLoading(true);
      const provider = new ethers.BrowserProvider(window.ethereum);
      const contract = new ethers.Contract(CONTRACT_ADDRESS, contractABI, provider);
      const total = await contract.nextTokenId();
      const temp = [];

      for (let i = 0; i < Number(total); i++) {
        const price = await contract.tokenPrices(i);
        const owner = await contract.ownerOf(i);

        if (price > 0n) { 
            const uri = await contract.tokenURI(i);
            const meta = await (await fetch(uri.replace("ipfs://", IPFS_GATEWAY))).json();
            temp.push({ 
              tokenId: i, 
              rawPrice: price, 
              ethPrice: ethers.formatEther(price),
              ...meta,
              cover: meta.cover.replace("ipfs://", IPFS_GATEWAY),
              isMine: owner.toLowerCase() === account?.toLowerCase()
            });
        }
      }
      setListings(temp);
    } catch (err) { console.error(err); } finally { setLoading(false); }
  }

  async function handleBuy(id, price) {
    try {
      setTxStatus("processing");
      const provider = new ethers.BrowserProvider(window.ethereum);
      const signer = await provider.getSigner();
      const contract = new ethers.Contract(CONTRACT_ADDRESS, contractABI, signer);
      
      const tx = await contract.buyBook(id, { value: price });
      await tx.wait();
      
      setTxStatus("success");
      setTimeout(() => {
        setTxStatus("idle");
        fetchMarketplace();
      }, 3000); 
    } catch (err) { 
      setTxStatus("idle");
      alert("Purchase failed."); 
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
    <div className="min-h-screen py-12 px-4 max-w-7xl mx-auto relative">
      {txStatus === "processing" && (
        <div className="fixed inset-0 z-[60] flex flex-col items-center justify-center bg-black/80 backdrop-blur-sm">
          <p className="text-white font-black italic tracking-widest animate-pulse uppercase">Confirming on Blockchain...</p>
        </div>
      )}

      {txStatus === "success" && (
        alert("Purchase Successful! The book has been added to your library.")
      )}

      <h2 className="text-4xl font-black text-white text-center mb-10 italic uppercase">
        <span className="text-sky-500 underline">Purchase</span> Books
        </h2>
      
      {loading ? (
        <div className="flex justify-center py-20"><div className="animate-spin h-10 w-10 border-t-2 border-sky-500 rounded-full"></div></div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
          {listings.map((item) => (
            <div key={item.tokenId} className="upload-form-container group flex flex-col h-full border border-white/10 overflow-hidden hover:border-sky-500/30 transition-all">
               
               <div className="relative aspect-[3/4]">
                  <img src={item.cover} className="w-full h-full object-cover transition-transform" />
                  <div className="absolute top-3 right-3 bg-sky-500 text-white text-[10px] font-black px-2 py-1 rounded shadow-lg uppercase">
                    {item.ethPrice} ETH
                  </div>
                  {item.isMine && (
                    <div className="absolute top-3 left-3 bg-slate-100 backdrop-blur-md text-black text-[8px] font-black px-2 py-1 rounded uppercase tracking-widest">
                      Your Listing
                    </div>
                  )}
               </div>

               <div className="p-5 flex flex-col flex-1 space-y-3">
                  <div>
                    <h3 className="text-lg font-black text-white truncate">{item.name}</h3>
                    <p className="text-sky-400 text-xs font-bold italic">{item.author}</p>
                  </div>

                  <div className="space-y-2 pt-2 border-t border-white/5">
                    <div className="flex flex-col">
                      <span className="text-[8px] text-white/30 font-bold uppercase tracking-widest">Contract</span>
                      <span className="text-[10px] text-white/70 font-mono truncate">{CONTRACT_ADDRESS}</span>
                    </div>

                    <div className="flex flex-col">
                      <span className="text-[8px] text-white/30 font-bold uppercase tracking-widest">Uploader</span>
                      <span className="text-[10px] text-white/70 font-mono truncate">{item.author_wallet_address || "N/A"}</span>
                    </div>

                    <div className="grid grid-cols-2 gap-2">
                      <div className="flex flex-col">
                        <span className="text-[8px] text-white/30 font-bold uppercase">Genre</span>
                        <span className="text-white text-[10px] font-medium truncate">{item.genre}</span>
                      </div>
                      <div className="flex flex-col">
                        <span className="text-[8px] text-white/30 font-bold uppercase">ISBN</span>
                        <span className="text-white text-[10px] font-mono truncate">{item.isbn || "N/A"}</span>
                      </div>
                    </div>
                  </div>

                  <div className="mt-auto pt-4 flex items-center justify-between border-t border-white/10">
                    <span className="text-white/40 text-[10px] font-mono">ID #{item.tokenId}</span>
                    <button 
                      onClick={() => handleBuy(item.tokenId, item.rawPrice)} 
                      className="bg-sky-500 hover:bg-sky-600 text-white px-6 py-2 rounded-xl font-black transition-all active:scale-95 shadow-lg shadow-sky-500/20"
                    >
                      {item.isMine ? "BUY BACK" : "PURCHASE"}
                    </button>
                  </div>
               </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}