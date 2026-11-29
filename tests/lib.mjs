// Mini test harness shared by the test files.
import { dirname, join } from 'path';
import { fileURLToPath } from 'url';

export const root = join(dirname(fileURLToPath(import.meta.url)), '..');
let failures = 0;

export function test(name, fn) {
  try {
    fn();
    console.log(`✓ ${name}`);
  } catch (err) {
    console.error(`✗ ${name}: ${err.message}`);
    failures++;
  }
}

export function done(label) {
  console.log('');
  if (failures === 0) console.log(`✓ ${label} passed`);
  else console.error(`✗ ${failures} test(s) failed (${label})`);
  process.exit(failures === 0 ? 0 : 1);
}
