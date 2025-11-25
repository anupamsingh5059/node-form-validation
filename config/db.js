const mongoose = require('mongoose');

const connectDB = async () => {
  try {
    const mongoURI = 'mongodb://localhost:27017/form-validation';
    
    const conn = await mongoose.connect(mongoURI, {
    //   useNewUrlParser: true,
    //   useUnifiedTopology: true,
    });
    
    console.log(`MongoDB Connected: ${conn.connection.host}`);
    console.log(`Database: form-validation`);
    console.log(`Collection: users`);
    
    // Ensure the database and collection exist
    const db = mongoose.connection.db;
    
    // Check if users collection exists, if not create it
    const collections = await db.listCollections().toArray();
    const collectionNames = collections.map(col => col.name);
    
    if (!collectionNames.includes('users')) {
      await db.createCollection('users');
      console.log('Users collection created successfully');
    } else {
      console.log('Users collection already exists');
    }
    
    return conn;
  } catch (error) {
    console.error(`Error connecting to MongoDB: ${error.message}`);
    process.exit(1);
  }
};

module.exports = connectDB;
