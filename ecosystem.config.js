module.exports = {
  apps: [
    {
      name: 'cdm-stock',
      script: './server.js',
      cwd: '/home/paji/Project/cdm-stock/.deploy',
      exec_mode: 'fork',
      instances: 1,
      env: {
        NODE_ENV: 'production',
        PORT: 8082,
        HOSTNAME: '0.0.0.0',
        DATABASE_URL: 'postgresql://postgres:postgres@localhost:5432/cdmstock?schema=public',
        NEXT_PUBLIC_BASE_URL: 'https://cdmstock.online',
      },
      autorestart: true,
      watch: false,
      max_memory_restart: '1G',
    },
  ],
};
