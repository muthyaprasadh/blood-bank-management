const express = require('express');
const User = require('../models/User');
const Donation = require('../models/Donation');
const BloodRequest = require('../models/BloodRequest');
const Inventory = require('../models/Inventory');
const { authenticateToken, requireAdmin } = require('../middleware/auth');
const { validateId, validatePagination } = require('../middleware/validation');

const router = express.Router();

// @route   GET /api/admin/dashboard
// @desc    Get admin dashboard overview
// @access  Private/Admin
router.get('/dashboard', authenticateToken, requireAdmin, async (req, res) => {
  try {
    // Get quick statistics
    const [
      totalUsers,
      totalDonations,
      totalRequests,
      inventorySummary
    ] = await Promise.all([
      User.countDocuments(),
      Donation.countDocuments(),
      BloodRequest.countDocuments(),
      Inventory.getSummary()
    ]);

    // Get recent activities
    const recentDonations = await Donation.find()
      .populate('donor', 'firstName lastName')
      .sort({ createdAt: -1 })
      .limit(5);

    const recentRequests = await BloodRequest.find()
      .populate('recipient', 'firstName lastName')
      .sort({ requestDate: -1 })
      .limit(5);

    // Get urgent requests
    const urgentRequests = await BloodRequest.find({
      urgency: { $in: ['high', 'emergency'] },
      status: { $in: ['pending', 'approved'] }
    })
    .populate('recipient', 'firstName lastName')
    .sort({ requiredDate: 1 })
    .limit(5);

    // Get low stock alerts
    const lowStock = await Inventory.find({
      $or: [
        { availableUnits: 0 },
        { availableUnits: { $lte: '$criticalLevel' } }
      ]
    });

    res.json({
      overview: {
        totalUsers,
        totalDonations,
        totalRequests,
        ...inventorySummary
      },
      recentActivities: {
        donations: recentDonations,
        requests: recentRequests
      },
      urgentRequests,
      lowStockAlerts: lowStock
    });
  } catch (error) {
    console.error('Dashboard error:', error);
    res.status(500).json({ message: 'Server error fetching dashboard data' });
  }
});

// @route   GET /api/admin/inventory
// @desc    Get blood inventory
// @access  Private/Admin
router.get('/inventory', authenticateToken, requireAdmin, async (req, res) => {
  try {
    const inventory = await Inventory.find().sort({ bloodType: 1 });

    const inventoryWithDetails = inventory.map(item => ({
      ...item.toObject(),
      stockStatus: item.stockStatus,
      utilizationPercentage: item.utilizationPercentage
    }));

    res.json({ inventory: inventoryWithDetails });
  } catch (error) {
    console.error('Inventory fetch error:', error);
    res.status(500).json({ message: 'Server error fetching inventory' });
  }
});

// @route   PUT /api/admin/inventory/:bloodType
// @desc    Update blood inventory
// @access  Private/Admin
router.put('/inventory/:bloodType', authenticateToken, requireAdmin, async (req, res) => {
  try {
    const { bloodType } = req.params;
    const { availableUnits, reservedUnits, criticalLevel, notes } = req.body;

    const inventory = await Inventory.findOne({ bloodType });
    if (!inventory) {
      return res.status(404).json({ message: 'Blood type not found in inventory' });
    }

    const updateFields = {};
    if (availableUnits !== undefined) updateFields.availableUnits = availableUnits;
    if (reservedUnits !== undefined) updateFields.reservedUnits = reservedUnits;
    if (criticalLevel !== undefined) updateFields.criticalLevel = criticalLevel;
    if (notes !== undefined) updateFields.notes = notes;

    updateFields.lastUpdated = new Date();

    const updatedInventory = await Inventory.findByIdAndUpdate(
      inventory._id,
      updateFields,
      { new: true, runValidators: true }
    );

    res.json({
      message: 'Inventory updated successfully',
      inventory: updatedInventory
    });
  } catch (error) {
    console.error('Inventory update error:', error);
    res.status(500).json({ message: 'Server error updating inventory' });
  }
});

