const connectDB = require('../config/db');
const User = require('../models/User');

(async () => {
  try {
    await connectDB();
    const user = new User({ name: 'Test2', email: 'test2@example.com', password: 'password123' });
    await user.save();
    console.log('User created:', user);
    process.exit(0);
  } catch (err) {
    console.error('Create user error:', err);
    process.exit(1);
  }
})();
