import { useParams } from 'react-router-dom';
import { useCampaignDetails } from '../hooks/useCampaigns';
import LoadingSpinner from '../components/common/LoadingSpinner';
import CampaignDetails from '../components/campaign/CampaignDetails';

export default function CampaignDetailsPage() {
  const { address } = useParams<{ address: string }>();
  const { campaign, isLoading } = useCampaignDetails(address as `0x${string}`);

  if (isLoading) {
    return <LoadingSpinner />;
  }

  if (!campaign) {
    return (
      <div className="text-center py-12">
        <h2 className="text-2xl font-bold">Campaign not found</h2>
        <p className="text-gray-400">The requested campaign could not be found.</p>
      </div>
    );
  }

  return <CampaignDetails campaign={campaign} />;
}