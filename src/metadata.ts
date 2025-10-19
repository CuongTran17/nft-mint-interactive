import { NFTAttributes, NFTMetadata } from "./types.js";

/**
 * Create NFT metadata in standard format
 */
export function createNFTMetadata(
  name: string,
  symbol: string,
  description: string,
  imageUrl: string,
  attributes: NFTAttributes
): NFTMetadata {
  return {
    name,
    symbol,
    description,
    image: imageUrl,
    attributes: [
      {
        trait_type: "Xuất xứ",
        value: attributes.origin,
      },
      {
        trait_type: "Tuổi",
        value: attributes.age,
      },
      {
        trait_type: "Cân nặng (kg)",
        value: attributes.weight,
      },
      {
        trait_type: "Độ dài (cm)",
        value: attributes.length,
      },
    ],
    properties: {
      files: [
        {
          uri: imageUrl,
          type: "image/png",
        },
      ],
      category: "image",
    },
  };
}
