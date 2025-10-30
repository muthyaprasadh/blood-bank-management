const mongoose = require('mongoose');

const bloodRequestSchema = new mongoose.Schema({
  recipient: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  bloodType: {
    type: String,
    enum: ['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'],
    required: true
  },
  units: {
    type: Number,
    required: true,
    min: 1,
    max: 10
  },
  urgency: {
    type: String,
    enum: ['low', 'medium', 'high', 'emergency'],
    default: 'medium'
  },
  status: {
    type: String,
    enum: ['pending', 'approved', 'rejected', 'fulfilled', 'cancelled'],
    default: 'pending'
  },
  requestDate: {
    type: Date,
    default: Date.now
  },
  requiredDate: {
    type: Date,
    required: true
  },
  fulfilledDate: {
    type: Date,
    default: null
  },
  hospital: {
    name: String,
    address: {
      street: String,
      city: String,
      state: String,
      zipCode: String
    },
    phone: String
  },
  reason: {
    type: String,
    required: true,
    maxlength: 500
  },
  patientName: {
    type: String,
    required: true
  },
  patientAge: {
    type: Number,
    required: true,
    min: 0,
    max: 120
  },
  contactPerson: {
    name: String,
    phone: String,
    relationship: String
  },
  adminNotes: {
    type: String,
    maxlength: 500
  },
  rejectionReason: {
    type: String,
    maxlength: 200
  },
  assignedDonations: [{
    donation: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Donation'
    },
    assignedDate: {
      type: Date,
      default: Date.now
    }
  }]
}, {
  timestamps: true
});

// Indexes for efficient queries
bloodRequestSchema.index({ recipient: 1, requestDate: -1 });
bloodRequestSchema.index({ status: 1, urgency: 1 });
bloodRequestSchema.index({ bloodType: 1, status: 1 });
bloodRequestSchema.index({ requiredDate: 1, status: 1 });

// Virtual for request age
bloodRequestSchema.virtual('requestAge').get(function() {
  const today = new Date();
  return Math.floor((today - this.requestDate) / (1000 * 60 * 60 * 24));
});

// Virtual for days until required
bloodRequestSchema.virtual('daysUntilRequired').get(function() {
  const today = new Date();
  return Math.floor((this.requiredDate - today) / (1000 * 60 * 60 * 24));
});

// Check if request is urgent
bloodRequestSchema.virtual('isUrgent').get(function() {
  return this.urgency === 'high' || this.urgency === 'emergency';
});

// Check if request is overdue
bloodRequestSchema.virtual('isOverdue').get(function() {
  if (this.status === 'fulfilled' || this.status === 'cancelled') return false;
  const today = new Date();
  return today > this.requiredDate;
});

// Pre-save middleware to validate required date
bloodRequestSchema.pre('save', function(next) {
  if (this.requiredDate <= this.requestDate) {
    next(new Error('Required date must be after request date'));
  }
  next();
});

// Post-save middleware to send notifications
bloodRequestSchema.post('save', async function(doc) {
  // This would integrate with notification service
  if (doc.status === 'approved') {
    // Send approval notification
  } else if (doc.status === 'rejected') {
    // Send rejection notification
  }
});

module.exports = mongoose.model('BloodRequest', bloodRequestSchema); 