// @route   POST /api/admin/inventory/add
// @desc    Add blood units to inventory
// @access  Private/Admin
router.post('/inventory/add', authenticateToken, requireAdmin, async (req, res) => {
  try {
    const { bloodType, units, type = 'available' } = req.body;

    if (!bloodType || !units || units <= 0) {
      return res.status(400).json({ message: 'Blood type and positive units are required' });
    }

    const inventory = await Inventory.findOne({ bloodType });
    if (!inventory) {
      return res.status(404).json({ message: 'Blood type not found in inventory' });
    }

    await inventory.addUnits(units, type);

    res.json({
      message: `${units} units of ${bloodType} added successfully`,
      inventory
    });
  } catch (error) {
    console.error('Inventory add error:', error);
    res.status(500).json({ message: 'Server error adding to inventory' });
  }
});

// @route   GET /api/admin/requests
// @desc    Get all blood requests
// @access  Private/Admin
router.get('/requests', authenticateToken, requireAdmin, validatePagination, async (req, res) => {
  try {
    const { page = 1, limit = 10, status, urgency, bloodType } = req.query;
    
    const query = {};
    if (status) query.status = status;
    if (urgency) query.urgency = urgency;
    if (bloodType) query.bloodType = bloodType;

    const requests = await BloodRequest.find(query)
      .populate('recipient', 'firstName lastName email phone')
      .sort({ requestDate: -1 })
      .limit(limit * 1)
      .skip((page - 1) * limit)
      .exec();

    const total = await BloodRequest.countDocuments(query);

    res.json({
      requests,
      totalPages: Math.ceil(total / limit),
      currentPage: parseInt(page),
      total
    });
  } catch (error) {
    console.error('Requests fetch error:', error);
    res.status(500).json({ message: 'Server error fetching requests' });
  }
});

// @route   PUT /api/admin/requests/:id/approve
// @desc    Approve a blood request
// @access  Private/Admin
router.put('/requests/:id/approve', authenticateToken, requireAdmin, validateId, async (req, res) => {
  try {
    const { adminNotes } = req.body;

    const request = await BloodRequest.findById(req.params.id);
    if (!request) {
      return res.status(404).json({ message: 'Blood request not found' });
    }

    if (request.status !== 'pending') {
      return res.status(400).json({ message: 'Request is not in pending status' });
    }

    // Check inventory availability
    const inventory = await Inventory.findOne({ bloodType: request.bloodType });
    if (!inventory || inventory.availableUnits < request.units) {
      return res.status(400).json({
        message: 'Insufficient blood units available for approval',
        available: inventory ? inventory.availableUnits : 0,
        requested: request.units
      });
    }

    // Reserve the units
    await inventory.reserveUnits(request.units);

    // Update request status
    request.status = 'approved';
    if (adminNotes) request.adminNotes = adminNotes;
    await request.save();

    await request.populate('recipient', 'firstName lastName email phone');

    res.json({
      message: 'Blood request approved successfully',
      request
    });
  } catch (error) {
    console.error('Request approval error:', error);
    res.status(500).json({ message: 'Server error approving request' });
  }
});

// @route   PUT /api/admin/requests/:id/reject
// @desc    Reject a blood request
// @access  Private/Admin
router.put('/requests/:id/reject', authenticateToken, requireAdmin, validateId, async (req, res) => {
  try {
    const { rejectionReason, adminNotes } = req.body;

    if (!rejectionReason) {
      return res.status(400).json({ message: 'Rejection reason is required' });
    }

    const request = await BloodRequest.findById(req.params.id);
    if (!request) {
      return res.status(404).json({ message: 'Blood request not found' });
    }

    if (request.status !== 'pending') {
      return res.status(400).json({ message: 'Request is not in pending status' });
    }

    // Update request status
    request.status = 'rejected';
    request.rejectionReason = rejectionReason;
    if (adminNotes) request.adminNotes = adminNotes;
    await request.save();

    await request.populate('recipient', 'firstName lastName email phone');

    res.json({
      message: 'Blood request rejected successfully',
      request
    });
  } catch (error) {
    console.error('Request rejection error:', error);
    res.status(500).json({ message: 'Server error rejecting request' });
  }
});

