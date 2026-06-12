import mongoose from 'mongoose';
import User from './models/User.js';
import Calculation from './models/Calculation.js';
import Transaction from './models/Transaction.js';

// In-Memory database fallback
const memoryDb = {
  users: new Map(),
  calculations: [],
  transactions: new Map()
};

export const isDbConnected = () => {
  return mongoose.connection.readyState === 1;
};

export const dbStore = {
  // User Operations
  findUser: async (clerkId) => {
    if (isDbConnected()) {
      return await User.findOne({ clerkId });
    }
    return memoryDb.users.get(clerkId) || null;
  },

  createUser: async (userData) => {
    if (isDbConnected()) {
      const user = new User(userData);
      return await user.save();
    }
    const newUser = {
      _id: `mem_user_${Date.now()}`,
      plan: 'free',
      dailyCalculationCount: 0,
      lastCalculationDate: new Date(),
      createdAt: new Date(),
      ...userData
    };
    memoryDb.users.set(userData.clerkId, newUser);
    return newUser;
  },

  updateUser: async (clerkId, updateData) => {
    if (isDbConnected()) {
      return await User.findOneAndUpdate({ clerkId }, updateData, { new: true });
    }
    const user = memoryDb.users.get(clerkId);
    if (!user) return null;
    const updated = { ...user, ...updateData };
    memoryDb.users.set(clerkId, updated);
    return updated;
  },

  // Calculation Operations
  getCalculations: async (userId) => {
    if (isDbConnected()) {
      return await Calculation.find({ userId }).sort({ timestamp: -1 });
    }
    return memoryDb.calculations
      .filter(c => c.userId === userId)
      .sort((a, b) => b.timestamp - a.timestamp);
  },

  createCalculation: async (calcData) => {
    if (isDbConnected()) {
      const calc = new Calculation(calcData);
      return await calc.save();
    }
    const newCalc = {
      _id: `mem_calc_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
      timestamp: new Date(),
      ...calcData
    };
    memoryDb.calculations.push(newCalc);
    return newCalc;
  },

  clearCalculations: async (userId) => {
    if (isDbConnected()) {
      return await Calculation.deleteMany({ userId });
    }
    const beforeLength = memoryDb.calculations.length;
    memoryDb.calculations = memoryDb.calculations.filter(c => c.userId !== userId);
    return { deletedCount: beforeLength - memoryDb.calculations.length };
  },

  // Transaction Operations
  createTransaction: async (txData) => {
    if (isDbConnected()) {
      const tx = new Transaction(txData);
      return await tx.save();
    }
    const newTx = {
      _id: `mem_tx_${Date.now()}`,
      status: 'pending',
      createdAt: new Date(),
      ...txData
    };
    memoryDb.transactions.set(txData.orderId, newTx);
    return newTx;
  },

  updateTransaction: async (orderId, txData) => {
    if (isDbConnected()) {
      return await Transaction.findOneAndUpdate({ orderId }, txData, { new: true });
    }
    const tx = memoryDb.transactions.get(orderId);
    if (!tx) return null;
    const updated = { ...tx, ...txData };
    memoryDb.transactions.set(orderId, updated);
    return updated;
  },

  // Admin operations
  getAllUsers: async () => {
    if (isDbConnected()) {
      return await User.find().sort({ createdAt: -1 });
    }
    return Array.from(memoryDb.users.values()).sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
  },

  deleteUser: async (clerkId) => {
    if (isDbConnected()) {
      const deletedUser = await User.deleteOne({ clerkId });
      const deletedCalcs = await Calculation.deleteMany({ userId: clerkId });
      const deletedTxs = await Transaction.deleteMany({ userId: clerkId });
      return { 
        deletedUserCount: deletedUser.deletedCount, 
        deletedCalculationCount: deletedCalcs.deletedCount, 
        deletedTransactionCount: deletedTxs.deletedCount 
      };
    }
    const userDeleted = memoryDb.users.delete(clerkId);
    const beforeCalcs = memoryDb.calculations.length;
    memoryDb.calculations = memoryDb.calculations.filter(c => c.userId !== clerkId);
    const afterCalcs = memoryDb.calculations.length;
    
    let txCount = 0;
    for (let [key, tx] of memoryDb.transactions.entries()) {
      if (tx.userId === clerkId) {
        memoryDb.transactions.delete(key);
        txCount++;
      }
    }

    return {
      deletedUserCount: userDeleted ? 1 : 0,
      deletedCalculationCount: beforeCalcs - afterCalcs,
      deletedTransactionCount: txCount
    };
  },

  getAllCalculations: async () => {
    if (isDbConnected()) {
      return await Calculation.find().sort({ timestamp: -1 });
    }
    return [...memoryDb.calculations].sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp));
  },

  getAllTransactions: async () => {
    if (isDbConnected()) {
      return await Transaction.find().sort({ createdAt: -1 });
    }
    return Array.from(memoryDb.transactions.values()).sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
  },

  resetAllDailyLimits: async () => {
    if (isDbConnected()) {
      return await User.updateMany({}, { dailyCalculationCount: 0 });
    }
    for (let [id, user] of memoryDb.users.entries()) {
      memoryDb.users.set(id, { ...user, dailyCalculationCount: 0 });
    }
    return { modifiedCount: memoryDb.users.size };
  }
};
