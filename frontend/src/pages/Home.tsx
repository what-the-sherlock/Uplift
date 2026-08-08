import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';
import { useCampaigns } from '../hooks/useCampaigns';
import CampaignCard from '../components/campaign/CampaignCard';
import LoadingSpinner from '../components/common/LoadingSpinner';
import type { Campaign } from '../types';

export default function Home() {
  const { campaigns, isLoading } = useCampaigns();

  return (
    <div className="space-y-8">
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        className="text-center py-12"
      >
        <h1 className="text-5xl font-bold mb-4 bg-gradient-to-r from-primary-400 to-primary-600 bg-clip-text text-transparent">
          Fund the Future
        </h1>
        <p className="text-xl text-gray-400 mb-8">
          Discover and support innovative campaigns on the decentralized web.
        </p>
        <Link to="/create" className="btn-primary inline-block">
          Start Your Campaign
        </Link>
      </motion.div>

      <div>
        <h2 className="text-3xl font-bold mb-6">Active Campaigns</h2>
        {isLoading ? (
          <LoadingSpinner />
        ) : campaigns.length === 0 ? (
          <div className="card text-center py-12">
            <p className="text-gray-400 mb-4">No campaigns have been created yet.</p>
            <Link to="/create" className="btn-secondary inline-block">
              Be the first to create one!
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {campaigns.map((campaign: Campaign, index: number) => (
              <CampaignCard
                key={campaign.address}
                campaign={campaign}
                index={index}
              />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
