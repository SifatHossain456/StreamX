"use client";

import { useState, useMemo, useEffect } from "react";
import { useAccount } from "wagmi";
import { parseEther, isAddress } from "viem";
import { useCreateStream, useApproveToken, useTokenBalance } from "@/hooks/useStreamX";
import { STREAM_TOKEN_ADDRESS, STREAMX_ADDRESS } from "@/lib/contracts";
import { fmtDate, fmtTokens } from "@/lib/utils";

const DURATIONS = [
  { label: "1 Hour", seconds: 3600 },
  { label: "1 Day", seconds: 86400 },
  { label: "7 Days", seconds: 604800 },
  { label: "30 Days", seconds: 2592000 },
];

export default function CreateStreamForm() {
  const { isConnected } = useAccount();

  const [recipient, setRecipient] = useState("");
  const [amount, setAmount] = useState("");
  const [selectedDuration, setSelectedDuration] = useState<number | null>(86400);
  const [customStart, setCustomStart] = useState("");
  const [customEnd, setCustomEnd] = useState("");
  const [useCustom, setUseCustom] = useState(false);

  const { createStream, isPending: createPending, isConfirming: createConfirming, isSuccess: createSuccess, error: createError } = useCreateStream();
  const { approve, isPending: approvePending, isConfirming: approveConfirming, isSuccess: approveSuccess } = useApproveToken();
  const { balance, allowance, refetch } = useTokenBalance();

  useEffect(() => {
    if (approveSuccess || createSuccess) {
      refetch();
    }
  }, [approveSuccess, createSuccess, refetch]);

  // Computed times
  const now = Math.floor(Date.now() / 1000);

  const { startTime, stopTime } = useMemo(() => {
    if (useCustom) {
      const s = customStart ? Math.floor(new Date(customStart).getTime() / 1000) : now + 60;
      const e = customEnd ? Math.floor(new Date(customEnd).getTime() / 1000) : s + 86400;
      return { startTime: s, stopTime: e };
    }
    const s = now + 60; // starts in 1 minute
    const e = s + (selectedDuration ?? 86400);
    return { startTime: s, stopTime: e };
  }, [useCustom, customStart, customEnd, selectedDuration, now]);

  const duration = stopTime - startTime;

  const depositWei = useMemo(() => {
    if (!amount || isNaN(Number(amount)) || Number(amount) <= 0) return 0n;
    try {
      return parseEther(amount);
    } catch {
      return 0n;
    }
  }, [amount]);

  const ratePerSecond = useMemo(() => {
    if (depositWei === 0n || duration <= 0) return 0n;
    return depositWei / BigInt(duration);
  }, [depositWei, duration]);

  const needsApproval = allowance < depositWei && depositWei > 0n;
  const hasBalance = balance >= depositWei && depositWei > 0n;
  const isValidRecipient = isAddress(recipient);
  const startInPast = startTime < now;
  const stopBeforeStart = stopTime <= startTime;

  const canCreate =
    isValidRecipient &&
    depositWei > 0n &&
    hasBalance &&
    !needsApproval &&
    !startInPast &&
    !stopBeforeStart &&
    duration > 0;

  const canApprove =
    isValidRecipient &&
    depositWei > 0n &&
    hasBalance &&
    needsApproval &&
    !startInPast &&
    !stopBeforeStart;

  function handleApprove() {
    approve(STREAMX_ADDRESS, depositWei);
  }

  function handleCreate() {
    if (!canCreate) return;
    createStream(
      recipient,
      depositWei,
      STREAM_TOKEN_ADDRESS,
      BigInt(startTime),
      BigInt(stopTime)
    );
  }

  return (
    <div id="create" className="rounded-2xl border border-white/10 bg-white/[0.02] overflow-hidden">
      <div className="px-6 py-5 border-b border-white/5">
        <h2 className="text-lg font-semibold text-white">Create a Stream</h2>
        <p className="text-sm text-white/40 mt-1">Lock tokens and stream them to a recipient over time.</p>
      </div>

      <div className="p-6 space-y-5">
        {/* Recipient */}
        <div>
          <label className="block text-sm font-medium text-white/60 mb-2">Recipient Address</label>
          <input
            type="text"
            value={recipient}
            onChange={(e) => setRecipient(e.target.value)}
            placeholder="0x..."
            className="w-full px-4 py-3 rounded-xl bg-white/5 border border-white/10 text-white placeholder-white/20 font-mono text-sm focus:outline-none focus:border-violet-500/50 focus:bg-white/[0.07] transition-all"
          />
          {recipient && !isValidRecipient && (
            <p className="text-xs text-red-400 mt-1.5">Invalid Ethereum address</p>
          )}
        </div>

        {/* Amount */}
        <div>
          <label className="block text-sm font-medium text-white/60 mb-2">
            Amount (STRM)
            <span className="ml-2 text-white/30 font-normal">
              Balance: {fmtTokens(balance, 2)} STRM
            </span>
          </label>
          <input
            type="number"
            value={amount}
            onChange={(e) => setAmount(e.target.value)}
            placeholder="1000"
            min="0"
            className="w-full px-4 py-3 rounded-xl bg-white/5 border border-white/10 text-white placeholder-white/20 text-sm focus:outline-none focus:border-violet-500/50 focus:bg-white/[0.07] transition-all [appearance:textfield] [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none"
          />
          {ratePerSecond > 0n && (
            <p className="text-xs text-violet-400 mt-1.5 font-mono">
              Rate: {fmtTokens(ratePerSecond, 8)} STRM/sec
            </p>
          )}
          {depositWei > 0n && !hasBalance && (
            <p className="text-xs text-red-400 mt-1.5">Insufficient balance</p>
          )}
        </div>

        {/* Duration */}
        <div>
          <label className="block text-sm font-medium text-white/60 mb-2">Duration</label>
          <div className="flex gap-2 flex-wrap">
            {DURATIONS.map((d) => (
              <button
                key={d.seconds}
                onClick={() => { setSelectedDuration(d.seconds); setUseCustom(false); }}
                className={`px-4 py-2 rounded-lg text-sm font-medium transition-all ${
                  !useCustom && selectedDuration === d.seconds
                    ? "bg-violet-600 text-white border border-violet-500"
                    : "bg-white/5 text-white/60 border border-white/10 hover:bg-white/10 hover:text-white"
                }`}
              >
                {d.label}
              </button>
            ))}
            <button
              onClick={() => setUseCustom(true)}
              className={`px-4 py-2 rounded-lg text-sm font-medium transition-all ${
                useCustom
                  ? "bg-violet-600 text-white border border-violet-500"
                  : "bg-white/5 text-white/60 border border-white/10 hover:bg-white/10 hover:text-white"
              }`}
            >
              Custom
            </button>
          </div>

          {useCustom && (
            <div className="mt-3 grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs text-white/40 mb-1">Start Date & Time</label>
                <input
                  type="datetime-local"
                  value={customStart}
                  onChange={(e) => setCustomStart(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg bg-white/5 border border-white/10 text-white text-sm focus:outline-none focus:border-violet-500/50 transition-all"
                />
              </div>
              <div>
                <label className="block text-xs text-white/40 mb-1">End Date & Time</label>
                <input
                  type="datetime-local"
                  value={customEnd}
                  onChange={(e) => setCustomEnd(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg bg-white/5 border border-white/10 text-white text-sm focus:outline-none focus:border-violet-500/50 transition-all"
                />
              </div>
            </div>
          )}
        </div>

        {/* Preview */}
        {depositWei > 0n && isValidRecipient && !stopBeforeStart && (
          <div className="rounded-xl bg-violet-500/5 border border-violet-500/20 p-4 space-y-2">
            <div className="text-xs font-semibold text-violet-300 uppercase tracking-wider mb-3">Stream Preview</div>
            <div className="grid grid-cols-2 gap-3 text-sm">
              <div>
                <span className="text-white/40">Deposit:</span>
                <span className="ml-2 font-mono text-white/80">{fmtTokens(depositWei, 2)} STRM</span>
              </div>
              <div>
                <span className="text-white/40">Rate:</span>
                <span className="ml-2 font-mono text-violet-300">{fmtTokens(ratePerSecond, 8)} STRM/s</span>
              </div>
              <div>
                <span className="text-white/40">Start:</span>
                <span className="ml-2 font-mono text-white/80">{fmtDate(startTime)}</span>
              </div>
              <div>
                <span className="text-white/40">End:</span>
                <span className="ml-2 font-mono text-white/80">{fmtDate(stopTime)}</span>
              </div>
            </div>
            {startInPast && (
              <p className="text-xs text-yellow-400 mt-2">
                Warning: Start time is in the past. It will be adjusted automatically.
              </p>
            )}
          </div>
        )}

        {/* Errors */}
        {createError && (
          <p className="text-sm text-red-400 bg-red-500/10 border border-red-500/20 rounded-xl px-4 py-3">
            {createError.message?.slice(0, 120) || "Transaction failed"}
          </p>
        )}

        {/* Buttons */}
        {!isConnected ? (
          <div className="text-sm text-white/40 text-center py-4">
            Connect your wallet to create a stream
          </div>
        ) : (
          <div className="flex gap-3 flex-wrap">
            {needsApproval && (
              <button
                onClick={handleApprove}
                disabled={!canApprove || approvePending || approveConfirming}
                className="flex-1 min-w-[140px] px-5 py-3 rounded-xl text-sm font-semibold bg-white/10 hover:bg-white/15 text-white border border-white/20 disabled:opacity-40 disabled:cursor-not-allowed transition-all"
              >
                {approvePending
                  ? "Confirming..."
                  : approveConfirming
                  ? "Approving..."
                  : "1. Approve STRM"}
              </button>
            )}
            <button
              onClick={handleCreate}
              disabled={!canCreate || createPending || createConfirming}
              className="flex-1 min-w-[140px] px-5 py-3 rounded-xl text-sm font-semibold bg-gradient-to-r from-violet-600 to-purple-600 hover:from-violet-500 hover:to-purple-500 text-white disabled:opacity-40 disabled:cursor-not-allowed transition-all shadow-lg shadow-violet-900/30"
            >
              {createPending
                ? "Confirming..."
                : createConfirming
                ? "Creating..."
                : createSuccess
                ? "Stream Created!"
                : needsApproval
                ? "2. Create Stream"
                : "Create Stream"}
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
