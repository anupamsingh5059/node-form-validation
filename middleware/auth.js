module.exports = {
  isAuthenticated: (req, res, next) => {
    if (req.session && req.session.userId) {
      return next();
    }
    return res.redirect('/login');
  },

  isAdmin: (req, res, next) => {
    if (req.session && req.session.role === 'admin') {
      return next();
    }
    return res.status(403).send('Access denied');
  }
};
