import path from 'path';
import { fileURLToPath } from 'url';
import { preview } from '../frontend/node_modules/vite/dist/node/index.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const FRONTEND_DIR = path.resolve(__dirname, '../frontend');

async function test() {
  const start = Date.now();
  const server = await preview({
    root: FRONTEND_DIR,
    preview: { port: 5178, host: '127.0.0.1' },
  });
  console.log(`Preview started in ${Date.now() - start}ms:`, server.resolvedUrls);
  await server.close();
  console.log('Closed.');
}

test();
