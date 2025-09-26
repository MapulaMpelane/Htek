const multer = require('multer');
const path = require('path');
const uploadDir = path.join(__dirname, '../uploads');

const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, uploadDir);
  },
  filename: (req, file, cb) => {
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
    cb(null, `${file.fieldname}-${uniqueSuffix}${path.extname(file.originalname)}`);
  }
});

const upload = multer({ storage });

// Export middleware for multiple file fields
module.exports = upload.fields([
  { name: 'CV_COPY', maxCount: 1 },
  { name: 'coverLetter_COPY', maxCount: 1 },
  { name: 'ID_COPY', maxCount: 1 },
  { name: 'academic_transcript_COPY', maxCount: 1 }
]);
