const express = require('express');
const router = express.Router();
const User = require('../models/user');
const mysql = require('mysql');
// routes/auth.js

const argon2 = require('argon2');

const path = require('path');
const multer = require('multer');
const GridFsStorage = require('multer-gridfs-storage').GridFsStorage;



const dbConfig = {
  socketPath: process.env.socket,
  user: process.env.user,
   password:process.env.password,
   database: process.env.database
  
  };

  



  // Create storage engine

const storage =  multer.diskStorage({
  destination: (req,file,callback) =>{
    callback(null,'views/uploaded_img'); // Chnage the path here
  },
  filename:(req,file,callback)=>{
    picName = Math.floor( Math.random() * 1000000);
   //console.log(file);
    //validate if the file extension is png or jpg or jpeg 
    callback(null,""+ picName + ".jpeg");
  }
})
const upload = multer({ storage: storage });
  // Create MySQL connection pool
const connection = mysql.createPool(dbConfig);

// Handle connection errors
connection.getConnection((err) => {
  if (err) {
    console.error('Error connecting to MySQL: ', err);
    return;
  }
  console.log('Connected to MySQL');
});

const findUserByEmail = (email) => {
    return new Promise((resolve, reject) => {
        connection.query('SELECT * FROM user WHERE email = ?', [email], (err, results) => {
            if (err) {
                return reject(err); // Reject the promise if there's an error
            }
            if (results.length > 0) {
                return resolve(results[0]); // Return the found user
            } else {
                return resolve(null); // Return null if no user is found
            }
        });
    });
};


const createUser = (email, username, hashedPassword,role) => {
    return new Promise((resolve, reject) => {
      

        const query = 'INSERT INTO user (email, username, password,Role) VALUES (?, ?, ?,?)';
        connection.query(query, [email, username, hashedPassword,role], (err, results) => {
            if (err) {
                return reject(err); // Reject on error
            }
            return resolve(results.insertId); // Return the newly created user's ID
        });
    });
};
router.get('/Add_User2', (req, res, next) => {
	return res.render('index.ejs');
});


router.post('/', async (req, res) => {
  let personInfo = req.body;
  let Role = req.body.role;

  // Check for missing fields
  if (!personInfo.email || !personInfo.username || !personInfo.password || !personInfo.passwordConf) {
      return res.status(400).send({ "Error": "Please fill out all fields" });
  }

  // Check if passwords match
  if (personInfo.password !== personInfo.passwordConf) {
      return res.status(400).send({ "Error": "Passwords do not match" });
  }

  try {
      // Check if the email already exists in the database
      const existingUser = await findUserByEmail(personInfo.email);
      if (existingUser) {
          return res.status(400).send({ "Error": "Email is already used" });
      }

      // Hash the password using argon2
      const hashedPassword = await argon2.hash(personInfo.password);

      // Insert new user into the database
      const userId = await createUser(personInfo.email, personInfo.username, hashedPassword, Role);

      // Successfully registered
      return res.status(200).send({ "Success": "You are registered, You can login now." });

  } catch (err) {
      console.error('Error during registration:', err);
      return res.status(500).send({ "Error": "Server error, please try again later" });
  }
});


router.get('/login', (req, res, next) => {
	return res.render('login.ejs');
});

router.get('/bs', (req, res, next) => {
	return res.render('data.ejs');
});

// Login code: (//New code)
router.post('/login', async (req, res) => {
  const { email, password } = req.body;

  if (!email || !password) {
      return res.render('login', { error: "Please provide both email and password" });
  }

  try {
      // Find user by email
      const user = await findUserByEmail(email);
      if (!user) {
          return res.render('login', { error: "This email is not registered" });
      }

      // Verify password using argon2 helps with password
      const isPasswordValid = await argon2.verify(user.password, password); 
      if (!isPasswordValid) {
          return res.render('login', { error: "Incorrect email or password" });
      }

      // Set session variables
      req.session.userId = user.unique_id;
      req.session.username = user.username;
      req.session.email = user.email;

      // Redirect based on role
      if (user.Role === "Admin") {
          return res.redirect('/Admin');
      } else if (user.Role === "User") {
          return res.redirect('/User');
      } else {
          return res.render('login', { error: "Access Denied, you are not an Admin or User" });
      }
  } catch (err) {
      console.error('Error during login:', err); // Logs the error for debugging
      return res.render('login', { error: "Server error, please try again later" });
  }
});

