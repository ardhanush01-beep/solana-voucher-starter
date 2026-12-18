// First Solana proof-of-work: connect to devnet, fund a wallet, and record
// a tokenized-voucher event on-chain using the Memo program.
// This is a learning step before writing a full Anchor voucher program.
const fs = require("fs");
const path = require("path");
const {
  Connection,
  Keypair,
  PublicKey,
  Transaction,
  TransactionInstruction,
  sendAndConfirmTransaction,
  LAMPORTS_PER_SOL,
} = require("@solana/web3.js");

const MEMO_PROGRAM_ID = new PublicKey(
  "MemoSq4gqABAXKb96qnH8TysNcWxMyWCqXgDLGmfcHr"
);
const WALLET_PATH = path.join(__dirname, "..", "devnet-wallet.json");

function loadOrCreateWallet() {
  if (fs.existsSync(WALLET_PATH)) {
    const secret = Uint8Array.from(JSON.parse(fs.readFileSync(WALLET_PATH, "utf8")));
    return Keypair.fromSecretKey(secret);
  }
  const wallet = Keypair.generate();
  fs.writeFileSync(WALLET_PATH, JSON.stringify(Array.from(wallet.secretKey)));
  console.log("Created a new devnet wallet. Keep devnet-wallet.json out of Git.");
  return wallet;
}

async function main() {
  const connection = new Connection("https://api.devnet.solana.com", "confirmed");
  const wallet = loadOrCreateWallet();
  console.log("Wallet:", wallet.publicKey.toBase58());

  let balance = await connection.getBalance(wallet.publicKey);
  console.log("Balance (SOL):", balance / LAMPORTS_PER_SOL);

  if (balance < 0.05 * LAMPORTS_PER_SOL) {
    console.log("Balance is too low to pay the transaction fee.");
    console.log("Get free devnet SOL first:");
    console.log("1. Open https://faucet.solana.com and select Devnet.");
    console.log("2. Paste this wallet address:", wallet.publicKey.toBase58());
    console.log("3. Request an airdrop, wait ~30 seconds, then run this script again.");
    console.log("Note: the public RPC airdrop is closed, so this script does not request one directly.");
    return;
  }

  const voucherEvent = {
    type: "VOUCHER_ISSUED",
    campaign: "winter-class-demo",
    voucherId: "VCHR-001",
    issuer: wallet.publicKey.toBase58(),
    note: "Learning proof-of-work before building the Anchor voucher program",
  };

  const instruction = new TransactionInstruction({
    keys: [{ pubkey: wallet.publicKey, isSigner: true, isWritable: true }],
    programId: MEMO_PROGRAM_ID,
    data: Buffer.from(JSON.stringify(voucherEvent), "utf8"),
  });

  const transaction = new Transaction().add(instruction);
  const signature = await sendAndConfirmTransaction(connection, transaction, [wallet]);
  console.log("Voucher event recorded on devnet.");
  console.log("Signature:", signature);
  console.log(
    "Explorer:",
    `https://explorer.solana.com/tx/${signature}?cluster=devnet`
  );
}

main().catch((error) => {
  console.error("Failed:", error.message);
  process.exit(1);
});
