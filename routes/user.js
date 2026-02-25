const path = require('path');

const express = require('express');

const userController = require('../controllers/user');

const router = express.Router();

router.get('/login', userController.getLogin);

router.post('/login', userController.postLogin);

router.get('/logout', userController.logout);

router.get('/signin', userController.getSignin);

router.post('/signin', userController.postSignin);

module.exports = router;