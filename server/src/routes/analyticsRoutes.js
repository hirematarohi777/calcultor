import express from 'express';
import { dbStore } from '../dbStore.js';

const router = express.Router();

// GET User calculation analytics (Pro only)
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

    if (user.plan !== 'pro') {
      return res.status(403).json({ error: 'Analytics dashboard is a Pro feature.' });
    }

    const calculations = await dbStore.getCalculations(userId);

    // Aggregate Analytics
    const totalCalculations = calculations.length;
    
    // 1. Calculate operator distribution
    const operators = {
      addition: 0,
      subtraction: 0,
      multiplication: 0,
      division: 0,
      trigonometric: 0,
      logarithmic: 0,
      others: 0
    };

    calculations.forEach(c => {
      const expr = c.expression.toLowerCase();
      if (expr.includes('+')) operators.addition++;
      else if (expr.includes('-')) operators.subtraction++;
      else if (expr.includes('*') || expr.includes('×') || expr.includes('x')) operators.multiplication++;
      else if (expr.includes('/') || expr.includes('÷')) operators.division++;
      else if (expr.includes('sin') || expr.includes('cos') || expr.includes('tan')) operators.trigonometric++;
      else if (expr.includes('log') || expr.includes('ln')) operators.logarithmic++;
      else operators.others++;
    });

    // 2. Mode distribution (standard vs scientific)
    let standardCount = 0;
    let scientificCount = 0;
    calculations.forEach(c => {
      if (c.mode === 'scientific') scientificCount++;
      else standardCount++;
    });

    // 3. Weekly/Daily frequency mapping (last 7 days)
    const dailyFrequency = {};
    const dayNames = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
    
    // Initialize last 7 days with 0
    for (let i = 6; i >= 0; i--) {
      const d = new Date();
      d.setDate(d.getDate() - i);
      const dayName = dayNames[d.getDay()];
      dailyFrequency[dayName] = 0;
    }

    calculations.forEach(c => {
      const calcDate = new Date(c.timestamp);
      const diffTime = Math.abs(new Date() - calcDate);
      const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
      
      // If within last 7 days
      if (diffDays <= 7) {
        const dayName = dayNames[calcDate.getDay()];
        if (dailyFrequency[dayName] !== undefined) {
          dailyFrequency[dayName]++;
        }
      }
    });

    const frequencyData = Object.keys(dailyFrequency).map(key => ({
      day: key,
      count: dailyFrequency[key]
    }));

    res.json({
      totalCalculations,
      operators,
      modeDistribution: {
        standard: standardCount,
        scientific: scientificCount
      },
      frequencyData,
      plan: user.plan
    });

  } catch (error) {
    console.error('Error compiling analytics:', error);
    res.status(500).json({ error: 'Failed to compile analytics dashboard details' });
  }
});

export default router;
