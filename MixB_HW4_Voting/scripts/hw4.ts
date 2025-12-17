import hre from "hardhat";

async function main() {
  const connection = await hre.network.connect();
  const [deployer] = await connection.ethers.getSigners();

  const MyToken = await connection.ethers.getContractFactory("EVR");
  const token = await MyToken.deploy();

  await token.waitForDeployment();

  const votingContract = await connection.ethers.getContractFactory("Voting");
  const voting = await votingContract.deploy(token.target);
  await voting.waitForDeployment();

  console.log("Token deployed to:", token.target);
  console.log("Voting deployed to:", voting.target);
  console.log("Voting token from voting contract:", await voting.getVotingTokenAddress());
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
