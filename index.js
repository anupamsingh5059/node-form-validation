const express = require('express');
const session = require('express-session');
const bcrypt = require('bcrypt');
const app = express();
const port = 3000;
const connectDB = require('./config/db');
const User = require('./models/User');
const { isAuthenticated, isAdmin } = require('./middleware/auth');

// Connect to MongoDB
connectDB();

// Middleware
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Session
app.use(
  session({
    secret: 'your-session-secret-change-me',
    resave: false,
    saveUninitialized: false,
    cookie: { maxAge: 1000 * 60 * 60 * 24 } // 1 day
  })
);

// Set view engine to EJS
app.set('view engine', 'ejs');
app.set('views', './views');

// Serve static files
app.use(express.static('public'));

// Routes
app.get('/', (req, res) => {
  res.render('index', { title: 'Form Validation' });
});

// Login routes
app.get('/login', (req, res) => {
  res.render('login', { errors: [], formData: {} });
});

app.post('/login', async (req, res) => {
  const { email, password } = req.body;
  const errors = [];

  if (!email || !password) {
    errors.push('Email and password are required');
    return res.render('login', { errors, formData: { email } });
  }

  try {
    const user = await User.findOne({ email: email.toLowerCase() });
    if (!user) {
      errors.push('Invalid email or password');
      return res.render('login', { errors, formData: { email } });
    }

    // Compare password
    const match = await user.comparePassword(password);
    if (!match) {
      errors.push('Invalid email or password');
      return res.render('login', { errors, formData: { email } });
    }

    // Authenticated: set session
    req.session.userId = user._id.toString();
    req.session.role = user.role;
    req.session.userName = user.name;

    if (user.role === 'admin') {
      return res.redirect('/admin');
    }

    return res.redirect('/dashboard');
  } catch (err) {
    console.error('Login error:', err);
    errors.push('An error occurred during login');
    return res.render('login', { errors, formData: { email } });
  }
});

// Logout
app.get('/logout', (req, res) => {
  if (req.session) {
    req.session.destroy(() => {
      res.redirect('/login');
    });
  } else {
    res.redirect('/login');
  }
});

// User dashboard
app.get('/dashboard', isAuthenticated, async (req, res) => {
  try {
    const user = await User.findById(req.session.userId).select('-password');
    res.render('dashboard', { user });
  } catch (err) {
    console.error('Dashboard error:', err);
    res.redirect('/login');
  }
});

// Admin dashboard
app.get('/admin', isAuthenticated, isAdmin, async (req, res) => {
  try {
    const user = await User.findById(req.session.userId).select('-password');
    const users = await User.find().select('-password');
    res.render('admin', { user, users });
  } catch (err) {
    console.error('Admin error:', err);
    res.redirect('/login');
  }
});

// Display form
app.get('/form', (req, res) => {
  res.render('form', { title: 'User Registration Form', errors: [], formData: {} });
});

// Handle form submission
app.post('/form', async (req, res) => {
  const { name, email, password } = req.body;
  
  // Basic validation
  const errors = [];
  
  if (!name || name.trim() === '') {
    errors.push('Name is required');
  }
  
  if (!email || email.trim() === '') {
    errors.push('Email is required');
  } else if (!email.includes('@')) {
    errors.push('Please enter a valid email');
  }
  
  if (!password || password.trim() === '') {
    errors.push('Password is required');
  } else if (password.length < 6) {
    errors.push('Password must be at least 6 characters');
  }
  
  if (errors.length > 0) {
    return res.render('form', { 
      title: 'User Registration Form', 
      errors: errors,
      formData: { name, email }
    });
  }
  
  try {
    // Check if email already exists
    const existingUser = await User.findOne({ email: email });
    if (existingUser) {
      errors.push('Email already registered');
      return res.render('form', { 
        title: 'User Registration Form', 
        errors: errors,
        formData: { name, email }
      });
    }
    
    // Create new user and save to MongoDB
    const newUser = new User({
      name,
      email,
      password
    });
    
    await newUser.save();
    
    // If validation passes
    res.render('success', { 
      title: 'Success',
      name: name,
      email: email
    });
  } catch (error) {
    console.error('Error saving user:', error);
    errors.push('An error occurred while processing your request. Please try again.');
    res.render('form', { 
      title: 'User Registration Form', 
      errors: errors,
      formData: { name, email }
    });
  }
});

// Debug route to check users in database (remove in production)
app.get('/debug/users', async (req, res) => {
  try {
    const users = await User.find().select('name email role');
    res.json(users);
  } catch (err) {
    res.json({ error: err.message });
  }
});

app.listen(port, () => {
  console.log(`Server running on http://localhost:${port}`);
});
