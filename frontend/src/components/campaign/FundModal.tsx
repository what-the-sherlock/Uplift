import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useWriteContract, useWaitForTransactionReceipt } from 'wagmi';
import { parseEther, formatEther, BaseError } from 'viem'; // Import BaseError
import toast from 'react-hot-toast';
import { CAMPAIGN_ABI } from '../../config/abi';

interface FundModalProps {
  isOpen: boolean;
  onClose: () => void;
  campaignAddress: `0x${string}`;
  minimumContribution: bigint;
}

export default function FundModal({ isOpen, onClose, campaignAddress, minimumContribution }: FundModalProps) {
  const [amount, setAmount] = useState('');
  const { writeContract, data: hash, error } = useWriteContract();
  const { isLoading, isSuccess } = useWaitForTransactionReceipt({ hash });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!amount || parseFloat(amount) <= 0) {
      toast.error('Please enter a valid amount.');
      return;
    }
    writeContract({
      address: campaignAddress,
      abi: CAMPAIGN_ABI,
      functionName: 'contribute',
      value: parseEther(amount),
    });
  };
  
  useEffect(() => {
    if (isSuccess) {
      toast.success('Contribution successful!');
      onClose();
      setAmount('');
    }
    if (error) {
      // --- Start of fix ---
      let errorMessage = 'Transaction failed.';
      if (error instanceof BaseError) {
        errorMessage = error.shortMessage;
      } else {
        errorMessage = (error as Error).message;
      }
      toast.error(errorMessage);
      // --- End of fix ---
    }
  }, [isSuccess, error, onClose]);


  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 bg-black/50 backdrop-blur-sm flex justify-center items-center z-50"
          onClick={onClose}
        >
          <motion.div
            initial={{ scale: 0.9, y: 20 }}
            animate={{ scale: 1, y: 0 }}
            exit={{ scale: 0.9, y: 20 }}
            className="card w-full max-w-md m-4"
            onClick={(e) => e.stopPropagation()}
          >
            <h2 className="text-2xl font-bold mb-4">Fund Campaign</h2>
            <p className="text-sm text-gray-400 mb-4">
              Minimum contribution: {formatEther(minimumContribution)} ETH
            </p>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-sm font-medium mb-2">Amount (ETH)</label>
                <input
                  type="number"
                  step="0.01"
                  required
                  min={formatEther(minimumContribution)}
                  className="w-full px-4 py-3 rounded-xl bg-white/5 border border-white/10 focus:border-primary-500 focus:outline-none"
                  value={amount}
                  onChange={(e) => setAmount(e.target.value)}
                  placeholder="0.1"
                />
              </div>
              <button
                type="submit"
                disabled={isLoading}
                className="w-full btn-primary disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {isLoading ? 'Confirming...' : 'Contribute'}
              </button>
            </form>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}