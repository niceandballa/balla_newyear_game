(function () {
  const ROUNDS = 10;
  const shuffle = a => { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  const fresh = () => ({
    questions: shuffle(TECH_LIST.map((_, i) => i)).slice(0, ROUNDS).map(n => ({ n, swap: Math.random() < .5 })),
    i: 0, shown: false, done: false, right: false, turn: '', score: { a: 0, b: 0 }
  });

  function render(el) {
    let s = Store.data.tech;
    if (!s || !s.questions.every(q => TECH_LIST[q.n])) s = Store.data.tech = fresh();
    const names = Store.data.names;
    const update = () => { Store.save(); render(el); };
    const button = (box, label, fn) => {
      const b = document.createElement('button');
      b.textContent = label; b.onclick = fn; box.append(b); return b;
    };
    el.innerHTML = '<div class="head"></div><p class="status"></p><div class="pair" style="display:flex;flex-wrap:wrap;gap:1em;justify-content:center;margin:1em 0"></div><p class="answer"></p><p class="note meta"></p><div class="row"></div>';
    const find = c => el.querySelector(c);
    const head = find('.head'), row = find('.row');

    let armed = false;
    const restart = button(el, 'เริ่มเกมใหม่ทั้งหมด', () => {
      if (!armed) {
        armed = true; restart.textContent = 'กดอีกครั้งเพื่อยืนยัน';
        setTimeout(() => { armed = false; restart.textContent = 'เริ่มเกมใหม่ทั้งหมด'; }, 3000);
        return;
      }
      Store.data.tech = fresh(); delete Store.data.results.tech; Store.save();
      dispatchEvent(new Event('hashchange'));
    });
    restart.className = 'restart';

    const tally = names.a + ' ' + s.score.a + '  :  ' + s.score.b + ' ' + names.b;
    if (s.i >= s.questions.length) {
      const w = s.score.a === s.score.b ? 'tie' : s.score.a > s.score.b ? 'a' : 'b';
      head.className = 'winner ' + w;
      head.innerHTML = '<small>จบเกมเทคโนโลยี</small><b></b><span></span>';
      head.querySelector('b').textContent = w === 'tie' ? 'เสมอกัน' : names[w] + ' ชนะ!';
      head.querySelector('span').textContent = tally;
      find('.note').textContent = 'กดสรุปผลด้านล่างเพื่อเก็บคะแนนเข้ากองกลาง';
      return;
    }

    const { n, swap } = s.questions[s.i];
    const q = TECH_LIST[n];
    const points = s.i >= s.questions.length - 2 ? 2 : 1;
    const turn = s.turn || '';
    find('.status').textContent = 'ข้อ ' + (s.i + 1) + '/' + s.questions.length + (points > 1 ? '  (คะแนนคูณสอง)' : '') + '   ·   ' + tally;
    head.className = 'turn ' + turn;
    if (!turn) head.style.background = 'var(--ink)';
    head.textContent = turn ? names[turn] + ' ได้ตอบ' : 'ใครยกมือก่อน';

    if (!s.shown) {
      button(row, 'เปิดโจทย์', () => { s.shown = true; update(); });
      return;
    }
    (swap ? [q.second, q.first] : [q.first, q.second]).forEach(item => {
      const card = document.createElement('div');
      card.style.cssText = 'flex:1;min-width:200px;padding:.6em;border:4px solid var(--line);border-radius:14px;font-size:clamp(22px,2.6vw,38px);font-weight:600';
      if (s.done && item === q.first) card.style.borderColor = '#2e7d4f';
      const icon = document.createElement('div');
      icon.textContent = item[0]; icon.style.fontSize = '2.5em';
      card.append(icon, item[1]);
      find('.pair').append(card);
    });

    if (!s.done) {
      const finish = right => { s.done = true; s.right = right; if (right) s.score[turn] += points; update(); };
      if (!turn) {
        ['a', 'b'].forEach(t => button(row, names[t] + ' ได้ตอบ', () => { s.turn = t; update(); }));
        button(row, 'เฉลย ไม่มีใครตอบ', () => finish(false));
        return;
      }
      button(row, 'ตอบถูก +' + points, () => finish(true));
      button(row, 'ตอบผิด', () => finish(false));
      button(row, 'เลือกทีมใหม่', () => { s.turn = ''; update(); });
      return;
    }
    find('.answer').textContent = q.first[1] + ' เกิดก่อน' + (turn ? '  —  ' + names[turn] + (s.right ? ' ได้คะแนน' : ' ไม่ได้คะแนน') : '');
    find('.note').textContent = q.note;
    button(row, s.i + 1 < s.questions.length ? 'ข้อต่อไป' : 'ดูผล', () => { s.i++; s.shown = s.done = false; s.turn = ''; update(); });
  }

  GAMES.push({ id: 'tech', title: 'อะไรเกิดก่อน', subject: 'เทคโนโลยี', players: 'ทีมละ 4 คน คละเจน', double: false, render });
})();
