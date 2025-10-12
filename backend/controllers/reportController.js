const Report = require('../models/user');

// Create report
exports.createReport = async (req, res) => {
  try {
    console.log('📝 Creating report:', req.body);
    console.log('📁 File:', req.file);
    
    const report = new Report({
      name: req.body.name,
      user: req.user._id, // From auth middleware
      description: req.body.description,
      location: req.body.location,
      image: req.file ? req.file.filename : null,
      degradationType: req.body.degradationType,
      severity: req.body.severity
      
    });

    const savedReport = await report.save();
    
    // Populate user info for response
    await savedReport.populate('user', 'name email');
    
    res.status(201).json({
      success: true,
      message: 'Report submitted successfully',
      report: savedReport
    });
    
  } catch (error) {
    console.error('❌ Report creation error:', error);
    res.status(500).json({
      success: false,
      message: 'Error creating report',
      error: error.message
    });
  }
};


// Get user's own reports
exports.getUserReports = async (req, res) => {
  try {
    const reports = await Report.find({ user: req.user._id })
      .populate('user', 'name email')
      .sort({ createdAt: -1 });
    
    res.json({
      success: true,
      reports: reports
    });
    
  } catch (error) {
    console.error('❌ Get user reports error:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching reports',
      error: error.message
    });
  }
};

// Get all reports (admin only)
exports.getReports = async (req, res) => {
  try {
    const reports = await Report.find()
      .populate('user', 'name email')
      .sort({ createdAt: -1 });
    
    res.json({
      success: true,
      reports: reports
    });
    
  } catch (error) {
    console.error('❌ Get all reports error:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching reports',
      error: error.message
    });
  }
};