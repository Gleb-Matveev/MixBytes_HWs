import hre from "hardhat";
import factoryArtifact from "@uniswap/v2-core/build/UniswapV2Factory.json";
import pairArtifact from "@uniswap/v2-periphery/build/IUniswapV2Pair.json";
import IERC20Metadata from "@openzeppelin/contracts/build/contracts/IERC20Metadata.json";

const UniswapV2Factory = "0x5C69bEe701ef814a2B6a3EDD4B1652CB9cc5aA6f";
const tokenA = "0xC02aaA39b223FE8D0A0e5C4F27eAD9083C756Cc2";
const tokenB = "0x0feE4CA81c7982eACCc655A7CAbE3cF05C3b8db9";

//WETH = 0xC02aaA39b223FE8D0A0e5C4F27eAD9083C756Cc2;
//LINK = 0x514910771AF9Ca656af840dff83E8264EcF986CA;
//USDT = 0xdAC17F958D2ee523a2206206994597C13D831ec7;
//USDC = 0xA0b86991c6218b36c1d19D4a2e9Eb0cE3606eB48;
//DAI  = 0x6B175474E89094C44Da98b954EedeAC495271d0F;

const connection = await hre.network.connect();
const [deployer, luckyGuy] = await connection.ethers.getSigners();

const factory = new connection.ethers.Contract(
  UniswapV2Factory,
  factoryArtifact.abi,
  deployer
);
let pairAddress = await factory.getPair(tokenA, tokenB);
const tokenAContract = new connection.ethers.Contract(
  tokenA,
  IERC20Metadata.abi,
  deployer
);
const tokenBContract = new connection.ethers.Contract(
  tokenB,
  IERC20Metadata.abi,
  deployer
);

let decimalsA = await tokenAContract.decimals();
let decimalsB = await tokenBContract.decimals();

const pair = new connection.ethers.Contract(pairAddress, pairArtifact.abi, deployer);
const [reserve0, reserve1] = await pair.getReserves();
const token0 = await pair.token0();
const token1 = await pair.token1();

if (token0 != tokenA)
{
    const tmp = decimalsA;
    decimalsA = decimalsB;
    decimalsB = tmp;
}

console.log(`${token0} Reserve0: ${reserve0 / 10n ** decimalsA}`);
console.log(`${token1} Reserve1: ${reserve1 / 10n ** decimalsB}`);