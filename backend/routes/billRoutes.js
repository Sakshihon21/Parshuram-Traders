const express = require('express');
const router = express.Router();
const Bill = require('../models/Bill');
const Product = require('../models/Product');
const { protect } = require('../middleware/auth');

// GET /api/bills
router.get('/', protect, async (req, res) => {
  try {
    const bills = await Bill.find().populate('customer').populate('items.product');
    res.status(200).json({ success: true, count: bills.length, data: bills });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// POST /api/bills
router.post('/', protect, async (req, res) => {
  try {
    const bill = await Bill.create(req.body);
    
    // Update product stock
    for (let item of req.body.items) {
      const product = await Product.findById(item.product);
      if (product) {
        product.stock -= item.quantity;
        await product.save();
      }
    }

    res.status(201).json({ success: true, data: bill });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

module.exports = router;
