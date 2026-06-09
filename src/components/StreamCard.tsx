"use client";

import { useState, useEffect, useCallback } from "react";
import { useAccount } from "wagmi";
import { useStream, useWithdrawFromStream, useCancelStream } from "@/hooks/useStreamX";
import {
  fmtTokensLive,
  fmtTokens,
  fmtDate,
  fmtTimeLeft,
  streamProgress,
  calcStreamedNow,
  shortAddr,
} from "@/lib/utils";

interface StreamCardProps {
  streamId: bigint;
}

function StatusBadge({ exists, cancelled, stopTime }: { exists: boolean; cancelled: boolean; stopTime: number }) {
  const now = Math.floor(Date.now() / 1000);

  if (!exists) {
    return (
      <span className="flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold bg-gray-500/20 text-gray-400 border border-gray-500/30">
        <span className="w-1.5 h-1.5 rounded-full bg-gray-400" />
        Unknown
      </span>
    );
  }
  if (cancelled) {
    return (
      <span className="flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold bg-red-500/20 text-red-400 border border-red-500/30">
        <span className="w-1.5 h-1.5 rounded-full bg-red-400" />
        Cancelled
      </span>
    );
  }
  if (now >= stopTime) {
    return (
      <span className="flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold bg-gray-500/20 text-gray-400 border border-gray-500/30">
        <span className="w-1.5 h-1.5 rounded-full bg-gray-400" />
        Completed
      </span>
    );
  }
  return (
    <span className="flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold bg-green-500/20 text-green-400 border border-green-500/30">
      <span className="w-1.5 h-1.5 rounded-full bg-green-400 animate-pulse" />
      Active
    </span>
  );
}

