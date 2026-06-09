"use client";

import { ConnectButton } from "@rainbow-me/rainbowkit";
import Link from "next/link";

function StreamXLogo() {
  return (
    <svg width="36" height="36" viewBox="0 0 36 36" fill="none" xmlns="http://www.w3.org/2000/svg">
      <defs>
        <linearGradient id="logoGrad" x1="0" y1="0" x2="36" y2="36" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#7c3aed" />
          <stop offset="100%" stopColor="#a855f7" />
        </linearGradient>
      </defs>
      <rect width="36" height="36" rx="8" fill="url(#logoGrad)" />
      {/* Flowing stream lines */}
      <line x1="6" y1="12" x2="24" y2="12" stroke="white" strokeWidth="2" strokeLinecap="round" />
      <line x1="6" y1="18" x2="28" y2="18" stroke="white" strokeWidth="2" strokeLinecap="round" />
      <line x1="6" y1="24" x2="20" y2="24" stroke="white" strokeWidth="2" strokeLinecap="round" />
      {/* Right arrow */}
      <polyline points="25,14 30,18 25,22" stroke="white" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" fill="none" />
    </svg>
  );
}

export default function Navbar() {
  return (
    <nav className="fixed top-0 left-0 right-0 z-50 border-b border-white/10 bg-[#050508]/80 backdrop-blur-xl">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          {/* Logo + Brand */}
          <div className="flex items-center gap-3">
            <StreamXLogo />
            <div className="flex flex-col leading-none">
              <span className="text-lg font-bold text-white tracking-tight">
                Stream
                <span className="bg-gradient-to-r from-violet-400 to-purple-400 bg-clip-text text-transparent">X</span>
              </span>
              <span className="text-[10px] text-white/40 font-medium uppercase tracking-widest">
                Real-time Token Streaming
              </span>
            </div>
          </div>

          {/* Nav Links */}
          <div className="hidden md:flex items-center gap-1">
            <Link
              href="/"
              className="px-4 py-2 rounded-lg text-sm font-medium text-violet-300 bg-violet-500/10 border border-violet-500/20 hover:bg-violet-500/20 transition-colors"
            >
              Streams
            </Link>
            <Link
              href="#create"
              className="px-4 py-2 rounded-lg text-sm font-medium text-white/60 hover:text-white hover:bg-white/5 transition-colors"
            >
              Create
            </Link>
            <a
              href="https://github.com"
              target="_blank"
              rel="noopener noreferrer"
              className="px-4 py-2 rounded-lg text-sm font-medium text-white/60 hover:text-white hover:bg-white/5 transition-colors"
            >
              Docs
            </a>
          </div>

          {/* Connect Button */}
          <ConnectButton
            accountStatus="avatar"
            chainStatus="icon"
            showBalance={false}
          />
        </div>
      </div>
    </nav>
  );
}
