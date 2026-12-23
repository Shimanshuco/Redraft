const SourcePage = require('../models/sourcePageModel');
const AppError = require('../utils/AppError');
const { sourceView } = require('../views');

const required = (source) => {
  if (!source) throw new AppError(404, 'This source page does not exist.');
  return source;
};

function explainDuplicate(error) {
  if (error.code !== '23505') return error;
  return new AppError(409, 'This page is already in your list.', { fields: { pageUrl: 'Already added' } });
}

async function list(req, res) {
  res.json({ items: (await SourcePage.findAll(req.valid.query)).map(sourceView) });
}

async function create(req, res) {
  try {
    const source = await SourcePage.create({ ...req.valid.body, createdBy: req.user.id });
    res.status(201).json({ source: sourceView(source) });
  } catch (error) {
    throw explainDuplicate(error);
  }
}

async function update(req, res) {
  try {
    const source = required(await SourcePage.update(req.valid.params.id, req.valid.body));
    res.json({ source: sourceView(source) });
  } catch (error) {
    throw explainDuplicate(error);
  }
}

async function setActive(req, res) {
  const source = required(await SourcePage.setActive(req.valid.params.id, req.valid.body.isActive));
  res.json({ source: sourceView(source) });
}

module.exports = { list, create, update, setActive };
