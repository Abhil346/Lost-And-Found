const express = require('express');
const router = express.Router();
const User = require('../models/User');
const Item = require('../models/Item');
const { protect, adminOnly } = require('../middleware/authMiddleware');

// @route   GET /api/admin/stats
router.get('/stats', protect, adminOnly, async (req, res) => {
  try {
    const totalUsers  = await User.countDocuments({ role: 'user' });
    const totalLost   = await Item.countDocuments({ status: 'lost' });
    const totalFound  = await Item.countDocuments({ status: 'found' });
    const totalClaimed= await Item.countDocuments({ status: 'claimed' });
    const totalItems  = await Item.countDocuments();
    const pending     = await Item.countDocuments({ approved: false });
    res.json({ totalUsers, totalLost, totalFound, totalClaimed, totalItems, pending });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// @route   GET /api/admin/items
// @desc    Get ALL items (approved + pending) for admin review
router.get('/items', protect, adminOnly, async (req, res) => {
  try {
    const items = await Item.find()
      .populate('reportedBy', 'name email')
      .sort({ createdAt: -1 });
    res.json(items);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// @route   PUT /api/admin/items/:id/approve
// @desc    Approve an item and set which fields are visible
router.put('/items/:id/approve', protect, adminOnly, async (req, res) => {
  try {
    const { visibleFields } = req.body; // array of field names to show publicly
    const item = await Item.findById(req.params.id);
    if (!item) return res.status(404).json({ message: 'Item not found' });

    item.approved = true;
    if (visibleFields && Array.isArray(visibleFields)) {
      item.visibleFields = visibleFields;
    }
    await item.save();
    res.json(item);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// @route   PUT /api/admin/items/:id/reject
// @desc    Reject (unapprove) an item
router.put('/items/:id/reject', protect, adminOnly, async (req, res) => {
  try {
    const item = await Item.findById(req.params.id);
    if (!item) return res.status(404).json({ message: 'Item not found' });
    item.approved = false;
    await item.save();
    res.json(item);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// @route   PUT /api/admin/items/:id/fields
// @desc    Update visible fields on an already-approved item
router.put('/items/:id/fields', protect, adminOnly, async (req, res) => {
  try {
    const { visibleFields } = req.body;
    const item = await Item.findById(req.params.id);
    if (!item) return res.status(404).json({ message: 'Item not found' });
    item.visibleFields = visibleFields;
    await item.save();
    res.json(item);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// @route   GET /api/admin/users
router.get('/users', protect, adminOnly, async (req, res) => {
  try {
    const users = await User.find().select('-password').sort({ createdAt: -1 });
    res.json(users);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// @route   DELETE /api/admin/users/:id
router.delete('/users/:id', protect, adminOnly, async (req, res) => {
  try {
    const user = await User.findById(req.params.id);
    if (!user) return res.status(404).json({ message: 'User not found' });
    if (user.role === 'admin') return res.status(400).json({ message: 'Cannot delete admin users' });
    await user.deleteOne();
    res.json({ message: 'User deleted successfully' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

module.exports = router;
