(function () {
  const ROUNDS = 10, SECONDS = 45, PEEK = 10;
  let timer, peek;
  const shuffle = a => { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  function fresh() {
    const all = shuffle(MUSIC_LIST.map((_, i) => i));
    return { order: all.slice(0, ROUNDS), spare: all.slice(ROUNDS), i: 0, seen: false, words: false, steal: false, done: false, winner: '', score: { a: 0, b: 0 }, end: 0 };
  }

  function render(el) {
    clearInterval(timer); clearTimeout(peek);
    let s = Store.data.music;
    if (!s || !s.order.every(n => MUSIC_LIST[n])) s = Store.data.music = fresh();
    MUSIC_LIST.forEach((_, n) => { if (!s.order.includes(n) && !s.spare.includes(n)) s.spare.push(n); });
    const names = Store.data.names;
    const own = s.i % 2 ? 'b' : 'a';
    const turn = s.steal ? (own === 'a' ? 'b' : 'a') : own;
    const update = () => { Store.save(); render(el); };
    const button = (box, label, fn) => {
      const b = document.createElement('button');
      b.textContent = label; b.onclick = fn; box.append(b); return b;
    };
    const tally = names.a + ' ' + s.score.a + '  :  ' + s.score.b + ' ' + names.b;
    el.innerHTML = '<div class="head"></div><p class="status"></p><p class="song" style="font-size:clamp(32px,4.5vw,64px);font-weight:600;margin:.8em 0"></p><p class="answer"></p><p class="clock"></p><div class="row"></div>';
    const find = c => el.querySelector(c);
    const head = find('.head'), row = find('.row');

    let armed = false;
    const restart = button(el, 'เริ่มเกมใหม่ทั้งหมด', () => {
      if (!armed) {
        armed = true; restart.textContent = 'กดอีกครั้งเพื่อยืนยัน';
        setTimeout(() => { armed = false; restart.textContent = 'เริ่มเกมใหม่ทั้งหมด'; }, 3000);
        return;
      }
      Store.data.music = fresh(); delete Store.data.results.music; Store.save();
      dispatchEvent(new Event('hashchange'));
    });
    restart.className = 'restart';

    if (s.i >= s.order.length) {
      const w = s.score.a === s.score.b ? 'tie' : s.score.a > s.score.b ? 'a' : 'b';
      head.className = 'winner ' + w;
      head.innerHTML = '<small>จบเกมดนตรี</small><b></b><span></span>';
      head.querySelector('b').textContent = w === 'tie' ? 'เสมอกัน' : names[w] + ' ชนะ!';
      head.querySelector('span').textContent = tally;
      find('.song').remove();
      find('.clock').textContent = 'กดสรุปผลด้านล่างเพื่อเก็บคะแนนเข้ากองกลาง (คูณสอง)';
      if (s.spare.length) button(row, 'ติดลม! เล่นต่ออีก ' + Math.min(6, s.spare.length) + ' เพลง', () => {
        s.order.push(...s.spare.splice(0, 6)); delete Store.data.results.music; update();
      });
      return;
    }

    const q = MUSIC_LIST[s.order[s.i]];
    const song = find('.song');
    song.textContent = '🎵 ?';
    find('.status').textContent = 'ข้อ ' + (s.i + 1) + '/' + s.order.length + '   ·   ' + tally;

    if (s.done) {
      song.textContent = '🎵 ' + q.title;
      if (q.lyrics) {
        const line = document.createElement('div');
        line.style.cssText = 'font-size:.55em;font-weight:400';
        line.textContent = q.lyrics;
        song.append(line);
      }
      find('.answer').textContent = s.winner ? names[s.winner] + ' ได้คะแนน' : 'ไม่มีใครได้';
      button(row, s.i + 1 < s.order.length ? 'ข้อต่อไป' : 'ดูผล', () => {
        s.i++; s.seen = s.words = s.steal = s.done = false; s.winner = ''; s.end = 0; update();
      });
      return;
    }

    head.className = 'turn ' + turn;
    head.textContent = s.steal ? names[turn] + ' ยกมือตอบได้' : 'ตาของ ' + names[turn];
    const points = s.steal || s.words ? 1 : 2;
    const finish = w => { s.done = true; s.winner = w; if (w) s.score[w] += points; update(); };

    if (!s.end) {
      find('.answer').textContent = 'ให้ทุกคนหลับตา เหลือคนร้องคนเดียว';
      button(row, 'ให้คนร้องดูชื่อเพลง ' + PEEK + ' วินาที', () => {
        s.seen = true; Store.save();
        song.textContent = q.title + (q.tip ? '  (' + q.tip + ')' : '');
        const line = document.createElement('div');
        line.style.cssText = 'font-size:.55em;font-weight:400';
        line.textContent = q.lyrics || '(เพลงนี้ไม่มีเนื้อในแอป ร้องจากความจำ)';
        song.append(line);
        clearTimeout(peek);
        peek = setTimeout(() => { if (song.isConnected) render(el); }, PEEK * 1000);
      });
      if (s.spare.length) button(row, 'ร้องไม่ได้ เปลี่ยนเพลง', () => { s.order[s.i] = s.spare.shift(); s.seen = false; update(); });
      button(row, 'เริ่มฮัม', () => { s.end = Date.now() + SECONDS * 1000; update(); });
      return;
    }

    find('.answer').textContent = s.words ? 'ร้องเนื้อได้ แต่ห้ามพูดชื่อเพลง' : s.steal ? '' : 'ร้องได้แค่คำว่า "อี"';
    button(row, 'ตอบถูก +' + points, () => finish(turn));
    if (!s.words && !s.steal) button(row, 'ให้ร้องเนื้อช่วย (เหลือ 1 คะแนน)', () => { s.words = true; s.end = Date.now() + SECONDS * 1000; update(); });
    if (!s.steal) button(row, 'ตอบผิด ให้อีกทีมตอบ', () => { s.steal = true; update(); });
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

  GAMES.push({ id: 'music', title: 'อี เมโลดี้', subject: 'ดนตรี', players: 'คนร้อง 1 คน ทั้งทีมช่วยทาย', double: true, render });
})();
