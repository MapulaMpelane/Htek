const path = require('path');
const applicationModel = require('../models/applicationModel');
const sendEmail = require('../utils/sendEmail');

// ---------------------- ADD NEW APPLICATION ----------------------
exports.addApplication = async (req, res) => {
  try {
    const {
      firstName,
      lastName,
      birthDate,
      gender,
      email,
      phone,
      address,
      nationality,
      ID_no,
      startDate,
      hours
    } = req.body;

    if (!firstName || !lastName || !email || !phone || !ID_no) {
      return res.status(400).send({ error: "Please fill all required fields" });
    }

    // Helper to get uploaded file name
    const getFileName = (files, field) => {
      const fileObj = files.find(f => f.fieldname === field);
      return fileObj ? fileObj.filename : null;
    };

    const CV_COPY = getFileName(req.files, 'CV_COPY');
    const coverLetter_COPY = getFileName(req.files, 'coverLetter_COPY');
    const ID_COPY = getFileName(req.files, 'ID_COPY');
    const academic_transcript_COPY = getFileName(req.files, 'academic_transcript_COPY');

    const finalHours = hours || "Full-time";

    // Save application
    await applicationModel.createApplication({
      firstName,
      lastName,
      birthDate,
      gender,
      email,
      phone,
      address,
      nationality,
      ID_no,
      CV_COPY,
      coverLetter_COPY,
      ID_COPY,
      academic_transcript_COPY,
      startDate,
      hours: finalHours,
      status: 'Pending'
    });

    // Email admin
    const attachments = [CV_COPY, coverLetter_COPY, ID_COPY, academic_transcript_COPY]
      .filter(Boolean)
      .map(file => ({ filename: file, path: path.join(__dirname, '..', 'uploads', file) }));

    await sendEmail(
      process.env.ADMIN_EMAIL,
      "New Job Application Submitted",
      `A new application has been submitted by ${firstName} ${lastName}.\nEmail: ${email}\nPhone: ${phone}`,
      attachments
    );

    return res.redirect(`/index.html?success=${encodeURIComponent("Your application was successfully sent.")}`);

  } catch (err) {
    console.error("Error creating application:", err);
    return res.status(500).send({ error: "Server error, please try again later" });
  }
};

// ---------------------- GET ALL APPLICATIONS ----------------------
exports.getApplications = async (req, res) => {
  try {
    const applications = await applicationModel.getAllApplications();
    return res.render('Applications', { applications });
  } catch (err) {
    return res.status(500).json({ error: err.message });
  }
};

// ---------------------- SHOW ONE APPLICATION (FOR UPDATE VIEW) ----------------------
exports.showUpdateForm = async (req, res) => {
  try {
    const id = req.params.id;
    const application = await applicationModel.getApplicationById(id);
    if (!application) return res.status(404).send("Application not found");
    res.render('updateApp', { application });
  } catch (err) {
    console.error('Error loading application:', err);
    res.status(500).send('Server error');
  }
};

// ---------------------- UPDATE APPLICATION STATUS ----------------------
exports.updateStatus = async (req, res) => {
  try {
    const appId = req.params.id;
    const { status } = req.body;

    if (!status) return res.status(400).send("Status is required");

    await applicationModel.updateApplicationStatus(appId, status);

    const application = await applicationModel.getApplicationById(appId);
    if (application?.email) {
      await sendEmail(
        application.email,
        "Your Application Status Has Changed",
        `Hello ${application.firstName},\n\nYour application status has been updated to: ${status}.\n\nThank you,\nHItek Team`
      );
    }

    res.redirect('/applications');
  } catch (err) {
    console.error("Error updating status:", err);
    res.status(500).send("Server error");
  }
};

// ---------------------- DELETE APPLICATION ----------------------
exports.deleteApplication = async (req, res) => {
  try {
    await applicationModel.deleteApplication(req.params.id);
    return res.redirect('/applications');
  } catch (err) {
    console.error("Error deleting application:", err);
    res.status(500).send("Server error");
  }
};
