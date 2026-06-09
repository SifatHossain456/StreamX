"use client";

import { useState } from "react";
import { useAccount } from "wagmi";
import { useSenderStreams, useRecipientStreams } from "@/hooks/useStreamX";
import StreamCard from "./StreamCard";

export default function StreamList() {
  const { isConnected } = useAccount();
  const [activeTab, setActiveTab] = useState<"outgoing" | "incoming">("outgoing");

  const { data: senderIds, isLoading: senderLoading } = useSenderStreams();
  const { data: recipientIds, isLoading: recipientLoading } = useRecipientStreams();

  if (!isConnected) {
    return (
      <div className="rounded-2xl border border-white/10 bg-white/[0.02] p-12 text-center">
        <div className="w-14 h-14 rounded-2xl bg-violet-500/10 border border-violet-500/20 flex items-center justify-center mx-auto mb-4">
          <svg className="w-7 h-7 text-violet-400" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
            <path strokeLinecap="round" strokeLinejoin="round" d="M3 7h18M3 12h14M3 17h10" />
            <path strokeLinecap="round" strokeLinejoin="round" d="M17 15l3 3-3 3" />
          </svg>
        </div>
        <p className="text-white/40 text-sm">Connect your wallet to view your streams</p>
      </div>
    );
  }

  const outgoing = senderIds ? [...senderIds].reverse() : [];
  const incoming = recipientIds ? [...recipientIds].reverse() : [];
  const currentIds = activeTab === "outgoing" ? outgoing : incoming;
  const isLoading = activeTab === "outgoing" ? senderLoading : recipientLoading;

  return (
    <div>
      {/* Tabs */}
      <div className="flex gap-1 mb-6 p-1 rounded-xl bg-white/5 border border-white/10 w-fit">
        <button
          onClick={() => setActiveTab("outgoing")}
          className={`flex items-center gap-2 px-5 py-2.5 rounded-lg text-sm font-medium transition-all ${
            activeTab === "outgoing"
              ? "bg-violet-600 text-white shadow-lg"
              : "text-white/50 hover:text-white"
          }`}
        >
          <svg className="w-4 h-4" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5">
            <path strokeLinecap="round" strokeLinejoin="round" d="M2 8h12M10 4l4 4-4 4" />
          </svg>
          Outgoing
          {outgoing.length > 0 && (
            <span className={`text-xs px-1.5 py-0.5 rounded-full ${activeTab === "outgoing" ? "bg-white/20" : "bg-white/10"}`}>
              {outgoing.length}
            </span>
          )}
        </button>
        <button
          onClick={() => setActiveTab("incoming")}
          className={`flex items-center gap-2 px-5 py-2.5 rounded-lg text-sm font-medium transition-all ${
            activeTab === "incoming"
              ? "bg-violet-600 text-white shadow-lg"
              : "text-white/50 hover:text-white"
          }`}
        >
          <svg className="w-4 h-4" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5">
            <path strokeLinecap="round" strokeLinejoin="round" d="M14 8H2M6 4L2 8l4 4" />
          </svg>
          Incoming
          {incoming.length > 0 && (
            <span className={`text-xs px-1.5 py-0.5 rounded-full ${activeTab === "incoming" ? "bg-white/20" : "bg-white/10"}`}>
              {incoming.length}
            </span>
          )}
        </button>
      </div>

      {/* Content */}
      {isLoading ? (
        <div className="space-y-4">
          {[1, 2].map((i) => (
            <div key={i} className="rounded-2xl border border-white/10 bg-white/[0.02] p-6 animate-pulse">
              <div className="h-4 bg-white/10 rounded w-1/3 mb-4" />
              <div className="h-10 bg-white/10 rounded w-1/2 mb-4" />
              <div className="h-2 bg-white/10 rounded w-full" />
            </div>
          ))}
        </div>
      ) : currentIds.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-white/10 p-12 text-center">
          <p className="text-white/30 text-sm">
            No {activeTab === "outgoing" ? "outgoing" : "incoming"} streams yet.{" "}
            {activeTab === "outgoing" && "Create one above."}
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          {currentIds.map((id: bigint) => (
            <StreamCard key={id.toString()} streamId={id} />
          ))}
        </div>
      )}
    </div>
  );
}
