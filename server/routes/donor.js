const express = require('express');
const Donation = require('../models/Donation');
const User = require('../models/User');
const { authenticateToken, requireDonor } = require('../middleware/auth');
const { validateDonationSchedule, validateId, validatePagination } = require('../middleware/validation');

const router = express.Router();

// @route   POST /api/donor/schedule
// @desc    Schedule a blood donation
// @access  Private/Donor
router.post('/schedule', authenticateToken, requireDonor, validateDonationSchedule, async (req, res) => {
  try {
    const { bloodType, scheduledDate, scheduledTime, location, notes } = req.body;

    // Check donor eligibility
    const donor = await User.findById(req.user._id);
    if (!donor.checkEligibility()) {
      return res.status(400).json({ 
        message: 'You are not eligible to donate at this time',
        reasons: {
          age: donor.dateOfBirth ? (new Date().getFullYear() - donor.dateOfBirth.getFullYear()) < 18 : true,
          recentDonation: donor.lastDonation ? 
            (new Date() - donor.lastDonation) < (56 * 24 * 60 * 60 * 1000) : false,
          healthStatus: !donor.isEligible
        }
      });
    }

    // Check if donor already has a scheduled donation on the same date
    const existingDonation = await Donation.findOne({
      donor: req.user._id,
      scheduledDate: {
        $gte: new Date(scheduledDate).setHours(0, 0, 0, 0),
        $lt: new Date(scheduledDate).setHours(23, 59, 59, 999)
      },
      status: { $in: ['scheduled', 'completed'] }
    });

    if (existingDonation) {
      return res.status(400).json({ 
        message: 'You already have a donation scheduled for this date' 
      });
    }

    // Create new donation
    const donation = new Donation({
      donor: req.user._id,
      bloodType,
      scheduledDate,
      scheduledTime,
      location,
      notes
    });

    await donation.save();

    // Populate donor information
    await donation.populate('donor', 'firstName lastName email phone');

    res.status(201).json({
      message: 'Donation scheduled successfully',
      donation: {
        id: donation._id,
        bloodType: donation.bloodType,
        scheduledDate: donation.scheduledDate,
        scheduledTime: donation.scheduledTime,
        location: donation.location,
        status: donation.status,
        notes: donation.notes
      }
    });
  } catch (error) {
    console.error('Donation scheduling error:', error);
    res.status(500).json({ message: 'Server error scheduling donation' });
  }
});

// @route   PUT /api/donor/schedule/:id/checklist
// @desc    Complete donation checklist
// @access  Private/Donor
router.put('/schedule/:id/checklist', authenticateToken, requireDonor, validateId, async (req, res) => {
  try {
    const { checklist } = req.body;
    
    const donation = await Donation.findOne({
      _id: req.params.id,
      donor: req.user._id,
      status: 'scheduled'
    });

    if (!donation) {
      return res.status(404).json({ message: 'Scheduled donation not found' });
    }

    // Update checklist
    donation.checklist = {
      ...donation.checklist,
      ...checklist,
      checklistCompleted: true,
      checklistCompletedAt: new Date()
    };

    await donation.save();

    res.json({
      message: 'Checklist completed successfully',
      donation: {
        id: donation._id,
        checklist: donation.checklist
      }
    });
  } catch (error) {
    console.error('Checklist completion error:', error);
    res.status(500).json({ message: 'Server error completing checklist' });
  }
});

// @route   GET /api/donor/history
// @desc    Get donor's donation history
// @access  Private/Donor
router.get('/history', authenticateToken, requireDonor, validatePagination, async (req, res) => {
  try {
    const { page = 1, limit = 10, status } = req.query;
    
    const query = { donor: req.user._id };
    if (status) query.status = status;

    const donations = await Donation.find(query)
      .sort({ scheduledDate: -1 })
      .limit(limit * 1)
      .skip((page - 1) * limit)
      .exec();

    const total = await Donation.countDocuments(query);

    // Calculate statistics
    const stats = await Donation.aggregate([
      { $match: { donor: req.user._id } },
      {
        $group: {
          _id: null,
          totalDonations: { $sum: 1 },
          completedDonations: { 
            $sum: { $cond: [{ $eq: ['$status', 'completed'] }, 1, 0] } 
          },
          totalBloodDonated: { 
            $sum: { $cond: [{ $eq: ['$status', 'completed'] }, '$donationAmount', 0] } 
          }
        }
      }
    ]);

    res.json({
      donations,
      totalPages: Math.ceil(total / limit),
      currentPage: parseInt(page),
      total,
      stats: stats[0] || {
        totalDonations: 0,
        completedDonations: 0,
        totalBloodDonated: 0
      }
    });
  } catch (error) {
    console.error('Donation history error:', error);
    res.status(500).json({ message: 'Server error fetching donation history' });
  }
});

// @route   GET /api/donor/history/:id
// @desc    Get specific donation details
// @access  Private/Donor
router.get('/history/:id', authenticateToken, requireDonor, validateId, async (req, res) => {
  try {
    const donation = await Donation.findOne({
      _id: req.params.id,
      donor: req.user._id
    }).populate('donor', 'firstName lastName email phone');

    if (!donation) {
      return res.status(404).json({ message: 'Donation not found' });
    }

    res.json({ donation });
  } catch (error) {
    console.error('Donation details error:', error);
    res.status(500).json({ message: 'Server error fetching donation details' });
  }
});

