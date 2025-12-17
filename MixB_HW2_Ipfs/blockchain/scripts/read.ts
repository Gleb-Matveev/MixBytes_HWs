import { network } from "hardhat";

const { ethers } = await network.connect();

async function main() {
  const [deployer] = await ethers.getSigners();
  const contractAddress = "0x5FbDB2315678afecb367f032d93F642f64180aa3";
  const abi = [
    "function getIpfsHash() view returns (string)"
  ];

  const contract = new ethers.Contract(contractAddress, abi, deployer);

  const ipfsHash = await contract.getIpfsHash();
  console.log("IPFS Hash:", ipfsHash);
}

main()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error(error);
    process.exit(1);
  });
