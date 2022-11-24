// SPDX-License-Identifier: MIT
pragma solidity ^0.8.9;

import "@openzeppelin/contracts/token/ERC1155/ERC1155.sol";
import "@openzeppelin/contracts/token/ERC1155/extensions/ERC1155URIStorage.sol";
import "@openzeppelin/contracts/access/Ownable.sol";
import "@openzeppelin/contracts/utils/Counters.sol";

contract F_NFT is ERC1155, Ownable {
    using Counters for Counters.Counter;
    Counters.Counter public tokenIds;

    mapping(uint256 => uint256) public idToQuantity;

    constructor() ERC1155("") {}

    function mint(uint256 _amount, bytes memory _data) public onlyOwner {
        // TokenIds starts from 0
        uint256 newTokenId = tokenIds.current();
        _mint(msg.sender, newTokenId, _amount, _data);
        idToQuantity[newTokenId] = _amount;
        tokenIds.increment();
    }
}
