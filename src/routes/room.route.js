const express = require('express');
const app = express.Router();
const controller = require('../controllers/room.controller');
const authMiddleware = require('../middlewares/auth.middleware');

app.get('/',authMiddleware.authenticate, controller.getRooms);

app.get('/q/capacity/:min/:max', controller.getRoomsByCapacityRange);
// /q/capacity/100
app.get('/q/capacity/:capacity', controller.getRoomsByCapacity);

app.get('/:id', controller.getRoomById);

// path ที่มี authMiddleware คือต้องมีการตรวจสอบสิทธิ์ก่อนถึงจะสามารถใช้ได้
app.post('/', authMiddleware.authenticate, controller.createRoom);

app.put('/:id', authMiddleware.authenticate, controller.updateRoom);

app.delete('/:id',authMiddleware.authenticate, controller.deleteRoom);

module.exports = app;