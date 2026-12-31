(function () {
  const ROUNDS = 10, SECONDS = 45;
  let timer;
  const shuffle = a => { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  // สุ่มโจทย์: level 1 บวกล้วน, 2 มีคูณ, 3 มีคูณและลบ
  function make(level) {
    const [A, B, C] = shuffle(['🍎', '🍌', '🍇', '🍉', '🍓', '🍍']);
    let a, b, c;
    do { [a, b, c] = shuffle([2, 3, 4, 5, 6, 7, 8, 9]); } while (level === 3 && a * b < c);
    const lines = [
      `${A} + ${A} + ${A} = ${3 * a}`,
      `${A} + ${B} + ${B} = ${a + 2 * b}`,
      `${B} + ${C} = ${b + c}`,
      level === 1 ? `${A} + ${B} + ${C} = ?` : level === 2 ? `${C} + ${A} × ${B} = ?` : `${A} × ${B} − ${C} = ?`
    ];
    const answer = level === 1 ? a + b + c : level === 2 ? c + a * b : a * b - c;
    return { lines, answer, solve: `${A} = ${a}   ${B} = ${b}   ${C} = ${c}` };
  }
  function fresh() {
    const questions = [1, 1, 1, 1, 2, 2, 2, 2, 3, 3].map(make);
    return { questions, i: 0, steal: false, shown: false, done: false, winner: '', score: { a: 0, b: 0 }, end: 0 };
  }

  function render(el) {
    clearInterval(timer);
    let s = Store.data.math;
    if (!s) s = Store.data.math = fresh();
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
      Store.data.math = fresh(); delete Store.data.results.math; Store.save();
      dispatchEvent(new Event('hashchange'));
    });
    restart.className = 'restart';

    if (s.i >= s.questions.length) {
      const w = s.score.a === s.score.b ? 'tie' : s.score.a > s.score.b ? 'a' : 'b';
      head.className = 'winner ' + w;
      head.innerHTML = '<small>จบเกมคณิตศาสตร์</small><b></b><span></span>';
      head.querySelector('b').textContent = w === 'tie' ? 'เสมอกัน' : names[w] + ' ชนะ!';
      head.querySelector('span').textContent = tally;
      find('.picture').remove();
      find('.clock').textContent = 'กดสรุปผลด้านล่างเพื่อเก็บคะแนนเข้ากองกลาง';
      return;
    }

    const { lines, answer, solve } = s.questions[s.i];
    (s.shown || s.done ? lines : ['?']).forEach(text => {
      const line = document.createElement('div');
      line.textContent = text;
      find('.picture').append(line);
    });
    find('.status').textContent = 'ข้อ ' + (s.i + 1) + '/' + s.questions.length + '   ·   ' + tally;

    if (s.done) {
      find('.answer').textContent = 'คำตอบ ' + answer + (s.winner ? '  —  ' + names[s.winner] + ' ได้คะแนน' : '');
      find('.meaning').textContent = solve;
      button(row, s.i + 1 < s.questions.length ? 'ข้อต่อไป' : 'ดูผล', () => { s.i++; s.steal = s.shown = s.done = false; s.winner = ''; s.end = 0; update(); });
      return;
    }

    head.className = 'turn ' + turn;
    head.textContent = (s.steal ? 'โอกาสขโมยของ ' : 'ตาของ ') + names[turn];
    if (!s.shown) {
      button(row, 'เปิดโจทย์', () => { s.shown = true; start(); update(); });
      return;
    }
    const points = s.steal ? 1 : 2;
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

  GAMES.push({ id: 'math', title: 'เครื่องคิดเลขเรียกพี่', subject: 'คณิตศาสตร์', players: 'ทีมละ 2 คน', double: false, render });
})();
