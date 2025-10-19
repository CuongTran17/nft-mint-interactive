export interface NFTAttributes {
  origin: string;
  age: number;
  weight: number;
  length: number;
}

export interface NFTMetadata {
  name: string;
  symbol: string;
  description: string;
  image: string;
  attributes: Array<{
    trait_type: string;
    value: string | number;
  }>;
  properties: {
    files: Array<{
      uri: string;
      type: string;
    }>;
    category: string;
  };
}

export interface MintConfig {
  name: string;
  symbol: string;
  description: string;
  imageUrl: string;
  attributes: NFTAttributes;
}
