const router = require('express').Router();
const { Op } = require('sequelize');
const { Project, Option, Supervisor, Student, Message } = require('../models');
const { requireStudent, flash } = require('./middleware');
const upload = require('./upload');

router.use(['/dashboard', '/projects'], requireStudent);

// Student home: own projects
router.get('/dashboard', async (req, res) => {
  const projects = await Project.findAll({
    where: { StudentRegNumber: req.session.student.reg },
    include: [Option, Supervisor],
    order: [['createdAt', 'DESC']],
  });
  res.render('dashboard', { projects });
});

// Search done projects (approved or completed) to avoid duplicates
router.get('/projects', async (req, res) => {
  const q = (req.query.q || '').trim();
  const option = req.query.option || '';
  const where = { ProjectStatus: { [Op.in]: ['Approved', 'Completed'] } };
  if (q) {
    where[Op.or] = ['ProjectName', 'ProjectProblems', 'ProjectSolutions', 'ProjectAbstract']
      .map((col) => ({ [col]: { [Op.like]: `%${q}%` } }));
  }
  if (option) where.OptionCode = option;
  const projects = await Project.findAll({ where, include: [Option, Student], order: [['createdAt', 'DESC']] });
  res.render('projects/search', { projects, q, option, options: await Option.findAll() });
});

router.get('/projects/new', async (req, res) => {
  res.render('projects/form', { project: {}, options: await Option.findAll() });
});

router.post('/projects', upload, async (req, res) => {
  await Project.create({ ...pickFields(req), StudentRegNumber: req.session.student.reg });
  flash(req, 'success', 'Project proposal submitted to your program.');
  res.redirect('/dashboard');
});

// Load a project that belongs to the logged-in student
async function ownProject(req, res) {
  const project = await Project.findOne({
    where: { ProjectCode: req.params.id, StudentRegNumber: req.session.student.reg },
    include: [Option, Supervisor, { model: Message }],
    order: [[Message, 'createdAt', 'ASC']],
  });
  if (!project) res.status(404).render('404');
  return project;
}

router.get('/projects/:id', async (req, res) => {
  const project = await ownProject(req, res);
  if (project) res.render('projects/show', { project });
});

router.get('/projects/:id/edit', async (req, res) => {
  const project = await ownProject(req, res);
  if (!project) return;
  if (project.ProjectStatus !== 'Pending') {
    flash(req, 'error', 'Only pending projects can be modified.');
    return res.redirect(`/projects/${project.ProjectCode}`);
  }
  res.render('projects/form', { project, options: await Option.findAll() });
});

router.post('/projects/:id/edit', upload, async (req, res) => {
  const project = await ownProject(req, res);
  if (!project) return;
  if (project.ProjectStatus === 'Pending') {
    await project.update(pickFields(req));
    flash(req, 'success', 'Project updated.');
  } else {
    flash(req, 'error', 'Only pending projects can be modified.');
  }
  res.redirect(`/projects/${project.ProjectCode}`);
});

router.post('/projects/:id/delete', async (req, res) => {
  const project = await ownProject(req, res);
  if (!project) return;
  if (project.ProjectStatus === 'Pending') {
    await project.destroy();
    flash(req, 'success', 'Project deleted.');
    return res.redirect('/dashboard');
  }
  flash(req, 'error', 'Only pending projects can be deleted.');
  res.redirect(`/projects/${project.ProjectCode}`);
});

// Student sends a message to the supervisor
router.post('/projects/:id/messages', async (req, res) => {
  const project = await ownProject(req, res);
  if (!project) return;
  if (project.Supervisor && req.body.Body.trim()) {
    await Message.create({ ProjectCode: project.ProjectCode, Sender: 'Student', Body: req.body.Body.trim() });
  }
  res.redirect(`/projects/${project.ProjectCode}#messages`);
});

// Form fields + uploaded file names (keep old files if none uploaded)
function pickFields(req) {
  const b = req.body;
  const data = {
    ProjectName: b.ProjectName,
    ProjectProblems: b.ProjectProblems,
    ProjectSolutions: b.ProjectSolutions,
    ProjectAbstract: b.ProjectAbstract,
    OptionCode: b.OptionCode,
  };
  const files = req.files || {};
  if (files.ProjectDissertation) data.ProjectDissertation = files.ProjectDissertation[0].filename;
  if (files.ProjectSourceCodes) data.ProjectSourceCodes = files.ProjectSourceCodes[0].filename;
  return data;
}

module.exports = router;
