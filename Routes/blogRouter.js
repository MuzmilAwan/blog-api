const express = require('express');
const router = express.Router();
const { 
    registring_user,
    user_login, all_posts,
    get_one_post, creat_post,
    update_post,
    delete_post,
    refresh_Access_Token,
    user_logout } = require('../Controller/blogController');
const { verifyToken } = require('../Middleware/authMiddleware');

router.post('/register', registring_user);
router.post('/login', user_login);
router.post('/refresh-jwt', refresh_Access_Token);
router.post('/logout', user_logout);
router.get('/posts', verifyToken, all_posts);
router.get('/posts/:id', verifyToken, get_one_post);
router.post('/posts', verifyToken, creat_post);
router.put('/posts/:id', verifyToken, update_post);
router.delete('/posts/:id', verifyToken, delete_post);

module.exports = router;