//Server error, please try again later code(Helps you to login with your updated)
async function updateUser(userId, updatedData) {
    try {
        await connection.query('UPDATE user SET username = ?, email = ?, password = ?, Role = ? WHERE unique_id = ?', 
            [updatedData.username, updatedData.email, updatedData.password, updatedData.Role, userId]);
        console.log('User updated successfully');
    } catch (err) {
        console.error('Error updating user:', err);
        throw err;  // Propagate the error
    }
}


// Middleware to check if the user is logged in
function isAuthenticated(req, res, next) {
    if (req.session && req.session.userId) {
        return next();
    } else {
        res.redirect('/login');
    }
}
// Search Job Router
router.get('/searchpage', (req, res) => {
  const keyword = req.query.title || ''; // Keyword search
  const jobsLocation = req.query.location || '';
  const currentPage = parseInt(req.query.page) || 1;
  const itemsPerPage = 10;
  const offset = (currentPage - 1) * itemsPerPage;

  let query = 'SELECT SQL_CALC_FOUND_ROWS * FROM jobs WHERE 1=1';
  const queryParams = [];

  if (keyword) {
    query += ' AND (Title LIKE ? OR Qualifications LIKE ? OR Description LIKE ?)';
    const searchTerm = `%${keyword}%`;
    queryParams.push(searchTerm, searchTerm, searchTerm);
  }

  if (jobsLocation) {
    query += ' AND Location LIKE ?';
    queryParams.push(`%${jobsLocation}%`);
  }

  query += ' ORDER BY _id DESC LIMIT ? OFFSET ?';
  queryParams.push(itemsPerPage, offset);

  connection.query(query, queryParams, (error, results) => {
    if (error) {
      console.error('Error fetching jobs:', error);
      return res.status(500).send('Server Error');
    }

    if (results.length === 0) {
      return res.render('Page/searchpage', {
        jobs: [],
        currentPage: currentPage,
        totalPages: 0,
        jobsTitle: keyword,
        jobsLocation: jobsLocation,
        comments: [] // Still needs to be passed for empty search result
      });
    }

    // Count query for pagination
    let countQuery = 'SELECT COUNT(*) AS total FROM jobs WHERE 1=1';
    const countParams = [];

    if (keyword) {
      countQuery += ' AND (Title LIKE ? OR Qualifications LIKE ? OR Description LIKE ?)';
      const searchTerm = `%${keyword}%`;
      countParams.push(searchTerm, searchTerm, searchTerm);
    }

    if (jobsLocation) {
      countQuery += ' AND Location LIKE ?';
      countParams.push(`%${jobsLocation}%`);
    }

    connection.query(countQuery, countParams, (countError, countResults) => {
      if (countError) {
        console.error('Error counting jobs:', countError);
        return res.status(500).send('Server Error');
      }

      const totalJobs = countResults[0].total;
      const totalPages = Math.ceil(totalJobs / itemsPerPage);

      // ✅ Fetch comments before rendering
      connection.query('SELECT * FROM Comments ORDER BY CommentID DESC', (commentsErr, comments) => {
        if (commentsErr) {
          console.error('Error fetching comments:', commentsErr);
          return res.status(500).send('Error fetching comments');
        }

        res.render('Page/searchpage', {
          jobs: results,
          currentPage: currentPage,
          totalPages: totalPages,
          jobsTitle: keyword,
          jobsLocation: jobsLocation,
          comments: comments || []
        });
      });
    });
  });
});










