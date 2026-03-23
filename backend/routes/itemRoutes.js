const express = require('express');
const router = express.Router();
const multer = require('multer');
const path = require('path');
const Item = require('../models/Item');
const { protect } = require('../middleware/authMiddleware');

// Multer setup
const storage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, 'uploads/'),
  filename: (req, file, cb) => cb(null, `${Date.now()}-${file.originalname}`),
});
const fileFilter = (req, file, cb) => {
  const allowed = /jpeg|jpg|png|gif|webp/;
  if (allowed.test(path.extname(file.originalname).toLowerCase()) && allowed.test(file.mimetype)) {
    cb(null, true);
  } else {
    cb(new Error('Images only!'), false);
  }
};
const upload = multer({ storage, fileFilter, limits: { fileSize: 5 * 1024 * 1024 } });

// @route   POST /api/items
// @desc    Report a lost or found item (starts as unapproved)
// @access  Private
router.post('/', protect, upload.single('image'), async (req, res) => {
  try {
    const { title, description, category, location, date, status } = req.body;
    if (!title || !description || !category || !location || !date || !status) {
      return res.status(400).json({ message: 'Please fill in all required fields' });
    }
    const item = await Item.create({
      title, description, category, location, date, status,
      image: req.file ? `/uploads/${req.file.filename}` : '',
      reportedBy: req.user._id,
      approved: false, // always starts unapproved
    });
    await item.populate('reportedBy', 'name email');
    res.status(201).json(item);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// @route   GET /api/items
// @desc    Get only APPROVED items (public view), filtered by visibleFields
// @access  Public
router.get('/', async (req, res) => {
  try {
    const { search, category, status } = req.query;
    let query = { approved: true }; // only show approved items

    if (search) query.title = { $regex: search, $options: 'i' };
    if (category) query.category = category;
    if (status) query.status = status;

    const items = await Item.find(query)
      .populate('reportedBy', 'name email')
      .sort({ createdAt: -1 });

    // Strip fields the admin has hidden
    const filtered = items.map((item) => {
      const obj = item.toObject();
      const visible = obj.visibleFields || [];
      const ALL = ['title', 'description', 'category', 'location', 'date', 'status', 'image'];
      ALL.forEach((field) => {
        if (!visible.includes(field)) {
          delete obj[field];
        }
      });
      return obj;
    });

    res.json(filtered);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// @route   GET /api/items/:id
// @desc    Get single item (public, approved only, respects visibleFields)
// @access  Public
router.get('/:id', async (req, res) => {
  try {
    const item = await Item.findOne({ _id: req.params.id, approved: true })
      .populate('reportedBy', 'name email');
    if (!item) return res.status(404).json({ message: 'Item not found or not yet approved' });

    const obj = item.toObject();
    const visible = obj.visibleFields || [];
    const ALL = ['title', 'description', 'category', 'location', 'date', 'status', 'image'];
    ALL.forEach((f) => { if (!visible.includes(f)) delete obj[f]; });

    res.json(obj);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// @route   PUT /api/items/:id/claim
// @access  Private
router.put('/:id/claim', protect, async (req, res) => {
  try {
    const item = await Item.findById(req.params.id);
    if (!item) return res.status(404).json({ message: 'Item not found' });
    item.status = 'claimed';
    await item.save();
    res.json(item);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// @route   DELETE /api/items/:id
// @access  Private (owner or admin)
router.delete('/:id', protect, async (req, res) => {
  try {
    const item = await Item.findById(req.params.id);
    if (!item) return res.status(404).json({ message: 'Item not found' });
    if (req.user.role !== 'admin' && item.reportedBy.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'Not authorized to delete this item' });
    }
    await item.deleteOne();
    res.json({ message: 'Item deleted successfully' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

module.exports = router;
