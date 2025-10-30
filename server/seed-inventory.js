const mongoose = require('mongoose');
const Inventory = require('./models/Inventory');

// Connect to MongoDB
mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/blood-bank', {
  useNewUrlParser: true,
  useUnifiedTopology: true,
});

const seedInventory = async () => {
  try {
    console.log('Seeding blood inventory...');

    // Initialize inventory for all blood types
    await Inventory.initializeInventory();

    // Add some units to each blood type
    const bloodTypes = ['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'];
    
    for (const bloodType of bloodTypes) {
      const inventory = await Inventory.findOne({ bloodType });
      if (inventory) {
        // Add 50 units to each blood type
        await inventory.addUnits(50, 'available');
        console.log(`Added 50 units to ${bloodType}`);
      }
    }

    console.log('Blood inventory seeded successfully!');
    process.exit(0);
  } catch (error) {
    console.error('Error seeding inventory:', error);
    process.exit(1);
  }
};

seedInventory(); 