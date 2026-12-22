# Cleanup verification

From the repository root on Linux, Node 24, run:

    npm ci --ignore-scripts
    npm run check
    npm run build
    git diff --check

Local result: type checks and lint passed, 29 tests passed, production
build succeeded. Vite warned about the 1,456.45 kB JavaScript bundle.
No browser tests ran. The removed e2e script had no workspace target.
For independent verification, see the CI check on this PR, which runs
npm ci, check and build on GitHub-hosted Ubuntu with Node 24.
