import test from 'node:test';
import assert from 'node:assert/strict';
import * as Y from 'yjs';
import * as encoding from 'lib0/encoding';
import { writeUpdate } from 'y-protocols/sync';
import { decodeFrame, encodeFrame, MESSAGE_SYNC, parseControl } from '@synapsenotes/shared';
import { NoteRoom } from '../src/room.ts';

test('troca o papel em duas abas e aplica a restrição a frames Yjs', async (t) => {
  const doc = new Y.Doc();
  const source = new Y.Doc();
  t.after(() => { doc.destroy(); source.destroy(); });
  const events: unknown[] = [];
  const sockets = [7, 7, 8].map((userId) => ({
    userId,
    send(data: Uint8Array) {
      const frame = decodeFrame(data);
      events.push([userId, frame && parseControl(frame.payload)]);
    }
  }));
  let role = 'viewer';
  // Substitui apenas o runtime Cloudflare e o armazenamento da sala.
  const room: NoteRoom = Object.assign(Object.create(NoteRoom.prototype), {
    doc,
    clients: new Map(sockets.map((socket) => [socket, { userId: socket.userId, role: 'editor' }])),
    state: { blockConcurrencyWhile: (run: () => Promise<Response>) => run() },
    env: { DB: { prepare: () => ({ bind: (id: string, user: number) => ({
      first: async () => {
        assert.deepEqual([id, user], ['note', 7]);
        return { role };
      }
    }) }) } }
  });
  source.getText().insert(0, 'ok');
  const encoder = encoding.createEncoder();
  writeUpdate(encoder, Y.encodeStateAsUpdate(source));
  const frame = encodeFrame(MESSAGE_SYNC, encoding.toUint8Array(encoder));
  for (role of ['viewer', 'editor']) {
    const response = await room.fetch(new Request('http://do/members', {
      method: 'PUT', body: JSON.stringify({ userId: 7, noteId: 'note' })
    }));
    assert.equal(response.status, 200);
    assert.deepEqual(events.splice(0), Array(2).fill([7, { event: 'role-changed', role }]));
    for (const socket of sockets.slice(0, 2)) {
      await room.webSocketMessage(socket as unknown as WebSocket, frame.slice().buffer);
    }
    assert.equal(doc.getText().toString(), role === 'viewer' ? '' : 'ok');
  }
});
