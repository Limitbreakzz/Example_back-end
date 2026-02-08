const prisma = require("../prisma");
const bcrypt = require("bcrypt");

const authService = require("../services/auth.service");

exports.login = async (req, res) => {
  const { email, password } = req.body;

  try {
    const user = await prisma.user.findUnique({ where: { email } });
    if (!user) {
      return res.status(401).json({ error: "Invalid credentials" });
    }

    const passwordMatch = await bcrypt.compare(password, user.password);
    if (!passwordMatch) {
      return res.status(401).json({ error: "Invalid credentials" });
    }

    // สร้าง JWT
    const token = authService.generateToken(user);

    res.json({
      status: "success",
      message: "Login successfully",
      token,
      user,
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};
