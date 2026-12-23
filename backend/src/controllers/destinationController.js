const Destination = require('../models/destinationModel');
const AppError = require('../utils/AppError');
const { destinationView } = require('../views');

async function list(req, res) {
  res.json({ items: (await Destination.findAll()).map(destinationView) });
}

async function setActive(req, res) {
  const destination = await Destination.setActive(req.valid.params.id, req.valid.body.isActive);
  if (!destination) throw new AppError(404, 'This destination does not exist.');
  res.json({ destination: destinationView(destination) });
}

module.exports = { list, setActive };
