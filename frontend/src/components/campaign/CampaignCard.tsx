import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { formatEther } from 'viem';
import type { Campaign } from '../../types';
import ProgressBar from '../common/ProgressBar';

interface CampaignCardProps {
  campaign: Campaign;
  index: number;
}

export default function CampaignCard({ campaign, index }: CampaignCardProps) {
  // Calculate progress safely, preventing division by zero
  const progress = campaign.targetToAchieve > 0n
    ? Number((campaign.balance * 100n) / campaign.targetToAchieve)
    : 0;

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.1 }}
      className="card hover:shadow-2xl group"
    >
      <Link to={`/campaign/${campaign.address}`}>
        <div className="aspect-video bg-gray-800 rounded-xl mb-4 overflow-hidden">
          {campaign.image ? (
            <img
              src={campaign.image}
              alt={campaign.name}
              className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
            />
          ) : (
            <div className="w-full h-full flex items-center justify-center text-gray-500">
              No Image Provided
            </div>
          )}
        </div>
        
        <h3 className="text-xl font-bold mb-2 truncate group-hover:text-primary-400 transition-colors">
          {campaign.name || 'Untitled Campaign'}
        </h3>
        
        <p className="text-gray-400 mb-4 line-clamp-2 h-12">
          {campaign.description || 'No description available.'}
        </p>

        <div className="space-y-3 pt-4 border-t border-white/10">
          <ProgressBar progress={progress} />
          <div className="flex justify-between text-sm">
            <span className="text-gray-400">Raised</span>
            <span className="font-semibold text-primary-400">
              {formatEther(campaign.balance)} ETH
            </span>
          </div>
          <div className="flex justify-between text-sm">
            <span className="text-gray-400">Goal</span>
            <span className="font-semibold">
              {formatEther(campaign.targetToAchieve)} ETH
            </span>
          </div>
        </div>
      </Link>
    </motion.div>
  );
}
