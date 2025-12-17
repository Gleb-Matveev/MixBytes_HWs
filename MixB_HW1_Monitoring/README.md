# Task:
- Connect to an Ethereum node and monitor token price feeds: USDT/ETH, USDC/ETH, and LINK/ETH from Chainlink:
    - USDT/ETH https://data.chain.link/feeds/ethereum/mainnet/usdt-eth
    - USDC/ETH https://data.chain.link/feeds/ethereum/mainnet/usdc-eth
    - LINK/ETH https://data.chain.link/feeds/ethereum/mainnet/link-eth
- Register and get free access to the Ethereum archive node in the Alchemy service.
- Find oracle feeds for specified token pairs in Chainlink.
- Pairs: ETH/USD, LINK/ETH, USDT/ETH.
- Write a monitor: continuously monitoring the latest blocks logging all new price change events.

# Use:
- Install node if haven't already 
- Place an alchemy key into .env
- Run `npm install`
- Run 'node monitoring.js'