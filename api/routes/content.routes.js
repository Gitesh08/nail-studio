const express = require('express');
const router = express.Router();

const { verifyToken } = require('../middleware/auth.middleware');
const {
    getAllContent,
    updateContent
} = require('../controllers/content.controller');

// --- PUBLIC ROUTES ---

// GET /api/content
// Fetches the entire site content map for Angular initialization
router.get('/', getAllContent);

// --- PROTECTED ADMIN ROUTES ---

// PUT /api/content/:section_key
// Receives the direct Coudinary URL and updates the Postgres DB
router.put('/:section_key', verifyToken, updateContent);

module.exports = router;
