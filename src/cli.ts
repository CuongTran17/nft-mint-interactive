import fs from "fs";
import path from "path";
import prompts from "prompts";
import { NFTAttributes } from "./types.js";

/**
 * Get image input from user (URL or file path)
 */
export async function getImageInput(): Promise<string> {
  const response = await prompts({
    type: "text",
    name: "imageInput",
    message: "🖼️  Nhập URL ảnh HOẶC đường dẫn file:",
    initial: "https://example.com/image.png",
    validate: (value) => {
      if (!value || value.trim().length === 0) {
        return "Vui lòng nhập URL hoặc đường dẫn file";
      }

      // Check if URL
      if (value.startsWith("http://") || value.startsWith("https://")) {
        try {
          new URL(value);
          return true;
        } catch {
          return "URL không hợp lệ";
        }
      }

      // Check if file exists
      if (!fs.existsSync(value)) {
        return `File không tồn tại: ${value}`;
      }

      const ext = path.extname(value).toLowerCase();
      if (![".png", ".jpg", ".jpeg", ".gif", ".webp"].includes(ext)) {
        return "File phải là ảnh (.png, .jpg, .jpeg, .gif, .webp)";
      }

      return true;
    },
  });

  if (!response.imageInput) {
    throw new Error("Cancelled by user");
  }

  return response.imageInput;
}

/**
 * Get NFT basic information
 */
export async function getNFTBasicInfo(): Promise<{
  name: string;
  symbol: string;
  description: string;
}> {
  const response = await prompts([
    {
      type: "text",
      name: "name",
      message: "🏷️  Tên NFT:",
      initial: "My NFT",
      validate: (value) => (value.length > 0 ? true : "Tên không được để trống"),
    },
    {
      type: "text",
      name: "symbol",
      message: "🔤 Symbol (ký hiệu):",
      initial: "MYNFT",
      validate: (value) =>
        value.length > 0 && value.length <= 10
          ? true
          : "Symbol phải từ 1-10 ký tự",
    },
    {
      type: "text",
      name: "description",
      message: "📝 Mô tả NFT:",
      initial: "A unique NFT on Solana",
    },
  ]);

  if (!response.name || !response.symbol) {
    throw new Error("Cancelled by user");
  }

  return response;
}

/**
 * Get NFT attributes
 */
export async function getNFTAttributes(): Promise<NFTAttributes> {
  console.log("\n📋 Nhập thông tin thuộc tính cho NFT:\n");

  const response = await prompts([
    {
      type: "text",
      name: "origin",
      message: "🌍 Xuất xứ (Origin):",
      initial: "Việt Nam",
      validate: (value) =>
        value.length > 0 ? true : "Xuất xứ không được để trống",
    },
    {
      type: "number",
      name: "age",
      message: "📅 Tuổi (Age):",
      initial: 5,
      validate: (value) => (value >= 0 ? true : "Tuổi phải >= 0"),
    },
    {
      type: "number",
      name: "weight",
      message: "⚖️  Cân nặng/kg (Weight):",
      initial: 10,
      validate: (value) => (value > 0 ? true : "Cân nặng phải > 0"),
    },
    {
      type: "number",
      name: "length",
      message: "📏 Độ dài/cm (Length):",
      initial: 15,
      validate: (value) => (value > 0 ? true : "Độ dài phải > 0"),
    },
  ]);

  if (
    response.origin === undefined ||
    response.age === undefined ||
    response.weight === undefined ||
    response.length === undefined
  ) {
    throw new Error("Cancelled by user");
  }

  return {
    origin: response.origin,
    age: response.age,
    weight: response.weight,
    length: response.length,
  };
}

/**
 * Confirm minting
 */
export async function confirmMint(
  imageInput: string,
  name: string,
  symbol: string,
  description: string,
  attributes: NFTAttributes
): Promise<boolean> {
  console.log("\n" + "=".repeat(70));
  console.log("📋 XÁC NHẬN THÔNG TIN NFT:");
  console.log("=".repeat(70));
  console.log("🖼️  Ảnh:", imageInput);
  console.log("🏷️  Tên:", name);
  console.log("🔤 Symbol:", symbol);
  console.log("📝 Mô tả:", description);
  console.log("\n📋 Attributes:");
  console.log(`   1. Xuất xứ: ${attributes.origin}`);
  console.log(`   2. Tuổi: ${attributes.age}`);
  console.log(`   3. Cân nặng: ${attributes.weight} kg`);
  console.log(`   4. Độ dài: ${attributes.length} cm`);
  console.log("=".repeat(70));

  const response = await prompts({
    type: "confirm",
    name: "confirm",
    message: "✅ Xác nhận mint NFT này?",
    initial: true,
  });

  return response.confirm || false;
}
