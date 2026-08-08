import { useState } from 'react';
import { motion } from 'framer-motion';
import { formatEther } from 'viem';
import { useAccount } from 'wagmi';
import type { Campaign } from '../../types';
import ProgressBar from '../common/ProgressBar';
import FundModal from './FundModal';
import { shortenAddress } from '../../lib/utils';

interface CampaignDetailsProps {
  campaign: Campaign;
}

export default function CampaignDetails({ campaign }: CampaignDetailsProps) {
  const { isConnected } = useAccount();
  const [isModalOpen, setIsModalOpen] = useState(false);

  const progress = campaign.targetToAchieve > 0n
    ? Number((campaign.balance * 100n) / campaign.targetToAchieve)
    : 0;

  return (
    <>
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="max-w-4xl mx-auto"
      >
        <div className="grid md:grid-cols-2 gap-8 items-start">
          <motion.div
            className="aspect-video bg-gray-800 rounded-2xl shadow-lg overflow-hidden"
            layoutId={`campaign-image-${campaign.address}`}
          >
            <img
              src={campaign.image}
              alt={campaign.name}
              className="w-full h-full object-cover"
            />
          </motion.div>
          <div className="flex flex-col space-y-4">
            <h1 className="text-4xl font-bold bg-gradient-to-r from-primary-400 to-primary-600 bg-clip-text text-transparent">
              {campaign.name}
            </h1>
            <p className="text-gray-400 leading-relaxed">{campaign.description}</p>
            <div className="card !p-4 space-y-3">
              <ProgressBar progress={progress} />
              <div className="flex justify-between text-sm">
                <span className="text-gray-400">Raised</span>
                <span className="font-semibold text-primary-400">{formatEther(campaign.balance)} ETH</span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-gray-400">Goal</span>
                <span className="font-semibold">{formatEther(campaign.targetToAchieve)} ETH</span>
              </div>
            </div>
            <div className="grid grid-cols-2 gap-4 text-center">
                <div className="card !p-3">
                    <div className="text-2xl font-bold">{campaign.approversCount}</div>
                    <div className="text-sm text-gray-400">Contributors</div>
                </div>
                <div className="card !p-3">
                    <div className="text-2xl font-bold">{formatEther(campaign.minimumContribution)} ETH</div>
                    <div className="text-sm text-gray-400">Min. Contribution</div>
                </div>
            </div>
             <p className="text-xs text-gray-500 truncate text-center">
                Managed by: <span className="font-mono">{shortenAddress(campaign.manager)}</span>
            </p>
            {isConnected && (
              <button onClick={() => setIsModalOpen(true)} className="btn-primary w-full">
                Fund This Campaign
              </button>
            )}
          </div>
        </div>
      </motion.div>
      <FundModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        campaignAddress={campaign.address as `0x${string}`}
        minimumContribution={campaign.minimumContribution}
      />
    </>
  );
}
