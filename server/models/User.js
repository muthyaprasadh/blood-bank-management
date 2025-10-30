const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

const userSchema = new mongoose.Schema({
  email: {
    type: String,
    required: true,
    unique: true,
    lowercase: true,
    trim: true
  },
  password: {
    type: String,
    required: true,
    minlength: 6
  },
  role: {
    type: String,
    enum: ['donor', 'recipient', 'admin'],
    required: true
  },
  firstName: {
    type: String,
    required: true,
    trim: true
  },
  lastName: {
    type: String,
    required: true,
    trim: true
  },
  phone: {
    type: String,
    required: true
  },
  dateOfBirth: {
    type: Date,
    required: true
  },
  bloodType: {
    type: String,
    enum: ['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'],
    required: function() { return this.role === 'donor'; }
  },
  address: {
    street: String,
    city: String,
    state: String,
    zipCode: String,
    country: String
  },
  isEligible: {
    type: Boolean,
    default: function() { return this.role === 'donor'; }
  },
  lastDonation: {
    type: Date,
    default: null
  },
  isActive: {
    type: Boolean,
    default: true
  },
  emailVerified: {
    type: Boolean,
    default: false
  },
  profileImage: {
    type: String,
    default: null
  }
}, {
  timestamps: true
});

// Hash password before saving
userSchema.pre('save', async function(next) {
  if (!this.isModified('password')) return next();
  
  try {
    const salt = await bcrypt.genSalt(12);
    this.password = await bcrypt.hash(this.password, salt);
    next();
  } catch (error) {
    next(error);
  }
});

// Compare password method
userSchema.methods.comparePassword = async function(candidatePassword) {
  return bcrypt.compare(candidatePassword, this.password);
};

// Get full name
userSchema.virtual('fullName').get(function() {
  return `${this.firstName} ${this.lastName}`;
});

// Check donor eligibility
userSchema.methods.checkEligibility = function() {
  if (this.role !== 'donor') return false;
  
  const today = new Date();
  const age = today.getFullYear() - this.dateOfBirth.getFullYear();
  
  // Basic eligibility criteria
  const isAgeEligible = age >= 18 && age <= 65;
  const isWeightEligible = true; // Would need weight field
  const isHealthy = this.isEligible;
  
  // Check last donation (minimum 56 days between donations)
  let isTimeEligible = true;
  if (this.lastDonation) {
    const daysSinceLastDonation = Math.floor((today - this.lastDonation) / (1000 * 60 * 60 * 24));
    isTimeEligible = daysSinceLastDonation >= 56;
  }
  
  return isAgeEligible && isWeightEligible && isHealthy && isTimeEligible;
};

// Remove password from JSON output
userSchema.methods.toJSON = function() {
  const user = this.toObject();
  delete user.password;
  return user;
};

module.exports = mongoose.model('User', userSchema); 