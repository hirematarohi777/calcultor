import express from 'express';
import { dbStore, isDbConnected } from '../dbStore.js';

const router = express.Router();

// GET Stats
router.get('/stats', async (req, res) => {
  try {
    const users = await dbStore.getAllUsers();
    const calculations = await dbStore.getAllCalculations();
    const transactions = await dbStore.getAllTransactions();

    const totalUsers = users.length;
    const premiumUsers = users.filter(u => u.plan === 'pro').length;
    const freeUsers = totalUsers - premiumUsers;
    const totalCalculations = calculations.length;
    const totalTransactions = transactions.length;
    
    // Revenue calculations (only completed transactions)
    const totalRevenue = transactions
      .filter(tx => tx.status === 'completed')
      .reduce((sum, tx) => sum + (tx.amount || 0), 0);

    res.json({
      totalUsers,
      premiumUsers,
      freeUsers,
      totalCalculations,
      totalTransactions,
      totalRevenue,
      dbConnected: isDbConnected()
    });
  } catch (error) {
    console.error('Error fetching admin stats:', error);
    res.status(500).json({ error: 'Failed to compile admin stats.' });
  }
});

// GET Users
router.get('/users', async (req, res) => {
  try {
    const users = await dbStore.getAllUsers();
    res.json(users);
  } catch (error) {
    console.error('Error fetching admin users:', error);
    res.status(500).json({ error: 'Failed to fetch users list.' });
  }
});

// PUT Update User Plan
router.put('/users/:clerkId/plan', async (req, res) => {
  const { clerkId } = req.params;
  const { plan } = req.body;

  if (plan !== 'free' && plan !== 'pro') {
    return res.status(400).json({ error: 'Invalid plan type. Must be free or pro.' });
  }

  try {
    const updatedUser = await dbStore.updateUser(clerkId, { plan });
    if (!updatedUser) {
      return res.status(404).json({ error: 'User profile not found' });
    }
    res.json(updatedUser);
  } catch (error) {
    console.error('Error updating user plan:', error);
    res.status(500).json({ error: 'Failed to update user plan.' });
  }
});

// DELETE User
router.delete('/users/:clerkId', async (req, res) => {
  const { clerkId } = req.params;

  try {
    const result = await dbStore.deleteUser(clerkId);
    res.json({ success: true, ...result });
  } catch (error) {
    console.error('Error deleting user:', error);
    res.status(500).json({ error: 'Failed to delete user.' });
  }
});

// GET Calculations
router.get('/calculations', async (req, res) => {
  try {
    const calculations = await dbStore.getAllCalculations();
    res.json(calculations);
  } catch (error) {
    console.error('Error fetching system calculations:', error);
    res.status(500).json({ error: 'Failed to retrieve calculations logs.' });
  }
});

// GET Transactions
router.get('/transactions', async (req, res) => {
  try {
    const transactions = await dbStore.getAllTransactions();
    res.json(transactions);
  } catch (error) {
    console.error('Error fetching transactions list:', error);
    res.status(500).json({ error: 'Failed to retrieve transaction lists.' });
  }
});

// POST Reset Daily Limits
router.post('/reset-limits', async (req, res) => {
  try {
    const result = await dbStore.resetAllDailyLimits();
    res.json({ success: true, ...result });
  } catch (error) {
    console.error('Error resetting limits:', error);
    res.status(500).json({ error: 'Failed to reset daily limit counts.' });
  }
});

export default router;
