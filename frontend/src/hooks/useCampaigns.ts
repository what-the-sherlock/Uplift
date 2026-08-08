import { useReadContract, useReadContracts, useBlockNumber, usePublicClient } from 'wagmi';
import { useState, useEffect } from 'react';
import type { Log } from 'viem';
import { CAMPAIGN_FACTORY_ABI, CAMPAIGN_ABI } from '../config/abi';
import type { Campaign, CampaignMetadata } from '../types';

const FACTORY_ADDRESS = import.meta.env.VITE_FACTORY_ADDRESS as `0x${string}`;
const FACTORY_BIRTH_BLOCK = BigInt(import.meta.env.VITE_FACTORY_BIRTH_BLOCK || '0');
// --- START OF FIX ---
// Use the dedicated gateway from the .env file, with a fallback to the public one.
const PINATA_GATEWAY = import.meta.env.VITE_PINATA_GATEWAY || 'gateway.pinata.cloud';
// --- END OF FIX ---

const ipfsCache = new Map<string, CampaignMetadata>();
type CampaignSummary = readonly [bigint, bigint, bigint, bigint, `0x${string}`, bigint];
type CampaignCreatedLog = Log & { args: { campaignAddress?: `0x${string}`, ipfsMetadataHash?: string } };

async function fetchIpfsData(ipfsHash: string): Promise<CampaignMetadata | null> {
  if (!ipfsHash) return null;
  if (ipfsCache.has(ipfsHash)) {
    return ipfsCache.get(ipfsHash)!;
  }
  try {
    // Construct the URL using the reliable dedicated gateway
    const response = await fetch(`https://${PINATA_GATEWAY}/ipfs/${ipfsHash}`);
    if (!response.ok) throw new Error(`Failed to fetch IPFS data for hash: ${ipfsHash}`);
    
    const data: CampaignMetadata = await response.json();

    if (data.image && data.image.startsWith('ipfs://')) {
      data.image = `https://${PINATA_GATEWAY}/ipfs/${data.image.split('ipfs://')[1]}`;
    } else if (data.image && !data.image.startsWith('https://')) {
       data.image = `https://${PINATA_GATEWAY}/ipfs/${data.image}`;
    }

    ipfsCache.set(ipfsHash, data);
    return data;
  } catch (error) {
    console.error(error);
    return null;
  }
}

/**
 * Hook for fetching all campaigns for the home page.
 */
