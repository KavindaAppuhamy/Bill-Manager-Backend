// models/billModel.js
import mongoose from 'mongoose';

const billSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    year: {
      type: Number,
      required: true,
    },
    month: {
      type: String,
      required: true,
    },
    category: {
      type: String,
      required: true,
    },
    accountNumber: {
      type: String,
      required: true,
    },
    lastMonthArrears: {
      type: Number,
      default: 0,
    },
    amountDue: {
      type: Number,
      required: true,
    },
    totalAmountDue: {
      type: Number,
      default: 0,
    },
    amountPaid: {
      type: Number,
      required: true,
    },
    thisMonthArrears: {
      type: Number,
      default: 0,
    },
  },
  { timestamps: true }
);

// Index for faster queries
billSchema.index({ user: 1, year: 1, month: 1, category: 1 });

const Bill = mongoose.model('Bill', billSchema);

export default Bill;