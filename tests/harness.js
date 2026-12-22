// Ручной шаг времени: сцена считается быстро, рисуется только нужный кадр.
window.H = (() => {
  let now = performance.now(); performance.now = () => now; const a = window.app, g = a.game; a.stop = true; const D = g.g.draw.bind(g.g); g.g.draw = () => { };
  const near = () => { let b = null, bd = 1e9; for (const [, e] of g.v) { const d = Math.hypot(e.x - g.L.x, e.z - g.L.z) + (e.lv === g.L.lv ? 0 : 6); if (d < bd) { bd = d; b = e; } } return [b, bd]; };
  return {
    a, g, panels: a.panels, carC: a.carC, route: a.route, bot: true, god: true, async step(sec, dt = .05) {
      for (let t = 0; t < sec; t += dt) {
        now += dt * 1000; const n = a.net; if (n?.sim) { clearInterval(n.iv); if (this.god) for (const p of n.sim.players?.values?.() || []) if (p.hp !== undefined) { p.hp = Math.max(p.hp, 3); } n.sim.tick(dt); g.bin(n.sim.snap()); }
        await null; if (this.bot && g.mode === 'play' && g.fight) { const [e, d] = near(); if (e) { const q = g.project(e.x, g.Y(e.lv) + 1, e.z); g.mouse.x = q[0]; g.mouse.y = q[1]; g.mouse.d = d < 14; if (d < 5 && Math.random() < .02) g.press('RMB'); if (g.me?.ult >= 100 && d < 6) g.press('KeyQ'); } else g.mouse.d = false; }
        g.update(dt); a.ui.frame();
      }
      await new Promise(r => setTimeout(r, 30));
    },
    draw() { g.g.draw = D; now += 16; g.update(.016); g.g.draw(); a.ui.frame(); g.g.draw = () => { }; }, sim: () => a.net.sim, near
  };
})();
