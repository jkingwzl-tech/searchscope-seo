import { cp, mkdir, writeFile } from 'node:fs/promises';

const output = new URL('../dist/', import.meta.url);
await mkdir(output, { recursive: true });
await cp(new URL('../public/', import.meta.url), output, { recursive: true });
await writeFile(new URL('runtime-config.js', output), 'export const auditEndpoint = null;\n');
await writeFile(new URL('.nojekyll', output), '');
console.log('GitHub Pages files generated in dist/');
