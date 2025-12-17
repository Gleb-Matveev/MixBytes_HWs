// SPDX-License-Identifier: MIT
pragma solidity ^0.8.28;

import { IERC20Voting } from "./IERC20Voting.sol";

contract Voting {
    IERC20Voting public votingToken;

    struct Proposal {
        uint256 id;
        bytes32 docHash;
        uint256 votesFor;
        uint256 votesAgainst;
        uint256 totalVotesPossible;
        uint256 ttl;
        uint256 blockCreated;
        bool isActive;
    }

    uint8 constant MAX_PROPOSALS = 3;
    uint8 proposalCount = 0;

    Proposal[3] public proposals;

    event ProposalCreated(uint8 proposalId, bytes32 docHash, uint256 totalVotesPossible);
    event Accepted(uint256 proposalId);
    event Rejected(uint256 proposalId);
    event Discarded(uint256 proposalId);

    constructor(address _votingToken) {
        votingToken = IERC20Voting(_votingToken);
    }

    function getVotingTokenAddress() public view returns (address) {
        return address(votingToken);
    }

    function getEvent() public {
        emit Accepted(0);
        emit Rejected(0);
    }

    function createProposal(bytes32 docHash) public {
        uint8 indexToInsert = 5;
        for (uint8 i = 0; i < MAX_PROPOSALS; i++) {
            if (proposals[i].isActive) {
                if (proposals[i].ttl < block.timestamp) {
                    proposalCount -= 1;
                    proposals[i].isActive = false;
                    indexToInsert = i;
                    emit Discarded(i);
                }
            } else if (indexToInsert == 5) {
                indexToInsert = i;
            }

        }
        require(proposalCount < MAX_PROPOSALS, "Max active proposals reached");
        require(indexToInsert != 5, "Unable to find slot for new proposal");

        proposals[indexToInsert] = Proposal({
            id: indexToInsert,
            docHash: docHash,
            votesFor: 0,
            votesAgainst: 0,
            ttl: block.timestamp + 3 days,
            totalVotesPossible: votingToken.totalSupplyAt(block.number),
            blockCreated: block.number,
            isActive: true
        });

        proposalCount += 1;
        emit ProposalCreated(indexToInsert, docHash, proposals[indexToInsert].totalVotesPossible);
    }

    // should it be possible to buy more tokens if some proposal was announced and the voter want to have more weight (checking on block of the proposal creation or in close future)?
    function vote(uint8 proposalId, bool support) public {
        require(proposals[proposalId].isActive, "Proposal is not active");

        uint256 voterBalance = votingToken.balanceOfAt(msg.sender, proposals[proposalId].blockCreated);
        require(voterBalance > 0, "No voting power");
        if (support) {
            proposals[proposalId].votesFor += voterBalance;
        } else {
            proposals[proposalId].votesAgainst += voterBalance;
        }
        if (proposals[proposalId].votesFor * 2 > proposals[proposalId].totalVotesPossible) {
            proposals[proposalId].isActive = false;
            proposalCount -= 1;
            emit Accepted(proposalId);
        } else if (proposals[proposalId].votesAgainst * 2 > proposals[proposalId].totalVotesPossible) {
            proposals[proposalId].isActive = false;
            proposalCount -= 1;
            emit Rejected(proposalId);
        }
    }

    function getProposal(uint256 proposalId) public view returns (Proposal memory) {
    }
}