// @route   PUT /api/donor/history/:id/cancel
// @desc    Cancel a scheduled donation
// @access  Private/Donor
router.put('/history/:id/cancel', authenticateToken, requireDonor, validateId, async (req, res) => {
  try {
    const donation = await Donation.findOne({
      _id: req.params.id,
      donor: req.user._id,
      status: 'scheduled'
    });

    if (!donation) {
      return res.status(404).json({ 
        message: 'Scheduled donation not found or cannot be cancelled' 
      });
    }

    // Check if donation is within 24 hours
    const hoursUntilDonation = (donation.scheduledDate - new Date()) / (1000 * 60 * 60);
    if (hoursUntilDonation < 24) {
      return res.status(400).json({ 
        message: 'Donations can only be cancelled at least 24 hours in advance' 
      });
    }

    donation.status = 'cancelled';
    await donation.save();

    res.json({
      message: 'Donation cancelled successfully',
      donation: {
        id: donation._id,
        status: donation.status,
        scheduledDate: donation.scheduledDate
      }
    });
  } catch (error) {
    console.error('Donation cancellation error:', error);
    res.status(500).json({ message: 'Server error cancelling donation' });
  }
});

// @route   GET /api/donor/eligibility
// @desc    Check donor eligibility
// @access  Private/Donor
router.get('/eligibility', authenticateToken, requireDonor, async (req, res) => {
  try {
    const donor = await User.findById(req.user._id);
    
    const eligibility = donor.checkEligibility();
    const age = new Date().getFullYear() - donor.dateOfBirth.getFullYear();
    
    let daysSinceLastDonation = null;
    if (donor.lastDonation) {
      daysSinceLastDonation = Math.floor((new Date() - donor.lastDonation) / (1000 * 60 * 60 * 24));
    }

    res.json({
      isEligible: eligibility,
      details: {
        age,
        isAgeEligible: age >= 18 && age <= 65,
        lastDonation: donor.lastDonation,
        daysSinceLastDonation,
        isTimeEligible: !donor.lastDonation || daysSinceLastDonation >= 56,
        isHealthy: donor.isEligible,
        bloodType: donor.bloodType
      }
    });
  } catch (error) {
    console.error('Eligibility check error:', error);
    res.status(500).json({ message: 'Server error checking eligibility' });
  }
});

// @route   GET /api/donor/upcoming
// @desc    Get upcoming scheduled donations
// @access  Private/Donor
router.get('/upcoming', authenticateToken, requireDonor, async (req, res) => {
  try {
    const upcomingDonations = await Donation.find({
      donor: req.user._id,
      status: 'scheduled',
      scheduledDate: { $gte: new Date() }
    })
    .sort({ scheduledDate: 1 })
    .limit(5);

    res.json({ upcomingDonations });
  } catch (error) {
    console.error('Upcoming donations error:', error);
    res.status(500).json({ message: 'Server error fetching upcoming donations' });
  }
});

// @route   GET /api/donor/stats
// @desc    Get donor statistics
// @access  Private/Donor
router.get('/stats', authenticateToken, requireDonor, async (req, res) => {
  try {
    const stats = await Donation.aggregate([
      { $match: { donor: req.user._id } },
      {
        $group: {
          _id: null,
          totalDonations: { $sum: 1 },
          completedDonations: { 
            $sum: { $cond: [{ $eq: ['$status', 'completed'] }, 1, 0] } 
          },
          cancelledDonations: { 
            $sum: { $cond: [{ $eq: ['$status', 'cancelled'] }, 1, 0] } 
          },
          noShowDonations: { 
            $sum: { $cond: [{ $eq: ['$status', 'no-show'] }, 1, 0] } 
          },
          totalBloodDonated: { 
            $sum: { $cond: [{ $eq: ['$status', 'completed'] }, '$donationAmount', 0] } 
          },
          averageDonationAmount: { 
            $avg: { $cond: [{ $eq: ['$status', 'completed'] }, '$donationAmount', null] } 
          }
        }
      }
    ]);

    // Get blood type distribution
    const bloodTypeStats = await Donation.aggregate([
      { $match: { donor: req.user._id, status: 'completed' } },
      {
        $group: {
          _id: '$bloodType',
          count: { $sum: 1 },
          totalAmount: { $sum: '$donationAmount' }
        }
      },
      { $sort: { count: -1 } }
    ]);

    // Get monthly donation trend for the last 12 months
    const monthlyTrend = await Donation.aggregate([
      { 
        $match: { 
          donor: req.user._id, 
          status: 'completed',
          actualDate: { $gte: new Date(new Date().setFullYear(new Date().getFullYear() - 1)) }
        } 
      },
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

    res.json({
      overall: stats[0] || {
        totalDonations: 0,
        completedDonations: 0,
        cancelledDonations: 0,
        noShowDonations: 0,
        totalBloodDonated: 0,
        averageDonationAmount: 0
      },
      bloodTypeDistribution: bloodTypeStats,
      monthlyTrend
    });
  } catch (error) {
    console.error('Donor stats error:', error);
    res.status(500).json({ message: 'Server error fetching donor statistics' });
  }
});

module.exports = router; 