// routes/billRoutes.js
import express from 'express';
import { 
  getBills, 
  addBill, 
  updateBill, 
  deleteBill, 
  getPreviousBill,
  getBillsByCategory,
  getBillStats
} from '../controllers/billController.js';
import { protect } from '../middleware/authMiddleware.js';

const router = express.Router();

// All bill routes require authentication
router.use(protect);

router.get('/', getBills);
router.post('/', addBill);
router.put('/:id', updateBill);
router.delete('/:id', deleteBill);
router.get('/previous', getPreviousBill);
router.get('/category/:category', getBillsByCategory);
router.get('/stats', getBillStats);

export default router;