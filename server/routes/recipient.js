const express = require('express');
const BloodRequest = require('../models/BloodRequest');
const Inventory = require('../models/Inventory');
const { authenticateToken, requireRecipient } = require('../middleware/auth');
const { validateBloodRequest, validateId, validatePagination } = require('../middleware/validation');

const router = express.Router();

// @route   POST /api/recipient/request
// @desc    Create a blood request
// @access  Private/Recipient
router.post('/request', authenticateToken, requireRecipient, validateBloodRequest, async (req, res) => {
  try {
    console.log('🔍 Blood request received:', req.body);
    console.log('👤 User ID:', req.user._id);
    
    const {
      bloodType,
      units,
      urgency,
      requiredDate,
      hospital,
      reason,
      patientName,
      patientAge,
      contactPerson
    } = req.body;

    // Check if blood is available in inventory
    // Temporarily commented out for testing
    /*
    const inventory = await Inventory.findOne({ bloodType });
    if (!inventory || inventory.availableUnits < units) {
      return res.status(400).json({
        message: 'Insufficient blood units available',
        available: inventory ? inventory.availableUnits : 0,
        requested: units
      });
    }
    */

    // Create blood request
    console.log('📝 Creating blood request with data:', {
      recipient: req.user._id,
      bloodType,
      units,
      urgency,
      requiredDate,
      hospital,
      reason,
      patientName,
      patientAge,
      contactPerson
    });
    
    const bloodRequest = new BloodRequest({
      recipient: req.user._id,
      bloodType,
      units,
      urgency,
      requiredDate,
      hospital,
      reason,
      patientName,
      patientAge,
      contactPerson
    });

    console.log('💾 Saving blood request...');
    await bloodRequest.save();
    console.log('✅ Blood request saved successfully!');

    // Populate recipient information
    await bloodRequest.populate('recipient', 'firstName lastName email phone');

    res.status(201).json({
      message: 'Blood request created successfully',
      request: {
        id: bloodRequest._id,
        bloodType: bloodRequest.bloodType,
        units: bloodRequest.units,
        urgency: bloodRequest.urgency,
        status: bloodRequest.status,
        requiredDate: bloodRequest.requiredDate,
        hospital: bloodRequest.hospital,
        patientName: bloodRequest.patientName
      }
    });
  } catch (error) {
    console.error('❌ Blood request creation error:', error);
    console.error('❌ Error details:', {
      name: error.name,
      message: error.message,
      stack: error.stack
    });
    res.status(500).json({ message: 'Server error creating blood request' });
  }
});

// @route   GET /api/recipient/requests
// @desc    Get recipient's blood requests
// @access  Private/Recipient
router.get('/requests', authenticateToken, requireRecipient, validatePagination, async (req, res) => {
  try {
    const { page = 1, limit = 10, status, urgency } = req.query;
    
    const query = { recipient: req.user._id };
    if (status) query.status = status;
    if (urgency) query.urgency = urgency;

    const requests = await BloodRequest.find(query)
      .sort({ requestDate: -1 })
      .limit(limit * 1)
      .skip((page - 1) * limit)
      .exec();

    const total = await BloodRequest.countDocuments(query);

    // Calculate statistics
    const stats = await BloodRequest.aggregate([
      { $match: { recipient: req.user._id } },
      {
        $group: {
          _id: null,
          totalRequests: { $sum: 1 },
          pendingRequests: { 
            $sum: { $cond: [{ $eq: ['$status', 'pending'] }, 1, 0] } 
          },
          approvedRequests: { 
            $sum: { $cond: [{ $eq: ['$status', 'approved'] }, 1, 0] } 
          },
          fulfilledRequests: { 
            $sum: { $cond: [{ $eq: ['$status', 'fulfilled'] }, 1, 0] } 
          },
          totalUnitsRequested: { $sum: '$units' }
        }
      }
    ]);

    res.json({
      requests,
      totalPages: Math.ceil(total / limit),
      currentPage: parseInt(page),
      total,
      stats: stats[0] || {
        totalRequests: 0,
        pendingRequests: 0,
        approvedRequests: 0,
        fulfilledRequests: 0,
        totalUnitsRequested: 0
      }
    });
  } catch (error) {
    console.error('Blood requests fetch error:', error);
    res.status(500).json({ message: 'Server error fetching blood requests' });
  }
});

