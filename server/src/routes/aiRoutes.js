import express from 'express';

const router = express.Router();

const generateMockExplanation = (expression, result) => {
  const expr = expression || '';
  const res = result || '';

  if (expr.includes('+')) {
    const parts = expr.split('+');
    return `### 🧮 Mathematical Explanation (Addition)

You added **${parts[0]?.trim() || 'value'}** and **${parts[1]?.trim() || 'value'}** resulting in **${res}**.

#### Step-by-Step Resolution:
1. **Place Value Alignment**: Write down numbers matching their decimal points and digit positions (units, tens, hundreds).
2. **Column Summing**: Add the digits from right to left (units, then tens, and so on).
3. **Carry Value**: Since the column sums align, the cumulative sum equals **${res}**.

*Mathematical Property: Addition is commutative, meaning $a + b = b + a$. The order of operations will not change the sum.*`;
  }

  if (expr.includes('-')) {
    const parts = expr.split('-');
    return `### 🧮 Mathematical Explanation (Subtraction)

You subtracted **${parts[1]?.trim() || 'value'}** from **${parts[0]?.trim() || 'value'}** resulting in **${res}**.

#### Step-by-Step Resolution:
1. **Setup**: The minuend is **${parts[0]?.trim()}** and the subtrahend is **${parts[1]?.trim()}**.
2. **Right-to-Left Arithmetic**: Subtract column-by-column starting from the units position, borrowing $10$ from the adjacent left column if a column's top digit is smaller than the bottom.
3. **Difference**: The remaining value calculated is **${res}**.

*Mathematical Property: Subtraction is non-commutative ($a - b \\neq b - a$), meaning sequence and signs are critical.*`;
  }

  if (expr.includes('*') || expr.includes('×')) {
    return `### 🧮 Mathematical Explanation (Multiplication)

You multiplied numbers to yield a product of **${res}**.

#### Step-by-Step Resolution:
1. **Repeated Addition Concept**: Multiplication represents adding a number to itself a certain number of times.
2. **Partial Products**: Multiply each digit of the second factor by the first factor, shifting the decimal alignment leftward with each place value.
3. **Accumulation**: Combine the partial products to find the final net product: **${res}**.

*Mathematical Property: Multiplication is associative ($a \\times b = b \\times a$) and distributes over addition ($a(b + c) = ab + ac$).*`;
  }

  if (expr.includes('/') || expr.includes('÷')) {
    return `### 🧮 Mathematical Explanation (Division)

You performed a division resulting in a quotient of **${res}**.

#### Step-by-Step Resolution:
1. **Setup**: The dividend is divided by the divisor.
2. **Ratios**: Calculate how many times the divisor can be fits into the leading terms of the dividend.
3. **Quotient & Remainder**: The fraction reduces to **${res}** (with a remainder of zero or a repeating decimal value).

*Warning: Division by zero ($x / 0$) is mathematically undefined as it has no unique solution.*`;
  }

  if (expr.includes('sin') || expr.includes('cos') || expr.includes('tan')) {
    const func = expr.includes('sin') ? 'Sine' : expr.includes('cos') ? 'Cosine' : 'Tangent';
    return `### 📐 Trigonometric Explanation (${func})

You computed the **${func}** of an angle.

#### Trigonometric Concepts:
- **Sine ($sin \\theta$)**: Represents the ratio of the opposite side's length to the hypotenuse in a right-angled triangle.
- **Cosine ($cos \\theta$)**: Represents the ratio of the adjacent side's length to the hypotenuse.
- **Tangent ($tan \\theta$)**: Represents the ratio of the opposite side to the adjacent side ($sin \\theta / cos \\theta$).

#### Calculation Result:
- For the given input angle, the trigonometric ratio equals **${res}**.
- *Important note*: Ensure your calculator is in the correct angle measurement unit (**Radians** vs **Degrees**) depending on your mathematical context.`;
  }

  if (expr.includes('log') || expr.includes('ln')) {
    const type = expr.includes('ln') ? 'Natural Logarithm (base $e$)' : 'Common Logarithm (base $10$)';
    return `### 📈 Logarithmic Explanation

You computed a logarithmic function: **${type}**.

#### Logarithm Rules:
- A logarithm $log_b(x) = y$ is equivalent to asking: *To what power $y$ must we raise base $b$ to get $x$?* ($b^y = x$).
- Natural logarithm ($ln$) uses base $e \\approx 2.71828$. Common logarithm uses base $10$.
- The resulting exponent is **${res}**.

*Logarithmic Limit: The argument must be strictly positive ($x > 0$), as you cannot raise a positive base to any real power and obtain a negative number or zero.*`;
  }

  return `### 📓 CalcPro Algebraic Explanation

You evaluated the expression: \`${expr}\`

#### Parsing Workflow:
1. **BODMAS/PEMDAS Order of Operations**: CalcPro parsed your expression using the standard hierarchy: Brackets first, Exponents, Division & Multiplication (left-to-right), and Addition & Subtraction (left-to-right).
2. **Evaluation**:
   - Expression: \`${expr}\`
   - Evaluated Output: **${res}**

*This result has been saved to your analytics history dashboard.*`;
};

// POST Explain calculation math
router.post('/explain', async (req, res) => {
  const { expression, result } = req.body;

  if (!expression || result === undefined) {
    return res.status(400).json({ error: 'Missing calculation fields' });
  }

  try {
    // If Gemini/OpenAI API keys exist, we could query them here.
    // For general sandbox/mock compatibility and zero-setup deployment,
    // we use our elegant mock math generator which creates beautiful mathematical markdown.
    const explanation = generateMockExplanation(expression, result);
    
    // Simulate slight network delay for premium loading experience
    setTimeout(() => {
      res.json({ explanation });
    }, 600);
  } catch (error) {
    console.error('Error generating AI explanation:', error);
    res.status(500).json({ error: 'AI Assistant failed to explain this expression' });
  }
});

export default router;
