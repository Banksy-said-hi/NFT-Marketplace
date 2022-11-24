// SPDX-License-Identifier: MIT
pragma solidity ^0.8.9;

import "@openzeppelin/contracts/token/ERC1155/ERC1155.sol";
import "@openzeppelin/contracts/token/ERC1155/extensions/ERC1155URIStorage.sol";
import "@openzeppelin/contracts/access/Ownable.sol";
import "@openzeppelin/contracts/utils/Counters.sol";

contract F_NFT is ERC1155, Ownable {
    using Counters for Counters.Counter;
    Counters.Counter public tokenIds;

    constructor() ERC1155("") {}

    function mint(uint256 amount, bytes memory data) public onlyOwner {
        uint256 newItemId = tokenIds.current();
        _mint(msg.sender, newItemId, amount, data);
        tokenIds.increment();
    }

    // function mintBatch(
    //     address to,
    //     uint256[] memory ids,
    //     uint256[] memory amounts,
    //     bytes memory data
    // ) public onlyOwner {
    //     _mintBatch(to, ids, amounts, data);
    // }
}