// @route   GET /api/recipient/requests/:id
// @desc    Get specific blood request details
// @access  Private/Recipient
router.get('/requests/:id', authenticateToken, requireRecipient, validateId, async (req, res) => {
  try {
    const request = await BloodRequest.findOne({
      _id: req.params.id,
      recipient: req.user._id
    }).populate('recipient', 'firstName lastName email phone');

    if (!request) {
      return res.status(404).json({ message: 'Blood request not found' });
    }

    res.json({ request });
  } catch (error) {
    console.error('Blood request details error:', error);
    res.status(500).json({ message: 'Server error fetching blood request details' });
  }
});

// @route   PUT /api/recipient/requests/:id/cancel
// @desc    Cancel a blood request
// @access  Private/Recipient
router.put('/requests/:id/cancel', authenticateToken, requireRecipient, validateId, async (req, res) => {
  try {
    const request = await BloodRequest.findOne({
      _id: req.params.id,
      recipient: req.user._id,
      status: { $in: ['pending', 'approved'] }
    });

    if (!request) {
      return res.status(404).json({ 
        message: 'Blood request not found or cannot be cancelled' 
      });
    }

    // Check if request is within 24 hours of required date
    const hoursUntilRequired = (request.requiredDate - new Date()) / (1000 * 60 * 60);
    if (hoursUntilRequired < 24) {
      return res.status(400).json({ 
        message: 'Requests can only be cancelled at least 24 hours before the required date' 
      });
    }

    request.status = 'cancelled';
    await request.save();

    res.json({
      message: 'Blood request cancelled successfully',
      request: {
        id: request._id,
        status: request.status,
        requiredDate: request.requiredDate
      }
    });
  } catch (error) {
    console.error('Blood request cancellation error:', error);
    res.status(500).json({ message: 'Server error cancelling blood request' });
  }
});

// @route   GET /api/recipient/status/:id
// @desc    Check blood request status
// @access  Private/Recipient
router.get('/status/:id', authenticateToken, requireRecipient, validateId, async (req, res) => {
  try {
    const request = await BloodRequest.findOne({
      _id: req.params.id,
      recipient: req.user._id
    }).select('status requiredDate fulfilledDate assignedDonations');

    if (!request) {
      return res.status(404).json({ message: 'Blood request not found' });
    }

    const statusInfo = {
      status: request.status,
      requiredDate: request.requiredDate,
      fulfilledDate: request.fulfilledDate,
      isUrgent: request.isUrgent,
      isOverdue: request.isOverdue,
      daysUntilRequired: request.daysUntilRequired,
      assignedDonationsCount: request.assignedDonations.length
    };

    res.json({ statusInfo });
  } catch (error) {
    console.error('Status check error:', error);
    res.status(500).json({ message: 'Server error checking request status' });
  }
});

// @route   GET /api/recipient/availability
// @desc    Check blood availability by type
// @access  Private/Recipient
router.get('/availability', authenticateToken, requireRecipient, async (req, res) => {
  try {
    const { bloodType } = req.query;
    
    let query = {};
    if (bloodType) {
      query.bloodType = bloodType;
    }

    const inventory = await Inventory.find(query).sort({ bloodType: 1 });

    const availability = inventory.map(item => ({
      bloodType: item.bloodType,
      availableUnits: item.availableUnits,
      totalUnits: item.totalUnits,
      stockStatus: item.stockStatus,
      lastUpdated: item.lastUpdated
    }));

    res.json({ availability });
  } catch (error) {
    console.error('Availability check error:', error);
    res.status(500).json({ message: 'Server error checking blood availability' });
  }
});

