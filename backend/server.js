const express = require('express');
const cors = require('cors');
const multer = require('multer');
const path = require('path');
const fs = require('fs');
const db = require('./db');
require('dotenv').config();

const app = express();
const port = process.env.PORT || 5000;

// Middleware
app.use(cors());
app.use(express.json());
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

// Ensure uploads directory exists
const uploadDir = path.join(__dirname, 'uploads');
if (!fs.existsSync(uploadDir)) {
  fs.mkdirSync(uploadDir);
}

// Configure multer
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, 'uploads/');
  },
  filename: (req, file, cb) => {
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
    cb(null, uniqueSuffix + path.extname(file.originalname));
  }
});

const upload = multer({ 
  storage,
  limits: { fileSize: 10 * 1024 * 1024 } // 10MB limit
});

// Routes
app.post('/api/upload', upload.array('files'), async (req, res) => {
  try {
    if (!req.files || req.files.length === 0) {
      return res.status(400).json({ error: 'No files uploaded.' });
    }

    const uploadedFiles = [];
    for (const file of req.files) {
      // Example DB insertion (uncomment when DB is fully ready)
      // await db.query('INSERT INTO files (name, path, size) VALUES ($1, $2, $3)', [file.originalname, file.path, file.size]);
      
      uploadedFiles.push({
        originalname: file.originalname,
        filename: file.filename,
        path: file.path,
        size: file.size,
      });
    }

    res.status(200).json({
      message: 'Files uploaded successfully',
      files: uploadedFiles
    });
  } catch (error) {
    console.error('Error uploading files:', error);
    res.status(500).json({ error: 'Server error during file upload.' });
  }
});

app.get('/api/files', async (req, res) => {
  try {
    const files = fs.readdirSync(uploadDir).map(filename => {
      const stats = fs.statSync(path.join(uploadDir, filename));
      return {
        id: filename,
        name: filename,
        size: stats.size,
        url: `http://localhost:${port}/uploads/${filename}`
      };
    });
    res.json(files);
  } catch (error) {
    res.status(500).json({ error: 'Could not fetch files' });
  }
});

app.listen(port, () => {
  console.log(`Server running on port ${port}`);
});
