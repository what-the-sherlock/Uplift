import { useEffect } from 'react';
import { useWriteContract, useWaitForTransactionReceipt } from 'wagmi';
import toast from 'react-hot-toast';
import { type Abi, BaseError } from 'viem'; 

interface UseManagedWriteProps {
  onSuccess?: () => void;
  onError?: (error: Error) => void;
}

/**
 * A custom hook to manage contract write operations with automatic
 * toast notifications for loading, success, and error states.
 *
 * @returns A function to call the contract write and the current loading state.
 */
export function useManagedWrite({ onSuccess, onError }: UseManagedWriteProps) {
  const { writeContract, data: hash, error, isPending } = useWriteContract();
  const { isLoading: isConfirming, isSuccess } = useWaitForTransactionReceipt({ hash });

  useEffect(() => {
    if (isConfirming) {
      toast.loading('Transaction is confirming...');
    }
  }, [isConfirming]);

  useEffect(() => {
    toast.dismiss(); // Dismiss any loading toasts
    if (isSuccess) {
      toast.success('Transaction successful!');
      if (onSuccess) onSuccess();
    }
    if (error) {
      // --- Start of fix ---
      let errorMessage = 'An unknown error occurred.';
      if (error instanceof BaseError) {
        // Handle Viem's specific BaseError for a clean message
        errorMessage = error.shortMessage;
      } else {
        // Fallback for other generic error types
        errorMessage = (error as Error).message;
      }
      // --- End of fix ---

      toast.error(errorMessage);
      if (onError) onError(error);
    }
  }, [isSuccess, error, onSuccess, onError]);

  const managedWrite = (
    address: `0x${string}`,
    abi: Abi,
    functionName: string,
    args: unknown[],
    value?: bigint
  ) => {
    writeContract({
      address,
      abi,
      functionName,
      args,
      value,
    });
  };

  return {
    write: managedWrite,
    isLoading: isPending || isConfirming,
  };
}