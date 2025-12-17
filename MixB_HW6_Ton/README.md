# Task 
Output a list of validators for the latest epoch to the console for one of the following networks: Polkadot (relay chain), **TON**, Solana. 
With additional data for each validator: stake size, statistics (depending on the network)

Task is done on Ton blockchain.

# Running: 
- Run `npm install`
- Run `npx @ton-community/tlb-codegen validator_set.tlb -o validator_set.ts typescript` to generate validator_set.ts (change the schema if needed).
- Run `npm run build && npm run start` to execute the task.