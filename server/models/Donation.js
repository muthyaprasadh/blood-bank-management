const mongoose = require('mongoose');

const donationSchema = new mongoose.Schema({
  donor: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  bloodType: {
    type: String,
    enum: ['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'],
    required: true
  },
  scheduledDate: {
    type: Date,
    required: true
  },
  scheduledTime: {
    type: String,
    required: true,
    validate: {
      validator: function(v) {
        return /^([01]?[0-9]|2[0-3]):[0-5][0-9]$/.test(v);
      },
      message: 'Time must be in HH:MM format'
    }
  },
  actualDate: {
    type: Date,
    default: null
  },
  status: {
    type: String,
    enum: ['scheduled', 'completed', 'cancelled', 'no-show'],
    default: 'scheduled'
  },
  location: {
    name: String,
    address: {
      street: String,
      city: String,
      state: String,
      zipCode: String
    },
    coordinates: {
      lat: Number,
      lng: Number
    }
  },
  notes: {
    type: String,
    maxlength: 500
  },
  healthCheck: {
    weight: Number,
    bloodPressure: String,
    hemoglobin: Number,
    temperature: Number,
    pulse: Number
  },
  checklist: {
    isFeelingWell: { type: Boolean, default: false },
    hasEatenWell: { type: Boolean, default: false },
    hasSleptWell: { type: Boolean, default: false },
    hasNoIllness: { type: Boolean, default: false },
    hasNoMedication: { type: Boolean, default: false },
    hasNoTattoo: { type: Boolean, default: false },
    hasNoTravel: { type: Boolean, default: false },
    hasNoSurgery: { type: Boolean, default: false },
    hasNoPregnancy: { type: Boolean, default: false },
    hasNoAlcohol: { type: Boolean, default: false },
    hasNoSmoking: { type: Boolean, default: false },
    hasNoDrugs: { type: Boolean, default: false },
    hasNoDisease: { type: Boolean, default: false },
    hasNoInfection: { type: Boolean, default: false },
    hasNoAllergies: { type: Boolean, default: false },
    hasNoBleeding: { type: Boolean, default: false },
    hasNoAnemia: { type: Boolean, default: false },
    hasNoHeartDisease: { type: Boolean, default: false },
    hasNoLungDisease: { type: Boolean, default: false },
    hasNoKidneyDisease: { type: Boolean, default: false },
    hasNoLiverDisease: { type: Boolean, default: false },
    hasNoCancer: { type: Boolean, default: false },
    hasNoHIV: { type: Boolean, default: false },
    hasNoHepatitis: { type: Boolean, default: false },
    hasNoSyphilis: { type: Boolean, default: false },
    hasNoMalaria: { type: Boolean, default: false },
    hasNoCreutzfeldtJakob: { type: Boolean, default: false },
    hasNoVariantCreutzfeldtJakob: { type: Boolean, default: false },
    hasNoBabesiosis: { type: Boolean, default: false },
    hasNoChagas: { type: Boolean, default: false },
    hasNoLeishmaniasis: { type: Boolean, default: false },
    hasNoSleepingSickness: { type: Boolean, default: false },
    hasNoToxoplasmosis: { type: Boolean, default: false },
    hasNoWestNile: { type: Boolean, default: false },
    hasNoZika: { type: Boolean, default: false },
    hasNoDengue: { type: Boolean, default: false },
    hasNoYellowFever: { type: Boolean, default: false },
    hasNoChikungunya: { type: Boolean, default: false },
    hasNoEbola: { type: Boolean, default: false },
    hasNoMarburg: { type: Boolean, default: false },
    hasNoLassa: { type: Boolean, default: false },
    hasNoCrimeanCongo: { type: Boolean, default: false },
    hasNoRiftValley: { type: Boolean, default: false },
    hasNoHantavirus: { type: Boolean, default: false },
    hasNoSARS: { type: Boolean, default: false },
    hasNoMERS: { type: Boolean, default: false },
    hasNoCOVID19: { type: Boolean, default: false },
    hasNoOtherDisease: { type: Boolean, default: false },
    checklistCompleted: { type: Boolean, default: false },
    checklistCompletedAt: { type: Date, default: null }
  },
  donationAmount: {
    type: Number,
    default: 450, // Standard blood donation in ml
    min: 350,
    max: 500
  },
  isEligible: {
    type: Boolean,
    default: true
  },
  rejectionReason: {
    type: String,
    maxlength: 200
  },
  staffNotes: {
    type: String,
    maxlength: 500
  }
}, {
  timestamps: true
});

// Index for efficient queries
donationSchema.index({ donor: 1, scheduledDate: -1 });
donationSchema.index({ status: 1, scheduledDate: 1 });
donationSchema.index({ bloodType: 1, status: 1 });

// Virtual for donation age
donationSchema.virtual('donationAge').get(function() {
  if (!this.actualDate) return null;
  const today = new Date();
  return Math.floor((today - this.actualDate) / (1000 * 60 * 60 * 24));
});

// Check if donation is recent (within 56 days)
donationSchema.virtual('isRecent').get(function() {
  if (!this.actualDate) return false;
  const today = new Date();
  const daysSinceDonation = Math.floor((today - this.actualDate) / (1000 * 60 * 60 * 24));
  return daysSinceDonation < 56;
});

// Pre-save middleware to update donor's last donation
donationSchema.pre('save', async function(next) {
  if (this.isModified('status') && this.status === 'completed' && !this.actualDate) {
    this.actualDate = new Date();
  }
  next();
});

// Post-save middleware to update donor's last donation date
donationSchema.post('save', async function(doc) {
  if (doc.status === 'completed' && doc.actualDate) {
    await mongoose.model('User').findByIdAndUpdate(
      doc.donor,
      { lastDonation: doc.actualDate }
    );
  }
});

module.exports = mongoose.model('Donation', donationSchema); 