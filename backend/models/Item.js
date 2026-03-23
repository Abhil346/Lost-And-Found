const mongoose = require('mongoose');

const ALL_FIELDS = ['title', 'description', 'category', 'location', 'date', 'status', 'image'];

const itemSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, 'Title is required'],
      trim: true,
    },
    description: {
      type: String,
      required: [true, 'Description is required'],
    },
    category: {
      type: String,
      required: [true, 'Category is required'],
      enum: ['Electronics', 'Clothing', 'Accessories', 'Documents', 'Keys', 'Bags', 'Other'],
    },
    location: {
      type: String,
      required: [true, 'Location is required'],
    },
    date: {
      type: Date,
      required: [true, 'Date is required'],
    },
    status: {
      type: String,
      enum: ['lost', 'found', 'claimed'],
      required: [true, 'Status is required'],
    },
    image: {
      type: String,
      default: '',
    },
    reportedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    // Admin must approve before item is visible to public
    approved: {
      type: Boolean,
      default: false,
    },
    // Admin controls which fields are shown publicly
    visibleFields: {
      type: [String],
      default: ALL_FIELDS,
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Item', itemSchema);
