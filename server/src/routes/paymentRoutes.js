import express from 'express';
import Razorpay from 'razorpay';
import crypto from 'crypto';
import { dbStore } from '../dbStore.js';

const router = express.Router();

const keyId = process.env.RAZORPAY_KEY_ID;
const keySecret = process.env.RAZORPAY_KEY_SECRET;

let razorpay = null;
if (keyId && keySecret) {
  try {
    razorpay = new Razorpay({
      key_id: keyId,
      key_secret: keySecret
    });
    console.log('💳 Razorpay client initialized.');
  } catch (error) {
    console.error('❌ Error initializing Razorpay:', error.message);
  }
} else {
  console.warn('⚠️  Razorpay credentials missing. Running payments in Mock Sandbox Mode.');
}

// POST Create payment order
router.post('/order', async (req, res) => {
  const { userId, amount } = req.body;

  if (!userId) {
    return res.status(400).json({ error: 'Missing userId parameter' });
  }

  // Cost: 499.00 INR (INR in paisa: 49900)
  const orderAmount = amount || 49900; 

  try {
    if (razorpay) {
      const options = {
        amount: orderAmount,
        currency: 'INR',
        receipt: `receipt_order_${Date.now()}`
      };
      
      const order = await razorpay.orders.create(options);
      
      await dbStore.createTransaction({
        userId,
        orderId: order.id,
        amount: orderAmount / 100,
        status: 'pending'
      });

      return res.json({
        isMock: false,
        keyId,
        orderId: order.id,
        amount: order.amount,
        currency: order.currency
      });
    } else {
      // Create mock order for UI sandbox
      const mockOrderId = `order_mock_${Date.now()}_${Math.random().toString(36).substring(2, 9)}`;
      
      await dbStore.createTransaction({
        userId,
        orderId: mockOrderId,
        amount: orderAmount / 100,
        status: 'pending'
      });

      return res.json({
        isMock: true,
        keyId: 'rzp_test_mockKey123',
        orderId: mockOrderId,
        amount: orderAmount,
        currency: 'INR'
      });
    }
  } catch (error) {
    console.error('Error creating Razorpay order:', error);
    res.status(500).json({ error: 'Failed to generate order details' });
  }
});

// POST Verify Razorpay signature and activate premium plan
router.post('/verify', async (req, res) => {
  const { userId, razorpay_order_id, razorpay_payment_id, razorpay_signature, isMock } = req.body;

  if (!userId || !razorpay_order_id) {
    return res.status(400).json({ error: 'Missing payment signature verification parameters' });
  }

  try {
    let verified = false;

    if (razorpay && !isMock) {
      const text = `${razorpay_order_id}|${razorpay_payment_id}`;
      const expectedSignature = crypto
        .createHmac('sha256', keySecret)
        .update(text)
        .digest('hex');

      verified = expectedSignature === razorpay_signature;
    } else {
      // Mock success sandbox verify
      verified = true;
    }

    if (verified) {
      await dbStore.updateTransaction(razorpay_order_id, {
        paymentId: razorpay_payment_id || `pay_mock_${Date.now()}`,
        signature: razorpay_signature || `sig_mock_${Date.now()}`,
        status: 'completed'
      });

      const updatedUser = await dbStore.updateUser(userId, { plan: 'pro' });
      console.log(`🎉 User ${userId} upgraded to Pro Plan.`);

      return res.json({
        success: true,
        message: 'Upgrade transaction verified and Pro subscription activated.',
        user: updatedUser
      });
    } else {
      await dbStore.updateTransaction(razorpay_order_id, { status: 'failed' });
      return res.status(400).json({ success: false, error: 'Signature validation mismatch' });
    }
  } catch (error) {
    console.error('Error verifying Razorpay payment:', error);
    res.status(500).json({ error: 'Failed to verify transaction' });
  }
});

export default router;
