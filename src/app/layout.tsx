import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";

const inter = Inter({ subsets: ["latin"], variable: "--font-inter" });

export const metadata: Metadata = {
  title: "Cowrie-Remit | Decentralized Cross-Border Remittance",
  description:
    "Send stablecoins across borders instantly. Powered by Stellar Soroban smart contracts. Built by Cowrie-Labs for the Stellar Drips Wave program.",
  keywords: ["remittance", "stablecoin", "Stellar", "Soroban", "DeFi", "cross-border"],
  authors: [{ name: "Cowrie-Labs", url: "https://github.com/Cowrie-Labs" }],
  openGraph: {
    title: "Cowrie-Remit",
    description: "Decentralized cross-border stablecoin settlement on Stellar",
    type: "website",
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className={inter.variable}>
      <body className="bg-[#0a0b14] text-white antialiased">{children}</body>
    </html>
  );
}
