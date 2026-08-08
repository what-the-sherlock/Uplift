import { useCampaignDetails } from '../../hooks/useCampaigns';
import CampaignCard from './CampaignCard';
import LoadingSpinner from '../common/LoadingSpinner';

/**
 * A helper component to fetch details for a single campaign and render it.
 * This is used within the CampaignList component.
 */
function CampaignWithDetails({ address, index }: { address: `0x${string}`; index: number }) {
  const { campaign, isLoading } = useCampaignDetails(address);

  if (isLoading || !campaign) {
    // Render a placeholder or a spinner for each card while loading
    return (
      <div className="card flex items-center justify-center aspect-video">
        <LoadingSpinner />
      </div>
    );
  }

  return <CampaignCard campaign={campaign} index={index} />;
}


/**
 * Renders a grid of campaigns.
 * @param campaigns An array of campaign smart contract addresses.
 */
export default function CampaignList({ campaigns }: { campaigns: readonly `0x${string}`[] }) {
  if (campaigns.length === 0) {
    return (
      <div className="card text-center py-12">
        <p className="text-gray-400">No active campaigns found.</p>
      </div>
    );
  }
  
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
      {campaigns.map((address, index) => (
        <CampaignWithDetails
          key={address}
          address={address}
          index={index}
        />
      ))}
    </div>
  );
}