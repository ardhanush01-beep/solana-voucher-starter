# Solana Voucher Starter

My first hands-on Solana proof-of-work, built while preparing for Solana School.

I previously worked on tokenized vouchers as a product manager. This starter project is my first step toward building the program side myself.

## What this does
`src/devnet-voucher-memo.js`:
1. Connects to Solana devnet
2. Loads or creates a local devnet wallet
3. Checks the balance and, if it is too low, prints faucet instructions (the public RPC airdrop is closed)
4. Records a `VOUCHER_ISSUED` event on-chain using the Memo program
5. Prints the transaction signature and Solana Explorer link

## Run it
```bash
npm install
node src/devnet-voucher-memo.js
```
First run creates a wallet and prints its address. Fund that address with free devnet SOL from https://faucet.solana.com (select Devnet), wait ~30 seconds, then run the script again to record the voucher event.

## What I learned
- A wallet is a keypair; the public key is the address, the secret key signs transactions
- Devnet SOL is for testing and has no real value
- A transaction contains instructions; each instruction calls a program
- The Memo program lets a transaction carry a signed message on-chain
- Explorer links make on-chain activity publicly verifiable

## Next step
Build the real voucher flow as an Anchor program: create a campaign account, issue a voucher to a user, and let a merchant redeem it once, with expiry and double-redemption protection.

## Safety
`devnet-wallet.json` is gitignored and must never be committed. It is a devnet-only wallet.
