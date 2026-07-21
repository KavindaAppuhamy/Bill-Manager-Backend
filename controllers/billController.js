// controllers/billController.js
import Bill from '../models/billModel.js';

// -------------------------
// GET ALL BILLS (User-specific)
// -------------------------
export const getBills = async (req, res) => {
  try {
    const monthOrder = {
      January: 1, February: 2, March: 3, April: 4,
      May: 5, June: 6, July: 7, August: 8,
      September: 9, October: 10, November: 11, December: 12
    };

    // Only get bills belonging to the logged-in user
    const bills = await Bill.find({ user: req.user.id })
      .sort({ year: -1, createdAt: -1 });

    // Sort by year (descending) and month (descending)
    const sortedBills = bills.sort((a, b) => {
      if (a.year !== b.year) return b.year - a.year;
      return monthOrder[b.month] - monthOrder[a.month];
    });

    res.json(sortedBills);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// -------------------------
// ADD NEW BILL (User-specific)
// -------------------------
export const addBill = async (req, res) => {
  try {
    // Check if bill already exists for this user, month, year, category
    const existingBill = await Bill.findOne({
      user: req.user.id,
      year: req.body.year,
      month: req.body.month,
      category: req.body.category,
      accountNumber: req.body.accountNumber,
    });

    if (existingBill) {
      return res.status(400).json({ 
        message: 'Bill already exists for this month and category' 
      });
    }

    // Add user ID to the bill
    const billData = {
      ...req.body,
      user: req.user.id,
    };

    const bill = new Bill(billData);
    const saved = await bill.save();
    res.status(201).json(saved);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};

// -------------------------
// UPDATE BILL (User-specific)
// -------------------------
export const updateBill = async (req, res) => {
  try {
    const { id } = req.params;
    
    // Check if bill exists and belongs to the user
    const existingBill = await Bill.findOne({
      _id: id,
      user: req.user.id,
    });

    if (!existingBill) {
      return res.status(404).json({ message: 'Bill not found or unauthorized' });
    }

    const updated = await Bill.findByIdAndUpdate(id, req.body, { 
      new: true,
      runValidators: true 
    });
    
    res.json(updated);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};

// -------------------------
// DELETE BILL (User-specific)
// -------------------------
export const deleteBill = async (req, res) => {
  try {
    const { id } = req.params;
    
    // Check if bill exists and belongs to the user
    const bill = await Bill.findOne({
      _id: id,
      user: req.user.id,
    });

    if (!bill) {
      return res.status(404).json({ message: 'Bill not found or unauthorized' });
    }

    await Bill.findByIdAndDelete(id);
    res.json({ message: 'Bill deleted successfully' });
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};

// -------------------------
// GET PREVIOUS MONTH'S BILL (User-specific)
// -------------------------
export const getPreviousBill = async (req, res) => {
  try {
    const { year, month, category, accountNumber } = req.query;

    if (!year || !month || !category || !accountNumber) {
      return res.json(null);
    }

    const months = [
      "January","February","March","April","May","June",
      "July","August","September","October","November","December"
    ];

    let index = months.indexOf(month);
    if (index === -1) return res.json(null);

    let prevMonth = index === 0 ? months[11] : months[index - 1];
    let prevYear = index === 0 ? Number(year) - 1 : Number(year);

    // Find previous bill for this user
    const previousBill = await Bill.findOne({
      user: req.user.id,
      year: prevYear,
      month: prevMonth,
      category,
      accountNumber
    }).sort({ createdAt: -1 });

    res.json(previousBill || null);
  } catch (error) {
    res.status(500).json({ message: "Server error", error });
  }
};

// -------------------------
// GET BILLS BY CATEGORY (User-specific)
// -------------------------
export const getBillsByCategory = async (req, res) => {
  try {
    const { category } = req.params;
    const bills = await Bill.find({ 
      user: req.user.id,
      category 
    }).sort({ year: -1, month: -1 });
    res.json(bills);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// -------------------------
// GET BILL STATISTICS (User-specific)
// -------------------------
export const getBillStats = async (req, res) => {
  try {
    const stats = await Bill.aggregate([
      { $match: { user: req.user._id } },
      {
        $group: {
          _id: null,
          totalBills: { $sum: 1 },
          totalPaid: { $sum: '$amountPaid' },
          totalArrears: { $sum: '$thisMonthArrears' },
          totalDue: { $sum: '$totalAmountDue' },
          categories: { $addToSet: '$category' }
        }
      }
    ]);

    res.json(stats[0] || {
      totalBills: 0,
      totalPaid: 0,
      totalArrears: 0,
      totalDue: 0,
      categories: []
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};