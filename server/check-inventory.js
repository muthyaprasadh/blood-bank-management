const mongoose = require('mongoose');
const Inventory = require('./models/Inventory');

// Connect to MongoDB
mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/blood-bank', {
  useNewUrlParser: true,
  useUnifiedTopology: true,
});

const checkInventory = async () => {
  try {
    console.log('Checking blood inventory...\n');

    const inventory = await Inventory.find().sort({ bloodType: 1 });
    
    if (inventory.length === 0) {
      console.log('❌ No inventory records found!');
      console.log('Run: npm run seed-inventory');
      return;
    }

    console.log('📊 Current Blood Inventory:');
    console.log('Blood Type | Available | Total | Status');
    console.log('-----------|-----------|-------|--------');
    
    inventory.forEach(item => {
      const status = item.availableUnits === 0 ? '❌ OUT' : 
                    item.availableUnits <= 10 ? '⚠️  LOW' : '✅ OK';
      console.log(`${item.bloodType.padEnd(10)} | ${item.availableUnits.toString().padEnd(9)} | ${item.totalUnits.toString().padEnd(5)} | ${status}`);
    });

    console.log('\n✅ Inventory check completed!');
    process.exit(0);
  } catch (error) {
    console.error('❌ Error checking inventory:', error);
    process.exit(1);
  }
};

checkInventory(); 