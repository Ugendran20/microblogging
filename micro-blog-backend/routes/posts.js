const express = require('express');
const { createPost, getPosts, getPost, likePost, deletePost, getFeedPosts } = require('../controllers/postController');
const auth = require('../middleware/auth');
const upload = require('../middleware/upload');

const router = express.Router();

router.post('/', auth, upload.single('media'), createPost);
router.get('/', getPosts);
router.get('/feed', auth, getFeedPosts);
router.get('/:id', getPost);
router.put('/:id/like', auth, likePost);
router.delete('/:id', auth, deletePost);

module.exports = router;