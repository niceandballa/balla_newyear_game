(function () {
  const $ = id => document.getElementById(id);
  const view = $('view');

  function scores() {
    ['a','b'].forEach(t => {
      $('total-' + t).textContent = Store.total(t);
      if (document.activeElement !== $('name-' + t)) $('name-' + t).value = Store.data.names[t];
    });
  }

  function home() {
    view.innerHTML = '<div class="grid"></div>';
    GAMES.forEach((g, i) => {
      const b = document.createElement('button');
      const done = Store.data.results[g.id];
      if (done) b.className = 'on';
      b.textContent = g.subject;
      b.onclick = () => { location.hash = g.id; };
      view.firstChild.append(b);
    });
  }

  function game(g) {
    view.innerHTML = '<div class="panel"><button class="back">← หน้าหลัก</button><h2></h2><p class="meta"></p><div class="stage"></div><p>สรุปผลเกมนี้</p><div class="row results"></div></div>';
    view.querySelector('h2').textContent = g.title;
    view.querySelector('.meta').textContent = g.subject + ' · ' + g.players + (g.double ? ' · คะแนนคูณสอง' : '');
    view.querySelector('.back').onclick = () => { location.hash = 'home'; };
    g.render(view.querySelector('.stage'));
    const names = Store.data.names;
    [['a', names.a + ' ชนะ'], ['b', names.b + ' ชนะ'], ['tie', 'เสมอ'], ['', 'ยังไม่สรุป']].forEach(([v, label]) => {
      const b = document.createElement('button');
      b.textContent = label;
      if ((Store.data.results[g.id] || '') === v) b.className = 'on';
      b.onclick = () => {
        if (v) Store.data.results[g.id] = v; else delete Store.data.results[g.id];
        Store.save(); route();
      };
      view.querySelector('.results').append(b);
    });
  }

  function route() {
    const g = GAMES.find(x => '#' + x.id === location.hash);
    document.body.classList.toggle('playing', !!g);
    g ? game(g) : home();
    scores();
  }
  addEventListener('hashchange', route);

  ['a','b'].forEach(t => $('name-' + t).addEventListener('input', e => {
    Store.data.names[t] = e.target.value; Store.save();
  }));
  ['a','b'].forEach(t => $('name-' + t).addEventListener('change', route));
  document.querySelectorAll('[data-adj]').forEach(b => b.onclick = () => {
    const [t, n] = b.dataset.adj.split(':');
    Store.data.adj[t] += Number(n); Store.save(); scores();
  });

  $('full').onclick = () => {
    const p = document.fullscreenElement ? document.exitFullscreen() : document.documentElement.requestFullscreen();
    if (p) p.catch(() => {});
  };
  let armed;
  $('reset').onclick = e => {
    const btn = e.target;
    if (!armed) {
      btn.textContent = 'กดอีกครั้งเพื่อล้างคะแนน';
      armed = setTimeout(() => { armed = 0; btn.textContent = 'ล้างคะแนน'; }, 3000);
      return;
    }
    clearTimeout(armed); armed = 0; btn.textContent = 'ล้างคะแนน';
    Store.reset(); route();
  };

  const target = new Date(2027, 0, 1).getTime();
  function tick() {
    const s = Math.max(0, Math.ceil((target - Date.now()) / 1000));
    const p = n => String(n).padStart(2, '0');
    $('countdown').textContent = s
      ? 'อีก ' + p(Math.floor(s / 3600)) + ':' + p(Math.floor(s / 60) % 60) + ':' + p(s % 60) + ' จะถึงปีใหม่'
      : 'สวัสดีปีใหม่ 2570';
  }
  tick(); setInterval(tick, 500);
  route();
})();
