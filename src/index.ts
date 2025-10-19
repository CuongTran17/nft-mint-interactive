import 'dotenv/config';
import * as anchor from "@coral-xyz/anchor";
import { uploadImageToIPFS, uploadMetadataToIPFS } from "./ipfs.js";
import { createNFTMetadata } from "./metadata.js";
import {
  initializeProgram,
  initializeCollection,
  mintNFTOnChain,
} from "./solana.js";
import {
  getImageInput,
  getNFTBasicInfo,
  getNFTAttributes,
  confirmMint,
} from "./cli.js";
import { PINATA_API_KEY, PINATA_SECRET_KEY } from "./config.js";

/**
 * Main function - Interactive NFT Minting
 */
async function main() {
  console.clear();
  console.log("\n");
  console.log("╔════════════════════════════════════════════════════════════════╗");
  console.log("║           🎨 SOLANA NFT MINTING - INTERACTIVE CLI             ║");
  console.log("╚════════════════════════════════════════════════════════════════╝");
  console.log("\n");

  try {
    // Initialize Solana connection
    const { provider, program } = initializeProgram();
    const wallet = provider.wallet as anchor.Wallet;
    const payer = wallet.payer;

    console.log(`💰 Wallet: ${payer.publicKey.toString()}\n`);

    // Initialize collection if needed
    await initializeCollection(program, payer);

    // Step 1: Get image input (URL or file path)
    const imageInput = await getImageInput();

    // Step 2: Get NFT basic info
    const basicInfo = await getNFTBasicInfo();

    // Step 3: Get NFT attributes
    const attributes = await getNFTAttributes();

    // Step 4: Confirm
    const confirmed = await confirmMint(
      imageInput,
      basicInfo.name,
      basicInfo.symbol,
      basicInfo.description,
      attributes
    );

    if (!confirmed) {
      console.log("\n❌ Minting cancelled by user");
      process.exit(0);
    }

    // Step 5: Process image
    let imageUrl: string;

    if (imageInput.startsWith("http://") || imageInput.startsWith("https://")) {
      // Use URL directly
      console.log("\n🔗 Using image URL:", imageInput);
      imageUrl = imageInput;
    } else {
      // Upload file to IPFS
      if (!PINATA_API_KEY || !PINATA_SECRET_KEY) {
        throw new Error(
          "PINATA_API_KEY and PINATA_SECRET_KEY required for file upload. Please set them in .env file."
        );
      }
      imageUrl = await uploadImageToIPFS(imageInput);
    }

    // Step 6: Create and upload metadata
    const metadata = createNFTMetadata(
      basicInfo.name,
      basicInfo.symbol,
      basicInfo.description,
      imageUrl,
      attributes
    );

    console.log("\n📝 NFT Metadata:");
    console.log(`   Name: ${metadata.name}`);
    console.log(`   Symbol: ${metadata.symbol}`);
    console.log(`   Description: ${metadata.description}`);
    console.log("   Attributes:");
    metadata.attributes.forEach((attr) => {
      console.log(`      • ${attr.trait_type}: ${attr.value}`);
    });

    const metadataUri = await uploadMetadataToIPFS(metadata);

    // Step 7: Mint NFT on-chain
    const mintAddress = await mintNFTOnChain(
      program,
      payer,
      basicInfo.name,
      basicInfo.symbol,
      metadataUri
    );

    // Final summary
    console.log(`\n🖼️  Image URL: ${imageUrl}`);
    console.log(`📄 Metadata URI: ${metadataUri}`);
    console.log("\n" + "=".repeat(70));

    // Show collection stats
    const [collectionPda] = PublicKey.findProgramAddressSync(
      [Buffer.from("nft_collection")],
      program.programId
    );
    const collection: any = await program.account.nftCollection.fetch(collectionPda);
    console.log(
      `\n📊 Collection: ${collection.totalMinted.toString()}/${collection.maxSupply.toString()} minted`
    );

    console.log("\n✅ Minting completed successfully!\n");
  } catch (error: any) {
    if (error.message === "Cancelled by user") {
      console.log("\n❌ Cancelled by user");
      process.exit(0);
    }

    console.error("\n❌ Error during minting:");
    console.error(error.message || error);
    process.exit(1);
  }
}

// Add missing import
import { PublicKey } from "@solana/web3.js";

// Run main function
main();
