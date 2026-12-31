(function () {
  const ROUNDS = 10, SECONDS = 30;
  let timer;
  const shuffle = a => { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  function scramble(word) {
    let t = word;
    for (let n = 0; n < 20 && t === word; n++) t = shuffle(word.split('')).join('');
    return t;
  }
  function fresh() {
    const questions = [[1, 4], [2, 4], [3, 2]].flatMap(([level, count]) =>
      shuffle(ENGLISH_LIST.filter(q => q.level === level)).slice(0, count))
      .map(q => ({ word: q.word, mix: scramble(q.word) }));
    return { questions, i: 0, steal: false, shown: false, hint: false, done: false, winner: '', score: { a: 0, b: 0 }, end: 0 };
  }

  function render(el) {
    clearInterval(timer);
    let s = Store.data.english;
    if (!s || !s.questions.every(q => ENGLISH_LIST.some(x => x.word === q.word))) s = Store.data.english = fresh();
    const names = Store.data.names;
    const own = s.i % 2 ? 'b' : 'a';
    const turn = s.steal ? (own === 'a' ? 'b' : 'a') : own;
    const update = () => { Store.save(); render(el); };
    const start = () => { s.end = Date.now() + SECONDS * 1000; };
    const button = (box, label, fn) => {
      const b = document.createElement('button');
      b.textContent = label; b.onclick = fn; box.append(b); return b;
    };
    const tally = names.a + ' ' + s.score.a + '  :  ' + s.score.b + ' ' + names.b;
    el.innerHTML = '<div class="head"></div><p class="status"></p><div class="picture" style="margin:.6em 0;font-size:clamp(36px,5vw,72px);font-weight:600"></div><p class="answer"></p><p class="meaning meta"></p><p class="clock"></p><div class="row"></div>';
    const find = c => el.querySelector(c);
    const head = find('.head'), row = find('.row');

    let armed = false;
    const restart = button(el, 'เริ่มเกมใหม่ทั้งหมด', () => {
      if (!armed) {
        armed = true; restart.textContent = 'กดอีกครั้งเพื่อยืนยัน';
        setTimeout(() => { armed = false; restart.textContent = 'เริ่มเกมใหม่ทั้งหมด'; }, 3000);
        return;
      }
      Store.data.english = fresh(); delete Store.data.results.english; Store.save();
      dispatchEvent(new Event('hashchange'));
    });
    restart.className = 'restart';

    if (s.i >= s.questions.length) {
      const w = s.score.a === s.score.b ? 'tie' : s.score.a > s.score.b ? 'a' : 'b';
      head.className = 'winner ' + w;
      head.innerHTML = '<small>จบเกมภาษาอังกฤษ</small><b></b><span></span>';
      head.querySelector('b').textContent = w === 'tie' ? 'เสมอกัน' : names[w] + ' ชนะ!';
      head.querySelector('span').textContent = tally;
      find('.picture').remove();
      find('.clock').textContent = 'กดสรุปผลด้านล่างเพื่อเก็บคะแนนเข้ากองกลาง';
      return;
    }

    const { word, mix } = s.questions[s.i];
    const { meaning, hint } = ENGLISH_LIST.find(x => x.word === word);
    const letters = find('.picture');
    (s.shown || s.done ? (s.done ? word : mix).split('') : ['?']).forEach(ch => {
      const tile = document.createElement('span');
      tile.textContent = ch;
      tile.style.cssText = 'display:inline-block;min-width:1.3em;margin:.08em;padding:0 .15em;border:2px solid var(--line);border-radius:10px;background:var(--bg)';
      letters.append(tile);
    });
    find('.status').textContent = 'ข้อ ' + (s.i + 1) + '/' + s.questions.length + '   ·   ' + tally;

    if (s.done) {
      find('.answer').textContent = word + '  =  ' + meaning + (s.winner ? '  —  ' + names[s.winner] + ' ได้คะแนน' : '');
      button(row, s.i + 1 < s.questions.length ? 'ข้อต่อไป' : 'ดูผล', () => { s.i++; s.steal = s.shown = s.hint = s.done = false; s.winner = ''; s.end = 0; update(); });
      return;
    }

    head.className = 'turn ' + turn;
    head.textContent = (s.steal ? 'โอกาสขโมยของ ' : 'ตาของ ') + names[turn];
    if (!s.shown) {
      button(row, 'เปิดโจทย์', () => { s.shown = true; start(); update(); });
      return;
    }
    const points = s.steal || s.hint ? 1 : 2;
    if (s.hint) find('.meaning').textContent = 'คำใบ้ ' + hint;
    else button(row, 'คำใบ้', () => { s.hint = true; update(); });
    const finish = w => { s.done = true; s.winner = w; if (w) s.score[w] += points; update(); };
    if (!s.end) {
      button(row, 'เริ่มจับเวลา', () => { start(); update(); });
    }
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

  GAMES.push({ id: 'english', title: 'อิงลิชพลิกลิ้น', subject: 'ภาษาอังกฤษ', players: 'ทีมละ 3 คน', double: false, render });
})();
