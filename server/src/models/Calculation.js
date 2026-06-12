import mongoose from 'mongoose';

const CalculationSchema = new mongoose.Schema({
  userId: { type: String, required: true },
  expression: { type: String, required: true },
  result: { type: String, required: true },
  mode: { type: String, enum: ['standard', 'scientific'], default: 'standard' },
  timestamp: { type: Date, default: Date.now },
});

const Calculation = mongoose.models.Calculation || mongoose.model('Calculation', CalculationSchema);
export default Calculation;
