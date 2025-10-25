const express = require('express');
const { createComment, getComments, likeComment } = require('../controllers/commentController');
const auth = require('../middleware/auth');

const router = express.Router();

router.post('/:postId', auth, createComment);
router.get('/:postId', getComments);
router.put('/:id/like', auth, likeComment);

module.exports = router;