export default function StreamCard({ streamId }: StreamCardProps) {
  const { address } = useAccount();
  const { data: stream, isLoading } = useStream(streamId);
  const { withdrawFromStream, isPending: withdrawPending, isConfirming: withdrawConfirming, isSuccess: withdrawSuccess } = useWithdrawFromStream();
  const { cancelStream, isPending: cancelPending, isConfirming: cancelConfirming, isSuccess: cancelSuccess } = useCancelStream();

  // Live ticking state — updated every second via setInterval (pure client math)
  const [liveStreamed, setLiveStreamed] = useState<bigint>(0n);
  const [progressPct, setProgressPct] = useState(0);
  const [timeLeft, setTimeLeft] = useState("");

  const updateLive = useCallback(() => {
    if (!stream) return;
    const [, , , , ratePerSecond, startTime, stopTime, , , , exists, cancelled] = stream;
    if (!exists || cancelled) return;

    const startTs = Number(startTime);
    const stopTs = Number(stopTime);
    const rps = ratePerSecond as bigint;

    setLiveStreamed(calcStreamedNow(rps, startTs, stopTs));
    setProgressPct(streamProgress(startTs, stopTs));
    setTimeLeft(fmtTimeLeft(stopTs));
  }, [stream]);

  // Tick every second
  useEffect(() => {
    updateLive(); // immediate first paint
    const timer = setInterval(updateLive, 1000);
    return () => clearInterval(timer);
  }, [updateLive]);

  if (isLoading) {
    return (
      <div className="rounded-2xl border border-white/10 bg-white/[0.03] p-6 animate-pulse">
        <div className="h-4 bg-white/10 rounded w-1/3 mb-4" />
        <div className="h-10 bg-white/10 rounded w-1/2 mb-4" />
        <div className="h-2 bg-white/10 rounded w-full mb-4" />
        <div className="flex gap-3">
          <div className="h-8 bg-white/10 rounded flex-1" />
          <div className="h-8 bg-white/10 rounded flex-1" />
        </div>
      </div>
    );
  }

  if (!stream) {
    return (
      <div className="rounded-2xl border border-white/10 bg-white/[0.03] p-6 text-white/30 text-sm">
        Stream #{streamId.toString()} not found
      </div>
    );
  }

  const [
    sender,
    recipient,
    ,
    deposit,
    ratePerSecond,
    startTime,
    stopTime,
    withdrawn,
    recipientBal,
    ,
    exists,
    cancelled,
  ] = stream;

  const startTs = Number(startTime);
  const stopTs = Number(stopTime);
  const isSender = address?.toLowerCase() === (sender as string).toLowerCase();
  const isRecipient = address?.toLowerCase() === (recipient as string).toLowerCase();
  const isActive = exists && !cancelled && Math.floor(Date.now() / 1000) < stopTs;
  const isCompleted = exists && !cancelled && Math.floor(Date.now() / 1000) >= stopTs;

  return (
    <div className="rounded-2xl border border-white/10 bg-white/[0.02] hover:bg-white/[0.04] transition-colors overflow-hidden">
      {/* Header */}
      <div className="px-5 pt-5 pb-4 border-b border-white/5">
        <div className="flex items-start justify-between gap-3 flex-wrap">
          <div>
            <div className="flex items-center gap-2 text-sm">
              <span className="text-white/40">Stream</span>
              <span className="font-mono text-white/70 font-semibold">#{streamId.toString()}</span>
            </div>
            <div className="flex items-center gap-2 mt-1.5 text-xs text-white/50 flex-wrap">
              <span
                className="font-mono bg-white/5 px-2 py-0.5 rounded border border-white/10 cursor-pointer hover:text-white/80 transition-colors"
                title={sender as string}
              >
                {shortAddr(sender as string)}
              </span>
              <svg className="w-3 h-3 text-violet-400 flex-shrink-0" viewBox="0 0 12 12" fill="none">
                <path d="M1 6h10M7 2l4 4-4 4" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
              <span
                className="font-mono bg-white/5 px-2 py-0.5 rounded border border-white/10 cursor-pointer hover:text-white/80 transition-colors"
                title={recipient as string}
              >
                {shortAddr(recipient as string)}
              </span>
            </div>
          </div>
          <StatusBadge exists={!!exists} cancelled={!!cancelled} stopTime={stopTs} />
        </div>
      </div>

      {/* Live Counter */}
      <div className="px-5 py-5">
        <div className="mb-1 text-xs text-white/30 uppercase tracking-widest font-medium">
          Streamed So Far
        </div>
        <div className="flex items-baseline gap-2">
          <span className="text-4xl font-bold font-mono tabular-nums leading-none bg-gradient-to-r from-violet-300 to-purple-300 bg-clip-text text-transparent">
            {fmtTokensLive(liveStreamed)}
          </span>
          <span className="text-base text-white/50 font-medium">STRM</span>
        </div>
        <div className="text-xs text-white/30 mt-1">
          of {fmtTokens(deposit as bigint, 2)} STRM total
        </div>

        {/* Progress Bar */}
        <div className="mt-4">
          <div className="flex justify-between text-xs text-white/40 mb-1.5">
            <span>{fmtDate(startTs)}</span>
            <span className="font-mono text-white/50">{progressPct}%</span>
            <span>{fmtDate(stopTs)}</span>
          </div>
          <div className="h-2 rounded-full bg-white/5 overflow-hidden">
            <div
              className="h-full rounded-full bg-gradient-to-r from-violet-500 to-purple-500 transition-all duration-1000 ease-linear"
              style={{ width: `${progressPct}%` }}
            />
          </div>
        </div>
      </div>

      {/* Stats Row */}
      <div className="px-5 pb-4 grid grid-cols-2 sm:grid-cols-4 gap-3">
        <div className="bg-white/[0.03] rounded-xl p-3 border border-white/5">
          <div className="text-[10px] text-white/30 uppercase tracking-wider mb-1">Rate</div>
          <div className="text-sm font-mono font-semibold text-violet-300 truncate">
            {fmtTokens(ratePerSecond as bigint, 6)}/s
          </div>
        </div>
        <div className="bg-white/[0.03] rounded-xl p-3 border border-white/5">
          <div className="text-[10px] text-white/30 uppercase tracking-wider mb-1">Total</div>
          <div className="text-sm font-mono font-semibold text-white/80 truncate">
            {fmtTokens(deposit as bigint, 2)} STRM
          </div>
        </div>
        <div className="bg-white/[0.03] rounded-xl p-3 border border-white/5">
          <div className="text-[10px] text-white/30 uppercase tracking-wider mb-1">Withdrawn</div>
          <div className="text-sm font-mono font-semibold text-white/80 truncate">
            {fmtTokens(withdrawn as bigint, 2)} STRM
          </div>
        </div>
        <div className="bg-white/[0.03] rounded-xl p-3 border border-white/5">
          <div className="text-[10px] text-white/30 uppercase tracking-wider mb-1">Time Left</div>
          <div className="text-sm font-mono font-semibold text-white/80 truncate">
            {isCompleted ? "Done" : cancelled ? "—" : timeLeft}
          </div>
        </div>
      </div>

      {/* Action Buttons */}
      {(isRecipient || isSender) && (
        <div className="px-5 pb-5 flex gap-3 flex-wrap">
          {isRecipient && (recipientBal as bigint) > 0n && (
            <button
              onClick={() => withdrawFromStream(streamId, recipientBal as bigint)}
              disabled={withdrawPending || withdrawConfirming}
              className="flex-1 min-w-[140px] px-4 py-2.5 rounded-xl text-sm font-semibold bg-gradient-to-r from-violet-600 to-purple-600 hover:from-violet-500 hover:to-purple-500 text-white disabled:opacity-50 disabled:cursor-not-allowed transition-all"
            >
              {withdrawPending
                ? "Confirming..."
                : withdrawConfirming
                ? "Mining..."
                : withdrawSuccess
                ? "Withdrawn!"
                : `Withdraw ${fmtTokens(recipientBal as bigint, 4)} STRM`}
            </button>
          )}

          {isSender && isActive && (
            <button
              onClick={() => cancelStream(streamId)}
              disabled={cancelPending || cancelConfirming}
              className="flex-1 min-w-[120px] px-4 py-2.5 rounded-xl text-sm font-semibold border border-red-500/40 text-red-400 hover:bg-red-500/10 disabled:opacity-50 disabled:cursor-not-allowed transition-all"
            >
              {cancelPending
                ? "Confirming..."
                : cancelConfirming
                ? "Mining..."
                : cancelSuccess
                ? "Cancelled!"
                : "Cancel Stream"}
            </button>
          )}
        </div>
      )}
    </div>
  );
}
