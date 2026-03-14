const db = require('../config/db');

/**
 * @route   GET /api/content
 * @desc    Public route to fetch all dynamic site content for Angular initialization
 *          Returns a key-value paired object mapping section_key -> image_url
 * @access  Public
 */
const getAllContent = async (req, res) => {
    try {
        const queryText = `SELECT section_key, image_url FROM site_content;`;
        const result = await db.query(queryText);

        // Transform array of rows into a convenient key-value map for frontend
        const contentMap = {};
        result.rows.forEach(row => {
            contentMap[row.section_key] = row.image_url;
        });

        return res.status(200).json({
            message: 'Content loaded successfully.',
            content: contentMap
        });
    } catch (error) {
        console.error('❌ Error fetching site content:', error);
        return res.status(500).json({
            error: 'Internal Server Error',
            message: 'Failed to retrieve dynamic site content.'
        });
    }
};

/**
 * @route   PUT /api/content/:section_key
 * @desc    Update the image_url for a specific section after Cloudinary upload
 * @access  Private (Admin)
 */
const updateContent = async (req, res) => {
    try {
        const { section_key } = req.params;
        const { image_url } = req.body;

        if (!image_url) {
            return res.status(400).json({
                error: 'Bad Request',
                message: 'image_url is required required to update content.'
            });
        }

        const queryText = `
            UPDATE site_content 
            SET image_url = $1, updated_at = CURRENT_TIMESTAMP
            WHERE section_key = $2 
            RETURNING *;
        `;
        const result = await db.query(queryText, [image_url, section_key]);

        if (result.rowCount === 0) {
            return res.status(404).json({
                error: 'Not Found',
                message: `No content section found matching key: ${section_key}`
            });
        }

        return res.status(200).json({
            message: 'Content section updated successfully.',
            updatedSection: result.rows[0]
        });

    } catch (error) {
        console.error('❌ Error updating site content:', error);
        return res.status(500).json({
            error: 'Internal Server Error',
            message: 'Failed to update dynamic site content.'
        });
    }
};

module.exports = {
    getAllContent,
    updateContent
};
