const express = require('express');
const bodyParser = require('body-parser');
const cors = require('cors');
const portecvRoutes = require('./routes/portecv');

// ⚠️ SECURITY WARNING: This is a DEVELOPMENT-ONLY stub server.
// It uses header-based authentication which is NOT secure for production.
// In production, use Supabase with proper JWT authentication.
// DO NOT deploy this server to production environments.

if (process.env.NODE_ENV === 'production') {
  console.error(
    '❌ FATAL: This stub server must NOT run in production. ' +
    'Use the Supabase backend with proper JWT authentication instead.'
  );
  process.exit(1);
}

const app = express();

app.use(cors());
app.use(bodyParser.json());

// Basic health
app.get('/health', (req, res) => res.json({ status: 'ok', environment: 'development-stub' }));

app.use('/api/portecv', portecvRoutes);

const PORT = process.env.PORT || 4000;
app.listen(PORT, () => {
  console.log(`⚠️  DEV-ONLY stub server listening on http://localhost:${PORT}`);
  console.log('   This server is NOT secure. Do not use in production.');
});
