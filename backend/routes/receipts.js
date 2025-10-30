const express = require('express');
const { GoogleGenerativeAI } = require('@google/generative-ai');
const { Transaction } = require('../config/database');
const auth = require('../middleware/auth');

const router = express.Router();

// Initialize Gemini AI
const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY || 'your-gemini-api-key');

// Category mapping
const CATEGORY_MAP = {
  'beer': 'Over-Indulgence',
  'wine': 'Over-Indulgence',
  'alcohol': 'Over-Indulgence',
  'whiskey': 'Over-Indulgence',
  'vodka': 'Over-Indulgence',
  'cigarette': 'Over-Indulgence',
  'tobacco': 'Over-Indulgence',
  'fast food': 'Over-Indulgence',
  'burger': 'Over-Indulgence',
  'pizza': 'Over-Indulgence',
  'fries': 'Over-Indulgence',
  'soda': 'Over-Indulgence',
  'candy': 'Over-Indulgence',
  'chips': 'Over-Indulgence',
  'book': 'Growth',
  'course': 'Growth',
  'education': 'Growth',
  'learning': 'Growth',
  'ebook': 'Growth',
  'audiobook': 'Growth',
  'online course': 'Growth',
  'workshop': 'Growth',
  'seminar': 'Growth',
  'milk': 'Groceries',
  'bread': 'Groceries',
  'eggs': 'Groceries',
  'fruit': 'Groceries',
  'vegetable': 'Groceries',
  'meat': 'Groceries',
  'rice': 'Groceries',
  'pasta': 'Groceries'
};

// AI receipt parsing
async function parseReceiptWithAI(receiptText) {
  try {
    const model = genAI.getGenerativeModel({ model: "gemini-pro" });
    
    const prompt = `Parse this receipt text and extract the merchant name, total amount, and line items with their prices. Return ONLY valid JSON in this exact format:
    {
      "merchantName": "Store Name",
      "totalAmount": 50.00,
      "lineItems": [
        {"item": "Item Name 1", "price": 10.00},
        {"item": "Item Name 2", "price": 15.00}
      ]
    }
    
    Receipt text: ${receiptText}`;

    const result = await model.generateContent(prompt);
    const response = await result.response;
    const text = response.text();
    
    // Extract JSON from response (handling potential markdown code blocks)
    const jsonMatch = text.match(/\{[\s\S]*\}/);
    if (jsonMatch) {
      return JSON.parse(jsonMatch[0]);
    }
    
    throw new Error('Could not parse AI response');
  } catch (error) {
    console.error('AI parsing error:', error);
    // Fallback: simple regex parsing
    return parseReceiptFallback(receiptText);
  }
}

function parseReceiptFallback(receiptText) {
  // Simple fallback parsing
  const lines = receiptText.split('\n').filter(line => line.trim());
  const merchantName = lines[0] || 'Unknown Merchant';
  
  // Find total amount (looking for patterns like "TOTAL", "Amount", etc.)
  let totalAmount = 0;
  const totalLine = lines.find(line => 
    line.toLowerCase().includes('total') && 
    line.match(/\d+\.\d{2}/)
  );
  if (totalLine) {
    const match = totalLine.match(/(\d+\.\d{2})/);
    totalAmount = match ? parseFloat(match[1]) : 0;
  }

  // Extract line items (simplified)
  const lineItems = lines.slice(1, -2) // Skip first and last few lines
    .filter(line => line.match(/\d+\.\d{2}/))
    .map(line => {
      const priceMatch = line.match(/(\d+\.\d{2})/);
      const price = priceMatch ? parseFloat(priceMatch[1]) : 0;
      const item = line.replace(priceMatch[0], '').trim();
      return { item, price };
    })
    .filter(item => item.item && item.price > 0);

  return { merchantName, totalAmount, lineItems };
}

function categorizeItem(itemName) {
  const lowerName = itemName.toLowerCase();
  for (const [keyword, category] of Object.entries(CATEGORY_MAP)) {
    if (lowerName.includes(keyword)) {
      return category;
    }
  }
  return 'Other';
}

// Upload receipt
router.post('/upload', auth, async (req, res) => {
  try {
    const { receiptText } = req.body;

    if (!receiptText) {
      return res.status(400).json({ error: 'Receipt text is required' });
    }

    // Parse receipt with AI
    const parsedData = await parseReceiptWithAI(receiptText);

    // Categorize line items
    const categorizedLineItems = parsedData.lineItems.map(item => ({
      ...item,
      category: categorizeItem(item.item)
    }));

    // Create transaction
    const transaction = new Transaction({
      userId: req.user._id,
      merchantName: parsedData.merchantName,
      totalAmount: parsedData.totalAmount,
      lineItems: categorizedLineItems
    });

    await transaction.save();

    res.json({
      success: true,
      transaction: {
        merchantName: transaction.merchantName,
        totalAmount: transaction.totalAmount,
        lineItems: transaction.lineItems
      }
    });
  } catch (error) {
    console.error('Upload error:', error);
    res.status(500).json({ error: 'Failed to process receipt' });
  }
});

module.exports = router;