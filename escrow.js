import {
  Connection,
  Keypair,
  PublicKey,
  sendAndConfirmTransaction
} from "@solana/web3.js";

import {
  getOrCreateAssociatedTokenAccount,
  transfer,
  getMint
} from "@solana/spl-token";

import fs from "fs";

const secretKey = Uint8Array.from([
  157,136,253,223,91,233,26,105,12,238,23,228,244,117,32,50,138,42,184,100,207,142,49,169,16,147,154,205,155,53,225,135,
  108,68,38,224,176,234,240,63,122,240,74,128,133,122,149,178,69,116,55,137,151,197,102,66,203,48,123,156,168,117,12,255
]);

const wallet = Keypair.fromSecretKey(secretKey);

const TOKEN_MINT = new PublicKey("Fa3JUK2dokFJZgjDyXa5dSpRhrBb8veoNnpbw9zvqgzr");

const connection = new Connection("https://api.devnet.solana.com", "confirmed");

const escrow = Keypair.generate();

async function main() {
  console.log("Wallet:", wallet.publicKey.toBase58());
  console.log("Escrow Wallet:", escrow.publicKey.toBase58());

  const mintInfo = await getMint(connection, TOKEN_MINT);

  // ✅ Wallet token account
  const walletTokenAccount = await getOrCreateAssociatedTokenAccount(
    connection,
    wallet,
    TOKEN_MINT,
    wallet.publicKey
  );

  console.log("Wallet Token Account:", walletTokenAccount.address.toBase58());

  const escrowTokenAccount = await getOrCreateAssociatedTokenAccount(
    connection,
    wallet,
    TOKEN_MINT,
    wallet.publicKey
  );

  console.log("Escrow Token Account:", escrowTokenAccount.address.toBase58());

  console.log("🔐 Escrowing 5 Tokens …");

  const txSig = await transfer(
    connection,
    wallet,
    walletTokenAccount.address,
    escrowTokenAccount.address,
    wallet.publicKey,
    5 * (10 ** mintInfo.decimals)
  );

  console.log("✅ Tokens Escrowed Successfully!");
  console.log("Escrow Tx Signature:", txSig);

  fs.writeFileSync("escrow-keypair.json", JSON.stringify(Array.from(escrow.secretKey)));
  console.log("📌 Saved: escrow-keypair.json");
}

main().catch(console.error);