// @route   PUT /api/admin/requests/:id/fulfill
// @desc    Mark a blood request as fulfilled
// @access  Private/Admin
router.put('/requests/:id/fulfill', authenticateToken, requireAdmin, validateId, async (req, res) => {
  try {
    const request = await BloodRequest.findById(req.params.id);
    if (!request) {
      return res.status(404).json({ message: 'Blood request not found' });
    }

    if (request.status !== 'approved') {
      return res.status(400).json({ message: 'Request is not in approved status' });
    }

    // Update request status
    request.status = 'fulfilled';
    request.fulfilledDate = new Date();
    await request.save();

    await request.populate('recipient', 'firstName lastName email phone');

    res.json({
      message: 'Blood request fulfilled successfully',
      request
    });
  } catch (error) {
    console.error('Request fulfillment error:', error);
    res.status(500).json({ message: 'Server error fulfilling request' });
  }
});

// @route   GET /api/admin/donations
// @desc    Get all donations
// @access  Private/Admin
router.get('/donations', authenticateToken, requireAdmin, validatePagination, async (req, res) => {
  try {
    const { page = 1, limit = 10, status, bloodType } = req.query;
    
    const query = {};
    if (status) query.status = status;
    if (bloodType) query.bloodType = bloodType;

    const donations = await Donation.find(query)
      .populate('donor', 'firstName lastName email phone')
      .sort({ scheduledDate: -1 })
      .limit(limit * 1)
      .skip((page - 1) * limit)
      .exec();

    const total = await Donation.countDocuments(query);

    res.json({
      donations,
      totalPages: Math.ceil(total / limit),
      currentPage: parseInt(page),
      total
    });
  } catch (error) {
    console.error('Donations fetch error:', error);
    res.status(500).json({ message: 'Server error fetching donations' });
  }
});

// @route   PUT /api/admin/donations/:id/complete
// @desc    Mark a donation as completed
// @access  Private/Admin
router.put('/donations/:id/complete', authenticateToken, requireAdmin, validateId, async (req, res) => {
  try {
    const { healthCheck, donationAmount, staffNotes } = req.body;

    const donation = await Donation.findById(req.params.id);
    if (!donation) {
      return res.status(404).json({ message: 'Donation not found' });
    }

    if (donation.status !== 'scheduled') {
      return res.status(400).json({ message: 'Donation is not in scheduled status' });
    }

    // Update donation
    donation.status = 'completed';
    donation.actualDate = new Date();
    if (healthCheck) donation.healthCheck = healthCheck;
    if (donationAmount) donation.donationAmount = donationAmount;
    if (staffNotes) donation.staffNotes = staffNotes;

    await donation.save();

    // Add to inventory
    const inventory = await Inventory.findOne({ bloodType: donation.bloodType });
    if (inventory) {
      await inventory.addUnits(donation.donationAmount, 'available');
    }

    await donation.populate('donor', 'firstName lastName email phone');

    res.json({
      message: 'Donation completed successfully',
      donation
    });
  } catch (error) {
    console.error('Donation completion error:', error);
    res.status(500).json({ message: 'Server error completing donation' });
  }
});

