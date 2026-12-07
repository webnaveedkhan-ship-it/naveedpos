const path = require('path');
const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const compression = require('compression');
const cookieParser = require('cookie-parser');
const morgan = require('morgan');
const dotenv = require('dotenv');
const connectDB = require('./config/db');
const ensureSuperAdmin = require('./utils/ensureSuperAdmin');
const { notFound, errorHandler } = require('./middleware/errorMiddleware');

// Load environment variables
dotenv.config({ path: path.join(__dirname, '../.env') });

// Initialize resilient database connection safely without crashing startup
Promise.resolve(connectDB()).catch((e) => {
  console.warn('connectDB boot notice:', e.message);
});

const app = express();

// Trust reverse proxy (Render.com, Railway, Vercel, Cloudflare, NGINX)
// Essential for secure cookie handling, HTTPS detection, and client IP resolution
app.set('trust proxy', 1);

// Production CORS Policy: registered at the very top BEFORE all other middleware, rate limiters, and routes
const configuredClientUrls = (process.env.CLIENT_URL || '')
  .split(',')
  .map((u) => u.trim().replace(/\/+$/, ''))
  .filter(Boolean);

const allowedOrigins = [
  'https://naveedpos.vercel.app',
  'https://app.naveedpos.com',
  'http://localhost:5172',
  'http://localhost:5173',
  'http://localhost:5174',
  'http://localhost:5371',
  'http://localhost:4173',
  'http://localhost:3000',
  'http://127.0.0.1:5172',
  'http://127.0.0.1:5173',
  'http://127.0.0.1:5371',
  'http://127.0.0.1:4173',
  ...configuredClientUrls,
];

const isAllowedCorsOrigin = (origin) => {
  if (!origin) return true;

  const normalizedOrigin = origin.replace(/\/+$/, '');
  const normalizedAllowed = allowedOrigins.map((o) => o.replace(/\/+$/, ''));

  const isLocalhost = /^https?:\/\/(localhost|127\.0\.0\.1|\[::1\])(:\d+)?$/i.test(normalizedOrigin);
  const isLanOrigin = /^https?:\/\/(192\.168\.\d+\.\d+|10\.\d+\.\d+\.\d+|172\.(1[6-9]|2\d|3[01])\.\d+\.\d+)(:\d+)?$/i.test(normalizedOrigin);
  const isAllowed = normalizedAllowed.includes(normalizedOrigin);
  const isVercelOrigin = /^https:\/\/[a-zA-Z0-9.-]+\.vercel\.app$/i.test(normalizedOrigin);
  const isTunnelOrigin =
    /^https:\/\/[a-zA-Z0-9.-]+\.(devtunnels\.ms|githubpreview\.dev|app\.github\.dev|ngrok-free\.app|ngrok\.io|trycloudflare\.com|loca\.lt)(:\d+)?$/i.test(
      normalizedOrigin
    );
  const isHostingPreview =
    /^https:\/\/[a-zA-Z0-9.-]+\.(netlify\.app|pages\.dev|workers\.dev|up\.railway\.app)$/i.test(
      normalizedOrigin
    );

  return (
    isLocalhost ||
    isLanOrigin ||
    isAllowed ||
    isVercelOrigin ||
    isTunnelOrigin ||
    isHostingPreview ||
    process.env.NODE_ENV === 'development'
  );
};

const applyCorsHeaders = (req, res) => {
  const requestOrigin = req?.headers?.origin ? String(req.headers.origin).trim() : '';
  if (!requestOrigin) {
    res.setHeader('Access-Control-Allow-Origin', 'https://naveedpos.vercel.app');
  } else if (isAllowedCorsOrigin(requestOrigin)) {
    res.setHeader('Access-Control-Allow-Origin', requestOrigin);
  }
  res.setHeader('Vary', 'Origin');
  res.setHeader('Access-Control-Allow-Credentials', 'true');
  res.setHeader('Access-Control-Allow-Methods', 'GET,POST,PUT,PATCH,DELETE,OPTIONS');
  res.setHeader(
    'Access-Control-Allow-Headers',
    'Content-Type,Authorization,X-Requested-With,Accept,Origin,Cache-Control,Pragma,Expires'
  );
};

// Explicit top-level CORS + OPTIONS 204 preflight short-circuit
app.use((req, res, next) => {
  applyCorsHeaders(req, res);
  if (req.method === 'OPTIONS') {
    return res.sendStatus(204);
  }
  return next();
});

const corsOptions = {
  origin: function (origin, callback) {
    if (isAllowedCorsOrigin(origin)) {
      return callback(null, true);
    }
    return callback(new Error(`CORS policy: Origin '${origin}' is not permitted by access control policy.`));
  },
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
  allowedHeaders: [
    'Content-Type',
    'Authorization',
    'X-Requested-With',
    'Accept',
    'Origin',
    'Cache-Control',
    'Pragma',
    'Expires',
  ],
  exposedHeaders: ['Set-Cookie'],
  optionsSuccessStatus: 204,
};