// Profile route protected by the middleware
router.get('/User', isAuthenticated, (req, res, next) => {
  const userId = req.session.userId;

  const query = 'SELECT username, email FROM user WHERE unique_id = ?';
  connection.query(query, [userId], (err, results) => {
      if (err) {
          console.error(err);
          return res.status(500).send({ "Error": "Database error" });
      }

      const user = results[0];
      return res.render('profile2.ejs', { "name": user.username, "email": user.email });
  });
});


// Admin Profile route protected by the middleware
router.get('/Admin', isAuthenticated, (req, res, next) => {
  const userId = req.session.userId;

  const query = 'SELECT username, email FROM user WHERE unique_id = ?';
  connection.query(query, [userId], (err, results) => {
      if (err) {
          console.error(err);
          return res.status(500).send({ "Error": "Database error" });
      }

      const user = results[0];
      return res.render('profile1.ejs', { "name": user.username, "email": user.email });
  });
});




/* ListofUser */
// 1 Function redirect to ListofUser page
router.get('/ListofUser', (req, res) => {
    connection.query('SELECT * FROM user', (error, results) => {
      if (error) {
        console.error('Error occurred:', error);
        return res.status(500).send('Server Error');
      }
  
      // Log the query result to debug
      console.log('Users result:', results);
  
      // Check if results is an array
      if (!Array.isArray(results)) {
        console.error('Query result is not an array');
        return res.status(500).send('Unexpected query result');
      }
  
      // Render the EJS template with the users data
      res.render('Page/ListofUser', { users: results });
    });
  });
// EditUser 
//2 Route to render the edit form with user details
router.get('/EditUser/:id', (req, res) => {
    const userId = req.params.id;
    
  
    // Query the user by their ID
    connection.query('SELECT * FROM user WHERE unique_id = ?', [userId], (error, results) => {
      if (error) {
        console.error('Error fetching user:', error);
        return res.status(500).send('Server Error');
      }
  
      if (results.length === 0) {
        return res.status(404).send('User not found');
      }
  
      // Pass the user details to the edit form page
      res.render('Page/EditUser', { user: results[0] });  // results[0] since we expect one user
    });
  });
//3 Route to handle the user update
router.post('/updateUser/:id', (req, res) => {
    const userId = req.params.id;
    const { username, email, password, passwordConf, Role } = req.body;
  
    // Query to update the user
    const updateQuery = `
      UPDATE user 
      SET username = ?, email = ?, password = ?, passwordConf = ?, Role = ? 
      WHERE unique_id = ?
    `;

  
    connection.query(updateQuery, [username, email, password, passwordConf, Role, userId], (error, results) => {
      if (error) {
        console.error('Error updating user:', error);
        return res.status(500).send('Server Error');
      }
  
      // Redirect back to the list of users or show a success message
      res.redirect('/ListofUser');
    });
  });
//4 Delete user by unique_id
  router.get('/DeleteUser/:id', async (req, res) => {
    const userId = req.params.id;
    console.log('Received request to delete user with ID:', userId);

    try {
        await connection.query('DELETE FROM user WHERE unique_id = ?', [userId]);
        console.log(`User with ID ${userId} deleted successfully.`);
        return res.redirect('/ListofUser');
    } catch (err) {
        console.error('Error deleting user:', err);
        return res.status(500).send('Server error, unable to delete user.');
    }
});



/* ListofJobs */
/* ListofJobs */
// 1 Funtion to redirect you to the ListofJobs
router.get('/ListofJobs', (req, res) => {
  connection.query('SELECT * FROM jobs order by _id  DESC', (error, results) => {
    if (error) {
      console.error('Error occurred:', error);
      return res.status(500).send('Server Error');
    }

    // Log the query result to debug
    // console.log('job result:', results);

    // Check if results is an array
    if (!Array.isArray(results)) {
      console.error('Query result is not an array');
      return res.status(500).send('Unexpected query result');
    }

    // Render the EJS template with the users data
    res.render('Page/ListofJobs', { job: results });
  });
});


