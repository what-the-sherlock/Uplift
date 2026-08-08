// SPDX-License-Identifier: MIT
pragma solidity ^0.8.18;

import "@openzeppelin/contracts/proxy/Clones.sol";
import "@openzeppelin/contracts/proxy/utils/Initializable.sol";
import "@openzeppelin/contracts/security/Pausable.sol";
import "@openzeppelin/contracts/access/Ownable.sol";

contract CampaignFactory is Ownable {
    address[] public deployedCampaigns;
    address public immutable campaignImplementation;

    event CampaignCreated(
        address indexed campaignAddress,
        address indexed manager,
        string ipfsMetadataHash // We only store the hash
    );

    constructor(address _campaignImplementation) {
        campaignImplementation = _campaignImplementation;
    }

    function createCampaign(
        uint256 minimum,
        uint256 target,
        string memory ipfsMetadataHash
    ) public {
        require(minimum > 0, "Minimum contribution must be > 0");
        
        address newCampaignAddress = Clones.clone(campaignImplementation);
        Campaign(payable(newCampaignAddress)).initialize(minimum, msg.sender, target);

        deployedCampaigns.push(newCampaignAddress);
        emit CampaignCreated(newCampaignAddress, msg.sender, ipfsMetadataHash);
    }
    
    function getDeployedCampaigns() public view returns (address[] memory) {
        return deployedCampaigns;
    }
}

// Inherits from Pausable to allow emergency stops
contract Campaign is Initializable, Pausable {
    struct Request {
        string description;
        uint256 value;
        address payable recipient;
        bool complete;
        uint256 approvalCount;
    }

    Request[] public requests;
    address public manager;
    uint256 public minimumContribution;
    uint256 public targetToAchieve;
    mapping(address => bool) public approvers;
    uint256 public approversCount;
    mapping(uint256 => mapping(address => bool)) public approvals;

    modifier restricted() {
        require(msg.sender == manager, "Only manager can perform this action");
        _;
    }

    function initialize(uint256 minimum, address creator, uint256 target) public initializer {
        manager = creator;
        minimumContribution = minimum;
        targetToAchieve = target;
    }
    
    // Users can only contribute when the contract is not paused
    function contribute() public payable whenNotPaused {
        require(msg.value >= minimumContribution, "Contribution is below the minimum");
        if (!approvers[msg.sender]) {
            approvers[msg.sender] = true;
            approversCount++;
        }
    }

    // Manager can pause/unpause contributions
    function pause() public restricted {
        _pause();
    }

    function unpause() public restricted {
        _unpause();
    }

    function createRequest(string memory description, uint256 value, address payable recipient) public restricted {
        requests.push(Request(description, value, recipient, false, 0));
    }

    function approveRequest(uint256 index) public whenNotPaused {
        Request storage request = requests[index];
        require(approvers[msg.sender], "You must be a contributor to approve");
        require(!approvals[index][msg.sender], "You have already approved this request");

        approvals[index][msg.sender] = true;
        request.approvalCount++;
    }

    function finalizeRequest(uint256 index) public restricted {
        Request storage request = requests[index];
        require(!request.complete, "This request has already been finalized");
        require(request.approvalCount > (approversCount / 2), "Request does not have enough approvals");
        
        request.complete = true; // Checks-Effects-Interactions pattern
        (bool sent, ) = request.recipient.call{value: request.value}("");
        require(sent, "Failed to send Ether to recipient");
    }

    function getSummary() public view returns (
        uint256, uint256, uint256, uint256, address, uint256
    ) {
        return (
            minimumContribution,
            address(this).balance,
            requests.length,
            approversCount,
            manager,
            targetToAchieve
        );
    }
}