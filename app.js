const express = require('express');
const session = require('express-session');
const path = require('path');
const { createDatabase } = require('./config/db');
const { sequelize } = require('./models');
const seed = require('./seed');

const app = express();
const PORT = 3000;

app.set('view engine', 'ejs');
app.use(express.urlencoded({ extended: true }));
app.use(express.static(path.join(__dirname, 'public')));
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));
app.use(session({ secret: 'fyp-portal-secret', resave: false, saveUninitialized: false }));

// Make the logged-in user and one-time flash message available in every view
app.use((req, res, next) => {
  res.locals.student = req.session.student || null;
  res.locals.isAdmin = !!req.session.isAdmin;
  res.locals.flash = req.session.flash || null;
  delete req.session.flash;
  next();
});

app.use('/', require('./routes/auth'));
app.use('/', require('./routes/projects'));
app.use('/admin', require('./routes/admin'));

app.use((req, res) => res.status(404).render('404'));

(async () => {
  try {
    await createDatabase();
    await sequelize.sync();
    await seed();
    app.listen(PORT, () => console.log(`FYP Portal running at http://localhost:${PORT}`));
  } catch (err) {
    console.error('Could not start the app. Is MySQL running in XAMPP?\n', err.message);
  }
})();
