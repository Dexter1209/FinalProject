// SPDX-License-Identifier: MIT
pragma solidity ^0.8.28;

import "@openzeppelin/contracts/token/ERC721/extensions/ERC721URIStorage.sol";
import "@openzeppelin/contracts/token/ERC721/extensions/ERC721Enumerable.sol";
import "@openzeppelin/contracts/access/Ownable.sol";

contract BookNFT is ERC721URIStorage, ERC721Enumerable, Ownable {
    uint256 public nextTokenId;
    
    mapping(uint256 => uint256) public tokenPrices;

    event BookMinted(uint256 indexed tokenId, address indexed author, string metadataURI, uint256 price);
    event BookSold(uint256 indexed tokenId, address indexed seller, address indexed buyer, uint256 price);
    event BookListed(uint256 indexed tokenId, uint256 price);

    constructor() ERC721("BookNFT", "BOOK") Ownable(msg.sender) {}

    function mintBook(address author, string memory metadataURI) external {
        uint tokenId = nextTokenId;
        _safeMint(author, tokenId);
        _setTokenURI(tokenId, metadataURI);
        
        tokenPrices[tokenId] = 0; 

        nextTokenId++;
    }

    function listBook(uint256 tokenId, uint256 price) external {
        require(ownerOf(tokenId) == msg.sender, "Not the owner");
        tokenPrices[tokenId] = price;
    }

    function buyBook(uint256 tokenId) external payable {
        uint256 price = tokenPrices[tokenId];
        require(price > 0, "Book not for sale");
        require(msg.value >= price, "Insufficient funds");

        address seller = ownerOf(tokenId);

        tokenPrices[tokenId] = 0;
        _transfer(seller, msg.sender, tokenId);
        payable(seller).transfer(msg.value);

        emit BookSold(tokenId, seller, msg.sender, price);
    }

    function _update(address to, uint256 tokenId, address auth) internal override(ERC721, ERC721Enumerable) returns (address) {
        return super._update(to, tokenId, auth);
    }

    function _increaseBalance(address account, uint128 value) internal override(ERC721, ERC721Enumerable) {
        super._increaseBalance(account, value);
    }

    function tokenURI(uint256 tokenId) public view override(ERC721, ERC721URIStorage) returns (string memory) {
        return super.tokenURI(tokenId);
    }

    function supportsInterface(bytes4 interfaceId) public view override(ERC721Enumerable, ERC721URIStorage) returns (bool) {
        return super.supportsInterface(interfaceId);
    }
}