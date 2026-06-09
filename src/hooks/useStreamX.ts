"use client";

import { useReadContract, useWriteContract, useWaitForTransactionReceipt, useAccount } from "wagmi";
import { STREAMX_ABI, STREAMX_ADDRESS, TOKEN_ABI, STREAM_TOKEN_ADDRESS } from "@/lib/contracts";

// ─── Read Hooks ───────────────────────────────────────────────────────────────

export function useStreamStats() {
  return useReadContract({
    address: STREAMX_ADDRESS,
    abi: STREAMX_ABI,
    functionName: "getStats",
    query: {
      refetchInterval: 10_000,
    },
  });
}

export function useStream(streamId: bigint) {
  return useReadContract({
    address: STREAMX_ADDRESS,
    abi: STREAMX_ABI,
    functionName: "getStream",
    args: [streamId],
    query: {
      refetchInterval: 2_000,
      enabled: streamId > 0n,
    },
  });
}

export function useSenderStreams() {
  const { address } = useAccount();
  return useReadContract({
    address: STREAMX_ADDRESS,
    abi: STREAMX_ABI,
    functionName: "getSenderStreams",
    args: address ? [address] : undefined,
    query: {
      refetchInterval: 5_000,
      enabled: !!address,
    },
  });
}

export function useRecipientStreams() {
  const { address } = useAccount();
  return useReadContract({
    address: STREAMX_ADDRESS,
    abi: STREAMX_ABI,
    functionName: "getRecipientStreams",
    args: address ? [address] : undefined,
    query: {
      refetchInterval: 5_000,
      enabled: !!address,
    },
  });
}

export function useTokenBalance() {
  const { address } = useAccount();

  const balance = useReadContract({
    address: STREAM_TOKEN_ADDRESS,
    abi: TOKEN_ABI,
    functionName: "balanceOf",
    args: address ? [address] : undefined,
    query: {
      refetchInterval: 5_000,
      enabled: !!address,
    },
  });

  const allowance = useReadContract({
    address: STREAM_TOKEN_ADDRESS,
    abi: TOKEN_ABI,
    functionName: "allowance",
    args: address ? [address, STREAMX_ADDRESS] : undefined,
    query: {
      refetchInterval: 5_000,
      enabled: !!address,
    },
  });

  const hasUsedFaucet = useReadContract({
    address: STREAM_TOKEN_ADDRESS,
    abi: TOKEN_ABI,
    functionName: "hasUsedFaucet",
    args: address ? [address] : undefined,
    query: {
      refetchInterval: 5_000,
      enabled: !!address,
    },
  });

  return {
    balance: balance.data ?? 0n,
    allowance: allowance.data ?? 0n,
    hasUsedFaucet: hasUsedFaucet.data ?? false,
    isLoading: balance.isLoading || allowance.isLoading || hasUsedFaucet.isLoading,
    refetch: () => {
      balance.refetch();
      allowance.refetch();
      hasUsedFaucet.refetch();
    },
  };
}

// ─── Write Hooks ──────────────────────────────────────────────────────────────

export function useCreateStream() {
  const { writeContract, data: hash, isPending, error } = useWriteContract();

  const { isLoading: isConfirming, isSuccess } = useWaitForTransactionReceipt({
    hash,
  });

  const createStream = (
    recipient: string,
    deposit: bigint,
    token: string,
    startTime: bigint,
    stopTime: bigint
  ) => {
    writeContract({
      address: STREAMX_ADDRESS,
      abi: STREAMX_ABI,
      functionName: "createStream",
      args: [recipient as `0x${string}`, deposit, token as `0x${string}`, startTime, stopTime],
    });
  };

  return { createStream, isPending, isConfirming, isSuccess, error, hash };
}

export function useWithdrawFromStream() {
  const { writeContract, data: hash, isPending, error } = useWriteContract();

  const { isLoading: isConfirming, isSuccess } = useWaitForTransactionReceipt({
    hash,
  });

  const withdrawFromStream = (streamId: bigint, amount: bigint) => {
    writeContract({
      address: STREAMX_ADDRESS,
      abi: STREAMX_ABI,
      functionName: "withdrawFromStream",
      args: [streamId, amount],
    });
  };

  return { withdrawFromStream, isPending, isConfirming, isSuccess, error, hash };
}

export function useCancelStream() {
  const { writeContract, data: hash, isPending, error } = useWriteContract();

  const { isLoading: isConfirming, isSuccess } = useWaitForTransactionReceipt({
    hash,
  });

  const cancelStream = (streamId: bigint) => {
    writeContract({
      address: STREAMX_ADDRESS,
      abi: STREAMX_ABI,
      functionName: "cancelStream",
      args: [streamId],
    });
  };

  return { cancelStream, isPending, isConfirming, isSuccess, error, hash };
}

export function useApproveToken() {
  const { writeContract, data: hash, isPending, error } = useWriteContract();

  const { isLoading: isConfirming, isSuccess } = useWaitForTransactionReceipt({
    hash,
  });

  const approve = (spender: string, amount: bigint) => {
    writeContract({
      address: STREAM_TOKEN_ADDRESS,
      abi: TOKEN_ABI,
      functionName: "approve",
      args: [spender as `0x${string}`, amount],
    });
  };

  return { approve, isPending, isConfirming, isSuccess, error, hash };
}

export function useFaucet() {
  const { writeContract, data: hash, isPending, error } = useWriteContract();

  const { isLoading: isConfirming, isSuccess } = useWaitForTransactionReceipt({
    hash,
  });

  const claimFaucet = () => {
    writeContract({
      address: STREAM_TOKEN_ADDRESS,
      abi: TOKEN_ABI,
      functionName: "faucet",
      args: [],
    });
  };

  return { claimFaucet, isPending, isConfirming, isSuccess, error, hash };
}
