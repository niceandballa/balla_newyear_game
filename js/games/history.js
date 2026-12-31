(function () {
  const ROUNDS = 10, SECONDS = 10;
  let timer;
  const shuffle = a => { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  const points = n => n <= 3 ? 3 : n <= 6 ? 2 : 1;

  function fresh() {
    const all = shuffle(HISTORY_LIST.map(q => q.file));
    return { files: all.slice(0, ROUNDS), spare: all.slice(ROUNDS), i: 0, open: [], turn: 'a', done: false, winner: '', score: { a: 0, b: 0 } };
  }

  function render(el) {
    clearInterval(timer);
    let s = Store.data.history;
    const known = f => HISTORY_LIST.some(q => q.file === f);
    if (!s || !s.files.every(known)) s = Store.data.history = fresh();
    const names = Store.data.names;
    const other = t => t === 'a' ? 'b' : 'a';
    const update = () => { Store.save(); render(el); };
    const button = (box, label, fn, off) => {
      const b = document.createElement('button');
      b.textContent = label; b.disabled = !!off; b.onclick = fn;
      box.append(b); return b;
    };

    el.innerHTML = '<p class="turn"></p><p class="status"></p><div class="board"><img alt=""><div class="tiles"></div></div><p class="answer" aria-live="polite"></p><p class="clock"></p><div class="row"></div>';
    const find = c => el.querySelector(c);
    const row = find('.row');
    const tally = names.a + ' ' + s.score.a + '  :  ' + s.score.b + ' ' + names.b;

    let armed = false;
    const restart = button(el, 'เริ่มเกมใหม่ทั้งหมด', () => {
      if (!armed) {
        armed = true; restart.textContent = 'กดอีกครั้งเพื่อยืนยัน';
        setTimeout(() => { armed = false; restart.textContent = 'เริ่มเกมใหม่ทั้งหมด'; }, 3000);
        return;
      }
      Store.data.history = fresh(); delete Store.data.results.history; Store.save();
      dispatchEvent(new Event('hashchange'));
    });
    restart.className = 'restart';

    if (s.i >= s.files.length) {
      find('.board').remove();
      find('.status').remove();
      const w = s.score.a === s.score.b ? 'tie' : s.score.a > s.score.b ? 'a' : 'b';
      const win = find('.turn');
      win.className = 'winner ' + w;
      win.innerHTML = '<small>จบเกมประวัติศาสตร์</small><b></b><span></span>';
      win.querySelector('b').textContent = w === 'tie' ? 'เสมอกัน' : names[w] + ' ชนะ!';
      win.querySelector('span').textContent = tally;
      find('.answer').remove();
      find('.clock').textContent = 'กดสรุปผลด้านล่างเพื่อเก็บคะแนนเข้ากองกลาง';
      return;
    }

    const q = HISTORY_LIST.find(x => x.file === s.files[s.i]);
    const left = 9 - s.open.length;
    find('img').src = 'images/history/' + q.file;
    find('img').onerror = () => { find('.answer').textContent = 'ไม่พบรูป ' + q.file; };
    find('.status').textContent = 'ข้อ ' + (s.i + 1) + '/' + s.files.length + '   ·   ' + tally +
      '';
    if (s.done) find('.turn').remove();
    else {
      find('.turn').className = 'turn ' + s.turn;
      find('.turn').textContent = 'ตาของ ' + names[s.turn];
      find('.board').classList.add(s.turn);
    }

    for (let n = 0; n < 9; n++) {
      const t = button(find('.tiles'), String(n + 1), () => {
        s.open.push(n); Store.save(); render(el); countdown(el);
      }, s.done || (n === 4 && s.open.length < 8));
      if (n === 4) { t.textContent = 'ล็อก'; if (s.open.length >= 8) t.textContent = '5'; t.classList.add('center'); }
      if (s.done || s.open.includes(n)) t.classList.add('gone');
    }

    const finish = winner => { s.done = true; s.winner = winner; if (winner) s.score[winner] += points(s.open.length); update(); };
    if (!s.done) {
      button(row, 'ตอบถูก +' + points(s.open.length), () => finish(s.turn), !s.open.length);
      button(row, 'ตอบผิด / ผ่าน', () => { s.turn = other(s.turn); update(); }, !s.open.length);
      button(row, 'เฉลย ไม่มีใครได้', () => finish(''));
      if (s.spare.length && !s.open.length) button(row, 'เปลี่ยนรูป', () => { s.files[s.i] = s.spare.shift(); update(); });
      find('.answer').textContent = left ? '' : 'เปิดครบแล้ว';
    } else {
      find('.answer').textContent = q.answer + (s.winner ? '  —  ' + names[s.winner] + ' ได้คะแนน' : '');
      button(row, s.i + 1 < s.files.length ? 'ข้อต่อไป' : 'ดูผล', () => {
        s.i++; s.open = []; s.done = false; s.turn = s.i % 2 ? 'b' : 'a'; update();
      });
    }
  }

  function countdown(el) {
    let n = SECONDS;
    const show = () => {
      const c = el.querySelector('.clock');
      if (!c || !c.isConnected) return clearInterval(timer);
      c.textContent = n > 0 ? 'เวลา ' + n : 'หมดเวลา';
      if (n-- <= 0) clearInterval(timer);
    };
    show(); timer = setInterval(show, 1000);
  }

  GAMES.push({ id: 'history', title: 'หน้านี้คุ้นๆ', subject: 'ประวัติศาสตร์', players: 'ทีมละ 3 คน', double: false, render });
})();