// @route   GET /api/admin/analytics
// @desc    Get analytics data
// @access  Private/Admin
router.get('/analytics', authenticateToken, requireAdmin, async (req, res) => {
  try {
    const { period = '30' } = req.query; // days
    const startDate = new Date();
    startDate.setDate(startDate.getDate() - parseInt(period));

    // Donation analytics
    const donationStats = await Donation.aggregate([
      { $match: { createdAt: { $gte: startDate } } },
      {
        $group: {
          _id: null,
          totalDonations: { $sum: 1 },
          completedDonations: { $sum: { $cond: [{ $eq: ['$status', 'completed'] }, 1, 0] } },
          totalBloodCollected: { $sum: { $cond: [{ $eq: ['$status', 'completed'] }, '$donationAmount', 0] } }
        }
      }
    ]);

    // Request analytics
    const requestStats = await BloodRequest.aggregate([
      { $match: { requestDate: { $gte: startDate } } },
      {
        $group: {
          _id: null,
          totalRequests: { $sum: 1 },
          pendingRequests: { $sum: { $cond: [{ $eq: ['$status', 'pending'] }, 1, 0] } },
          approvedRequests: { $sum: { $cond: [{ $eq: ['$status', 'approved'] }, 1, 0] } },
          fulfilledRequests: { $sum: { $cond: [{ $eq: ['$status', 'fulfilled'] }, 1, 0] } },
          totalUnitsRequested: { $sum: '$units' }
        }
      }
    ]);

    // Blood type distribution
    const bloodTypeDistribution = await Donation.aggregate([
      { $match: { status: 'completed', actualDate: { $gte: startDate } } },
      {
        $group: {
          _id: '$bloodType',
          count: { $sum: 1 },
          totalAmount: { $sum: '$donationAmount' }
        }
      },
      { $sort: { count: -1 } }
    ]);

    // Monthly trends
    const monthlyDonations = await Donation.aggregate([
      { $match: { status: 'completed', actualDate: { $gte: startDate } } },
      {
        $group: {
          _id: {
            year: { $year: '$actualDate' },
            month: { $month: '$actualDate' }
          },
          count: { $sum: 1 },
          totalAmount: { $sum: '$donationAmount' }
        }
      },
      { $sort: { '_id.year': 1, '_id.month': 1 } }
    ]);

    const monthlyRequests = await BloodRequest.aggregate([
      { $match: { requestDate: { $gte: startDate } } },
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
      period: `${period} days`,
      donationStats: donationStats[0] || {
        totalDonations: 0,
        completedDonations: 0,
        totalBloodCollected: 0
      },
      requestStats: requestStats[0] || {
        totalRequests: 0,
        pendingRequests: 0,
        approvedRequests: 0,
        fulfilledRequests: 0,
        totalUnitsRequested: 0
      },
      bloodTypeDistribution,
      monthlyTrends: {
        donations: monthlyDonations,
        requests: monthlyRequests
      }
    });
  } catch (error) {
    console.error('Analytics error:', error);
    res.status(500).json({ message: 'Server error fetching analytics' });
  }
});

// @route   GET /api/admin/users
// @desc    Get all users with filtering
// @access  Private/Admin
router.get('/users', authenticateToken, requireAdmin, validatePagination, async (req, res) => {
  try {
    const { page = 1, limit = 10, role, search, isActive } = req.query;
    
    const query = {};
    if (role) query.role = role;
    if (isActive !== undefined) query.isActive = isActive === 'true';
    if (search) {
      query.$or = [
        { firstName: { $regex: search, $options: 'i' } },
        { lastName: { $regex: search, $options: 'i' } },
        { email: { $regex: search, $options: 'i' } }
      ];
    }

    const users = await User.find(query)
      .select('-password')
      .sort({ createdAt: -1 })
      .limit(limit * 1)
      .skip((page - 1) * limit)
      .exec();

    const total = await User.countDocuments(query);

    res.json({
      users,
      totalPages: Math.ceil(total / limit),
      currentPage: parseInt(page),
      total
    });
  } catch (error) {
    console.error('Users fetch error:', error);
    res.status(500).json({ message: 'Server error fetching users' });
  }
});

module.exports = router; 