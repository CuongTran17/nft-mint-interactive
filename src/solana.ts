import * as anchor from "@coral-xyz/anchor";
import {
  PublicKey,
  Keypair,
  SystemProgram,
  SYSVAR_RENT_PUBKEY,
} from "@solana/web3.js";
import {
  TOKEN_PROGRAM_ID,
  ASSOCIATED_TOKEN_PROGRAM_ID,
  getAssociatedTokenAddress,
} from "@solana/spl-token";
import { createRequire } from "module";
import { PROGRAM_ID, METADATA_PROGRAM_ID, COLLECTION_MAX_SUPPLY } from "./config.js";

const require = createRequire(import.meta.url);

// Load IDL from the deployed program
const IDL = {
  version: "0.1.0",
  name: "nft_minting",
  instructions: [
    {
      name: "initialize",
      accounts: [
        { name: "nftCollection", isMut: true, isSigner: false },
        { name: "authority", isMut: true, isSigner: true },
        { name: "systemProgram", isMut: false, isSigner: false },
      ],
      args: [{ name: "maxSupply", type: "u64" }],
    },
    {
      name: "mintNft",
      accounts: [
        { name: "nftCollection", isMut: true, isSigner: false },
        { name: "mint", isMut: true, isSigner: true },
        { name: "tokenAccount", isMut: true, isSigner: false },
        { name: "metadata", isMut: true, isSigner: false },
        { name: "payer", isMut: true, isSigner: true },
        { name: "recipient", isMut: false, isSigner: false },
        { name: "rent", isMut: false, isSigner: false },
        { name: "systemProgram", isMut: false, isSigner: false },
        { name: "tokenProgram", isMut: false, isSigner: false },
        { name: "associatedTokenProgram", isMut: false, isSigner: false },
        { name: "metadataProgram", isMut: false, isSigner: false },
      ],
      args: [
        { name: "name", type: "string" },
        { name: "symbol", type: "string" },
        { name: "uri", type: "string" },
      ],
    },
  ],
  accounts: [
    {
      name: "NftCollection",
      type: {
        kind: "struct",
        fields: [
          { name: "authority", type: "publicKey" },
          { name: "totalMinted", type: "u64" },
          { name: "maxSupply", type: "u64" },
        ],
      },
    },
  ],
};

/**
 * Initialize Anchor provider and program
 */
export function initializeProgram() {
  const provider = anchor.AnchorProvider.env();
  anchor.setProvider(provider);
  const program = new anchor.Program(IDL as any, PROGRAM_ID, provider);
  return { provider, program };
}

/**
 * Find collection PDA
 */
export function findCollectionPDA(): [PublicKey, number] {
  return PublicKey.findProgramAddressSync(
    [Buffer.from("nft_collection")],
    PROGRAM_ID
  );
}

/**
 * Find metadata PDA
 */
export function findMetadataPDA(mint: PublicKey): [PublicKey, number] {
  return PublicKey.findProgramAddressSync(
    [
      Buffer.from("metadata"),
      METADATA_PROGRAM_ID.toBuffer(),
      mint.toBuffer(),
    ],
    METADATA_PROGRAM_ID
  );
}

/**
 * Initialize collection if needed
 */
export async function initializeCollection(
  program: anchor.Program,
  payer: Keypair
): Promise<void> {
  const [collectionPda] = findCollectionPDA();

  try {
    await program.account.nftCollection.fetch(collectionPda);
    console.log("✅ Collection already initialized");
  } catch {
    console.log("\n⚙️  Initializing collection...");
    await program.methods
      .initialize(new anchor.BN(COLLECTION_MAX_SUPPLY))
      .accounts({
        nftCollection: collectionPda,
        authority: payer.publicKey,
        systemProgram: SystemProgram.programId,
      })
      .rpc();
    console.log("✅ Collection initialized!");
  }
}

/**
 * Mint NFT on-chain
 */
export async function mintNFTOnChain(
  program: anchor.Program,
  payer: Keypair,
  name: string,
  symbol: string,
  metadataUri: string
): Promise<string> {
  console.log("\n⏳ Minting NFT on Solana blockchain...");

  const [collectionPda] = findCollectionPDA();
  const mintKeypair = Keypair.generate();
  const [metadataPda] = findMetadataPDA(mintKeypair.publicKey);

  const tokenAccount = await getAssociatedTokenAddress(
    mintKeypair.publicKey,
    payer.publicKey
  );

  const tx = await program.methods
    .mintNft(name, symbol, metadataUri)
    .accountsStrict({
      nftCollection: collectionPda,
      mint: mintKeypair.publicKey,
      tokenAccount: tokenAccount,
      metadata: metadataPda,
      payer: payer.publicKey,
      recipient: payer.publicKey,
      rent: SYSVAR_RENT_PUBKEY,
      systemProgram: SystemProgram.programId,
      tokenProgram: TOKEN_PROGRAM_ID,
      associatedTokenProgram: ASSOCIATED_TOKEN_PROGRAM_ID,
      metadataProgram: METADATA_PROGRAM_ID,
    })
    .signers([mintKeypair])
    .rpc();

  console.log("\n" + "=".repeat(70));
  console.log("🎉 SUCCESS! NFT MINTED!");
  console.log("=".repeat(70));
  console.log(`\n📦 Mint Address: ${mintKeypair.publicKey.toString()}`);
  console.log(`🔗 Transaction: https://explorer.solana.com/tx/${tx}?cluster=devnet`);
  console.log(`🔗 NFT: https://explorer.solana.com/address/${mintKeypair.publicKey.toString()}?cluster=devnet`);

  return mintKeypair.publicKey.toString();
}
