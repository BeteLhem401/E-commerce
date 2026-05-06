const fs = require('fs');
const path = require('path');

const rootDir = __dirname;
const packagesDir = path.join(rootDir, 'packages');
const servicesDir = path.join(rootDir, 'services');
const infraDir = path.join(rootDir, 'infrastructure');

const packages = [
  'logger', 'shared-utils', 'auth-utils', 'validation', 
  'error-handler', 'constants', 'config', 'event-bus'
];

const services = {
  'api-gateway': { port: 5000, db: false },
  'auth-service': { port: 5001, db: 'mongo' },
  'user-service': { port: 5002, db: 'mongo' },
  'product-service': { port: 5003, db: 'mongo' },
  'category-service': { port: 5004, db: 'mongo' },
  'inventory-service': { port: 5005, db: 'mongo' },
  'cart-service': { port: 5006, db: 'redis' },
  'order-service': { port: 5007, db: 'mongo' }
};

const infraFolders = ['nginx', 'monitoring', 'logging', 'database'];

const createDir = (dir) => {
  if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
};

// 1. Create Packages
createDir(packagesDir);
packages.forEach(pkg => {
  const dir = path.join(packagesDir, pkg);
  createDir(dir);
  fs.writeFileSync(path.join(dir, 'package.json'), JSON.stringify({
    name: `@ecommerce/${pkg}`,
    version: "1.0.0",
    main: "index.js"
  }, null, 2));
  fs.writeFileSync(path.join(dir, 'index.js'), `// ${pkg} package\nmodule.exports = {};`);
});

// 2. Create Infrastructure
createDir(infraDir);
infraFolders.forEach(folder => createDir(path.join(infraDir, folder)));

// 3. Create Services
createDir(servicesDir);
Object.entries(services).forEach(([serviceName, config]) => {
  const serviceDir = path.join(servicesDir, serviceName);
  const srcDir = path.join(serviceDir, 'src');
  const testsDir = path.join(serviceDir, 'tests');

  const folders = [
    'config', 'controllers', 'middleware', 'models', 
    'repositories', 'routes', 'services', 'validators', 'utils'
  ];

  createDir(srcDir);
  createDir(testsDir);

  if (serviceName !== 'api-gateway') {
    folders.forEach(f => createDir(path.join(srcDir, f)));
  } else {
    // API Gateway specific structure
    ['config', 'middleware', 'routes', 'proxies', 'utils'].forEach(f => createDir(path.join(srcDir, f)));
  }

  // package.json
  const pkgJson = {
    name: serviceName,
    version: "1.0.0",
    main: "src/server.js",
    scripts: {
      start: "node src/server.js",
      dev: "nodemon src/server.js"
    },
    dependencies: {
      express: "^4.19.2",
      cors: "^2.8.5",
      dotenv: "^16.4.5"
    }
  };
  
  if (config.db === 'mongo') pkgJson.dependencies.mongoose = "^8.3.2";
  if (config.db === 'redis') pkgJson.dependencies.redis = "^4.6.13";
  if (serviceName === 'api-gateway') pkgJson.dependencies['http-proxy-middleware'] = "^3.0.0";

  fs.writeFileSync(path.join(serviceDir, 'package.json'), JSON.stringify(pkgJson, null, 2));

  // server.js
  const serverJs = `const express = require('express');
const cors = require('cors');
require('dotenv').config();

const app = express();
const PORT = process.env.PORT || ${config.port};

app.use(cors());
app.use(express.json());

app.get('/health', (req, res) => res.status(200).json({ status: 'UP', service: '${serviceName}' }));

app.listen(PORT, () => {
  console.log(\`${serviceName} is running on port \${PORT}\`);
});`;
  fs.writeFileSync(path.join(srcDir, 'server.js'), serverJs);

  // .env
  fs.writeFileSync(path.join(serviceDir, '.env'), `PORT=${config.port}\n`);

  // Dockerfile
  const dockerfile = `FROM node:18-alpine
WORKDIR /app
COPY package*.json ./
RUN npm install --production
COPY . .
EXPOSE ${config.port}
CMD ["node", "src/server.js"]`;
  fs.writeFileSync(path.join(serviceDir, 'Dockerfile'), dockerfile);
});

console.log('Enterprise scaffolding complete!');
