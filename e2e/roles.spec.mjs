import { test, expect } from '@playwright/test';
import { randomUUID } from 'node:crypto';

for (const [mode, selector] of [['markdown', '.cm-content'], ['rich', '.ProseMirror']]) {
  test(mode + ': duas abas recebem mudanças de papel e sincronizam texto com o dono', async ({ browser, page, baseURL }) => {
    const guest = await browser.newContext({ baseURL });
    try {
      async function write(client, path, data, method = 'POST') {
        const response = await client.fetch('/api/' + path, {
          method, data, headers: { Origin: baseURL }
        });
        expect(response.ok(), path + ' ' + response.status()).toBeTruthy();
        return response.json();
      }
      const account = name => ({ name, email: randomUUID() + '@example.com', password: 'Teste9!' + randomUUID() });
      const member = account('Visitante');
      await write(page.request, 'auth/register', account('Proprietário'));
      const { user } = await write(guest.request, 'auth/register', member);
      const { note } = await write(page.request, 'notes', { title: 'Colaboração', mode });
      const path = 'notes/' + note.id;
      await write(page.request, path + '/members', { email: member.email, role: 'editor' });
      const tabs = [await guest.newPage(), await guest.newPage()];
      for (const tab of [page, ...tabs]) {
        await tab.goto('/' + path);
        await expect(tab.locator('.conn-status')).toHaveText('Conectado');
        await expect(tab.locator(selector)).toHaveAttribute('contenteditable', 'true');
      }
      const content = tab => tab.locator(selector);
      await content(tabs[0]).click();
      await tabs[0].keyboard.type('inicio');
      await expect(content(page)).toContainText('inicio');
      for (const role of ['viewer', 'editor']) {
        await write(page.request, path + '/members/' + user.id, { role }, 'PUT');
        for (const tab of tabs) {
          await expect(content(tab)).toHaveAttribute('contenteditable', String(role === 'editor'));
        }
        await expect(content(page)).toHaveAttribute('contenteditable', 'true');
        if (role === 'viewer') {
          await content(page).click();
          await page.keyboard.type('dono');
          for (const tab of tabs) await expect(content(tab)).toContainText('dono');
        }
      }
      await content(tabs[1]).click();
      await tabs[1].keyboard.type('final');
      await expect(content(page)).toContainText('final');
    } finally {
      await guest.close();
    }
  });
}
