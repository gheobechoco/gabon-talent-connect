const express = require('express');
const bodyParser = require('body-parser');
const cors = require('cors');
const portecvRoutes = require('./routes/portecv');

const app = express();

app.use(cors());
app.use(bodyParser.json());

// Basic health
app.get('/health', (req, res) => res.json({ status: 'ok' }));

app.use('/api/portecv', portecvRoutes);

const PORT = process.env.PORT || 4000;
app.listen(PORT, () => {
  console.log(`Portecv stub server listening on http://localhost:${PORT}`);
});
