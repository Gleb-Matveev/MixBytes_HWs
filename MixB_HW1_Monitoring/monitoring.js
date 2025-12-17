import Web3 from "web3";
import dotenv from "dotenv";

dotenv.config();

const web3 = new Web3(
  `https://eth-mainnet.g.alchemy.com/v2/${process.env.ALCHEMY_API_KEY}`
);

const aggregatorV3InterfaceABI = [
  {
    inputs: [],
    name: "decimals",
    outputs: [{ internalType: "uint8", name: "", type: "uint8" }],
    stateMutability: "view",
    type: "function",
  },
  {
    inputs: [],
    name: "description",
    outputs: [{ internalType: "string", name: "", type: "string" }],
    stateMutability: "view",
    type: "function",
  },
  {
    inputs: [{ internalType: "uint80", name: "_roundId", type: "uint80" }],
    name: "getRoundData",
    outputs: [
      { internalType: "uint80", name: "roundId", type: "uint80" },
      { internalType: "int256", name: "answer", type: "int256" },
      { internalType: "uint256", name: "startedAt", type: "uint256" },
      { internalType: "uint256", name: "updatedAt", type: "uint256" },
      { internalType: "uint80", name: "answeredInRound", type: "uint80" },
    ],
    stateMutability: "view",
    type: "function",
  },
  {
    inputs: [],
    name: "latestRoundData",
    outputs: [
      { internalType: "uint80", name: "roundId", type: "uint80" },
      { internalType: "int256", name: "answer", type: "int256" },
      { internalType: "uint256", name: "startedAt", type: "uint256" },
      { internalType: "uint256", name: "updatedAt", type: "uint256" },
      { internalType: "uint80", name: "answeredInRound", type: "uint80" },
    ],
    stateMutability: "view",
    type: "function",
  },
  {
    inputs: [],
    name: "version",
    outputs: [{ internalType: "uint256", name: "", type: "uint256" }],
    stateMutability: "view",
    type: "function",
  },
  {
    inputs: [],
    name: "latestRound",
    outputs: [
      { internalType: "uint256", name: "", type: "uint256" },
    ],
    stateMutability: "view",
    type: "function",
  },
];
const addr = "0xAc559F25B1619171CbC396a50854A3240b6A4e99";
const priceFeed = new web3.eth.Contract(aggregatorV3InterfaceABI, addr);
const decimals = Number(await priceFeed.methods.decimals().call());
let latestUpdateRound = await priceFeed.methods.latestRound().call();
console.log("Initial price:");
await logCurrentPrice();

async function logCurrentPrice() {
  const latestRoundData = await priceFeed.methods
    .latestRoundData()
    .call();

    const currentPrice = Number(latestRoundData.answer) / 10 ** decimals;
    const timestamp = new Date(Number(latestRoundData.updatedAt) * 1000);
    console.log(
      `Current Price: $${currentPrice} at ${timestamp.toLocaleString()}`
    );
}

while (true) {
  const currentRound = await priceFeed.methods.latestRound().call();
  if (currentRound !== latestUpdateRound) {
    latestUpdateRound = currentRound;
    console.log("Price updated:");
    await logCurrentPrice();
  }
}
