const express = require('express');
const { 
    followUser, 
    getUserProfile, 
    getCurrentUserProfile,
    getUserSuggestions,
    getUserFollowers,
    getUserFollowing,
    updateProfilePicture,  // Add this import
    removeProfilePicture   // Add this import
} = require('../controllers/userController');
const auth = require('../middleware/auth');
const upload = require('../middleware/upload'); // Make sure you have this

const router = express.Router();

router.put('/:userId/follow', auth, followUser);
router.get('/:userId/profile', auth, getUserProfile);
router.get('/:userId/followers', auth, getUserFollowers);
router.get('/:userId/following', auth, getUserFollowing);
router.put('/profile/picture', auth, upload.single('profilePicture'), updateProfilePicture); // Add this
router.delete('/profile/picture', auth, removeProfilePicture); // Add this
router.get('/suggestions', auth, getUserSuggestions);

module.exports = router;