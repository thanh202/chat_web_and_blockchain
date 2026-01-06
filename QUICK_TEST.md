# Hướng Dẫn Test Nhanh

## Bước 1: Chạy Server

```bash
# Terminal 1 - Backend
cd backend
npm install  # Nếu chưa cài
npm start

# Terminal 2 - Frontend
cd frontend
npm install  # Nếu chưa cài (sẽ cài ethers.js)
npm run dev
```

## Bước 2: Mở 2 Tab Browser

1. **Tab 1**: Mở `http://localhost:5173`
   - Chọn **User 1** từ dropdown
   - Click **"Connect MetaMask"**
   - Chọn **Account 1** trong MetaMask
   - Approve

2. **Tab 2**: Mở `http://localhost:5173` (tab mới)
   - Chọn **User 2** từ dropdown  
   - Click **"Connect MetaMask"**
   - Chọn **Account 2** (khác Account 1) trong MetaMask
   - Approve

## Bước 3: Test Payment

**Ở Tab 1 (User 1):**
1. Bạn sẽ thấy message: "✅ Ready to send payments! Both wallets connected."
2. Nhập amount (ví dụ: `0.001`)
3. Click **"Send"**
4. MetaMask popup xuất hiện → Click **Confirm**
5. Payment message sẽ xuất hiện với status "pending"
6. Sau vài giây → status chuyển thành "confirmed"

**Ở Tab 2 (User 2):**
- Sẽ tự động nhận payment message
- Có thể click vào transaction hash để xem trên block explorer

## Lưu Ý Quan Trọng

### Nếu dùng CÙNG 1 Wallet cho cả 2 User:

⚠️ **Có thể test được nhưng:**
- User 1 gửi payment cho User 2 = gửi cho chính mình (cùng wallet)
- Vẫn hoạt động bình thường, chỉ là logic test

### Test trên Testnet (Không tốn tiền thật):

1. **Chuyển sang Sepolia Testnet:**
   - Mở MetaMask
   - Chọn network: "Sepolia Test Network"
   - Lấy test ETH từ: https://sepoliafaucet.com/

2. **Hoặc Polygon Mumbai:**
   - Chọn network: "Polygon Mumbai"
   - Lấy test MATIC từ: https://faucet.polygon.technology/

### Troubleshooting

**"Both users must connect their wallets"**
→ Đảm bảo cả 2 tab đều đã connect wallet

**"Insufficient funds"**
→ Cần có tokens trong wallet (testnet hoặc mainnet)

**Payment không hiển thị**
→ Mở Console (F12) để xem lỗi
→ Kiểm tra backend terminal có log không

**Status không update**
→ Transaction có thể đang pending
→ Kiểm tra trên block explorer

## Checklist

- [ ] Backend đang chạy (port 3000)
- [ ] Frontend đang chạy (port 5173)
- [ ] Tab 1: User 1 + Wallet Account 1
- [ ] Tab 2: User 2 + Wallet Account 2
- [ ] Cả 2 tab đều hiển thị "Ready to send payments"
- [ ] Gửi payment thành công
- [ ] Payment message xuất hiện ở cả 2 tab
- [ ] Status update từ pending → confirmed
