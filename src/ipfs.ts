import fs from "fs";
import FormData from "form-data";
import axios from "axios";
import { PINATA_API_KEY, PINATA_SECRET_KEY } from "./config.js";
import { NFTMetadata } from "./types.js";

const sleep = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

/**
 * Upload image to IPFS via Pinata
 */
export async function uploadImageToIPFS(
  imagePath: string,
  retries = 3
): Promise<string> {
  for (let attempt = 1; attempt <= retries; attempt++) {
    try {
      console.log(`\n📤 Uploading image to IPFS... (Attempt ${attempt}/${retries})`);

      if (!fs.existsSync(imagePath)) {
        throw new Error(`File not found: ${imagePath}`);
      }

      const formData = new FormData();
      formData.append("file", fs.createReadStream(imagePath));

      const response = await axios.post(
        "https://api.pinata.cloud/pinning/pinFileToIPFS",
        formData,
        {
          maxBodyLength: Infinity,
          headers: {
            "Content-Type": `multipart/form-data; boundary=${formData.getBoundary()}`,
            pinata_api_key: PINATA_API_KEY,
            pinata_secret_api_key: PINATA_SECRET_KEY,
          },
          timeout: 60000,
        }
      );

      const imageUrl = `https://gateway.pinata.cloud/ipfs/${response.data.IpfsHash}`;
      console.log("✅ Image uploaded successfully!");
      console.log(`🔗 IPFS URL: ${imageUrl}`);
      return imageUrl;
    } catch (error: any) {
      console.error(`❌ Upload failed (Attempt ${attempt}/${retries}):`, error.message);
      
      if (attempt < retries) {
        const waitTime = attempt * 2;
        console.log(`⏳ Retrying in ${waitTime} seconds...`);
        await sleep(waitTime * 1000);
      } else {
        throw new Error(`Failed to upload image after ${retries} attempts`);
      }
    }
  }
  throw new Error("Upload failed");
}

/**
 * Upload metadata to IPFS via Pinata
 */
export async function uploadMetadataToIPFS(
  metadata: NFTMetadata,
  retries = 3
): Promise<string> {
  for (let attempt = 1; attempt <= retries; attempt++) {
    try {
      console.log(`\n📤 Uploading metadata to IPFS... (Attempt ${attempt}/${retries})`);

      const response = await axios.post(
        "https://api.pinata.cloud/pinning/pinJSONToIPFS",
        metadata,
        {
          headers: {
            "Content-Type": "application/json",
            pinata_api_key: PINATA_API_KEY,
            pinata_secret_api_key: PINATA_SECRET_KEY,
          },
          timeout: 30000,
        }
      );

      const metadataUrl = `https://gateway.pinata.cloud/ipfs/${response.data.IpfsHash}`;
      console.log("✅ Metadata uploaded successfully!");
      console.log(`🔗 IPFS URL: ${metadataUrl}`);
      return metadataUrl;
    } catch (error: any) {
      console.error(`❌ Upload failed (Attempt ${attempt}/${retries}):`, error.message);
      
      if (attempt < retries) {
        const waitTime = attempt * 2;
        console.log(`⏳ Retrying in ${waitTime} seconds...`);
        await sleep(waitTime * 1000);
      } else {
        throw new Error(`Failed to upload metadata after ${retries} attempts`);
      }
    }
  }
  throw new Error("Upload failed");
}