// 2 Delete jobs by _id
// Updated route name to /DeleteJob to match the front-end function
router.get('/DeleteJob/:_id', async (req, res) => {
    // Use req.params._id instead of req.params.id to correctly fetch the ID
    const jobs_id = req.params._id;
    console.log('Received request to delete job with ID:', jobs_id);

    try {
        // Run the SQL query to delete the job using the correct ID
        await connection.query('DELETE FROM jobs WHERE _id = ?', [jobs_id]);
        console.log(`Job with ID ${jobs_id} deleted successfully.`);
        return res.redirect('/ListofJobs'); // Redirect to the job list after deletion
    } catch (err) {
        console.error('Error deleting job:', err);
        return res.status(500).send('Server error, unable to delete job.');
    }
});
// 3 EditJob
// Route to render the edit form with job details
  router.get('/EditJob/:_id', (req, res) => {
    const jobs_id = req.params._id;
    
  
    // Query the user by their ID
    connection.query('SELECT * FROM jobs WHERE _id = ?', [jobs_id], (error, results) => {
      if (error) {
        console.error('Error fetching job:', error);
        return res.status(500).send('Server Error');
      }
  
      if (results.length === 0) {
        return res.status(404).send('job not found');
      }
  
      // Pass the user details to the edit form page
      res.render('Page/EditJob', { jobs: results[0] });  // results[0] since we expect one user
    });
  });
  
 


  
  /* ListofJobs2 */
router.get('/ListofJobs2', (req, res) => {
    connection.query('SELECT * FROM jobs order by _id  DESC', (error, results) => {
      if (error) {
        console.error('Error occurred:', error);
        return res.status(500).send('Server Error');
      }
  
      // Log the query result to debug
      console.log('job result:', results);
  
      // Check if results is an array
      if (!Array.isArray(results)) {
        console.error('Query result is not an array');
        return res.status(500).send('Unexpected query result');
      }
  
      // Render the EJS template with the users data
      res.render('Page/ListofJobs2', { job: results });
    });
  });


//Update Job button
//Router  to update the job


router.post('/updateJob/:_id', upload.single('image'), (req, res) => {
  const jobs_id = req.params._id;
  const { Title, Description, Link, Type, Location, Company, ClosingDate, Responsibilities, Qualifications, AppInstructions, Salary } = req.body;
  const image = req.file ? req.file.filename : null;
  const uploadsFolderPath = path.join(__dirname, 'uploads'); // Ensure path is correct

  console.log('Request Params:', req.params);
  console.log('Request Body:', req.body);
  console.log('Uploaded File:', req.file);
  console.log('Uploads Folder Path:', uploadsFolderPath);

  const updateQuery = `
    UPDATE jobs 
    SET Title = ?, Description = ?, Link = ?, image = COALESCE(?, image), Type = ?, Location = ?, Company = ?, ClosingDate = ?, Responsibilities = ?, Qualifications = ?, AppInstructions = ?, Salary = ?
    WHERE _id = ?`;

  connection.query(
    updateQuery,
    [Title, Description, Link, image, Type, Location, Company, ClosingDate, Responsibilities, Qualifications, AppInstructions, Salary, jobs_id],
    (error, results) => {
      if (error) {
        console.error('Error updating job:', error); // Detailed logging
        return res.status(500).json({ message: 'Server Error', error });
      }
      res.redirect('/ListofJobs');
    }
  );
});

  
router.get('/recentJobs', (req, res) => {
  const jobType = req.query.Type || ''; // Fetch the opportunity type from query
  const startDate = req.query.startDate || getDateXDaysAgo(7); // Default to 7 days ago
  const endDate = req.query.endDate || getToday(); // Default to today

  const currentPage = parseInt(req.query.page) || 1;
  const itemsPerPage = 5;  // Default items per page
  const offset = (currentPage - 1) * itemsPerPage;

  // Base queries
  let countQuery = `SELECT COUNT(*) AS totalJobs FROM jobs WHERE STR_TO_DATE(Date, '%Y-%m-%d') BETWEEN ? AND ?`;
  let query = `SELECT * FROM jobs WHERE STR_TO_DATE(Date, '%Y-%m-%d') BETWEEN ? AND ?`;

  const queryParams = [startDate, endDate]; // Query parameters for date range

  if (jobType) { // Only add Type filter if it's provided
    countQuery += ' AND Type = ?';
    query += ' AND Type = ?';
    queryParams.push(jobType);
  }

  // Add pagination to the main query (not the count query)
  query += ' LIMIT ? OFFSET ?';
  queryParams.push(itemsPerPage, offset);

  console.log('Count Query:', countQuery);
  console.log('Main Query:', query);
  console.log('Query Parameters:', queryParams);

  // Execute the count query first (without LIMIT and OFFSET)
  connection.query(countQuery, [startDate, endDate, ...(jobType ? [jobType] : [])], (error, countResult) => {
    if (error) {
      console.error('Error in Count Query:', error);
      return res.status(500).send('Server Error');
    }

    const totalJobs = countResult[0].totalJobs;
    const totalPages = Math.ceil(totalJobs / itemsPerPage);

    console.log('Total Jobs:', totalJobs);

    // Execute the main query to fetch job data
    connection.query(query, queryParams, (error, results) => {
      if (error) {
        console.error('Error in Main Query:', error);
        return res.status(500).send('Server Error');
      }

      res.render('Page/recentJobs', {
        jobs: results,
        currentPage: currentPage,
        totalPages: totalPages,
        jobType: jobType, // Pass jobType to EJS
        startDate: startDate,
        endDate: endDate
      });
    });
  });
});

