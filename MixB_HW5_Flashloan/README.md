# Task:
- In a mainnet fork using Hardhat/Brownie
- Perform three swaps in Uniswap V2 using flashloan
- Cyclical route, for example:
- wETH -> LINK, LINK -> USDT, USDT -> wETH
- Take flashloan
- Execute swaps
- Return flashloan (with losses)

# Running:
- Run `npm install`
- To run tests for mentioned cases execute `npx hardhat test --network hardhatMainnetFork`