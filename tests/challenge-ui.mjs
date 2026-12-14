// Challenge games + game log, headless: node tests/challenge-ui.mjs <url> [shotDir]
import { check } from '../../_profile/tools/challenge-check.mjs';
const url = process.argv[2];
const saved = (p) => p.evaluate(() => JSON.parse(localStorage['pandemic-lab-v1']));
await check({
  game: 'pandemic', url, out: process.argv[3],
  init: () => { try { if (!localStorage.getItem('pandemic-lab-v1')) localStorage.setItem('pandemic-lab-v1', JSON.stringify({ settings: { players: 3, epidemics: 4, speed: 'fast', eventPause: false, showOdds: true, hints: true } })); } catch (e) {} },
  ready: async (p) => { await p.waitForTimeout(500); const no = p.getByText('No thanks', { exact: true }); if (await no.isVisible().catch(() => false)) await no.click(); },
  start: async (p) => { await p.click('[data-start]'); await p.waitForTimeout(1200); },
  off: (p) => p.evaluate(() => { const vis = (q) => [...document.querySelectorAll(q)].some((n) => n.offsetParent); return !vis('[data-g="undo"], [data-g="hint"], .oddsbox, #g-risk .rchip') && !/safe this turn|next \d/.test(document.querySelector('#g-info').textContent); }),
  move: async (p) => { for (let i = 0; i < 120; i++) { const b = p.locator('[data-g="end"]'); if (await b.isVisible().catch(() => false)) { await b.click(); await p.locator('.confirm-back button', { hasText: 'End turn' }).click(); break; } await p.waitForTimeout(250); } await p.waitForTimeout(600); if (!(await saved(p)).game.moved) throw new Error('no move was made'); },
  resume: async () => {},
  leave: async (p) => { await p.click('#g-menu'); await p.click('[data-m="new"]'); },
  home: async (p) => { await p.waitForTimeout(300); },
  lost: () => { const s = JSON.parse(localStorage['pandemic-lab-v1']); s.game = null; localStorage['pandemic-lab-v1'] = JSON.stringify(s); },
  finish: async (p) => { await p.goto(url + (url.includes('?') ? '&' : '?') + 'autoplay'); await p.waitForFunction(() => { const g = JSON.parse(localStorage['pandemic-lab-v1']).game; return g && g.state.over; }, null, { timeout: 90000 }); },
  finishMs: 15000, need: ['n', 'f', 'k', 'l', 'v', 'sc'], x: ['outbreaks', 'epi', 'erad', 'deck', 'blast', 'time'],
  verify: async (g, p) => { const s = (await saved(p)).game.state, c = s.cured.filter(Boolean).length; return g.sc === c && g.x.outbreaks === s.outbreaks && g.k === s.turn && (g.r === 'w') === !!s.over.win ? true : JSON.stringify([c, s.outbreaks, s.turn, s.over]); },
});