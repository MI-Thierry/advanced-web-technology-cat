const router = require('express').Router();
const bcrypt = require('bcryptjs');
const { Op } = require('sequelize');
const { Student } = require('../models');
const { flash } = require('./middleware');

router.get('/', (req, res) => {
  if (req.session.student) return res.redirect('/dashboard');
  if (req.session.isAdmin) return res.redirect('/admin');
  res.render('home');
});

router.get('/register', (req, res) => res.render('register', { form: {} }));

router.post('/register', async (req, res) => {
  const f = req.body;
  if (f.Password !== f.ConfirmPassword) {
    return res.render('register', { form: f, error: 'Passwords do not match.' });
  }
  const exists = await Student.findOne({
    where: { [Op.or]: [
      { StudentRegNumber: f.StudentRegNumber },
      { StudentEmail: f.StudentEmail },
      { StudentPhoneNumber: f.StudentPhoneNumber },
    ] },
  });
  if (exists) {
    return res.render('register', { form: f, error: 'Registration number, email or phone number is already used.' });
  }
  await Student.create({ ...f, Password: await bcrypt.hash(f.Password, 10) });
  flash(req, 'success', 'Account created. You can now log in.');
  res.redirect('/login');
});

router.get('/login', (req, res) => res.render('login', { regNumber: '' }));

router.post('/login', async (req, res) => {
  const { StudentRegNumber, Password } = req.body;
  const s = await Student.findByPk(StudentRegNumber);
  if (!s || !(await bcrypt.compare(Password, s.Password))) {
    return res.render('login', { regNumber: StudentRegNumber, error: 'Wrong registration number or password.' });
  }
  req.session.student = { reg: s.StudentRegNumber, name: `${s.StudentFirstName} ${s.StudentLastName}` };
  res.redirect('/dashboard');
});

router.get('/logout', (req, res) => req.session.destroy(() => res.redirect('/')));

module.exports = router;
