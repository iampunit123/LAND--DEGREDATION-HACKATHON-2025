const express = require('express');
const router = express.Router();
const multer = require('multer');
const { createReport, getReports, getUserReports } = require('../controllers/reportController');
const { protect, adminOnly } = require('../middleware/authMiddleware');

// Multer setup
const storage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, 'uploads/'),
  filename: (req, file, cb) => cb(null, Date.now() + '-' + file.originalname)
});
const upload = multer({ storage });

//  Add routes for regular users
router.post('/', protect, upload.single('image'), createReport);
router.get('/my-reports', protect, getUserReports); // User's own reports
router.get('/', protect, adminOnly, getReports);    // All reports (admin only)

module.exports = router;