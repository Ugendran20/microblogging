const express = require('express');
const { register, login, getMe } = require('../controllers/authController');
const { getCurrentUserProfile } = require('../controllers/userController'); // Add this import
const auth = require('../middleware/auth');
const { body } = require('express-validator');

const router = express.Router();

router.post('/register', [
    body('username').isLength({ min: 3 }).withMessage('Username must be at least 3 characters'),
    body('email').isEmail().withMessage('Please include a valid email'),
    body('password').isLength({ min: 6 }).withMessage('Password must be at least 6 characters')
], register);

router.post('/login', [
    body('email').isEmail().withMessage('Please include a valid email'),
    body('password').exists().withMessage('Password is required')
], login);

router.get('/me', auth, getMe);
router.get('/me/profile', auth, getCurrentUserProfile); // Add this new route

module.exports = router;