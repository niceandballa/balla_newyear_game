// คะแนนและผลแต่ละเกม (เก็บในเบราว์เซอร์เครื่องที่ใช้เล่น)
window.GAMES = [];
window.Store = (function () {
  const KEY = 'newyear-2027';
  const blank = () => ({names:{a:'ทีมแดง',b:'ทีมฟ้า'}, results:{}, adj:{a:0,b:0}});
  let data = blank();
  try { data = Object.assign(data, JSON.parse(localStorage.getItem(KEY) || '{}')); } catch (e) {}
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(data)); } catch (e) {} };
  return {
    get data() { return data; },
    save,
    reset() { const names = data.names; data = blank(); data.names = names; save(); },
    total(team) {
      return GAMES.reduce((sum, g) => {
        const r = data.results[g.id];
        if (!r) return sum;
        const pts = r === 'tie' ? 8 : r === team ? 10 : 5;
        return sum + pts * (g.double ? 2 : 1);
      }, data.adj[team]);
    }
  };
})();
