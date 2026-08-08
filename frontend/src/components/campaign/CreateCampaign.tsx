import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAccount, useWriteContract, useWaitForTransactionReceipt } from 'wagmi';
import { parseEther, BaseError } from 'viem';
import { motion } from 'framer-motion';
import toast from 'react-hot-toast';
import { CAMPAIGN_FACTORY_ABI } from '../../config/abi';
import type { CampaignFormData } from '../../types';

const FACTORY_ADDRESS = import.meta.env.VITE_FACTORY_ADDRESS as `0x${string}`;
const PINATA_JWT = import.meta.env.VITE_PINATA_JWT;

// --- THIS IS OUR DEBUGGING TOOL ---
console.log("Is Pinata JWT Loaded?", PINATA_JWT ? "Yes" : "No");
console.log("Factory Address:", FACTORY_ADDRESS);
// ------------------------------------

export default function CreateCampaign() {
  const navigate = useNavigate();
  const { isConnected } = useAccount();
  const [formData, setFormData] = useState<CampaignFormData>({
    name: '',
    description: '',
    imageUrl: '',
    target: '',
    minimumContribution: '',
  });
  const [isUploading, setIsUploading] = useState(false);

  const { writeContract, data: hash, error } = useWriteContract();
  const { isLoading: isConfirming, isSuccess } = useWaitForTransactionReceipt({ hash });

  useEffect(() => {
    if (isSuccess) {
      toast.success('Campaign created successfully!');
      navigate('/');
    }
    if (error) {
      const errorMessage = (error instanceof BaseError) ? error.shortMessage : 'Transaction failed.';
      toast.error(errorMessage);
    }
  }, [isSuccess, error, navigate]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!isConnected) {
      toast.error('Please connect your wallet');
      return;
    }
    if (!PINATA_JWT) {
      // This console.error will give a more visible error in the browser console
      console.error("VITE_PINATA_JWT is missing. Check your .env file and ensure the server was restarted.");
      toast.error("Pinata API Key is not configured. See console for details.");
      return;
    }

    setIsUploading(true);
    toast.loading('Uploading campaign data to IPFS...');

    try {
      const metadata = { name: formData.name, description: formData.description, image: formData.imageUrl };
      const pinataResponse = await fetch('https://api.pinata.cloud/pinning/pinJSONToIPFS', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${PINATA_JWT}`
        },
        body: JSON.stringify(metadata)
      });

      if (!pinataResponse.ok) { throw new Error('Failed to upload to IPFS.'); }

      const pinataData = await pinataResponse.json();
      const ipfsHash = pinataData.IpfsHash;
      
      toast.dismiss();
      toast.success('Data uploaded to IPFS!');
      
      writeContract({
        address: FACTORY_ADDRESS,
        abi: CAMPAIGN_FACTORY_ABI,
        functionName: 'createCampaign',
        args: [
          parseEther(formData.minimumContribution),
          parseEther(formData.target),
          ipfsHash,
        ],
      });

    } catch (err) {
      toast.dismiss();
      toast.error((err as Error).message || 'An unexpected error occurred.');
      console.error(err);
    } finally {
      setIsUploading(false);
    }
  };
  
  const isLoading = isUploading || isConfirming;

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="max-w-2xl mx-auto"
    >
      <h1 className="text-4xl font-bold mb-8 bg-gradient-to-r from-primary-500 to-primary-600 bg-clip-text text-transparent">
        Start Your Campaign
      </h1>
      <form onSubmit={handleSubmit} className="card space-y-6">
        {/* Form inputs remain the same */}
        <div>
          <label className="block text-sm font-medium mb-2">Campaign Name</label>
          <input
            type="text" required
            className="w-full px-4 py-3 rounded-xl bg-white/5 border border-white/10"
            value={formData.name}
            onChange={(e) => setFormData({ ...formData, name: e.target.value })}
          />
        </div>
        <div>
          <label className="block text-sm font-medium mb-2">Description</label>
          <textarea
            required rows={4}
            className="w-full px-4 py-3 rounded-xl bg-white/5 border border-white/10"
            value={formData.description}
            onChange={(e) => setFormData({ ...formData, description: e.target.value })}
          />
        </div>
        <div>
          <label className="block text-sm font-medium mb-2">Image URL</label>
          <input
            type="url"
            className="w-full px-4 py-3 rounded-xl bg-white/5 border border-white/10"
            value={formData.imageUrl}
            onChange={(e) => setFormData({ ...formData, imageUrl: e.target.value })}
          />
        </div>
        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium mb-2">Target (ETH)</label>
            <input
              type="number" step="0.01" min="0.01" required
              className="w-full px-4 py-3 rounded-xl bg-white/5 border border-white/10"
              value={formData.target}
              onChange={(e) => setFormData({ ...formData, target: e.target.value })}
            />
          </div>
          <div>
            <label className="block text-sm font-medium mb-2">Min. Contribution (ETH)</label>
            <input
              type="number" step="0.001" min="0.001" required
              className="w-full px-4 py-3 rounded-xl bg-white/5 border border-white/10"
              value={formData.minimumContribution}
              onChange={(e) => setFormData({ ...formData, minimumContribution: e.target.value })}
            />
          </div>
        </div>
        <button
          type="submit"
          disabled={isLoading}
          className="w-full btn-primary disabled:opacity-50"
        >
          {isUploading ? 'Uploading to IPFS...' : isConfirming ? 'Confirming Transaction...' : 'Create Campaign'}
        </button>
      </form>
    </motion.div>
  );
}