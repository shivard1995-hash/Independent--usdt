import React, { useState } from "react";
import "./App.css";

const APP_NAME = "Independent USDT Wallet";

// Official USDT TRC-20 contract on TRON Mainnet
const USDT_CONTRACT = "TR7NHqjeKQxGTCi8q8ZY4pL8otSzgjLj6t";

const ABI = [
  {
    constant: true,
    inputs: [{ name: "who", type: "address" }],
    name: "balanceOf",
    outputs: [{ name: "", type: "uint256" }],
    type: "function",
  },
];

function formatUSDT(value) {
  const amount = BigInt(value.toString());
  const whole = amount / 1000000n;
  const fraction = (amount % 1000000n)
    .toString()
    .padStart(6, "0");

  return `${whole}.${fraction}`;
}

export default function App() {
  const [address, setAddress] = useState("");
  const [balance, setBalance] = useState("--");
  const [demoBalance, setDemoBalance] = useState("1000");
  const [status, setStatus] = useState("Wallet not connected");
  const [loading, setLoading] = useState(false);

  async function connectWallet() {
    try {
      setLoading(true);
      setStatus("Connecting to Trust Wallet...");

      const provider =
        window.trustwallet?.tronLink || window.tronLink;

      if (!provider) {
        throw new Error("Trust Wallet TRON provider not found.");
      }

      await provider.request({
        method: "tron_requestAccounts",
      });

      const tronWeb =
        provider.tronWeb ||
        window.trustwallet?.tronLink?.tronWeb ||
        window.tronLink?.tronWeb;

      if (!tronWeb) {
        throw new Error("TRON Web provider not available.");
      }

      const walletAddress =
        tronWeb.defaultAddress?.base58;

      if (!walletAddress) {
        throw new Error("Wallet address not available. Unlock Trust Wallet and retry.");
      }

      setAddress(walletAddress);
      setStatus("Wallet connected. Reading USDT balance...");

      const contract = await tronWeb
        .contract()
        .at(USDT_CONTRACT);

      const rawBalance = await contract
        .balanceOf(walletAddress)
        .call();

      setBalance(formatUSDT(rawBalance));
      setStatus("Connected — USDT balance updated.");
    } catch (error) {
      console.error("Wallet error:", error);
      setStatus(error.message || "Connection failed.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <main style={{
      maxWidth: "600px",
      margin: "40px auto",
      padding: "25px",
      textAlign: "center",
      fontFamily: "Arial, sans-serif",
      background: "#ffffff",
      borderRadius: "16px",
      boxShadow: "0 4px 20px #00000015"
    }}>

      <h1>{APP_NAME}</h1>
      <p>Independent TRON Network Wallet</p>

      <hr />

      <h2>Genuine USDT Balance</h2>

      <h1 style={{ color: "#168b68" }}>
        {balance} USDT
      </h1>

      <p>{status}</p>

      {address && (
        <p style={{ wordBreak: "break-all" }}>
          Wallet: {address}
        </p>
      )}

      <p>Network: TRON Mainnet</p>

      <button
        onClick={connectWallet}
        disabled={loading}
        style={{
          padding: "12px 25px",
          background: "#2457d6",
          color: "white",
          border: "none",
          borderRadius: "8px",
          cursor: "pointer"
        }}
      >
        {loading ? "Connecting..." : "Connect Trust Wallet"}
      </button>

      <hr />

      <h2>Demo Balance</h2>

      <h1>{demoBalance} Demo USDT</h1>

      <p style={{ color: "#c47b19" }}>
        SIMULATED — NOT REAL OR SPENDABLE USDT
      </p>

      <input
        type="number"
        min="0"
        value={demoBalance}
        onChange={(e) => setDemoBalance(e.target.value)}
        style={{ padding: "10px", width: "150px" }}
      />

      <hr />

      <h3>Send Genuine USDT</h3>
      <p>Transfer feature will be enabled after balance testing.</p>

      <p>Independent USDT Wallet © 2026</p>

      <small>
        Demo funds are separate from blockchain funds.
      </small>

    </main>
  );
}