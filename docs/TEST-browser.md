# Browser collaboration

From the repository root with Node 24 on Linux:

    npm ci
    npx playwright install --with-deps chromium --only-shell
    npm run check
    npm run build
    npm run e2e

Playwright starts Wrangler on 127.0.0.1:8792 with local migrations and
isolated state in apps/server/.wrangler/e2e. It serves the last build.
Rebuild after application changes. No production credentials are needed.

Each case creates two accounts through the API and opens three Chromium
pages across two independent sessions. An editor types into one tab.
The owner sees the edit, downgrades that member via the API and types
while both member tabs are read-only. Both must receive that change.
After promotion, the second tab edits again and the owner sees the text.

Local Linux result: 30 tests passed, typecheck, lint and build passed.
Chromium passed Markdown and rich text (2/2). GitHub Actions runs both via npm run check after building the web app.
The sharing dialog itself and production infrastructure are outside this test.
