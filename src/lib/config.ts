// Configuration utility for managing environment variables and app settings

export const config = {
  // Database
  database: {
    url: process.env.DATABASE_URL || 'file:./dev.db',
  },

  // NextAuth
  auth: {
    secret: process.env.NEXTAUTH_SECRET || 'fallback-secret-key',
    url: process.env.NEXTAUTH_URL || 'http://localhost:3000',
  },

  // OpenAI
  openai: {
    apiKey: process.env.OPENAI_API_KEY,
    enabled: process.env.ENABLE_AI_FEATURES === 'true',
  },

  // Email
  email: {
    host: process.env.SMTP_HOST || 'smtp.gmail.com',
    port: parseInt(process.env.SMTP_PORT || '587'),
    user: process.env.SMTP_USER,
    pass: process.env.SMTP_PASS,
    from: process.env.SMTP_FROM || process.env.SMTP_USER,
    enabled: process.env.ENABLE_EMAIL_NOTIFICATIONS === 'true',
  },

  // File Upload
  upload: {
    maxSize: parseInt(process.env.MAX_FILE_SIZE || '104857600'), // 100MB
    directory: process.env.UPLOAD_DIR || './public/uploads',
    enabled: process.env.ENABLE_FILE_UPLOADS === 'true',
  },

  // Security
  security: {
    jwtSecret: process.env.JWT_SECRET || process.env.NEXTAUTH_SECRET,
    encryptionKey: process.env.ENCRYPTION_KEY,
  },

  // Rate Limiting
  rateLimit: {
    windowMs: parseInt(process.env.RATE_LIMIT_WINDOW || '900000'), // 15 minutes
    maxRequests: parseInt(process.env.RATE_LIMIT_MAX_REQUESTS || '100'),
  },

  // Features
  features: {
    ai: process.env.ENABLE_AI_FEATURES === 'true',
    email: process.env.ENABLE_EMAIL_NOTIFICATIONS === 'true',
    fileUpload: process.env.ENABLE_FILE_UPLOADS === 'true',
    realTime: process.env.ENABLE_REAL_TIME_FEATURES === 'true',
  },

  // Logging
  logging: {
    level: process.env.LOG_LEVEL || 'info',
    debug: process.env.ENABLE_DEBUG_LOGGING === 'true',
  },

  // Environment
  env: {
    isDevelopment: process.env.NODE_ENV === 'development',
    isProduction: process.env.NODE_ENV === 'production',
    isTest: process.env.NODE_ENV === 'test',
  },

  // App
  app: {
    url: process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000',
  },

  // External Services (optional)
  services: {
    stripe: {
      secretKey: process.env.STRIPE_SECRET_KEY,
      webhookSecret: process.env.STRIPE_WEBHOOK_SECRET,
    },
    aws: {
      accessKeyId: process.env.AWS_ACCESS_KEY_ID,
      secretAccessKey: process.env.AWS_SECRET_ACCESS_KEY,
      region: process.env.AWS_REGION || 'us-east-1',
      s3Bucket: process.env.AWS_S3_BUCKET,
    },
  },
};

// Validation function to check required environment variables
export function validateConfig(): { valid: boolean; errors: string[] } {
  const errors: string[] = [];

  // Required for production
  if (config.env.isProduction) {
    if (!config.auth.secret || config.auth.secret === 'fallback-secret-key') {
      errors.push('NEXTAUTH_SECRET is required in production');
    }
    if (!config.database.url || config.database.url.includes('dev.db')) {
      errors.push('DATABASE_URL must be a production database in production');
    }
  }

  // Required for AI features
  if (config.features.ai && !config.openai.apiKey) {
    errors.push('OPENAI_API_KEY is required when AI features are enabled');
  }

  // Required for email features
  if (config.features.email && (!config.email.user || !config.email.pass)) {
    errors.push('SMTP_USER and SMTP_PASS are required when email features are enabled');
  }

  return {
    valid: errors.length === 0,
    errors,
  };
}

// Helper function to get feature status
export function isFeatureEnabled(feature: keyof typeof config.features): boolean {
  return config.features[feature];
}

// Helper function to get environment status
export function isEnvironment(env: keyof typeof config.env): boolean {
  return config.env[env];
}

// Helper function to get service configuration
export function getServiceConfig<T extends keyof typeof config.services>(
  service: T
): typeof config.services[T] {
  return config.services[service];
} 