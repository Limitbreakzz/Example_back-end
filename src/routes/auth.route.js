const express = require('express');
const app = express.Router();
const controller = require('../controllers/auth.controller');

app.post('/login', controller.login);

module.exports = app;
