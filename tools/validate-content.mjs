import { resolve } from 'node:path';
import { loadContent, validateContent } from './content-library.mjs';

const root = resolve(process.argv[2] ?? 'content/vi');
const errors = validateContent(await loadContent(root));
if (errors.length > 0) {
  console.error(errors.join('\n'));
  process.exitCode = 1;
} else {
  console.log(`Content validation passed: ${root}`);
}
