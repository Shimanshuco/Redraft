const User = require('../models/userModel');
const authService = require('../services/authService');
const AppError = require('../utils/AppError');
const { userView } = require('../views');

async function list(req, res) {
  res.json({ items: (await User.findAll()).map(userView) });
}

async function create(req, res) {
  const user = await authService.createAccount(req.valid.body);
  res.status(201).json({ user: userView(user) });
}

async function update(req, res) {
  const { id } = req.valid.params;
  const { role, isActive } = req.valid.body;
  // Otherwise the last administrator could lock everyone out
  if (id === req.user.id && (role === 'content_manager' || isActive === false)) {
    throw new AppError(409, 'You cannot remove your own administrator access.');
  }
  const user = await User.update(id, req.valid.body);
  if (!user) throw new AppError(404, 'This user does not exist.');
  res.json({ user: userView(user) });
}

module.exports = { list, create, update };
