import { expect } from "chai";
import { network } from "hardhat";

const { ethers } = await network.connect();

describe("Voting", function () {
  let votingToken: any;
  let voting: any;

  beforeEach(async function () {
    const [deployer] = await ethers.getSigners();
    votingToken = await ethers.deployContract("EVR");
    voting = await ethers.deployContract("Voting", [votingToken.target]);
    await expect(await votingToken.connect(deployer).totalSupply()).to.equal(100 * 10 ** 6);
  });

  it("Should check that contracts are deployed succesfully", async function () {
    const counterAddress = votingToken.target;
    const votingAddress = voting.target;
    const votingTokenAddress = await voting.getVotingTokenAddress();
    
    console.log("Counter deployed to:", counterAddress);
    console.log("Voting deployed to:", votingAddress);
    expect(counterAddress).to.properAddress;
    expect(votingAddress).to.properAddress;
    expect(votingTokenAddress).to.equal(counterAddress);
  });

  it("Should allow creating a proposal and vote for it with event emitting", async function () {
    const [deployer, voter] = await ethers.getSigners();

    const hash = ethers.keccak256(ethers.toUtf8Bytes("my document"));
    const createProposal = await voting.connect(deployer).createProposal(hash);

    const receiptCreateProposal = await createProposal.wait();
    //console.log("Receipt:", receiptCreateProposal);
    const event = await receiptCreateProposal.logs;
    //console.log("Event:", event);
    const {proposalId, docHash} = event[0].args;

    await expect(voting.connect(deployer).vote(proposalId, true)).to.emit(voting, "Accepted").withArgs(proposalId);
  });

  it("Should allow creating a proposal and vote for it with event emitting (several users)", async function () {
    const [deployer, voter1, voter2, voter3] = await ethers.getSigners();
    const balance = await votingToken.balanceOf(deployer.address);
    console.log("Deployer balance:", balance);
    await votingToken.connect(deployer).transfer(voter1.address, 10 * 10 ** 6);
    await votingToken.connect(deployer).transfer(voter2.address, 20 * 10 ** 6);
    await votingToken.connect(deployer).transfer(voter3.address, 21 * 10 ** 6);

    const hash = ethers.keccak256(ethers.toUtf8Bytes("my document"));
    const createProposal = await voting.connect(deployer).createProposal(hash);

    const receiptCreateProposal = await createProposal.wait();
    const event = await receiptCreateProposal.logs;
    const {proposalId, docHash} = event[0].args;

    await expect(voting.connect(voter1).vote(proposalId, true)).to.not.emit(voting, "Accepted");
    await expect(voting.connect(voter2).vote(proposalId, true)).to.not.emit(voting, "Accepted");
    await expect(voting.connect(voter3).vote(proposalId, true)).to.emit(voting, "Accepted");
  });

  it("Should allow creating a proposal and vote against it with event emitting", async function () {
    const [deployer] = await ethers.getSigners();

    const hash = ethers.keccak256(ethers.toUtf8Bytes("my document"));
    const createProposal = await voting.connect(deployer).createProposal(hash);

    const receiptCreateProposal = await createProposal.wait();
    const event = await receiptCreateProposal.logs;
    const {proposalId, docHash} = event[0].args;

    await expect(voting.connect(deployer).vote(proposalId, false)).to.emit(voting, "Rejected").withArgs(proposalId);
  });

  it("Should allow creation of multiple sequentially proposals and reject those exceeding maximum", async function () {
    const [deployer, voter1, voter2, voter3] = await ethers.getSigners();

    const hash = ethers.keccak256(ethers.toUtf8Bytes("My doc"));
    const createProposal1 = await expect(voting.connect(voter1).createProposal(hash)).to.emit(voting, "ProposalCreated");
    const createProposal2 = await expect(voting.connect(voter2).createProposal(hash)).to.emit(voting, "ProposalCreated");
    const createProposal3 = await expect(voting.connect(voter3).createProposal(hash)).to.emit(voting, "ProposalCreated");
    const createProposal4 = await expect(voting.connect(deployer).createProposal(hash)).to.revertedWith("Max active proposals reached");
    await ethers.provider.send("evm_increaseTime", [3 * 24 * 60 * 60]);
    const createProposal5 = await expect(voting.connect(voter1).createProposal(hash)).to.emit(voting, "Discarded").and.to.emit(voting, "ProposalCreated");
  });

  it("Should allow to create proposals after some ended due to voting", async function () {
    const [deployer, voter1, voter2, voter3] = await ethers.getSigners();

    const hash = ethers.keccak256(ethers.toUtf8Bytes("My doc"));
    const createProposal1 = await expect(voting.connect(voter1).createProposal(hash)).to.emit(voting, "ProposalCreated");
    const createProposal2 = await expect(voting.connect(voter2).createProposal(hash)).to.emit(voting, "ProposalCreated");
    const createProposal3 = await expect(voting.connect(voter3).createProposal(hash)).to.emit(voting, "ProposalCreated");
    const createProposal4 = await expect(voting.connect(deployer).createProposal(hash)).to.revertedWith("Max active proposals reached");
    await expect(voting.connect(deployer).vote(0, true)).to.emit(voting, "Accepted");
    const createProposal5 = await expect(voting.connect(voter3).createProposal(hash)).to.emit(voting, "ProposalCreated");
  });

  //identical to "Should allow creation of multiple sequentially proposals and reject those exceeding maximum"
  it("Should check that proposals get discarded after ttl expires", async function () {
    const [deployer, voter1, voter2, voter3] = await ethers.getSigners();

    const hash = ethers.keccak256(ethers.toUtf8Bytes("My doc"));
    const createProposal1 = await expect(voting.connect(voter1).createProposal(hash)).to.emit(voting, "ProposalCreated");
    const createProposal2 = await expect(voting.connect(voter2).createProposal(hash)).to.emit(voting, "ProposalCreated");
    const createProposal3 = await expect(voting.connect(voter3).createProposal(hash)).to.emit(voting, "ProposalCreated");
    const createProposal4 = await expect(voting.connect(deployer).createProposal(hash)).to.revertedWith("Max active proposals reached");
    await ethers.provider.send("evm_increaseTime", [3 * 24 * 60 * 60]);
    const createProposal5 = await expect(voting.connect(voter1).createProposal(hash)).to.emit(voting, "Discarded").and.to.emit(voting, "ProposalCreated");
  });

  it("Should check that tokens do no freeze", async function () {
    const [deployer, voter1, voter2, voter3] = await ethers.getSigners();

    await votingToken.connect(deployer).transfer(voter1.address, 30 * 10 ** 6);
    await votingToken.connect(deployer).transfer(voter2.address, 21 * 10 ** 6);
    const voter1Balance = await votingToken.balanceOf(voter1.address);
    const voter2Balance = await votingToken.balanceOf(voter2.address);
    expect(voter1Balance).to.equal(30 * 10 ** 6);
    expect(voter2Balance).to.equal(21 * 10 ** 6);

    const hash = ethers.keccak256(ethers.toUtf8Bytes("My doc"));
    const createProposal1 = await expect(voting.connect(voter1).createProposal(hash)).to.emit(voting, "ProposalCreated");

    await voting.connect(voter1).vote(0, false);
    await expect(voting.connect(voter2).vote(0, false)).to.emit(voting, "Rejected");
  });

  it("Should check that the same tokens can't vote again after being transfered", async function () {

    const [deployer, voter1, voter2, voter3] = await ethers.getSigners();

    const hash = ethers.keccak256(ethers.toUtf8Bytes("My doc"));
    const createProposal1 = await expect(voting.connect(voter1).createProposal(hash)).to.emit(voting, "ProposalCreated");
    await votingToken.connect(deployer).transfer(voter1.address, 30 * 10 ** 6);
    await votingToken.connect(deployer).transfer(voter2.address, 21 * 10 ** 6);
    const voter1Balance = await votingToken.balanceOf(voter1.address);
    const voter2Balance = await votingToken.balanceOf(voter2.address);
    expect(voter1Balance).to.equal(30 * 10 ** 6);
    expect(voter2Balance).to.equal(21 * 10 ** 6);

    await expect(voting.connect(voter1).vote(0, false)).to.revertedWith("No voting power");
    //expect(await voting.connect(voter2).vote(0, false)).to.revertedWith("No voting power");
  });
});
