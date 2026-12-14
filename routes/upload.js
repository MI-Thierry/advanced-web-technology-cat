const multer = require('multer');
const path = require('path');

const storage = multer.diskStorage({
  destination: path.join(__dirname, '..', 'uploads'),
  filename: (req, file, cb) => cb(null, Date.now() + '-' + file.originalname.replace(/\s+/g, '_')),
});

// Dissertation (PDF/Word) and source codes (ZIP/RAR)
module.exports = multer({ storage, limits: { fileSize: 50 * 1024 * 1024 } }).fields([
  { name: 'ProjectDissertation', maxCount: 1 },
  { name: 'ProjectSourceCodes', maxCount: 1 },
]);
