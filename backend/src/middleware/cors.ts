import cors, { CorsOptions } from 'cors';
import { env } from '../config/env';
import { AppError } from '../utils/appError';

const corsOptions: CorsOptions = {
  origin: (origin, callback) => {
    // Allow requests with no origin (e.g. mobile apps, curl, or same-server tests)
    if (!origin) {
      return callback(null, true);
    }

    // Strictly enforce explicit allowlist across all environments (including credentialed requests)
    if (env.ALLOWED_ORIGINS.includes(origin)) {
      return callback(null, true);
    }

    return callback(new AppError('Origin not allowed by CORS policy', 403, 'CORS_ORIGIN_FORBIDDEN'));
  },
  methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
  allowedHeaders: [
    'Content-Type',
    'Authorization',
    'X-Requested-With',
    'X-CSRF-Token',
    'X-XSRF-Token',
  ],
  credentials: true,
  maxAge: 86400, // 24 hours
};

export const corsMiddleware = cors(corsOptions);
