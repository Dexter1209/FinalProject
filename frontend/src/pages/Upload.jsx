import { useState, useEffect } from "react";
import contractData from "../utils/BookNFT.json";
import { uploadFileToIPFS, uploadJSONToIPFS } from "../services/pinata";
import { ethers } from "ethers";

const CONTRACT_ADDRESS = "0xeF024d131E949608cEC1F4FdD82Eb5970DC93C49";
const contractABI = contractData.abi;

export default function Upload({ account }) {
  const initialFormState = {
    book_title: "",
    author: "",
    author_wallet_address: account || "",
    isbn: "",
    genre: "",
    price: "",
  };

  const [form, setForm] = useState(initialFormState);
  const [cover, setCover] = useState(null);
  const [coverPreview, setCoverPreview] = useState(null);
  const [pdf, setPdf] = useState(null);
  const [pdfPreview, setPdfPreview] = useState(null);
  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState({});

  useEffect(() => {
    setForm({ ...initialFormState, author_wallet_address: account || "" });
    setCover(null);
    setCoverPreview(null);
    setPdf(null);
    setPdfPreview(null);
    setErrors({});
  }, [account]);

  const handleCoverChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      setCover(file);
      setCoverPreview(URL.createObjectURL(file)); 
    }
  };

  const handlePdfChange = (e) => {
    const file = e.target.files[0];
    if (file && file.type === "application/pdf") {
      setPdf(file);
      setPdfPreview(URL.createObjectURL(file)); 
    } else {
      alert("Please select a valid PDF file.");
    }
  };

  async function handleSubmit(e) {
    e.preventDefault();
    setErrors({});
    
    if (!account) return setErrors({ submit: "Please connect your wallet first." });
    if (!cover || !pdf) return setErrors({ submit: "Please select both a cover image and a PDF." });
    if (!form.price || isNaN(form.price)) return setErrors({ price: "Valid price required" });

    try {
      setLoading(true);

      const coverURI = await uploadFileToIPFS(cover); 
      const pdfURI = await uploadFileToIPFS(pdf);

      const metadata = {
        name: form.book_title,
        author: form.author,
        isbn: form.isbn,
        genre: form.genre,
        price: form.price,
        cover: coverURI,
        pdf: pdfURI,
        author_wallet_address: account,
      };

      const tokenURI = await uploadJSONToIPFS(metadata); 

      const provider = new ethers.BrowserProvider(window.ethereum);
      const signer = await provider.getSigner();
      const contract = new ethers.Contract(CONTRACT_ADDRESS, contractABI, signer);

      const tx = await contract.mintBook(account, tokenURI);
      await tx.wait();
      
      alert("Success! Book Minted!");
      setForm(initialFormState);
      setCoverPreview(null);
      setPdfPreview(null);
      setCover(null);
      setPdf(null);

    } catch (err) {
      console.error("Minting error:", err);
      setErrors({ submit: err.reason || "Upload or Minting failed." });
    } finally {
      setLoading(false);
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
    <div className="min-h-screen py-12 px-4">
      <div className="text-center mb-8">
          <h2 className="text-4xl font-black text-white tracking-tight italic uppercase">
            <span className="text-sky-500 underline">Upload</span> New Book
          </h2>
        <div className="mt-2 inline-flex items-center gap-2 px-3 py-1 rounded-full bg-green-500/10 border border-green-500/20">
          <span className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></span>
          <span className="text-[10px] text-green-400 font-mono uppercase tracking-widest">Uploader Verified</span>
        </div>
      </div>
        
      <form onSubmit={handleSubmit} className="upload-form-container max-w-6xl mx-auto p-10 bg-indigo-950/50 rounded-3xl backdrop-blur-md shadow-2xl">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-10">
          <div className="space-y-4">
            <h3 className="text-white font-bold border-b border-white/10 pb-2">Book Details</h3>
            <div>
              <label className="upload-label text-white/50 text-xs">Uploader Wallet Address</label>
              <input className="upload-input opacity-60 cursor-not-allowed font-mono text-[10px]" value={account} readOnly />
            </div>

            <div>
              <label className="upload-label text-white/50 text-xs">Book Title</label>
              <input placeholder="Enter title..." className="upload-input" value={form.book_title} onChange={(e) => setForm({ ...form, book_title: e.target.value })} />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <input placeholder="Author" className="upload-input" value={form.author} onChange={(e) => setForm({ ...form, author: e.target.value })} />
              <input placeholder="ISBN" className="upload-input" value={form.isbn} onChange={(e) => setForm({ ...form, isbn: e.target.value })} />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <input placeholder="Genre" className="upload-input" value={form.genre} onChange={(e) => setForm({ ...form, genre: e.target.value })} />
              <input placeholder="Price (ETH)" className="upload-input" value={form.price} onChange={(e) => setForm({ ...form, price: e.target.value })} />
            </div>

            <div className="flex flex-col gap-4 pt-4">
              <label className="upload-file-picker-btn bg-white/5 border border-dashed border-white/20 p-4 rounded-xl text-center text-white/70 cursor-pointer hover:bg-white/10 transition-all">
                <span>{cover ? "Change Cover" : "Choose Cover Image"}</span>
                <input type="file" accept="image/*" className="hidden" onChange={handleCoverChange} />
              </label>
              <label className="upload-file-picker-btn bg-white/5 border border-dashed border-white/20 p-4 rounded-xl text-center text-white/70 cursor-pointer hover:bg-white/10 transition-all">
                <span>{pdf ? "Change PDF" : "Choose PDF File"}</span>
                <input type="file" accept="application/pdf" className="hidden" onChange={handlePdfChange} />
              </label>
            </div>
          </div>

          <div className="space-y-4">
            <h3 className="text-white font-bold border-b border-white/10 pb-2">Cover Preview</h3>
            <div className="flex flex-col h-[450px] items-center justify-center border-2 border-dashed border-white/10 rounded-3xl p-6 bg-black/20">
              {coverPreview ? (
                <div className="relative w-full flex flex-col items-center">
                  <img src={coverPreview} alt="Preview" className="max-h-[350px] w-auto rounded-lg shadow-2xl object-contain" />
                  <div className="mt-6 text-center">
                    <h3 className="text-white font-bold">{form.book_title || "Untitled"}</h3>
                    <p className="text-white/50 text-xs italic">{form.author || "Author"}</p>
                  </div>
                </div>
              ) : (
                <p className="text-white/20 italic">Cover preview will appear here...</p>
              )}
            </div>
          </div>

          <div className="space-y-4">
            <h3 className="text-white font-bold border-b border-white/10 pb-2">PDF Document Preview</h3>
            <div className="flex flex-col h-[450px] items-center justify-center border-2 border-dashed border-white/10 rounded-3xl p-4 bg-black/20 overflow-hidden">
              {pdfPreview ? (
                <iframe 
                  src={pdfPreview} 
                  className="w-full h-full rounded-xl"
                  title="PDF Preview"
                />
              ) : (
                <div className="text-center space-y-2">
                   <div className="text-4xl">📄</div>
                   <p className="text-white/20 italic">PDF content will appear here...</p>
                </div>
              )}
            </div>
          </div>
        </div>

        {errors.submit && <div className="mt-6 p-4 bg-red-500/10 border border-red-500/30 rounded-xl text-red-400 text-sm font-bold text-center">{errors.submit}</div>}

        <button 
          type="submit" 
          disabled={loading} 
          className={`w-full font-black py-4 rounded-xl mt-10 transition-all ${
            loading 
              ? "bg-gray-600 cursor-not-allowed opacity-70" 
              : "bg-sky-500 hover:bg-sky-600 text-white shadow-[0_0_20px_rgba(14,165,233,0.3)]" 
          }`}
        >
          {loading ? "Minting..." : "Mint Book"}
        </button>
      </form>
    </div>
  );
}