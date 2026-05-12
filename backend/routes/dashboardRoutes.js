const express = require('express');
const router = express.Router();
const Product = require('../models/Product');
const Bill = require('../models/Bill');
const Customer = require('../models/Customer');
const { protect } = require('../middleware/auth');

// GET /api/dashboard/stats
router.get('/stats', protect, async (req, res) => {
  try {
    const productsCount = await Product.countDocuments();
    const customersCount = await Customer.countDocuments();

    // Total sales and bills
    const bills = await Bill.find()
      .populate('items.product')
      .populate('customer');
    const totalSales = bills.reduce((acc, bill) => acc + bill.grandTotal, 0);

    // Low stock products
    const lowStockCount = await Product.countDocuments({ stock: { $lt: 10 } });

    // Recent bills (latest 5)
    const recentBills = [...bills]
      .sort((a, b) => new Date(b.date) - new Date(a.date))
      .slice(0, 5);

   
    const allCategories = ['Tiles', 'Hardware', 'Bathroom Accessories', 'Others'];

    const categoryAgg = await Product.aggregate([
      { $group: { _id: '$category', count: { $sum: 1 } } }
    ]);

    // Start with 0 for every category, then fill in real counts
    const categoryMap = {};
    allCategories.forEach(cat => { categoryMap[cat] = 0; });
    categoryAgg.forEach(item => {
      if (item._id) categoryMap[item._id] = item.count;
    });

    // ── Month-wise sales (last 6 months) ─────────────────────────────────────
    const monthNames = ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];
    const currentMonth = new Date().getMonth();
    const salesDataLabels = [];
    const salesDataValues = [];

    for (let i = 5; i >= 0; i--) {
      const targetMonthIndex = (currentMonth - i + 12) % 12;
      salesDataLabels.push(monthNames[targetMonthIndex]);
      const monthBills = bills.filter(b => new Date(b.date).getMonth() === targetMonthIndex);
      const monthTotal = monthBills.reduce((acc, b) => acc + b.grandTotal, 0);
      salesDataValues.push(monthTotal);
    }

    res.status(200).json({
      success: true,
      data: {
        productsCount,
        customersCount,
        totalSales,
        lowStockCount,
        recentBills,
        salesData: { labels: salesDataLabels, values: salesDataValues },
        categoryData: Object.values(categoryMap),
        categoryLabels: Object.keys(categoryMap),
        allBills: bills
      }
    });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

module.exports = router;
