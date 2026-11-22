import express from 'express';
import mockDriveData from '../data/mockDriveData.js';

const router = express.Router();

// GET /drive/structure - Returns complete year/semester/subject/file hierarchy
router.get('/drive/structure', (req, res) => {
  res.json(mockDriveData);
});

// GET /drive/files/:folderId - Returns files for specific folder
router.get('/drive/files/:folderId', (req, res) => {
  const { folderId } = req.params;

  if (!folderId) {
    return res.status(400).json({ error: 'folderId parameter is required' });
  }

  // Search through all years, semesters, and subjects for matching folder
  for (const year of mockDriveData.years) {
    for (const semester of year.semesters) {
      for (const subject of semester.subjects) {
        if (subject.id === folderId) {
          return res.json({
            folderId: subject.id,
            folderName: subject.name,
            files: subject.files
          });
        }
      }
    }
  }

  // Folder not found
  throw new Error(`Folder with ID ${folderId} not found`);
});

// GET /drive/search?q=query - Search files by name
router.get('/drive/search', (req, res) => {
  const { q } = req.query;

  if (!q) {
    return res.status(400).json({ error: 'Search query parameter "q" is required' });
  }

  const searchTerm = q.toLowerCase();
  const results = [];

  // Search through all files
  for (const year of mockDriveData.years) {
    for (const semester of year.semesters) {
      for (const subject of semester.subjects) {
        for (const file of subject.files) {
          if (file.name.toLowerCase().includes(searchTerm)) {
            results.push({
              file,
              subject: subject.name,
              semester: semester.name,
              year: year.name
            });
          }
        }
      }
    }
  }

  res.json({
    query: q,
    resultCount: results.length,
    results
  });
});

export default router;