// Off-chain data stored on IPFS
export interface CampaignMetadata {
  name: string;
  description: string;
  image: string;
}

// The combined, complete campaign object for use in the UI
export interface Campaign extends CampaignMetadata {
  address: `0x${string}`;
  minimumContribution: bigint;
  balance: bigint;
  requestsCount: number;
  approversCount: number;
  manager: `0x${string}`;
  targetToAchieve: bigint;
}

// The form data remains the same
export interface CampaignFormData {
  name: string;
  description: string;
  imageUrl: string;
  target: string;
  minimumContribution: string;
}

