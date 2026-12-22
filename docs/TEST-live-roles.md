# Live role verification

Linux, Node 24. From the repository root after npm ci:

    node --test apps/server/test/collab-mode.test.ts apps/server/test/live-role.test.ts
    npm run check
    npm run build

Local result: typecheck, lint and all 30 tests passed. Build passed with
the existing Vite chunk warning (487.17 kB gzip). GitHub Actions repeats
check and build on Ubuntu. See the PR checks for the exact commit and logs.

- collab-mode exercises the Worker with the SQL migrations and a room stub.
  Both changes must send PUT /members for the right note and member.
- live-role drives NoteRoom with simulated sockets and a real Yjs update.
  Two tabs receive each change, a different user receives neither.
  Viewer frames leave the document empty. Editor frames insert "ok".

Browser follow-up (not executed): open two sessions as the same member,
switch one member between editor and viewer from the owner account,
verify both tabs change without reload and verify persistence after reload.
The test doubles do not emulate Cloudflare hibernation or network failures.
