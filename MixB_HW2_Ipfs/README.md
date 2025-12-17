# Task:

We need to develop a simple DApp that:

1. Accepts a binary file (e.g., PNG) from the user and uploads it to IPFS (on its node)
2. Sends the hash of the uploaded file for storage in a simple smart contract that stores the mapping (`address => ipfs_hash`)
3. Upon request, retrieves the `ipfs_hash` from the contract (using the current address), retrieves it from IPFS, and displays it in the browser

The project should run on local development versions of software: an Ethereum node, an IPFS node, node.js running locally.

It is desirable that the contract utilize storage efficiently, without wasting extra bytes on storage.

# Running:

## General setup
0. Run `npm install`
1. Go to blockchain dir.
2. Start local node (`npx hardhat node`)
3. Deploy smart contract to it (`npx hardhat ignition deploy ignition/modules/IpfsSaver.ts --network localhost`)

4. Go to ipfs dir.
5. Start ipfs http server (`node index.js`).

## To start an app with front located on ipfs node
1. Open chrome with this in terminal (`open -n -a "Google Chrome" --args --disable-web-security --disable-features=BlockInsecurePrivateNetworkRequests --user-data-dir=/tmp/chrome_dev`
). It disables cors policies and allows access for browser to localhost (where contract and helia node are).
2. Then search for link which ipfs node gave you after uploading build dir. (I explain how to get this link in the 'In case you want to develop front on ipfs')
3. You are good to go!

## To start an app with fron on localhost
1. Go to site/back dir.
2. Run the app (`npm run start`).
3. Open specified address (will be in the console after previous command) in browser.
4. You are good to go!

## In case you want to develop front on ipfs
1. You will need to download "ipfs desktop" app.
1. Go to site_static/back dir.
2. Run 'npm run build'.
3. Upload /build dir of your react app to ipfs desktop (files -> import).
4. And by provided cid/link see the site you uploaded.