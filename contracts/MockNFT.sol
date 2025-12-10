// SPDX-License-Identifier: MIT
pragma solidity ^0.8.23;

import "@openzeppelin/contracts/token/ERC721/ERC721.sol";
import "@openzeppelin/contracts/access/Ownable.sol";

/**
 * @title MockNFT
 * @dev Simple ERC-721 NFT contract for testing the blind auction
 */
contract MockNFT is ERC721, Ownable {
    uint256 private _tokenIds;

    constructor(address initialOwner) ERC721("MockNFT", "MNFT") Ownable(initialOwner) {}

    /**
     * @dev Mint a new NFT to the specified address
     */
    function mint(address to) public onlyOwner returns (uint256) {
        _tokenIds++;
        uint256 newTokenId = _tokenIds;
        _safeMint(to, newTokenId);
        return newTokenId;
    }

    /**
     * @dev Get the total number of minted tokens
     */
    function totalSupply() public view returns (uint256) {
        return _tokenIds;
    }
}

