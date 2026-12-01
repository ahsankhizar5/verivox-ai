import fs from 'node:fs';
import { registerHooks } from 'node:module';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const testsDir = path.dirname(fileURLToPath(import.meta.url));
const srcRoot = path.resolve(testsDir, '..', 'src');

function resolveCandidateFile(basePath) {
  const candidates = [
    basePath,
    `${basePath}.ts`,
    `${basePath}.tsx`,
    `${basePath}.js`,
    path.join(basePath, 'index.ts'),
    path.join(basePath, 'index.tsx'),
    path.join(basePath, 'index.js'),
  ];
  for (const candidate of candidates) {
    if (fs.existsSync(candidate) && fs.statSync(candidate).isFile()) {
      return candidate;
    }
  }
  return null;
}

registerHooks({
  resolve(specifier, context, nextResolve) {
    if (specifier.startsWith('@/')) {
      const target = resolveCandidateFile(path.join(srcRoot, specifier.slice(2)));
      if (target) {
        return {
          url: pathToFileURL(target).href,
          shortCircuit: true,
        };
      }
    }
    if (specifier === 'next/server') {
      const nextServerJs = path.resolve(testsDir, '..', 'node_modules', 'next', 'server.js');
      if (fs.existsSync(nextServerJs)) {
        return {
          url: pathToFileURL(nextServerJs).href,
          shortCircuit: true,
        };
      }
    }
    return nextResolve(specifier, context);
  },
});
