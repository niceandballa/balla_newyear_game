(function () {
  const ROUNDS = 10, SECONDS = 30;
  let timer;
  const shuffle = a => { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  const fresh = () => ({ order: shuffle(SOCIAL_LIST.map((_, i) => i)).slice(0, ROUNDS), i: 0, first: Math.random() < .5 ? 'a' : 'b', steal: false, shown: false, done: false, winner: '', score: { a: 0, b: 0 }, end: 0 });

  function render(el) {
    clearInterval(timer);
    let s = Store.data.social;
    if (!s || !s.first || !s.order.every(n => SOCIAL_LIST[n])) s = Store.data.social = fresh();
    const names = Store.data.names;
    const own = s.i % 2 ? (s.first === 'a' ? 'b' : 'a') : s.first;
    const turn = s.steal ? (own === 'a' ? 'b' : 'a') : own;
    const update = () => { Store.save(); render(el); };
    const start = () => { s.end = Date.now() + SECONDS * 1000; };
    const button = (box, label, fn) => {
      const b = document.createElement('button');
      b.textContent = label; b.onclick = fn; box.append(b); return b;
    };
    const tally = names.a + ' ' + s.score.a + '  :  ' + s.score.b + ' ' + names.b;
    el.innerHTML = '<div class="head"></div><p class="status"></p><div class="picture" style="width:min(100%,70vh);aspect-ratio:16/9;margin:.6em auto;display:flex;align-items:center;justify-content:center;font-size:clamp(64px,11vw,140px)"></div><p class="answer"></p><p class="meaning meta"></p><p class="clock"></p><div class="row"></div>';
    const find = c => el.querySelector(c);
    const head = find('.head'), row = find('.row');

    let armed = false;
    const restart = button(el, 'เริ่มเกมใหม่ทั้งหมด', () => {
      if (!armed) {
        armed = true; restart.textContent = 'กดอีกครั้งเพื่อยืนยัน';
        setTimeout(() => { armed = false; restart.textContent = 'เริ่มเกมใหม่ทั้งหมด'; }, 3000);
        return;
      }
      Store.data.social = fresh(); delete Store.data.results.social; Store.save();
      dispatchEvent(new Event('hashchange'));
    });
    restart.className = 'restart';

    if (s.i >= s.order.length) {
      const w = s.score.a === s.score.b ? 'tie' : s.score.a > s.score.b ? 'a' : 'b';
      head.className = 'winner ' + w;
      head.innerHTML = '<small>จบเกมสังคม</small><b></b><span></span>';
      head.querySelector('b').textContent = w === 'tie' ? 'เสมอกัน' : names[w] + ' ชนะ!';
      head.querySelector('span').textContent = tally;
      find('.picture').remove();
      find('.clock').textContent = 'กดสรุปผลด้านล่างเพื่อเก็บคะแนนเข้ากองกลาง';
      return;
    }

    const { file, answer, place } = SOCIAL_LIST[s.order[s.i]];
    const img = document.createElement('img');
    img.alt = '';
    img.style.cssText = 'width:100%;height:100%;object-fit:contain';
    img.onerror = () => { find('.picture').textContent = place; };
    if (s.shown || s.done) img.src = 'images/social/' + file;
    if (s.shown || s.done) { find('.picture').append(img); }
    else {
      find('.picture').textContent = '?';
      find('.picture').style.background = '#eeebe3';
    }
    find('.status').textContent = 'ข้อ ' + (s.i + 1) + '/' + s.order.length + '   ·   ' + tally;

    if (s.done) {
      find('.answer').textContent = answer + (s.winner ? '  —  ' + names[s.winner] + ' ได้คะแนน' : '');
      find('.meaning').textContent = place;
      button(row, s.i + 1 < s.order.length ? 'ข้อต่อไป' : 'ดูผล', () => { s.i++; s.steal = s.shown = s.done = false; s.winner = ''; s.end = 0; update(); });
      return;
    }

    head.className = 'turn ' + turn;
    head.textContent = (s.steal ? 'โอกาสขโมยของ ' : 'ตาของ ') + names[turn];
    if (!s.shown) {
      button(row, 'เปิดภาพ', () => { s.shown = true; start(); update(); });
      return;
    }
    const points = s.steal ? 1 : 2;
    {
      const color = 'var(--' + turn + ')';
      head.style.cssText = 'max-width:none;font-size:clamp(36px,5vw,72px);padding:.4em';
      find('.picture').style.outline = '14px solid ' + color;
      find('.picture').style.outlineOffset = '0';
    }
    const finish = w => { s.done = true; s.winner = w; if (w) s.score[w] += points; update(); };
    if (!s.end) button(row, 'เริ่มจับเวลา', () => { start(); update(); });
    button(row, 'ตอบถูก +' + points, () => finish(turn));
    if (!s.steal) button(row, 'ตอบผิด ให้อีกทีมขโมย', () => { s.steal = true; s.end = 0; update(); });
    button(row, 'เฉลย ไม่มีใครได้', () => finish(''));

    if (s.end) {
      const show = () => {
        const c = find('.clock');
        if (!c || !c.isConnected) return clearInterval(timer);
        const left = Math.ceil((s.end - Date.now()) / 1000);
        c.textContent = left > 0 ? 'เวลา ' + left : 'หมดเวลา';
        if (left <= 0) clearInterval(timer);
      };
      show(); timer = setInterval(show, 500);
    }
  }

  GAMES.push({ id: 'social', title: 'ที่นี่ที่ไหน', subject: 'สังคม', players: 'ทีมละ 4 คน', double: false, render });
})();
