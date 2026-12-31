(function () {
  const ROUNDS = 10, SECONDS = 20;
  let timer;
  const shuffle = a => { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  const fresh = () => ({ order: shuffle(SCIENCE_LIST.map((_, i) => i)).slice(0, ROUNDS), i: 0, clue: 0, turn: 'a', done: false, winner: '', score: { a: 0, b: 0 }, end: 0 });

  function render(el) {
    clearInterval(timer);
    let s = Store.data.science;
    if (!s || !s.order.every(n => SCIENCE_LIST[n])) s = Store.data.science = fresh();
    const names = Store.data.names;
    const update = () => { Store.save(); render(el); };
    const button = (box, label, fn) => {
      const b = document.createElement('button');
      b.textContent = label; b.onclick = fn; box.append(b); return b;
    };
    const tally = names.a + ' ' + s.score.a + '  :  ' + s.score.b + ' ' + names.b;
    el.innerHTML = '<div class="head"></div><p class="status"></p><div class="clues" style="margin:.8em 0;font-size:clamp(22px,2.6vw,40px);font-weight:600"></div><p class="answer"></p><p class="clock"></p><div class="row"></div>';
    const find = c => el.querySelector(c);
    const head = find('.head'), row = find('.row');

    let armed = false;
    const restart = button(el, 'เริ่มเกมใหม่ทั้งหมด', () => {
      if (!armed) {
        armed = true; restart.textContent = 'กดอีกครั้งเพื่อยืนยัน';
        setTimeout(() => { armed = false; restart.textContent = 'เริ่มเกมใหม่ทั้งหมด'; }, 3000);
        return;
      }
      Store.data.science = fresh(); delete Store.data.results.science; Store.save();
      dispatchEvent(new Event('hashchange'));
    });
    restart.className = 'restart';

    if (s.i >= s.order.length) {
      const w = s.score.a === s.score.b ? 'tie' : s.score.a > s.score.b ? 'a' : 'b';
      head.className = 'winner ' + w;
      head.innerHTML = '<small>จบเกมวิทยาศาสตร์</small><b></b><span></span>';
      head.querySelector('b').textContent = w === 'tie' ? 'เสมอกัน' : names[w] + ' ชนะ!';
      head.querySelector('span').textContent = tally;
      find('.clock').textContent = 'กดสรุปผลด้านล่างเพื่อเก็บคะแนนเข้ากองกลาง';
      return;
    }

    const q = SCIENCE_LIST[s.order[s.i]];
    const points = 4 - s.clue;
    find('.status').textContent = 'ข้อ ' + (s.i + 1) + '/' + s.order.length + '   ·   ' + tally;
    q.clues.slice(0, s.done ? 3 : s.clue).forEach((text, n) => {
      const p = document.createElement('p');
      p.textContent = '💡 ' + (n + 1) + '. ' + text;
      find('.clues').append(p);
    });

    if (s.done) {
      find('.answer').textContent = q.emoji + ' ' + q.answer + (s.winner ? '  —  ' + names[s.winner] + ' ได้คะแนน' : '');
      button(row, s.i + 1 < s.order.length ? 'ข้อต่อไป' : 'ดูผล', () => {
        s.i++; s.clue = 0; s.done = false; s.winner = ''; s.end = 0; s.turn = s.i % 2 ? 'b' : 'a'; update();
      });
      return;
    }

    head.className = 'turn ' + s.turn;
    head.textContent = 'ตาของ ' + names[s.turn];
    const open = () => { s.clue++; s.end = Date.now() + SECONDS * 1000; };
    const finish = w => { if (w) s.score[w] += points; s.done = true; s.winner = w; update(); };
    if (!s.clue) {
      button(row, 'เปิดคำใบ้แรก', () => { open(); update(); });
      return;
    }
    button(row, 'ตอบถูก +' + points, () => finish(s.turn));
    if (s.clue < 3) button(row, 'ตอบผิด อีกทีมได้คำใบ้ต่อไป', () => { s.turn = s.turn === 'a' ? 'b' : 'a'; open(); update(); });
    button(row, 'เฉลย ไม่มีใครได้', () => finish(''));

    const show = () => {
      const c = find('.clock');
      if (!c || !c.isConnected) return clearInterval(timer);
      const left = Math.ceil((s.end - Date.now()) / 1000);
      c.textContent = left > 0 ? 'เวลา ' + left : 'หมดเวลา';
      if (left <= 0) clearInterval(timer);
    };
    show(); timer = setInterval(show, 500);
  }

  GAMES.push({ id: 'science', title: 'ฉันคือใคร', subject: 'วิทยาศาสตร์', players: 'ทีมละ 4 คน', double: false, render });
})();
