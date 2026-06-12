import express from 'express';
import { dbStore } from '../dbStore.js';

const router = express.Router();

// Synchronize frontend Clerk auth state with backend database record
router.post('/sync', async (req, res) => {
  const { clerkId, email, name } = req.body;
  
  if (!clerkId || !email) {
    return res.status(400).json({ error: 'Missing clerkId or email' });
  }

  try {
    let user = await dbStore.findUser(clerkId);
    if (!user) {
      user = await dbStore.createUser({ 
        clerkId, 
        email, 
        name: name || '', 
        plan: 'free',
        dailyCalculationCount: 0,
        lastCalculationDate: new Date()
      });
      console.log(`👤 Created user profile: ${clerkId} (${email})`);
    }
    res.json(user);
  } catch (error) {
    console.error('Error in auth sync:', error);
    res.status(500).json({ error: 'Failed to sync user session' });
  }
});

export default router;
