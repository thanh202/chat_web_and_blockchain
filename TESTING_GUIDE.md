# Hướng Dẫn Test Tính Năng Payment

## Cách Test với 2 Tab (2 User khác nhau)

### Chuẩn Bị

1. **Cài đặt MetaMask** (nếu chưa có)
   - Cài extension MetaMask trên browser
   - Tạo ít nhất 2 tài khoản trong MetaMask (hoặc import 2 wallet khác nhau)

2. **Chạy Backend và Frontend**
   ```bash
   # Terminal 1 - Backend
   cd backend
   npm install
   npm start

   # Terminal 2 - Frontend  
   cd frontend
   npm install
   npm run dev
   ```

### Cách Test (Khuyến Nghị: Dùng 2 Wallet Riêng)

#### Bước 1: Mở 2 Tab Browser

- **Tab 1**: `http://localhost:5173` → Chọn **User 1**
- **Tab 2**: `http://localhost:5173` → Chọn **User 2**

#### Bước 2: Connect Wallet

**Tab 1 (User 1):**
1. Click "Connect MetaMask"
2. Chọn **Account 1** trong MetaMask
3. Approve connection
4. Wallet address sẽ hiển thị

**Tab 2 (User 2):**
1. Click "Connect MetaMask"  
2. Chọn **Account 2** (khác Account 1) trong MetaMask
3. Approve connection
4. Wallet address sẽ hiển thị

#### Bước 3: Test Payment

**Từ Tab 1 (User 1):**
1. Nhập amount (ví dụ: 0.001 ETH)
2. Click "Send"
3. MetaMask popup xuất hiện → Confirm transaction
4. Payment message xuất hiện với status "pending"
5. Sau vài giây, status chuyển thành "confirmed"

**Tab 2 (User 2):**
- Sẽ nhận được payment message trong chat
- Có thể xem transaction hash và link đến block explorer

### Cách Test với Cùng 1 Wallet (Edge Case)

Nếu bạn muốn test với **cùng 1 wallet cho cả 2 user**:

1. **Tab 1**: Connect wallet với User 1
2. **Tab 2**: Connect wallet với User 2 (cùng wallet address)
3. ⚠️ **Lưu ý**: Backend sẽ overwrite mapping, nhưng vẫn có thể test được
4. User 1 có thể gửi payment cho chính mình (User 2 có cùng wallet)

### Test trên Testnet

Để test không tốn tiền thật:

1. **Sepolia Testnet (Ethereum):**
   - Chain ID: 11155111
   - Lấy test ETH từ: https://sepoliafaucet.com/

2. **Mumbai Testnet (Polygon):**
   - Chain ID: 80001
   - Lấy test MATIC từ: https://faucet.polygon.technology/

3. **Localhost (Hardhat/Foundry):**
   - Chain ID: 31337
   - Chạy local blockchain

### Troubleshooting

**Lỗi: "Both users must connect their wallets"**
- Đảm bảo cả 2 tab đều đã connect wallet

**Lỗi: "Insufficient funds"**
- Kiểm tra balance trong MetaMask
- Nếu test trên testnet, cần có test tokens

**Payment không hiển thị:**
- Kiểm tra console browser (F12)
- Kiểm tra backend logs
- Đảm bảo Socket.io connection đang hoạt động

**Status không update:**
- Transaction có thể đang pending trên blockchain
- Kiểm tra transaction trên block explorer
- Refresh page nếu cần

### Checklist Test

- [ ] User 1 connect wallet thành công
- [ ] User 2 connect wallet thành công  
- [ ] User 1 thấy wallet address của User 2
- [ ] User 1 có thể gửi payment
- [ ] Payment message xuất hiện ở cả 2 tab
- [ ] Transaction hash có thể click để xem trên explorer
- [ ] Status update từ pending → confirmed
- [ ] Payment history được lưu khi refresh