// Helper function to get the date 7 days ago
function getDateXDaysAgo(days) {
  const date = new Date();
  date.setDate(date.getDate() - days);
  return date.toISOString().split('T')[0]; // YYYY-MM-DD format
}

// Helper function to get today's date
function getToday() {
  const date = new Date();
  return date.toISOString().split('T')[0]; // YYYY-MM-DD format
}



// Other protected routes for adding/addjob jobs, etc.
router.get('/add-job', isAuthenticated, (req, res) => {
    res.render('Page/AddJob.ejs');
});
// Other protected routes for adding/listofuser jobs, etc.
router.get('/ListofUser', isAuthenticated, (req, res) => {
    res.render('Page/ListofUser.ejs');
});

router.get('/edit-job', isAuthenticated, (req, res) => {
    res.render('editJob.ejs');
});




router.get('/logout', (req, res, next) => {
    if (req.session) {
        // Destroy the session
        req.session.destroy((err) => {
            if (err) {
                return next(err);
            } else {
                // Redirect to the home page after logging out
                return res.redirect('/');
            }
        });
    } else {
        // If no session exists, redirect to home
        return res.redirect('/');
    }
});

router.get('/forgetpass', (req, res, next) => {
	res.render("forget.ejs");
});

router.post('/forgetpass', (req, res, next) => {
    const { email, password, passwordConf } = req.body;

    // Check for missing fields
    if (!email || !password || !passwordConf) {
        return res.status(400).send({ "Error": "Please provide all required fields" });
    }

    // Check if passwords match
    if (password !== passwordConf) {
        return res.status(400).send({ "Error": "Passwords do not match" });
    }

    // Find user by email
    const query = 'SELECT * FROM user WHERE email = ?';
    connection.query(query, [email], (err, results) => {
        if (err) {
            console.error(err);
            return res.status(500).send({ "Error": "Database error" });
        }

        // If user is not found
        if (results.length === 0) {
            return res.status(400).send({ "Error": "This email is not registered" });
        }

        // Update the user's password
        const updateQuery = 'UPDATE user SET password = ? WHERE email = ?';
        connection.query(updateQuery, [password, email], (err, results) => {
            if (err) {
                console.error(err);
                return res.status(500).send({ "Error": "Failed to update password" });
            }

            res.send({ "Success": "Password changed successfully!" });
        });
    });
});

module.exports = router;