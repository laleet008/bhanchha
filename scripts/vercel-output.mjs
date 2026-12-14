// Packages the built site and API for Vercel using the Build Output API:
// dist/ becomes static files and each Netlify function is bundled into a
// self-contained Edge function at the same /api/<route> path.
import { cp, mkdir, rm, writeFile } from 'node:fs/promises';
import { build } from 'vite';

const OUTPUT = '.vercel/output';
const ROUTES = ['search', 'recipe', 'recipes', 'suggest', 'meta', 'pantry'];

await rm(OUTPUT, { recursive: true, force: true });
await cp('dist', `${OUTPUT}/static`, { recursive: true });

for (const route of ROUTES) {
  const dir = `${OUTPUT}/functions/api/${route}.func`;
  await build({
    configFile: false,
    logLevel: 'warn',
    ssr: { noExternal: true, target: 'webworker' },
    build: {
      ssr: `netlify/functions/${route}.ts`,
      outDir: dir,
      emptyOutDir: true,
      minify: true,
      target: 'es2022',
      rolldownOptions: { output: { format: 'es', entryFileNames: 'index.js' } },
    },
  });
  await writeFile(
    `${dir}/.vc-config.json`,
    JSON.stringify({ runtime: 'edge', entrypoint: 'index.js' }),
  );
}

const config = {
  version: 3,
  routes: [
    {
      src: '/assets/(.*)',
      headers: { 'cache-control': 'public, max-age=31536000, immutable' },
      continue: true,
    },
    { handle: 'filesystem' },
    { src: '/api/(.*)', status: 404 },
    { src: '/(.*)', dest: '/index.html' },
  ],
};
await mkdir(OUTPUT, { recursive: true });
await writeFile(`${OUTPUT}/config.json`, JSON.stringify(config, null, 2));
console.log(`Vercel output written to ${OUTPUT}`);
