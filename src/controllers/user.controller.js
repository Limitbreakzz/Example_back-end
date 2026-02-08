const prisma = require('../prisma');
const multer = require('multer');
const bcrypt = require('bcrypt');

// Configure multer for file uploads
const storage = multer.diskStorage({
  destination: function (req, file, cb) {
    cb(null, 'images/'); // Store files in the 'images' directory
  },
  filename: function (req, file, cb) {
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
    cb(null, file.fieldname + '-' + uniqueSuffix + '.' + file.originalname.split('.').pop());
  }
});
const upload = multer({ storage: storage });

exports.getUsers = async (req, res) => {
  try {
    const users = await prisma.user.findMany({
      include: {
        bookings: { include: { room: true } },
      },
    });

    const usersWithUrl = users.map(user => ({
      ...user,
      pictureUrl: user.picture ? `${req.protocol}://${req.get('host')}/images/${user.picture}` : null
    }));

    res.json({
      status: 'success',
      message: 'Users retrieved successfully',
      data: usersWithUrl
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({
      status: 'error',
      message: 'Internal server error'
    });
  }
};

exports.getUserById = async (req, res) => {
  const userId = parseInt(req.params.id, 10);
  if (isNaN(userId))
    return res.status(400).json({
      status: 'error',
      message: 'Invalid user id'
    });

  try {
    const user = await prisma.user.findUnique({
      where: { id: userId },
      include: {
        bookings: { include: { user: true } },
      },
    });

    if (!user)
      return res.status(404).json({
        status: 'error',
        message: 'User not found'
      });

    if (user.picture) {
      user.pictureUrl = `${req.protocol}://${req.get('host')}/images/${user.picture}`;
    }

    res.json({
      status: 'success',
      message: 'User retrieved successfully',
      data: user
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({
      status: 'error',
      message: 'Internal server error'
    });
  }
};

exports.createUser = async (req, res) => {
  upload.single('picture')(req, res, async (err) => {
    if (err) {
      return res.status(400).json({
        status: 'error',
        message: 'Upload Picture Failed',
        error: { detail: 'Unable to create user' },
      });
    }

    const { name, email, password, tel, role } = req.body;
    const picture = req.file ? req.file.filename : null

    // เข้ารหัส password
    const hashedPassword = await bcrypt.hash(password, 10);

    if (!name || !email || !password || !tel || !role) {
      return res.status(400).json({
        status: 'error',
        message: 'name, email, password, tel, role are required',
      });
    }

    try {
      const user = await prisma.user.create({
        data: { 
          name,
          email, 
          password : hashedPassword, // password = hashedPassword
          tel, 
          role, 
          picture 
        },
        // include: { bookings: true },
      });

      res.status(201).json({
        status: 'success',
        message: 'User created successfully',
        data: user
      });
    } catch (error) {
      console.error(error);
      res.status(500).json({
        status: 'error',
        message: 'Internal server error'
      });
    }
  });
};

exports.updateUser = async (req, res) => {
  upload.single('picture')(req, res, async (err) => {
    if (err) {
      return res.status(400).json({
        status: 'error',
        message: 'Update Picture Failed',
        error: { detail: 'Unable to update room' },
      });
    }

    const userId = parseInt(req.params.id, 10);
    if (isNaN(userId))
      return res.status(400).json({
        status: 'error',
        message: 'Invalid user id'
      });

    const { name, email, password, tel, role } = req.body;
    const picture = req.file ? req.file.filename : null;

    try {
      const user = await prisma.user.update({
        where: { id: userId },
        data: { name, email, password, tel, role, picture, },
        include: { bookings: true },
      });

      res.json({
        status: 'success',
        message: 'User updated successfully',
        data: user
      });
    } catch (error) {
      console.error(error);
      res.status(500).json({
        status: 'error',
        message: 'Internal server error'
      });
    }
  });
};

exports.deleteUser = async (req, res) => {
  const userId = parseInt(req.params.id, 10);
  if (isNaN(userId))
    return res.status(400).json({
      status: 'error',
      message: 'Invalid user id'
    });

  try {
    const user = await prisma.user.delete({ where: { id: userId } });

    res.json({
      status: 'success',
      message: 'User deleted successfully',
      data: user
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({
      status: 'error',
      message: 'Internal server error'
    });
  }
};