// @route   GET /api/recipient/urgent-requests
// @desc    Get urgent blood requests for recipient
// @access  Private/Recipient
router.get('/urgent-requests', authenticateToken, requireRecipient, async (req, res) => {
  try {
    const urgentRequests = await BloodRequest.find({
      recipient: req.user._id,
      urgency: { $in: ['high', 'emergency'] },
      status: { $in: ['pending', 'approved'] }
    })
    .sort({ requiredDate: 1 })
    .limit(5);

    res.json({ urgentRequests });
  } catch (error) {
    console.error('Urgent requests error:', error);
    res.status(500).json({ message: 'Server error fetching urgent requests' });
  }
});

// @route   GET /api/recipient/stats
// @desc    Get recipient statistics
// @access  Private/Recipient
router.get('/stats', authenticateToken, requireRecipient, async (req, res) => {
  try {
    const stats = await BloodRequest.aggregate([
      { $match: { recipient: req.user._id } },
      {
        $group: {
          _id: null,
          totalRequests: { $sum: 1 },
          pendingRequests: { 
            $sum: { $cond: [{ $eq: ['$status', 'pending'] }, 1, 0] } 
          },
          approvedRequests: { 
            $sum: { $cond: [{ $eq: ['$status', 'approved'] }, 1, 0] } 
          },
          fulfilledRequests: { 
            $sum: { $cond: [{ $eq: ['$status', 'fulfilled'] }, 1, 0] } 
          },
          rejectedRequests: { 
            $sum: { $cond: [{ $eq: ['$status', 'rejected'] }, 1, 0] } 
          },
          cancelledRequests: { 
            $sum: { $cond: [{ $eq: ['$status', 'cancelled'] }, 1, 0] } 
          },
          totalUnitsRequested: { $sum: '$units' },
          averageUnitsPerRequest: { $avg: '$units' }
        }
      }
    ]);

    // Get blood type distribution
    const bloodTypeStats = await BloodRequest.aggregate([
      { $match: { recipient: req.user._id } },
      {
        $group: {
          _id: '$bloodType',
          count: { $sum: 1 },
          totalUnits: { $sum: '$units' },
          fulfilledCount: { 
            $sum: { $cond: [{ $eq: ['$status', 'fulfilled'] }, 1, 0] } 
          }
        }
      },
      { $sort: { count: -1 } }
    ]);

    // Get urgency distribution
    const urgencyStats = await BloodRequest.aggregate([
      { $match: { recipient: req.user._id } },
      {
        $group: {
          _id: '$urgency',
          count: { $sum: 1 },
          totalUnits: { $sum: '$units' }
        }
      },
      { $sort: { count: -1 } }
    ]);

    // Get monthly request trend for the last 12 months
    const monthlyTrend = await BloodRequest.aggregate([
      { 
        $match: { 
          recipient: req.user._id,
          requestDate: { $gte: new Date(new Date().setFullYear(new Date().getFullYear() - 1)) }
        } 
      },
      {
        $group: {
          _id: {
            year: { $year: '$requestDate' },
            month: { $month: '$requestDate' }
          },
          count: { $sum: 1 },
          totalUnits: { $sum: '$units' }
        }
      },
      { $sort: { '_id.year': 1, '_id.month': 1 } }
    ]);

    res.json({
      overall: stats[0] || {
        totalRequests: 0,
        pendingRequests: 0,
        approvedRequests: 0,
        fulfilledRequests: 0,
        rejectedRequests: 0,
        cancelledRequests: 0,
        totalUnitsRequested: 0,
        averageUnitsPerRequest: 0
      },
      bloodTypeDistribution: bloodTypeStats,
      urgencyDistribution: urgencyStats,
      monthlyTrend
    });
  } catch (error) {
    console.error('Recipient stats error:', error);
    res.status(500).json({ message: 'Server error fetching recipient statistics' });
  }
});

module.exports = router; 