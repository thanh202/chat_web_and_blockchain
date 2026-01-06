// backend/payments.js
// In-memory storage for payment metadata

let payments = [];
let userIdToWallet = {}; // Map userId -> walletAddress

function storePayment(payment) {
  payments.push(payment);
  return payment;
}

function getPaymentById(id) {
  return payments.find(p => p.id === id);
}

function updatePaymentStatus(id, status) {
  const payment = getPaymentById(id);
  if (payment) {
    payment.status = status;
    return payment;
  }
  return null;
}

function getPaymentsByUsers(userId1, userId2) {
  return payments.filter(p => 
    (p.senderId === userId1 && p.receiverId === userId2) ||
    (p.senderId === userId2 && p.receiverId === userId1)
  );
}

function setUserWallet(userId, walletAddress) {
  userIdToWallet[userId] = walletAddress;
}

function getUserWallet(userId) {
  return userIdToWallet[userId];
}

function getWalletByUserId(userId) {
  return userIdToWallet[userId];
}

module.exports = {
  storePayment,
  getPaymentById,
  updatePaymentStatus,
  getPaymentsByUsers,
  setUserWallet,
  getUserWallet,
  getWalletByUserId
};