export function useCampaigns() {
  const [campaigns, setCampaigns] = useState<Campaign[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const publicClient = usePublicClient();

  const { data: blockNumber } = useBlockNumber({ watch: true });
  const { data: campaignAddresses, refetch: refetchCampaignAddresses } = useReadContract({
    address: FACTORY_ADDRESS,
    abi: CAMPAIGN_FACTORY_ABI,
    functionName: 'getDeployedCampaigns',
  });

  useEffect(() => {
    refetchCampaignAddresses();
  }, [blockNumber, refetchCampaignAddresses]);

  const { data: onChainSummaries } = useReadContracts({
    contracts: campaignAddresses?.map(address => ({ address, abi: CAMPAIGN_ABI, functionName: 'getSummary' })),
    query: { enabled: !!campaignAddresses && campaignAddresses.length > 0 }
  });

  const [events, setEvents] = useState<CampaignCreatedLog[]>([]);
  useEffect(() => {
    async function getEvents() {
      if (!publicClient) return;
      try {
        const logs = await publicClient.getLogs({
          address: FACTORY_ADDRESS,
          event: { type: 'event', name: 'CampaignCreated', inputs: [{ name: 'campaignAddress', type: 'address', indexed: true }, { name: 'manager', type: 'address', indexed: true }, { name: 'ipfsMetadataHash', type: 'string' }] },
          fromBlock: FACTORY_BIRTH_BLOCK,
          toBlock: 'latest'
        });
        setEvents(logs as CampaignCreatedLog[]);
      } catch(e) { console.error("Could not fetch events", e)}
    }
    getEvents();
  }, [publicClient, blockNumber]);

  useEffect(() => {
    async function fetchAndCombine() {
      if (!campaignAddresses || campaignAddresses.length === 0) {
        setCampaigns([]);
        setIsLoading(false);
        return;
      }
      if (!onChainSummaries || !events) {
        setIsLoading(true);
        return;
      }

      setIsLoading(true);
      const ipfsHashes = new Map<string, string>();
      events.forEach(event => {
        if (event.args.campaignAddress && event.args.ipfsMetadataHash) {
          ipfsHashes.set(event.args.campaignAddress.toLowerCase(), event.args.ipfsMetadataHash);
        }
      });
      
      const combinedDataPromises = campaignAddresses.map(async (address, i) => {
        const summary = onChainSummaries[i];
        if (summary.status === 'success') {
          const onChainData = summary.result as CampaignSummary;
          const ipfsHash = ipfsHashes.get(address.toLowerCase());
          const metadata = await fetchIpfsData(ipfsHash || '');
          if (metadata) {
            return {
              address: address,
              minimumContribution: onChainData[0],
              balance: onChainData[1],
              requestsCount: Number(onChainData[2]),
              approversCount: Number(onChainData[3]),
              manager: onChainData[4],
              targetToAchieve: onChainData[5],
              ...metadata,
            };
          }
        }
        return null;
      });
      
      const combinedData = (await Promise.all(combinedDataPromises))
          .filter((c): c is Campaign => c !== null);
      
      setCampaigns(combinedData.reverse());
      setIsLoading(false);
    }

    fetchAndCombine();
  }, [campaignAddresses, onChainSummaries, events]);

  return { campaigns, isLoading };
}

/**
 * Hook for fetching details of a SINGLE campaign for the details page.
 */
export function useCampaignDetails(address: `0x${string}`) {
  const [campaign, setCampaign] = useState<Campaign | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const publicClient = usePublicClient();

  const { data: onChainResult, error: onChainError } = useReadContract({
    address,
    abi: CAMPAIGN_ABI,
    functionName: 'getSummary',
    query: { enabled: !!address }
  });

  useEffect(() => {
    async function getHistoricalIpfsHash() {
      if (!publicClient || !address || !onChainResult) return;
      try {
        const logs = await publicClient.getLogs({
          address: FACTORY_ADDRESS,
          event: { type: 'event', name: 'CampaignCreated', inputs: [{ name: 'campaignAddress', type: 'address', indexed: true }, { name: 'manager', type: 'address', indexed: true }, { name: 'ipfsMetadataHash', type: 'string' }] },
          args: { campaignAddress: address },
          fromBlock: FACTORY_BIRTH_BLOCK,
          toBlock: 'latest'
        });

        const event = logs[0] as CampaignCreatedLog | undefined;
        if (event?.args.ipfsMetadataHash) {
          const metadata = await fetchIpfsData(event.args.ipfsMetadataHash);
          if (metadata) {
            const onChainData = onChainResult as CampaignSummary;
            const combinedData: Campaign = {
              address: address,
              minimumContribution: onChainData[0],
              balance: onChainData[1],
              requestsCount: Number(onChainData[2]),
              approversCount: Number(onChainData[3]),
              manager: onChainData[4],
              targetToAchieve: onChainData[5],
              ...metadata,
            };
            setCampaign(combinedData);
          }
        }
      } catch (err) {
        console.error("Failed to fetch historical logs:", err);
      } finally {
        setIsLoading(false);
      }
    }
    
    if (onChainResult) {
      getHistoricalIpfsHash();
    }
    if(onChainError){
      console.error("On-chain read error:", onChainError);
      setIsLoading(false);
    }

  }, [address, publicClient, onChainResult, onChainError]);

  return { campaign, isLoading };
}

