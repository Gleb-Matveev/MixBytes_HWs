import { expect } from "chai";
import { network } from "hardhat";

const { ethers } = await network.connect();

describe("Counter", function () {
  it("Should output Hello bro on function", async function () {
    const counter = await ethers.deployContract("IpfsSaver");

    await expect(await counter.getIpfsHash()).to.equal("Hello bro!");
  });

  it("Should output several written values on function", async function () {
    const counter = await ethers.deployContract("IpfsSaver");

    await expect(await counter.getIpfsHash()).to.equal("Hello bro!");

    await counter.saveIpfsHash("HAHAHA");

    await expect(await counter.getIpfsHash()).to.equal("HAHAHA");


    await counter.saveIpfsHash("Nice");
    
    let hash = await counter.getIpfsHash();
    await expect(hash).to.equal("Nice");
    console.log("Final hash:", hash);
  });
});
