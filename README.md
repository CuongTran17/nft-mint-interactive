# 🎨 NFT Mint Interactive

Interactive CLI để mint NFT trên Solana blockchain với Anchor framework.

## ✨ Tính năng

- ✅ Interactive CLI thân thiện
- ✅ Hỗ trợ URL ảnh HOẶC upload file lên IPFS
- ✅ 4 thuộc tính tùy chỉnh (Xuất xứ, Tuổi, Cân nặng, Độ dài)
- ✅ Retry logic cho IPFS uploads
- ✅ Validation đầy đủ
- ✅ Mint trực tiếp lên Solana devnet

## 📦 Cài đặt

```bash
# Install dependencies
npm install

# Copy .env.example to .env
cp .env.example .env

# Edit .env với thông tin của bạn
nano .env
```

## ⚙️ Cấu hình

Chỉnh sửa file `.env`:

```env
# Solana Configuration
ANCHOR_PROVIDER_URL=https://api.devnet.solana.com
ANCHOR_WALLET=/home/your-user/.config/solana/id.json

# Program ID (deployed program address)
PROGRAM_ID=44mKazm9XGzWedW2x3KGXmRMAGkbU15pFNVKokL6ERg9

# Pinata IPFS (chỉ cần nếu upload file local)
PINATA_API_KEY=your_api_key
PINATA_SECRET_KEY=your_secret_key
```

**Lưu ý:** 
- Nếu chỉ dùng URL ảnh → Không cần Pinata keys
- Nếu upload file local → Cần Pinata API keys

## 🚀 Sử dụng

### Chạy Interactive CLI

```bash
npm start
# hoặc
npm run mint
```

### Flow

1. **Nhập ảnh**: URL hoặc đường dẫn file local
2. **Thông tin NFT**: Tên, Symbol, Mô tả
3. **Attributes**: Xuất xứ, Tuổi, Cân nặng, Độ dài
4. **Xác nhận**: Review thông tin
5. **Mint**: Tự động upload và mint lên blockchain

### Ví dụ với URL ảnh

```bash
$ npm start

🖼️  Nhập URL ảnh HOẶC đường dẫn file:
> https://i.imgur.com/abc123.png

🏷️  Tên NFT: Dragon #1
🔤 Symbol: DRAGON
📝 Mô tả: A legendary dragon

🌍 Xuất xứ: Ancient Mountains
📅 Tuổi: 500
⚖️  Cân nặng: 1200
📏 Độ dài: 3000

✅ Xác nhận mint NFT này? Yes

🔗 Using image URL: https://i.imgur.com/abc123.png
📤 Uploading metadata to IPFS...
✅ Metadata uploaded!
⏳ Minting NFT on Solana blockchain...
🎉 SUCCESS! NFT MINTED!
```

### Ví dụ với file local

```bash
$ npm start

🖼️  Nhập URL ảnh HOẶC đường dẫn file:
> images/dragon.png

...

📤 Uploading image to IPFS...
✅ Image uploaded!
📤 Uploading metadata to IPFS...
✅ Metadata uploaded!
🎉 SUCCESS! NFT MINTED!
```

## 📁 Cấu trúc Project

```
nft-mint-interactive/
├── src/
│   ├── index.ts          # Main entry point
│   ├── cli.ts            # CLI prompts & user input
│   ├── config.ts         # Configuration & constants
│   ├── types.ts          # TypeScript interfaces
│   ├── ipfs.ts           # IPFS upload functions
│   ├── metadata.ts       # Metadata builder
│   └── solana.ts         # Solana blockchain interaction
├── images/               # Place NFT images here
├── .env                  # Environment configuration
├── .env.example          # Environment template
├── package.json
├── tsconfig.json
└── README.md
```

## 🔧 Troubleshooting

### Error: "Cannot find wallet"
```bash
# Tạo Solana wallet nếu chưa có
solana-keygen new --outfile ~/.config/solana/id.json

# Airdrop SOL trên devnet
solana airdrop 2 --url devnet
```

### Error: "PINATA_API_KEY required"
- Chỉ xảy ra khi upload file local
- Đăng ký tại https://pinata.cloud
- Thêm API keys vào `.env`

### Error: "File not found"
- Kiểm tra đường dẫn file
- Dùng relative path: `images/nft.png`
- Hoặc absolute path: `/home/user/images/nft.png`

### Transaction Failed
- Kiểm tra balance: `solana balance --url devnet`
- Cần ít nhất 0.1 SOL
- Airdrop thêm nếu thiếu

## 💡 Tips

1. **Dùng URL cho nhanh**: Không mất thời gian upload
2. **Test với Imgur**: Upload ảnh lên imgur.com, copy direct link
3. **Check balance trước**: `solana balance --url devnet`
4. **Backup wallet**: Lưu private key an toàn

## 📚 Resources

- **Solana Explorer**: https://explorer.solana.com/?cluster=devnet
- **Pinata**: https://pinata.cloud
- **Anchor Docs**: https://www.anchor-lang.com
- **Solana Docs**: https://docs.solana.com

## 🎯 Next Steps

Sau khi mint thành công, bạn có thể:
- Xem NFT trên Solana Explorer
- Tích hợp với website (web app)
- Batch mint nhiều NFTs
- Tạo marketplace

---

**Created by**: CuongTran17  
**License**: MIT  
**Version**: 1.0.0
