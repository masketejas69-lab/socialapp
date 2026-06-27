const express = require('express');
const router = express.Router();
const authMiddleware = require('../middleware/authMiddleware');
const { getUserProfile, updateProfile, followUser, getAllUsers, searchUsers } = require('../controllers/userController');

router.get('/search', authMiddleware, searchUsers);

router.get('/', authMiddleware, getAllUsers);

router.get('/:id', getUserProfile);

router.put('/update', authMiddleware, updateProfile);

router.post('/follow/:id', authMiddleware, followUser);

module.exports = router;