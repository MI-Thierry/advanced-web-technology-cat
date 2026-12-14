// Only logged-in students can continue
exports.requireStudent = (req, res, next) => {
  if (req.session.student) return next();
  req.session.flash = { type: 'error', text: 'Please log in first.' };
  res.redirect('/login');
};

// Only the Program (admin) can continue
exports.requireAdmin = (req, res, next) => {
  if (req.session.isAdmin) return next();
  res.redirect('/admin/login');
};

exports.flash = (req, type, text) => { req.session.flash = { type, text }; };
