const express = require('express');
const { Transaction } = require('../config/database');
const auth = require('../middleware/auth');

const router = express.Router();

// Get dashboard data
router.get('/', auth, async (req, res) => {
  try {
    const userId = req.user._id;
    const now = new Date();
    const currentMonth = new Date(now.getFullYear(), now.getMonth(), 1);
    const lastMonth = new Date(now.getFullYear(), now.getMonth() - 1, 1);
    const lastMonthEnd = new Date(now.getFullYear(), now.getMonth(), 0);

    // Get current month transactions
    const currentTransactions = await Transaction.find({
      userId,
      date: { $gte: currentMonth }
    });

    // Get last month transactions
    const lastMonthTransactions = await Transaction.find({
      userId,
      date: { $gte: lastMonth, $lte: lastMonthEnd }
    });

    // Calculate totals
    const calculateTotals = (transactions) => {
      let indulgenceTotal = 0;
      let growthTotal = 0;

      transactions.forEach(transaction => {
        transaction.lineItems.forEach(item => {
          if (item.category === 'Over-Indulgence') {
            indulgenceTotal += item.price;
          } else if (item.category === 'Growth') {
            growthTotal += item.price;
          }
        });
      });

      return { indulgenceTotal, growthTotal };
    };

    const currentTotals = calculateTotals(currentTransactions);
    const lastMonthTotals = calculateTotals(lastMonthTransactions);

    res.json({
      indulgenceTotal: currentTotals.indulgenceTotal,
      growthTotal: currentTotals.growthTotal,
      indulgenceLastMonth: lastMonthTotals.indulgenceTotal,
      growthLastMonth: lastMonthTotals.growthTotal
    });
  } catch (error) {
    console.error('Dashboard error:', error);
    res.status(500).json({ error: 'Failed to fetch dashboard data' });
  }
});

// Get nudge
router.get('/nudge', auth, async (req, res) => {
  try {
    const userId = req.user._id;
    const now = new Date();
    const currentMonth = new Date(now.getFullYear(), now.getMonth(), 1);
    const lastMonth = new Date(now.getFullYear(), now.getMonth() - 1, 1);

    // Get transactions for analysis
    const currentTransactions = await Transaction.find({
      userId,
      date: { $gte: currentMonth }
    });

    const lastMonthTransactions = await Transaction.find({
      userId,
      date: { $gte: lastMonth, $lt: currentMonth }
    });

    // Calculate category spending
    const calculateCategorySpending = (transactions) => {
      const spending = {};
      transactions.forEach(transaction => {
        transaction.lineItems.forEach(item => {
          spending[item.category] = (spending[item.category] || 0) + item.price;
        });
      });
      return spending;
    };

    const currentSpending = calculateCategorySpending(currentTransactions);
    const lastMonthSpending = calculateCategorySpending(lastMonthTransactions);

    const indulgenceTotal = currentSpending['Over-Indulgence'] || 0;
    const growthTotal = currentSpending['Growth'] || 0;
    const indulgenceLastMonth = lastMonthSpending['Over-Indulgence'] || 0;
    const growthLastMonth = lastMonthSpending['Growth'] || 0;

    // Nudge logic
    let showNudge = false;
    let message = '';
    let recommendationCategory = '';

    if ((indulgenceTotal > indulgenceLastMonth * 1.2) && (growthTotal < growthLastMonth)) {
      showNudge = true;
      const increase = indulgenceTotal - indulgenceLastMonth;
      recommendationCategory = 'Books';
      message = `You've spent $${increase.toFixed(2)} more on 'Over-Indulgence' this month. How about redirecting that to your 'Reading' goal?`;
    }

    res.json({
      showNudge,
      message,
      recommendationCategory
    });
  } catch (error) {
    console.error('Nudge error:', error);
    res.status(500).json({ error: 'Failed to generate nudge' });
  }
});

// Get recommendations
router.get('/recommendations', auth, async (req, res) => {
  try {
    const { category } = req.query;

    // Hardcoded recommendations for MVP
    const recommendations = {
      'Books': [
        {
          title: "The Psychology of Money",
          link: "https://amzn.to/3sample-affiliate-link-1",
          price: "$12.99",
          description: "Timeless lessons on wealth, greed, and happiness"
        },
        {
          title: "Atomic Habits",
          link: "https://amzn.to/3sample-affiliate-link-2", 
          price: "$11.49",
          description: "Build good habits and break bad ones"
        },
        {
          title: "Deep Work",
          link: "https://amzn.to/3sample-affiliate-link-3",
          price: "$14.99",
          description: "Rules for focused success in a distracted world"
        }
      ],
      'Courses': [
        {
          title: "Financial Literacy 101",
          link: "https://coursera.pxf.io/sample-affiliate-4",
          price: "$49.99",
          description: "Master personal finance basics"
        },
        {
          title: "Mindful Spending Course",
          link: "https://udemy.com/sample-affiliate-5",
          price: "$29.99", 
          description: "Develop conscious spending habits"
        }
      ]
    };

    const categoryRecs = recommendations[category] || recommendations['Books'];
    res.json(categoryRecs);
  } catch (error) {
    console.error('Recommendations error:', error);
    res.status(500).json({ error: 'Failed to fetch recommendations' });
  }
});

module.exports = router;