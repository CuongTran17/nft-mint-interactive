import { PublicKey } from "@solana/web3.js";

// Solana Program IDs
export const PROGRAM_ID = new PublicKey(
  process.env.PROGRAM_ID || "44mKazm9XGzWedW2x3KGXmRMAGkbU15pFNVKokL6ERg9"
);

export const METADATA_PROGRAM_ID = new PublicKey(
  "metaqbxxUerdq28cj1RbAWkYQm3ybzjb6a8bt518x1s"
);

// Pinata Configuration
export const PINATA_API_KEY = process.env.PINATA_API_KEY || "";
export const PINATA_SECRET_KEY = process.env.PINATA_SECRET_KEY || "";

// Collection Configuration
export const COLLECTION_MAX_SUPPLY = 10000;
