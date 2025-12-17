import { expect } from "chai";
import { network } from "hardhat";

const { ethers } = await network.connect();

import routerArtifact from "@uniswap/v2-periphery/build/UniswapV2Router02.json";
import pairArtifact from "@uniswap/v2-periphery/build/IUniswapV2Pair.json";
import factoryArtifact from "@uniswap/v2-core/build/UniswapV2Factory.json";
import IERC20 from "@openzeppelin/contracts/build/contracts/IERC20.json";

describe("Swap", function () {
  let swap: any;
  let wethToken: any;
  let wbtcToken: any;
  let impersonatedSigner_wbtc: any;
  let impersonatedSigner_weth: any;
  let deployer: any;
  let signer1: any;

  const weth = "0xC02aaA39b223FE8D0A0e5C4F27eAD9083C756Cc2";
  const wethWhale = "0x6B44ba0a126a2A1a8aa6cD1AdeeD002e141Bcd44";
  const wbtcWhale = "0x652356478073bA1D38b310850446d0A4C3Cad4BD";
  const UniswapV2Factory = "0x5C69bEe701ef814a2B6a3EDD4B1652CB9cc5aA6f";
  const UniswapV2Router = "0x7a250d5630B4cF539739dF2C5dAcb4c659F2488D";
  const wbtc = "0x2260FAC5E5542a773Aa44fBCfeDf7C193bc2C599";

  const amountIn = 10n * 10n ** 18n;
  const wethAmountIn = 10n * 10n ** 18n;
  const wbtcAmountIn = 10n * 10n ** 8n;

  beforeEach(async function () {
    [deployer, signer1] = await ethers.getSigners();
    swap = await ethers.deployContract("Swap");
    impersonatedSigner_weth = await ethers.getImpersonatedSigner(wethWhale);
    impersonatedSigner_wbtc = await ethers.getImpersonatedSigner(wbtcWhale);
    wethToken = await ethers.getContractAt(IERC20.abi, weth);
    wbtcToken = await ethers.getContractAt(IERC20.abi, wbtc);
    await wethToken.connect(impersonatedSigner_weth).transfer(deployer, amountIn);
    await wethToken.connect(impersonatedSigner_weth).transfer(signer1, 10n * 10n ** 18n);
    await wbtcToken.connect(impersonatedSigner_wbtc).transfer(signer1, 10n * 10n ** 8n);

    const factory = new ethers.Contract(
      UniswapV2Factory,
      factoryArtifact.abi,
      deployer
    );

    const routerInstance = await new ethers.Contract(
      UniswapV2Router,
      routerArtifact.abi,
      deployer
    );

    const approveTx = await wethToken
      .connect(signer1)
      .approve(routerInstance.target, ethers.parseUnits("10", 18));
    const approveTx2 = await wbtcToken
      .connect(signer1)
      .approve(routerInstance.target, ethers.parseUnits("10", 8));
    await approveTx.wait();
    await approveTx2.wait();

    const pairAddress = await factory.getPair(wbtc, weth);
    console.log("Pair address:", pairAddress);

    const pair = new ethers.Contract(
      pairAddress,
      pairArtifact.abi,
      deployer
    );
    let reserve = await pair.getReserves();
    console.log("Reserves:", reserve);

    const addLiqTx = await routerInstance
    .connect(signer1)
    .addLiquidity(
      weth,
      wbtc,
      ethers.parseUnits("10", 18),
      ethers.parseUnits("10", 8),
      0,
      0,
      signer1.address,
      Math.floor(Date.now() / 1000) + 60 * 10,
      { gasLimit: 5000000 }
    );
    await addLiqTx.wait();

    reserve = await pair.getReserves();
    console.log("Reserves:", reserve);
  });

  it("should swap via balance of user", async function () {
    const amountOutMin = 9n * 10n ** 18n;

    //console.log(await wethToken.balanceOf(deployer.address));
    await wethToken.connect(deployer).approve(swap, amountIn);

    await expect(swap.connect(deployer).swapMultiHopExactAmountIn(amountIn, amountOutMin)).to.emit(swap, "SwapExecuted");
  });

  it("should swap via flashloan and cover loss with user balance", async function () {
    await wethToken.connect(deployer).approve(swap, amountIn);
    await expect(swap.connect(deployer).flashSwap(9n * 10n ** 18n)).to.emit(swap, "SwapExecuted");
  });

  it("should swap via aave flashloan", async function () {
    await wethToken.connect(deployer).approve(swap, 1n * 10n ** 18n);
    await expect(swap.connect(deployer).swapWithAaveLoan(9n * 10n ** 18n)).to.emit(swap, "SwapExecuted");
  })
});
