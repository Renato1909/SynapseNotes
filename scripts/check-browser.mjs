// Local checks stay offline. In GitHub Actions, run the browser suite
// against fresh assets before the separate production build check.
import { execFileSync } from 'node:child_process';

if (process.env.GITHUB_ACTIONS === 'true') {
  const run = (...args) => execFileSync('npm', args, { stdio: 'inherit' });
  run('exec', '--', 'playwright', 'install', 'chromium', '--only-shell');
  run('run', 'build', '-w', '@synapsenotes/web');
  run('run', 'e2e');
}
