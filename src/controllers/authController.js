const bcrypt = require('bcrypt');
const User = require('../models/User');
const { validateLogin } = require('../validators/authValidator');
const { generateToken } = require('../utils/generateToken');

async function login(req, res, next) {
  try {
    const v = validateLogin(req.body);
    if (!v.valid) {
      return res.status(400).json({ success: false, message: v.message });
    }
    const user = await User.findOne({ email: v.data.email });
    if (!user) {
      return res.status(401).json({ success: false, message: 'Invalid credentials' });
    }
    const match = await bcrypt.compare(v.data.password, user.password);
    if (!match) {
      return res.status(401).json({ success: false, message: 'Invalid credentials' });
    }
    const token = generateToken({ userId: user._id.toString() });
    return res.json({
      success: true,
      token,
      user: { name: user.name, email: user.email },
    });
  } catch (e) {
    next(e);
  }
}

module.exports = { login };
