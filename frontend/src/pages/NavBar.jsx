import { useState, useEffect, useRef } from "react";

export default function Navbar({ setView, account, setAccount }) {
  const [isOpen, setIsOpen] = useState(false);
  const [showWalletMenu, setShowWalletMenu] = useState(false);
  const dropdownRef = useRef(null);

  useEffect(() => {
    if (window.ethereum) {
      const handleAccountsChanged = (accounts) => {
        if (accounts.length > 0) {
          setAccount(accounts[0]);
        } else {
          setAccount(null);
        }
      };
      window.ethereum.on("accountsChanged", handleAccountsChanged);
      return () => window.ethereum.removeListener("accountsChanged", handleAccountsChanged);
    }
  }, [setAccount]);

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setShowWalletMenu(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  async function handleConnect() {
    if (!window.ethereum) return alert("Please install MetaMask");
    
    try {
      await window.ethereum.request({
        method: "wallet_requestPermissions",
        params: [{ eth_accounts: {} }],
      });

      const accounts = await window.ethereum.request({ 
        method: "eth_requestAccounts" 
      });
      
      setAccount(accounts[0]);
      setShowWalletMenu(false);
    } catch (err) {
      console.error("User cancelled or connection failed", err);
    }
  }

  const navLinks = [
    { name: "Upload", id: "upload" },
    { name: "Sell", id: "sell" },
    { name: "Purchase", id: "purchase" },
    { name: "My Library", id: "library" },
  ];

  return (
    <nav className="bg-nav-gradient border-b border-white/10 sticky top-0 z-50 shadow-2xl backdrop-blur-md">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-20">
          
          <div className="flex-shrink-0 flex items-center cursor-pointer" onClick={() => setView("home")}>
            <span className="text-2xl font-black text-white tracking-tighter">
              <span className="text-sky-900">BOOK</span> NFT
            </span>
          </div>

          <div className="hidden md:flex items-center space-x-4">
            {navLinks.map((link) => (
              <button
                key={link.id}
                onClick={() => setView(link.id)}
                className="text-white/70 hover:text-white px-3 py-2 text-sm font-bold transition-all"
              >
                {link.name}
              </button>
            ))}

            <div className="relative ml-4" ref={dropdownRef}>
              {account ? (
                <>
                  <button 
                    onClick={() => setShowWalletMenu(!showWalletMenu)}
                    className="flex items-center gap-3 bg-white/5 border border-white/10 pl-4 pr-3 py-2 rounded-full hover:bg-white/10 transition-all shadow-inner"
                  >
                    <div className="flex flex-col items-end">
                      <span className="text-[9px] text-green-400 font-bold tracking-widest uppercase">Connected</span>
                      <span className="text-xs text-white/80 font-mono">
                        {account.substring(0, 6)}...{account.substring(account.length - 4)}
                      </span>
                    </div>
                    <span className={`text-white/40 transition-transform ${showWalletMenu ? 'rotate-180' : ''}`}>▼</span>
                  </button>

                  {showWalletMenu && (
                    <div className="absolute right-0 mt-3 w-64 bg-slate-950 border border-white/10 rounded-2xl shadow-2xl p-2 animate-in fade-in zoom-in duration-200">
                      <div className="p-4 border-b border-white/5 mb-2">
                        <p className="text-[10px] text-white/40 font-bold uppercase mb-1">Active Account</p>
                        <p className="text-white text-[10px] font-mono break-all">{account}</p>
                      </div>
                      <button 
                        onClick={handleConnect}
                        className="w-full text-left px-4 py-3 text-sm text-white/80 hover:bg-white/5 hover:text-white rounded-xl flex items-center gap-3 transition-all"
                      >
                        Switch Account
                      </button>
                      <button 
                        onClick={() => { setAccount(null); setShowWalletMenu(false); }}
                        className="w-full text-left px-4 py-3 text-sm text-red-400 hover:bg-red-500/10 rounded-xl flex items-center gap-3 transition-all"
                      >
                        Disconnect
                      </button>
                    </div>
                  )}
                </>
              ) : (
                <button
                  onClick={handleConnect}
                  className="bg-sky-500 hover:bg-sky-600 text-white px-8 py-2.5 rounded-full text-sm font-black shadow-lg shadow-sky-500/20 transition-all active:scale-95"
                >
                  Connect Wallet
                </button>
              )}
            </div>
          </div>

          <div className="md:hidden flex items-center">
            <button onClick={() => setIsOpen(!isOpen)} className="text-white text-2xl">
              {isOpen ? "✕" : "☰"}
            </button>
          </div>
        </div>
      </div>

      {isOpen && (
        <div className="md:hidden bg-indigo-950 border-t border-white/10 p-4 space-y-4">
          {navLinks.map((link) => (
            <button
              key={link.id}
              onClick={() => { setView(link.id); setIsOpen(false); }}
              className="block w-full text-left text-white p-3 rounded-lg hover:bg-white/5 font-bold"
            >
              {link.name}
            </button>
          ))}
          {!account ? (
            <button onClick={handleConnect} className="w-full bg-sky-500 text-white py-4 rounded-xl font-bold">
              Connect Wallet
            </button>
          ) : (
            <div className="p-4 bg-white/5 rounded-xl border border-white/10">
              <p className="text-green-400 text-[10px] font-bold uppercase">Active Wallet</p>
              <p className="text-white text-xs font-mono break-all mb-4">{account}</p>
              <button onClick={handleConnect} className="text-white/60 text-xs underline">Switch Account</button>
            </div>
          )}
        </div>
      )}
    </nav>
  );
}