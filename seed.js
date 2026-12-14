const bcrypt = require('bcryptjs');
const { Student, Option, Department, Project, Supervisor, Message } = require('./models');

// Sample data. Options are added when empty; students and projects only if the sample students are not there yet.
async function seed() {
  if (!(await Option.count())) {
    await Option.bulkCreate([
      { OptionCode: 'IT', OptionName: 'Information Technology' },
      { OptionCode: 'CE', OptionName: 'Civil Engineering' },
      { OptionCode: 'EE', OptionName: 'Electrical Engineering' },
      { OptionCode: 'ME', OptionName: 'Mechanical Engineering' },
    ]);
    await Department.bulkCreate([
      { DepartmentCode: 'ICT', DepartmentName: 'Information & Communication Technology', OptionCode: 'IT' },
      { DepartmentCode: 'CIV', DepartmentName: 'Civil Engineering', OptionCode: 'CE' },
      { DepartmentCode: 'ELE', DepartmentName: 'Electrical & Electronics Engineering', OptionCode: 'EE' },
      { DepartmentCode: 'MEC', DepartmentName: 'Mechanical Engineering', OptionCode: 'ME' },
    ]);
  }

  if (await Student.findByPk('22RP00101')) return;

  // All sample students use the password: password123
  const Password = await bcrypt.hash('password123', 10);
  await Student.bulkCreate([
    { StudentRegNumber: '22RP00101', StudentFirstName: 'Aline', StudentLastName: 'Uwase', StudentGender: 'Female', StudentEmail: 'aline.uwase@example.com', StudentPhoneNumber: '0788100101', Password },
    { StudentRegNumber: '22RP00102', StudentFirstName: 'Eric', StudentLastName: 'Niyonzima', StudentGender: 'Male', StudentEmail: 'eric.niyonzima@example.com', StudentPhoneNumber: '0788100102', Password },
    { StudentRegNumber: '22RP00103', StudentFirstName: 'Grace', StudentLastName: 'Mukamana', StudentGender: 'Female', StudentEmail: 'grace.mukamana@example.com', StudentPhoneNumber: '0788100103', Password },
    { StudentRegNumber: '22RP00104', StudentFirstName: 'Patrick', StudentLastName: 'Habimana', StudentGender: 'Male', StudentEmail: 'patrick.habimana@example.com', StudentPhoneNumber: '0788100104', Password },
  ]);

  const p = (StudentRegNumber, OptionCode, ProjectStatus, ProjectName, ProjectProblems, ProjectSolutions, ProjectAbstract) =>
    ({ StudentRegNumber, OptionCode, ProjectStatus, ProjectName, ProjectProblems, ProjectSolutions, ProjectAbstract });

  const projects = await Project.bulkCreate([
    p('22RP00101', 'IT', 'Completed', 'Smart Farming Advisory App',
      'Farmers in Musanze lack timely advice on crop diseases and weather.',
      'A mobile web app that sends crop tips, weather alerts and disease diagnosis from photos.',
      'This project helps smallholder farmers increase yield by giving them agricultural advice in Kinyarwanda.'),
    p('22RP00102', 'IT', 'Approved', 'Online Bus Ticket Booking System',
      'Passengers queue for a long time at bus stations to buy tickets.',
      'A web platform to book and pay for bus tickets with mobile money.',
      'The system lets passengers choose routes, book seats and receive an SMS ticket.'),
    p('22RP00103', 'CE', 'Completed', 'Rainwater Harvesting Design for Schools',
      'Many schools suffer water shortages during the dry season.',
      'Design of low-cost rainwater collection and storage tanks for school buildings.',
      'A study and design of rainwater harvesting systems adapted to schools in Musanze District.'),
    p('22RP00104', 'EE', 'Approved', 'Solar-Powered Irrigation Controller',
      'Irrigation pumps run on expensive fuel and waste water.',
      'A solar-powered controller that turns pumps on based on soil moisture sensors.',
      'An embedded system using solar energy and sensors to automate irrigation.'),
    p('22RP00101', 'IT', 'Pending', 'Hospital Queue Management System',
      'Patients wait for hours at health centres without knowing their turn.',
      'A queue system that gives patients a ticket number and SMS notifications.',
      'This system reduces waiting time and crowding in health centres.'),
    p('22RP00102', 'IT', 'Rejected', 'Student Attendance with QR Codes',
      'Paper attendance lists are slow and easy to falsify.',
      'Students scan a QR code shown by the lecturer to mark attendance.',
      'A web app that records class attendance using QR codes.'),
    p('22RP00103', 'ME', 'Pending', 'Low-Cost Maize Sheller Machine',
      'Shelling maize by hand is slow and tiring for farmers.',
      'A pedal-driven maize sheller made from locally available materials.',
      'Design and fabrication of an affordable maize shelling machine.'),
  ]);

  await Supervisor.bulkCreate([
    { SupervisorEmail: 'j.mugisha@rp.ac.rw', SupervisorFirstName: 'Jean', SupervisorLastName: 'Mugisha', SupervisorPhoneNumber: '0788200001', ProjectCode: projects[0].ProjectCode },
    { SupervisorEmail: 'c.ingabire@rp.ac.rw', SupervisorFirstName: 'Claudine', SupervisorLastName: 'Ingabire', SupervisorPhoneNumber: '0788200002', ProjectCode: projects[1].ProjectCode },
    { SupervisorEmail: 'f.nshimiyimana@rp.ac.rw', SupervisorFirstName: 'Fabrice', SupervisorLastName: 'Nshimiyimana', SupervisorPhoneNumber: '0788200003', ProjectCode: projects[2].ProjectCode },
    { SupervisorEmail: 'd.uwimana@rp.ac.rw', SupervisorFirstName: 'Diane', SupervisorLastName: 'Uwimana', SupervisorPhoneNumber: '0788200004', ProjectCode: projects[3].ProjectCode },
  ]);

  await Message.bulkCreate([
    { ProjectCode: projects[0].ProjectCode, Sender: 'Student', Body: 'Hello, I have finished the final version of the app. Can we meet to review it?' },
    { ProjectCode: projects[0].ProjectCode, Sender: 'Supervisor', Body: 'Well done Aline. Please upload the dissertation and come on Monday at 10am.' },
    { ProjectCode: projects[1].ProjectCode, Sender: 'Supervisor', Body: 'Welcome Eric. Please send me your system design by Friday.' },
  ]);

  console.log('Sample data added. Student logins use password: password123');
}

module.exports = seed;
