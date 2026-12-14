const router = require('express').Router();
const { Project, Option, Supervisor, Student, Message } = require('../models');
const { requireAdmin, flash } = require('./middleware');

// Program (admin) account
const ADMIN = { username: 'admin', password: 'admin123' };

router.get('/login', (req, res) => res.render('admin/login'));

router.post('/login', (req, res) => {
  if (req.body.username === ADMIN.username && req.body.password === ADMIN.password) {
    req.session.isAdmin = true;
    return res.redirect('/admin');
  }
  res.render('admin/login', { error: 'Wrong username or password.' });
});

router.use(requireAdmin);

// All proposals, optionally filtered by status
router.get('/', async (req, res) => {
  const status = req.query.status || '';
  const projects = await Project.findAll({
    where: status ? { ProjectStatus: status } : {},
    include: [Option, Student, Supervisor],
    order: [['createdAt', 'DESC']],
  });
  const all = await Project.findAll({ attributes: ['ProjectStatus'] });
  const counts = { Pending: 0, Approved: 0, Rejected: 0, Completed: 0 };
  all.forEach((p) => counts[p.ProjectStatus]++);
  res.render('admin/index', { projects, status, counts });
});

async function findProject(req, res) {
  const project = await Project.findByPk(req.params.id, {
    include: [Option, Student, Supervisor, Message],
    order: [[Message, 'createdAt', 'ASC']],
  });
  if (!project) res.status(404).render('404');
  return project;
}

router.get('/projects/:id', async (req, res) => {
  const project = await findProject(req, res);
  if (project) res.render('admin/show', { project });
});

// Change status: Approved / Rejected / Completed
router.post('/projects/:id/status', async (req, res) => {
  const project = await findProject(req, res);
  if (!project) return;
  if (['Approved', 'Rejected', 'Completed', 'Pending'].includes(req.body.status)) {
    await project.update({ ProjectStatus: req.body.status });
    flash(req, 'success', `Project marked as ${req.body.status}.`);
  }
  res.redirect(`/admin/projects/${project.ProjectCode}`);
});

// Assign a supervisor to the project
router.post('/projects/:id/supervisor', async (req, res) => {
  const project = await findProject(req, res);
  if (!project) return;
  const b = req.body;
  // A project has one supervisor: remove the link to the previous one
  await Supervisor.update({ ProjectCode: null }, { where: { ProjectCode: project.ProjectCode } });
  await Supervisor.upsert({
    SupervisorEmail: b.SupervisorEmail,
    SupervisorFirstName: b.SupervisorFirstName,
    SupervisorLastName: b.SupervisorLastName,
    SupervisorPhoneNumber: b.SupervisorPhoneNumber,
    ProjectCode: project.ProjectCode,
  });
  if (project.ProjectStatus === 'Pending') await project.update({ ProjectStatus: 'Approved' });
  flash(req, 'success', 'Supervisor assigned.');
  res.redirect(`/admin/projects/${project.ProjectCode}`);
});

// Supervisor replies to the student
router.post('/projects/:id/messages', async (req, res) => {
  const project = await findProject(req, res);
  if (!project) return;
  if (req.body.Body.trim()) {
    await Message.create({ ProjectCode: project.ProjectCode, Sender: 'Supervisor', Body: req.body.Body.trim() });
  }
  res.redirect(`/admin/projects/${project.ProjectCode}#messages`);
});

router.get('/logout', (req, res) => req.session.destroy(() => res.redirect('/')));

module.exports = router;
