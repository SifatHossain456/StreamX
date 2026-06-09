"use client";

import { useAccount } from "wagmi";
import { useFaucet, useTokenBalance } from "@/hooks/useStreamX";
import { fmtTokens } from "@/lib/utils";
import { useEffect } from "react";

export default function FaucetButton() {
  const { isConnected } = useAccount();
  const { claimFaucet, isPending, isConfirming, isSuccess } = useFaucet();
  const { balance, hasUsedFaucet, refetch } = useTokenBalance();

  useEffect(() => {
    if (isSuccess) {
      refetch();
    }
  }, [isSuccess, refetch]);

  if (!isConnected) return null;

  return (
    <div className="flex items-center gap-3 flex-wrap">
      <div className="flex items-center gap-2 px-3 py-1.5 rounded-lg bg-violet-500/10 border border-violet-500/20">
        <div className="w-1.5 h-1.5 rounded-full bg-violet-400" />
        <span className="text-sm font-mono text-violet-300">
          {fmtTokens(balance, 2)} STRM
        </span>
      </div>

      {!hasUsedFaucet && (
        <button
          onClick={claimFaucet}
          disabled={isPending || isConfirming}
          className="px-3 py-1.5 rounded-lg text-sm font-medium bg-gradient-to-r from-violet-600 to-purple-600 hover:from-violet-500 hover:to-purple-500 text-white disabled:opacity-50 disabled:cursor-not-allowed transition-all"
        >
          {isPending
            ? "Confirming..."
            : isConfirming
            ? "Mining..."
            : isSuccess
            ? "Claimed!"
            : "Get 10,000 STRM"}
        </button>
      )}

      {hasUsedFaucet && (
        <span className="text-xs text-white/30 italic">Faucet used</span>
      )}
    </div>
  );
}
