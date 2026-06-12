import express from 'express';
import { dbStore } from '../dbStore.js';

const router = express.Router();

const isSameDay = (date1, date2) => {
  const d1 = new Date(date1);
  const d2 = new Date(date2);
  return (
    d1.getFullYear() === d2.getFullYear() &&
    d1.getMonth() === d2.getMonth() &&
    d1.getDate() === d2.getDate()
  );
};

// GET user calculation history
router.get('/', async (req, res) => {
  const { userId } = req.query;

  if (!userId) {
    return res.status(400).json({ error: 'Missing userId parameter' });
  }

  try {
    const user = await dbStore.findUser(userId);
    if (!user) {
      return res.status(404).json({ error: 'User profile not found' });
    }

    // Pro users can fetch full history. Free users are limited or cannot see dashboard.
    // Let's allow fetching, but restrict dashboard features on client.
    const calculations = await dbStore.getCalculations(userId);
    res.json({ calculations, plan: user.plan });
  } catch (error) {
    console.error('Error fetching calculations:', error);
    res.status(500).json({ error: 'Failed to retrieve history' });
  }
});

// POST save a calculation + check limits
router.post('/', async (req, res) => {
  const { userId, expression, result, mode } = req.body;

  if (!userId || !expression || result === undefined) {
    return res.status(400).json({ error: 'Missing calculation fields' });
  }

  try {
    let user = await dbStore.findUser(userId);
    if (!user) {
      // Create a default free user on the fly if not synced yet (failsafe)
      user = await dbStore.createUser({
        clerkId: userId,
        email: 'sandbox@calcpro.com',
        name: 'Sandbox User',
        plan: 'free',
        dailyCalculationCount: 0,
        lastCalculationDate: new Date()
      });
    }

    if (user.plan === 'free') {
      const now = new Date();
      let count = user.dailyCalculationCount;
      const lastDate = user.lastCalculationDate;

      // Reset count if it's a new day
      if (!isSameDay(lastDate, now)) {
        count = 0;
      }

      if (count >= 3) {
        return res.status(403).json({
          error: 'Free Limit Reached',
          message: "You've used all free calculations today. Upgrade to continue.",
          limitReached: true
        });
      }

      // Increment count and save calculation
      count += 1;
      await dbStore.updateUser(userId, {
        dailyCalculationCount: count,
        lastCalculationDate: now
      });

      const calculation = await dbStore.createCalculation({
        userId,
        expression,
        result,
        mode: mode || 'standard'
      });

      return res.json({
        calculation,
        dailyCalculationCount: count,
        calculationsRemaining: 3 - count,
        plan: 'free'
      });
    } else {
      // Pro Plan: Unlimited calculations
      const calculation = await dbStore.createCalculation({
        userId,
        expression,
        result,
        mode: mode || 'scientific'
      });

      return res.json({
        calculation,
        dailyCalculationCount: 0,
        calculationsRemaining: Infinity,
        plan: 'pro'
      });
    }
  } catch (error) {
    console.error('Error logging calculation:', error);
    res.status(500).json({ error: 'Failed to save calculation' });
  }
});

// DELETE clear calculations history
router.delete('/', async (req, res) => {
  const { userId } = req.query;

  if (!userId) {
    return res.status(400).json({ error: 'Missing userId parameter' });
  }

  try {
    const user = await dbStore.findUser(userId);
    if (!user || user.plan !== 'pro') {
      return res.status(403).json({ error: 'Only Pro members can manage history sync settings' });
    }

    const result = await dbStore.clearCalculations(userId);
    res.json({ success: true, deletedCount: result.deletedCount });
  } catch (error) {
    console.error('Error clearing history:', error);
    res.status(500).json({ error: 'Failed to clear calculation history' });
  }
});

export default router;
