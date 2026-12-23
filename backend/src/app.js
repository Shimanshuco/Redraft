const express = require('express');
const helmet = require('helmet');
const cors = require('cors');
const cookieParser = require('cookie-parser');
const env = require('./config/env');
const routes = require('./routes');
const { generalLimit } = require('./middleware/rateLimits');
const { notFound, errorHandler } = require('./middleware/errorHandler');

const app = express();

app.set('trust proxy', env.TRUST_PROXY);
app.use(helmet());
// The browser normally reaches us through the frontend's own address (see frontend/vercel.json),
// so CORS is not involved. This list only matters if the frontend calls the backend directly.
app.use(cors({ origin: env.clientUrls, credentials: true }));
app.use(express.json({ limit: '100kb' }));
app.use(cookieParser());

app.get('/', (req, res) => res.json({ name: 'LinkedIn content platform API', health: '/api/health' }));
app.use('/api', generalLimit, routes);
app.use(notFound);
app.use(errorHandler);

module.exports = app;
