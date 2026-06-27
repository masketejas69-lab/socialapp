const express = require('express');
const router = express.Router();
const authMiddleware = require('../middleware/authMiddleware');
const {
  createPost,
  getFeed,
  getUserPosts,
  deletePost,
  likePost
} = require('../controllers/postController');

router.post('/create', authMiddleware, createPost);
router.get('/feed', authMiddleware, getFeed);
router.get('/user/:id', getUserPosts);
router.delete('/:id', authMiddleware, deletePost);
router.post('/like/:id', authMiddleware, likePost);

module.exports = router;