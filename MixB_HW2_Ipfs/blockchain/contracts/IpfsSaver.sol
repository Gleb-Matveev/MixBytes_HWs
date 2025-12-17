// SPDX-License-Identifier: MIT
pragma solidity ^0.8.28;

contract IpfsSaver {
    bytes private ipfsHash;

    function saveIpfsHash(bytes memory _ipfsHashe) public {
        ipfsHash = _ipfsHashe;
    }

    function getIpfsHash() public view returns (bytes memory) {
        return ipfsHash;
    }
}