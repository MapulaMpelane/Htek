const express = require('express');
const dotenv = require('dotenv');
const path = require('path');
const bodyParser = require('body-parser');
const session = require('express-session');
const MySQLStore = require('express-mysql-session')(session);
const mysql = require('mysql2');

// Routes imports
const employeeRoutes = require('./routes/employeeRoutes');
const userRoutes = require('./routes/userRoutes');
const statsRoutes = require('./routes/statsRoutes');
const resignRoute = require('./routes/resignRoute');
const editEmployeeRoute = require('./routes/editEmployeeRoute');
const applicationRoutes = require('./routes/applicationRoute');
const upload = require('./middlewares/uploadMiddleware');
// const hrAnalyticsRoutes = require('./routes/hrAnalyticsRoutes');

// Load environment variables
dotenv.config();
const app = express();

// MySQL database connection
const db = mysql.createConnection({
  host: "localhost",
  user: "root",
  password: "",
  database: "hiteknologydb"
});

db.connect(err => {
  if (err) return console.error("DB connection failed:", err);
  console.log("✅ Connected to database.");
});

// Session setup
const sessionStore = new MySQLStore({}, db.promise());
app.use(session({
  key: 'user_sid',
  secret: 'your_super_secret_key',
  store: sessionStore,
  resave: false,
  saveUninitialized: false,
  cookie: { maxAge: 1000 * 60 * 60 * 24 } // 1 day
}));

// View engine setup
app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, 'views'));

// Static folders
app.use(express.static(path.join(__dirname, 'public')));
app.use("/uploads", express.static(path.join(__dirname, "uploads")));

// Middleware
app.use(bodyParser.urlencoded({ extended: true }));
app.use(bodyParser.json());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Helper middleware to check roles
const requireRole = (roles) => (req, res, next) => {
  if (roles.includes(req.session.roles)) return next();
  res.render('menu');
};

// -------------------- Routes -------------------- //

// Pages
app.get('/login', (req, res) => res.render('login'));
app.get('/menu', (req, res) => res.render('menu'));
app.get('/admin', (req, res) => res.render('admin-landing', { title: "Admin Dashboard" }));

app.get('/compensation', requireRole(['admin','hrm']), (req, res) => {
  const success = req.query.success === 'true';
  res.render('compensation', { success });
});

app.get('/edit-employee', requireRole(['admin','hrm']), (req, res) => res.render('edit-employee'));
app.get('/add-employee', requireRole(['admin','hrm']), (req, res) => res.render('employee'));
app.get('/education', requireRole(['admin','hrm']), (req, res) => res.render('education'));
app.get('/job', requireRole(['admin','hrm']), (req, res) => res.render('job'));
app.get('/performance', requireRole(['admin','hrm']), (req, res) => res.render('performance'));
app.get('/Resignation', requireRole(['admin','hrm']), (req, res) => res.render('Resignation'));
app.get('/training', requireRole(['admin','hrm']), (req, res) => res.render('training'));
app.get('/update-education', requireRole(['admin','hrm']), (req, res) => res.render('update-education'));
app.get('/employees-statistics', requireRole(['admin','hrm']), (req, res) => res.render('Employees-Statistics'));
app.get('/employee-home', requireRole(['admin','hrm']), (req, res) => res.render('employee-home-screen'));

// Logout
app.get('/logout', (req, res) => {
  req.session.destroy(err => {
    if (err) return res.redirect('/admin-landing');
    res.clearCookie('connect.sid');
    res.redirect('/');
  });
});

// ---------------- Applications ---------------- //

// Show all applications
app.get("/admin/applications", requireRole(['admin','hrm']), (req, res) => {
  const sql = "SELECT * FROM applications ORDER BY application_id DESC";
  db.query(sql, (err, results) => {
    if (err) return res.status(500).send("Database query failed");
    res.render("applications", { applications: results });
  });
});

// Show update form
app.get("/applications/update/:id", requireRole(['admin','hrm']), (req, res) => {
  const appId = req.params.id;
  db.query("SELECT * FROM applications WHERE application_id = ?", [appId], (err, result) => {
    if (err) throw err;
    res.render("update-status", { application: result[0] });
  });
});

// Handle update form submission
app.post("/applications/update/:id", requireRole(['admin','hrm']), (req, res) => {
  const appId = req.params.id;
  const { status } = req.body;
  db.query("UPDATE applications SET status = ? WHERE application_id = ?", [status, appId], (err) => {
    if (err) throw err;
    res.redirect("/applications");
  });
});

// Handle new application submissions with file uploads
app.post('/applications',
  upload, // just use the middleware directly
  (req, res) => {
    try {
      console.log('Uploaded files:', req.files);
      console.log('Form data:', req.body);

      // TODO: Save form data and file paths to your database
      const {
        firstName, lastName, birthDate, gender,
        email, phone, address, nationality, ID_no,
        startDate, notes
      } = req.body;

      const files = req.files; // contains all uploaded files

      const sql = `
        INSERT INTO applications 
        (first_name, last_name, birth_date, gender, email, phone, address, nationality, id_no, start_date, notes, academic_transcript, matric_certificate, cv_file, wil_letter, cover_letter, id_copy)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
      `;

      const values = [
        firstName, lastName, birthDate, gender,
        email, phone, address, nationality, ID_no,
        startDate, notes,
        files.academic_transcript_COPY ? files.academic_transcript_COPY[0].filename : null,
        files.matric_Certificate ? files.matric_Certificate[0].filename : null,
        files.CV_COPY ? files.CV_COPY[0].filename : null,
        files.WIL_Letter ? files.WIL_Letter[0].filename : null,
        files.coverLetter_COPY ? files.coverLetter_COPY[0].filename : null,
        files.ID_COPY ? files.ID_COPY[0].filename : null
      ];

      db.query(sql, values, (err) => {
        if (err) throw err;
        res.send('Application submitted successfully!');
      });

    } catch (err) {
      console.error(err);
      res.status(500).send('Error uploading application.');
    }
  }
);

// ---------------- API Routes ---------------- //
app.use('/api/users', userRoutes);
app.use('/api/employees', employeeRoutes);
app.use('/api/employees-stats', statsRoutes);
app.use('/api', resignRoute);
app.use('', editEmployeeRoute);
app.use('/applications', applicationRoutes);
// app.use('/api/hr-analytics', hrAnalyticsRoutes);

// Health check
app.get('/', (req, res) => res.send('API Running'));

// Start server
const PORT = process.env.PORT || 3000;
app.listen(PORT, () => console.log(`Server running at http://localhost:${PORT}`));
