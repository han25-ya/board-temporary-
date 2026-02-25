const path = require('path');

const express = require('express');

const postController = require('../controllers/post');

const router = express.Router();


router.get('/add-post', postController.getAddPost);

router.post('/add-post', postController.postAddPost);

router.get('/posts/detail/:postId', postController.getPost);

router.post('/posts/detail/:postId', postController.postAddComment);

router.post('/delete-comment', postController.postDeleteComment);

router.get('/edit-post/:postId', postController.getEditPost);

router.post('/edit-post/', postController.postEditPost);

router.post('/delete-post', postController.postDeletePost);

router.get('/userposts/', postController.getUserPosts);

router.get('/main/:page', postController.getPosts);

router.get('/main/', postController.getPosts);

router.get('/', (req, res, next) => {
    return res.redirect('/main/');
});

module.exports = router;