// Keep cors() and explicit OPTIONS preflight enabled
app.use(cors(corsOptions));
app.options('*', cors(corsOptions));

// Security Headers via Helmet (optimized for REST APIs and CDN assets)
app.use(
  helmet({
    contentSecurityPolicy: false, // REST JSON API does not serve executable HTML scripts
    crossOriginEmbedderPolicy: false,
    crossOriginResourcePolicy: { policy: 'cross-origin' }, // Allows cross-origin image sharing & CDN previews
  })
);

// Gzip Compression for high-throughput responses
app.use(compression());

// HTTP request logger (disabled during test runs)
if (process.env.NODE_ENV !== 'test') {
  app.use(morgan('dev'));
}

// Cookie parser
app.use(cookieParser());

// Body parser
app.use(express.json({ limit: '15mb' }));
app.use(express.urlencoded({ extended: true, limit: '15mb' }));

// Serve static uploaded files (legacy container fallback)
app.use('/uploads', express.static(path.join(__dirname, '../uploads')));

// Root route for Railway ingress / browser visits (prevents 404 on '/')
app.get('/', (req, res) => {
  res.status(200).json({
    status: 'ok',
    message: 'NaveedPOS API is running',
    service: 'NaveedPOS Multi-Tenant SaaS Platform API',
    database: global.useMemoryStore ? 'in-memory-pos-store' : 'mongodb-cluster',
    environment: process.env.NODE_ENV || 'production',
    timestamp: Date.now(),
  });
});

// Health check endpoint for cloud load balancers and container orchestrators
app.get('/api/health', (req, res) => {
  res.status(200).json({
    status: 'ok',
    message: 'NaveedPOS API is running',
    uptime: process.uptime(),
    timestamp: Date.now(),
    service: 'NaveedPOS Multi-Tenant SaaS Platform API',
    database: global.useMemoryStore ? 'in-memory-pos-store' : 'mongodb-cluster',
    environment: process.env.NODE_ENV || 'production',
  });
});

// Mount Routes
app.use('/api/auth', require('./routes/authRoutes'));
app.use('/api/super-admin', require('./routes/superAdminRoutes'));
app.use('/api/broadcast', require('./routes/broadcastRoutes'));
app.use('/api/tenants', require('./routes/tenantRoutes'));
app.use('/api/khata', require('./routes/khataRoutes'));
app.use('/api/customers', require('./routes/khataRoutes')); // Alias route for direct customers queries
app.use('/api/products', require('./routes/productRoutes'));
app.use('/api/orders', require('./routes/orderRoutes'));
app.use('/api/sales', require('./routes/orderRoutes')); // Alias route for direct sales queries
app.use('/api/returns', require('./routes/salesReturnRoutes'));
app.use('/api/analytics', require('./routes/analyticsRoutes'));
app.use('/api/reports', require('./routes/reportRoutes'));
app.use('/api/users', require('./routes/userRoutes'));
app.use('/api/expenses', require('./routes/expenseRoutes'));
app.use('/api/suppliers', require('./routes/supplierRoutes'));
app.use('/api/purchases', require('./routes/purchaseRoutes'));
app.use('/api/cash-drawer', require('./routes/cashDrawerRoutes'));
app.use('/api/backup', require('./routes/backupRoutes'));
app.use('/api/upload', require('./routes/uploadRoutes'));

// Error handling middleware (preserve CORS headers on all error responses)
app.use(notFound);
app.use((err, req, res, next) => {
  applyCorsHeaders(req, res);
  return errorHandler(err, req, res, next);
});

const PORT = process.env.PORT || 5000;

if (require.main === module) {
  const server = app.listen(PORT, '0.0.0.0', () => {
    console.log(`\n==================================================`);
    console.log(`🚀 NaveedPOS Multi-Tenant SaaS Server running on http://0.0.0.0:${PORT}`);
    console.log(`📡 Environment: ${process.env.NODE_ENV || 'development'}`);
    console.log(`🛡️  Security: Helmet, Gzip Compression, Strict CORS Active`);
    console.log(`==================================================\n`);

    // Ensure exclusive Super Admin account is provisioned and ready on boot
    ensureSuperAdmin().catch((e) => console.warn('ensureSuperAdmin boot notice:', e.message));
  });

  // Handle unhandled promise rejections
  process.on('unhandledRejection', (err) => {
    console.error(`Unhandled Rejection Error: ${err.message}`);
  });

  // Handle uncaught exceptions
  process.on('uncaughtException', (err) => {
    console.error(`Uncaught Exception Error:`, err);
  });
}

module.exports = app;
