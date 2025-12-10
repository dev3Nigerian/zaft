// SPDX-License-Identifier: MIT
pragma solidity ^0.8.23;

import "@openzeppelin/contracts/token/ERC721/IERC721.sol";
import "@openzeppelin/contracts/token/ERC721/utils/ERC721Holder.sol";
import "@openzeppelin/contracts/access/Ownable.sol";
import "@openzeppelin/contracts/utils/ReentrancyGuard.sol";

/**
 * @title BlindNFTAuction
 * @dev Blind auction contract using FHEVM for encrypted bids
 * Implements Vickrey (second-price) auction mechanism
 * 
 * Note: This contract is designed to work with FHEVM. In a real deployment,
 * you would use FHE operations from the FHEVM library. This version uses
 * a simplified approach that demonstrates the concept.
 * 
 * For production FHEVM integration, refer to:
 * - Zama Documentation: https://docs.zama.org/homepage/
 * - ZAMA_INTEGRATION.md in the project root
 */
contract BlindNFTAuction is ERC721Holder, Ownable, ReentrancyGuard {
    struct Auction {
        address nftContract;
        uint256 tokenId;
        address seller;
        uint256 startTime;
        uint256 endTime;
        bool ended;
        address highestBidder;
        address secondHighestBidder;
        uint256 highestBid;
        uint256 secondHighestBid;
    }

    struct EncryptedBid {
        bytes encryptedAmount; // FHE encrypted bid amount
        address bidder;
        uint256 timestamp;
        bool revealed;
        uint256 revealedAmount; // Only set after reveal
    }

    mapping(uint256 => Auction) public auctions;
    mapping(uint256 => mapping(address => EncryptedBid)) public bids; // auctionId => bidder => bid
    mapping(uint256 => address[]) public bidders; // auctionId => list of bidders
    mapping(uint256 => bool) public auctionExists;

    uint256 public auctionCounter;
    uint256 public constant MIN_BID_INCREMENT = 0.001 ether;

    event AuctionCreated(
        uint256 indexed auctionId,
        address indexed nftContract,
        uint256 indexed tokenId,
        address seller,
        uint256 startTime,
        uint256 endTime
    );

    event BidPlaced(
        uint256 indexed auctionId,
        address indexed bidder,
        bytes encryptedAmount,
        uint256 timestamp
    );

    event BidRevealed(
        uint256 indexed auctionId,
        address indexed bidder,
        uint256 amount
    );

    event AuctionEnded(
        uint256 indexed auctionId,
        address indexed winner,
        uint256 winningBid,
        uint256 secondHighestBid
    );

    event NFTClaimed(uint256 indexed auctionId, address indexed winner);

    constructor(address initialOwner) Ownable(initialOwner) {}

    /**
     * @dev Create a new blind auction for an NFT
     * @param nftContract Address of the ERC-721 contract
     * @param tokenId Token ID to auction
     * @param duration Duration of the auction in seconds
     */
    function createAuction(
        address nftContract,
        uint256 tokenId,
        uint256 duration
    ) external returns (uint256) {
        require(duration > 0, "Duration must be greater than 0");
        
        IERC721 nft = IERC721(nftContract);
        require(nft.ownerOf(tokenId) == msg.sender, "Not the owner");
        require(
            nft.getApproved(tokenId) == address(this) ||
                nft.isApprovedForAll(msg.sender, address(this)),
            "Contract not approved"
        );

        nft.safeTransferFrom(msg.sender, address(this), tokenId);

        uint256 auctionId = auctionCounter++;
        uint256 startTime = block.timestamp;
        uint256 endTime = startTime + duration;

        auctions[auctionId] = Auction({
            nftContract: nftContract,
            tokenId: tokenId,
            seller: msg.sender,
            startTime: startTime,
            endTime: endTime,
            ended: false,
            highestBidder: address(0),
            secondHighestBidder: address(0),
            highestBid: 0,
            secondHighestBid: 0
        });

        auctionExists[auctionId] = true;

        emit AuctionCreated(auctionId, nftContract, tokenId, msg.sender, startTime, endTime);

        return auctionId;
    }

    /**
     * @dev Place an encrypted bid on an auction
     * @param auctionId The auction ID
     * @param encryptedAmount FHE encrypted bid amount (bytes representation)
     * 
     * Note: In a real FHEVM implementation, this would use FHE operations.
     * For this demo, we store the encrypted bytes and handle decryption/reveal separately.
     */
    function placeBid(
        uint256 auctionId,
        bytes calldata encryptedAmount
    ) external payable {
        require(auctionExists[auctionId], "Auction does not exist");
        Auction storage auction = auctions[auctionId];
        require(block.timestamp >= auction.startTime, "Auction not started");
        require(block.timestamp < auction.endTime, "Auction ended");
        require(msg.sender != auction.seller, "Seller cannot bid");

        // Check if bidder already placed a bid
        require(bids[auctionId][msg.sender].bidder == address(0), "Bid already placed");

        // Store encrypted bid
        bids[auctionId][msg.sender] = EncryptedBid({
            encryptedAmount: encryptedAmount,
            bidder: msg.sender,
            timestamp: block.timestamp,
            revealed: false,
            revealedAmount: 0
        });

        bidders[auctionId].push(msg.sender);

        emit BidPlaced(auctionId, msg.sender, encryptedAmount, block.timestamp);
    }

    /**
     * @dev Reveal a bid after the auction ends
     * @param auctionId The auction ID
     * @param amount The actual bid amount (must match encrypted bid)
     * 
     * Note: In a real FHEVM implementation, this would decrypt the FHE value
     * and verify it matches the revealed amount.
     */
    function revealBid(
        uint256 auctionId,
        uint256 amount
    ) external nonReentrant {
        require(auctionExists[auctionId], "Auction does not exist");
        Auction storage auction = auctions[auctionId];
        require(block.timestamp >= auction.endTime, "Auction not ended");
        require(!auction.ended, "Auction already ended");

        EncryptedBid storage bid = bids[auctionId][msg.sender];
        require(bid.bidder == msg.sender, "No bid placed");
        require(!bid.revealed, "Bid already revealed");
        require(amount >= MIN_BID_INCREMENT, "Bid too low");

        // In a real FHEVM implementation, you would:
        // 1. Decrypt the encryptedAmount using FHE operations
        // 2. Verify the decrypted value matches the revealed amount
        // 3. Use FHE comparison operations to find highest/second-highest
        
        bid.revealed = true;
        bid.revealedAmount = amount;

        // Update highest and second-highest bids
        if (amount > auction.highestBid) {
            auction.secondHighestBid = auction.highestBid;
            auction.secondHighestBidder = auction.highestBidder;
            auction.highestBid = amount;
            auction.highestBidder = msg.sender;
        } else if (amount > auction.secondHighestBid) {
            auction.secondHighestBid = amount;
            auction.secondHighestBidder = msg.sender;
        }

        emit BidRevealed(auctionId, msg.sender, amount);
    }

    /**
     * @dev End the auction and determine winner (Vickrey auction)
     * @param auctionId The auction ID
     */
    function endAuction(uint256 auctionId) external nonReentrant {
        require(auctionExists[auctionId], "Auction does not exist");
        Auction storage auction = auctions[auctionId];
        require(block.timestamp >= auction.endTime, "Auction not ended");
        require(!auction.ended, "Auction already ended");

        // Check that all bids are revealed
        // In production, you might want to allow partial reveals
        address[] memory auctionBidders = bidders[auctionId];
        for (uint256 i = 0; i < auctionBidders.length; i++) {
            require(
                bids[auctionId][auctionBidders[i]].revealed,
                "Not all bids revealed"
            );
        }

        auction.ended = true;

        // Vickrey auction: winner pays second-highest bid
        uint256 winningPrice = auction.secondHighestBid > 0
            ? auction.secondHighestBid
            : auction.highestBid;

        if (auction.highestBidder != address(0)) {
            // Transfer NFT to winner
            IERC721(auction.nftContract).safeTransferFrom(
                address(this),
                auction.highestBidder,
                auction.tokenId
            );

            // Refund excess payment (if any)
            if (auction.highestBid > winningPrice) {
                payable(auction.highestBidder).transfer(
                    auction.highestBid - winningPrice
                );
            }

            // Transfer payment to seller
            if (winningPrice > 0) {
                payable(auction.seller).transfer(winningPrice);
            }
        } else {
            // No bids, return NFT to seller
            IERC721(auction.nftContract).safeTransferFrom(
                address(this),
                auction.seller,
                auction.tokenId
            );
        }

        // Refund other bidders
        for (uint256 i = 0; i < auctionBidders.length; i++) {
            address bidder = auctionBidders[i];
            if (bidder != auction.highestBidder && bids[auctionId][bidder].revealedAmount > 0) {
                payable(bidder).transfer(bids[auctionId][bidder].revealedAmount);
            }
        }

        emit AuctionEnded(
            auctionId,
            auction.highestBidder,
            auction.highestBid,
            auction.secondHighestBid
        );
    }

    /**
     * @dev Get auction details
     */
    function getAuction(uint256 auctionId)
        external
        view
        returns (Auction memory)
    {
        require(auctionExists[auctionId], "Auction does not exist");
        return auctions[auctionId];
    }

    /**
     * @dev Get bidder's encrypted bid
     */
    function getBid(uint256 auctionId, address bidder)
        external
        view
        returns (EncryptedBid memory)
    {
        return bids[auctionId][bidder];
    }

    /**
     * @dev Get all bidders for an auction
     */
    function getBidders(uint256 auctionId)
        external
        view
        returns (address[] memory)
    {
        return bidders[auctionId];
    }

    /**
     * @dev Emergency function to return NFT if auction fails
     */
    function emergencyReturn(uint256 auctionId) external onlyOwner {
        require(auctionExists[auctionId], "Auction does not exist");
        Auction storage auction = auctions[auctionId];
        require(block.timestamp > auction.endTime + 30 days, "Too early");
        require(!auction.ended, "Auction already ended");

        IERC721(auction.nftContract).safeTransferFrom(
            address(this),
            auction.seller,
            auction.tokenId
        );
    }
}

