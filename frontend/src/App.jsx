import { useState, useEffect } from "react";
import Navbar from "./pages/Navbar";
import Upload from "./pages/Upload";
import Library from "./pages/Library";
import Purchase from "./pages/Purchase";
import Sell from "./pages/Sell";

export default function App() {
  const [activeView, setActiveView] = useState("home");
  const [account, setAccount] = useState(null);

  useEffect(() => {
    async function checkConnection() {
      if (window.ethereum) {
        const accounts = await window.ethereum.request({ method: "eth_accounts" });
        if (accounts.length > 0) {
          setAccount(accounts[0]);
        }
      }
    }
    checkConnection();
  }, []);

  return (
    <div className="min-h-screen bg-main-bg">
      <Navbar setView={setActiveView} account={account} setAccount={setAccount} />

      <main className="max-w-7xl mx-auto p-6">
        <div className="w-full">
          {activeView === "home" && (
            <div className="text-center text-white mt-32 max-w-2xl mx-auto">
              <h1 className="text-9xl font-black mb-6 leading-tight italic">
                BOOK <span className="text-sky-500">NFT</span>
              </h1>
              <p className="text-white/40 text-lg uppercase tracking-widest font-bold">
                Emmanuel Dexter S. Jose
              </p>
            </div>
          )}

          {activeView === "upload" && <Upload account={account} />}
          {activeView === "library" && <Library account={account} />}
          {activeView === "purchase" && <Purchase account={account} />}
          {activeView === "sell" && <Sell account={account} />}
        </div>
      </main>
    </div>
  );
}