const { expect } = require("chai");
const { ethers } = require("hardhat");

describe("BlindNFTAuction", function () {
  let mockNFT;
  let auction;
  let owner;
  let seller;
  let bidder1;
  let bidder2;
  let bidder3;

  beforeEach(async function () {
    [owner, seller, bidder1, bidder2, bidder3] = await ethers.getSigners();

    // Deploy MockNFT
    const MockNFT = await ethers.getContractFactory("MockNFT");
    mockNFT = await MockNFT.deploy(owner.address);
    await mockNFT.waitForDeployment();

    // Deploy BlindNFTAuction
    const BlindNFTAuction = await ethers.getContractFactory("BlindNFTAuction");
    auction = await BlindNFTAuction.deploy(owner.address);
    await auction.waitForDeployment();

    // Mint NFT to seller
    await mockNFT.mint(seller.address);
    await mockNFT.connect(seller).approve(await auction.getAddress(), 1);
  });

  describe("Auction Creation", function () {
    it("Should create an auction", async function () {
      const duration = 3600; // 1 hour
      const tx = await auction
        .connect(seller)
        .createAuction(await mockNFT.getAddress(), 1, duration);
      const receipt = await tx.wait();

      const auctionCreatedEvent = receipt.logs.find(
        (log) => log.topics[0] === ethers.id("AuctionCreated(uint256,address,uint256,address,uint256,uint256)")
      );

      expect(auctionCreatedEvent).to.not.be.undefined;

      const auctionData = await auction.getAuction(0);
      expect(auctionData.nftContract).to.equal(await mockNFT.getAddress());
      expect(auctionData.tokenId).to.equal(1);
      expect(auctionData.seller).to.equal(seller.address);
      expect(auctionData.ended).to.be.false;
    });

    it("Should transfer NFT to auction contract", async function () {
      await auction
        .connect(seller)
        .createAuction(await mockNFT.getAddress(), 1, 3600);
      
      expect(await mockNFT.ownerOf(1)).to.equal(await auction.getAddress());
    });

    it("Should revert if not the owner", async function () {
      await expect(
        auction
          .connect(bidder1)
          .createAuction(await mockNFT.getAddress(), 1, 3600)
      ).to.be.revertedWith("Not the owner");
    });
  });

  describe("Bidding", function () {
    beforeEach(async function () {
      await auction
        .connect(seller)
        .createAuction(await mockNFT.getAddress(), 1, 3600);
    });

    it("Should allow placing encrypted bids", async function () {
      const encryptedBid = ethers.toUtf8Bytes("encrypted_bid_1");
      const tx = await auction
        .connect(bidder1)
        .placeBid(0, encryptedBid, { value: ethers.parseEther("1") });
      
      const receipt = await tx.wait();
      const bidPlacedEvent = receipt.logs.find(
        (log) => log.topics[0] === ethers.id("BidPlaced(uint256,address,bytes,uint256)")
      );

      expect(bidPlacedEvent).to.not.be.undefined;

      const bid = await auction.getBid(0, bidder1.address);
      expect(bid.bidder).to.equal(bidder1.address);
      expect(bid.revealed).to.be.false;
    });

    it("Should prevent seller from bidding", async function () {
      const encryptedBid = ethers.toUtf8Bytes("encrypted_bid");
      await expect(
        auction.connect(seller).placeBid(0, encryptedBid)
      ).to.be.revertedWith("Seller cannot bid");
    });

    it("Should prevent duplicate bids", async function () {
      const encryptedBid = ethers.toUtf8Bytes("encrypted_bid");
      await auction.connect(bidder1).placeBid(0, encryptedBid);
      
      await expect(
        auction.connect(bidder1).placeBid(0, encryptedBid)
      ).to.be.revertedWith("Bid already placed");
    });
  });

  describe("Bid Revealing", function () {
    beforeEach(async function () {
      await auction
        .connect(seller)
        .createAuction(await mockNFT.getAddress(), 1, 3600);
      
      // Place bids
      const encryptedBid1 = ethers.toUtf8Bytes("encrypted_bid_1");
      const encryptedBid2 = ethers.toUtf8Bytes("encrypted_bid_2");
      const encryptedBid3 = ethers.toUtf8Bytes("encrypted_bid_3");

      await auction.connect(bidder1).placeBid(0, encryptedBid1, { value: ethers.parseEther("3") });
      await auction.connect(bidder2).placeBid(0, encryptedBid2, { value: ethers.parseEther("2") });
      await auction.connect(bidder3).placeBid(0, encryptedBid3, { value: ethers.parseEther("1") });

      // Fast forward time
      await ethers.provider.send("evm_increaseTime", [3600]);
      await ethers.provider.send("evm_mine", []);
    });

    it("Should reveal bids correctly", async function () {
      await auction.connect(bidder1).revealBid(0, ethers.parseEther("3"));
      await auction.connect(bidder2).revealBid(0, ethers.parseEther("2"));
      await auction.connect(bidder3).revealBid(0, ethers.parseEther("1"));

      const auctionData = await auction.getAuction(0);
      expect(auctionData.highestBidder).to.equal(bidder1.address);
      expect(auctionData.highestBid).to.equal(ethers.parseEther("3"));
      expect(auctionData.secondHighestBidder).to.equal(bidder2.address);
      expect(auctionData.secondHighestBid).to.equal(ethers.parseEther("2"));
    });

    it("Should prevent revealing before auction ends", async function () {
      // Create a new auction that hasn't ended yet
      await mockNFT.mint(seller.address);
      await mockNFT.connect(seller).approve(await auction.getAddress(), 2);
      await auction.connect(seller).createAuction(await mockNFT.getAddress(), 2, 3600);
      
      const encryptedBid = ethers.toUtf8Bytes("encrypted_bid_new");
      await auction.connect(bidder1).placeBid(1, encryptedBid, { value: ethers.parseEther("1") });

      await expect(
        auction.connect(bidder1).revealBid(1, ethers.parseEther("1"))
      ).to.be.revertedWith("Auction not ended");
    });
  });

  describe("Auction Ending", function () {
    beforeEach(async function () {
      await auction
        .connect(seller)
        .createAuction(await mockNFT.getAddress(), 1, 3600);
      
      const encryptedBid1 = ethers.toUtf8Bytes("encrypted_bid_1");
      const encryptedBid2 = ethers.toUtf8Bytes("encrypted_bid_2");
      const encryptedBid3 = ethers.toUtf8Bytes("encrypted_bid_3");

      await auction.connect(bidder1).placeBid(0, encryptedBid1, { value: ethers.parseEther("3") });
      await auction.connect(bidder2).placeBid(0, encryptedBid2, { value: ethers.parseEther("2") });
      await auction.connect(bidder3).placeBid(0, encryptedBid3, { value: ethers.parseEther("1") });

      await ethers.provider.send("evm_increaseTime", [3600]);
      await ethers.provider.send("evm_mine", []);

      await auction.connect(bidder1).revealBid(0, ethers.parseEther("3"));
      await auction.connect(bidder2).revealBid(0, ethers.parseEther("2"));
      await auction.connect(bidder3).revealBid(0, ethers.parseEther("1"));
    });

    it("Should end auction and transfer NFT to winner", async function () {
      await auction.endAuction(0);

      const auctionData = await auction.getAuction(0);
      expect(auctionData.ended).to.be.true;
      expect(await mockNFT.ownerOf(1)).to.equal(bidder1.address);
    });

    it("Should implement Vickrey auction (winner pays second-highest)", async function () {
      const sellerBalanceBefore = await ethers.provider.getBalance(seller.address);
      const bidder1BalanceBefore = await ethers.provider.getBalance(bidder1.address);

      const tx = await auction.endAuction(0);
      const receipt = await tx.wait();
      const gasUsed = receipt.gasUsed * receipt.gasPrice;

      const sellerBalanceAfter = await ethers.provider.getBalance(seller.address);
      const bidder1BalanceAfter = await ethers.provider.getBalance(bidder1.address);

      // Seller should receive second-highest bid (2 ETH)
      expect(sellerBalanceAfter - sellerBalanceBefore).to.equal(ethers.parseEther("2"));

      // Bidder1 placed 3 ETH, should pay 2 ETH (second-highest), so should get 1 ETH refund
      // But they also paid gas, so: balance change = refund - gas
      // refund = balance change + gas
      const bidder1BalanceChange = bidder1BalanceAfter - bidder1BalanceBefore;
      const refundReceived = bidder1BalanceChange + gasUsed;
      expect(refundReceived).to.be.closeTo(
        ethers.parseEther("1"),
        ethers.parseEther("0.1") // Larger tolerance for gas variations
      );
    });

    it("Should refund losing bidders", async function () {
      const bidder2BalanceBefore = await ethers.provider.getBalance(bidder2.address);
      const bidder3BalanceBefore = await ethers.provider.getBalance(bidder3.address);

      await auction.endAuction(0);

      const bidder2BalanceAfter = await ethers.provider.getBalance(bidder2.address);
      const bidder3BalanceAfter = await ethers.provider.getBalance(bidder3.address);

      // Both should get their bids back
      expect(bidder2BalanceAfter).to.be.gt(bidder2BalanceBefore);
      expect(bidder3BalanceAfter).to.be.gt(bidder3BalanceBefore);
    });

    it("Should return NFT to seller if no bids", async function () {
      // Create new auction
      await mockNFT.mint(seller.address);
      await mockNFT.connect(seller).approve(await auction.getAddress(), 2);
      await auction.connect(seller).createAuction(await mockNFT.getAddress(), 2, 3600);

      await ethers.provider.send("evm_increaseTime", [3600]);
      await ethers.provider.send("evm_mine", []);

      await auction.endAuction(1);

      expect(await mockNFT.ownerOf(2)).to.equal(seller.address);
    });
  });
});

