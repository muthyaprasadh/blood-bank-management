const mongoose = require('mongoose');

const inventorySchema = new mongoose.Schema({
  bloodType: {
    type: String,
    enum: ['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'],
    required: true,
    unique: true
  },
  totalUnits: {
    type: Number,
    default: 0,
    min: 0
  },
  availableUnits: {
    type: Number,
    default: 0,
    min: 0
  },
  reservedUnits: {
    type: Number,
    default: 0,
    min: 0
  },
  expiredUnits: {
    type: Number,
    default: 0,
    min: 0
  },
  criticalLevel: {
    type: Number,
    default: 10, // Minimum units before alert
    min: 0
  },
  lastUpdated: {
    type: Date,
    default: Date.now
  },
  notes: {
    type: String,
    maxlength: 500
  }
}, {
  timestamps: true
});

// Index for efficient queries
inventorySchema.index({ bloodType: 1 });
inventorySchema.index({ availableUnits: 1 });

// Virtual for stock status
inventorySchema.virtual('stockStatus').get(function() {
  if (this.availableUnits === 0) return 'out-of-stock';
  if (this.availableUnits <= this.criticalLevel) return 'critical';
  if (this.availableUnits <= this.criticalLevel * 2) return 'low';
  return 'sufficient';
});

// Virtual for utilization percentage
inventorySchema.virtual('utilizationPercentage').get(function() {
  if (this.totalUnits === 0) return 0;
  return Math.round((this.reservedUnits / this.totalUnits) * 100);
});

// Method to add units to inventory
inventorySchema.methods.addUnits = function(units, type = 'available') {
  this.totalUnits += units;
  this[`${type}Units`] += units;
  this.lastUpdated = new Date();
  return this.save();
};

// Method to remove units from inventory
inventorySchema.methods.removeUnits = function(units, type = 'available') {
  if (this[`${type}Units`] < units) {
    throw new Error(`Insufficient ${type} units`);
  }
  this.totalUnits -= units;
  this[`${type}Units`] -= units;
  this.lastUpdated = new Date();
  return this.save();
};

// Method to reserve units
inventorySchema.methods.reserveUnits = function(units) {
  if (this.availableUnits < units) {
    throw new Error('Insufficient available units');
  }
  this.availableUnits -= units;
  this.reservedUnits += units;
  this.lastUpdated = new Date();
  return this.save();
};

// Method to release reserved units
inventorySchema.methods.releaseReservedUnits = function(units) {
  if (this.reservedUnits < units) {
    throw new Error('Insufficient reserved units');
  }
  this.reservedUnits -= units;
  this.availableUnits += units;
  this.lastUpdated = new Date();
  return this.save();
};

// Static method to get inventory summary
inventorySchema.statics.getSummary = async function() {
  const inventory = await this.find();
  const summary = {
    totalUnits: 0,
    availableUnits: 0,
    reservedUnits: 0,
    expiredUnits: 0,
    criticalTypes: [],
    lowTypes: []
  };

  inventory.forEach(item => {
    summary.totalUnits += item.totalUnits;
    summary.availableUnits += item.availableUnits;
    summary.reservedUnits += item.reservedUnits;
    summary.expiredUnits += item.expiredUnits;

    if (item.stockStatus === 'critical') {
      summary.criticalTypes.push(item.bloodType);
    } else if (item.stockStatus === 'low') {
      summary.lowTypes.push(item.bloodType);
    }
  });

  return summary;
};

// Static method to initialize inventory for all blood types
inventorySchema.statics.initializeInventory = async function() {
  const bloodTypes = ['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'];
  
  for (const bloodType of bloodTypes) {
    const exists = await this.findOne({ bloodType });
    if (!exists) {
      await this.create({ bloodType });
    }
  }
};

module.exports = mongoose.model('Inventory', inventorySchema); 