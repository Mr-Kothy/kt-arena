// COMMIT NUMBER NEXT TO THE BUILD (build 121). KT_COMMIT is the short id of the commit that contains the code of this build; it is written by a second tiny commit that only changes the next line
// (a commit cannot contain its own id). The label with the build (#kbuild, see the UI contract in demo-ui-90) gets a span " · commit <id>" appended; it is put back every second because the label is rewritten by the game.
const KT_COMMIT = 'aa2229c';
(() => {
const txt = () => (KT_COMMIT ? ' · commit ' + KT_COMMIT : '');
const put = () => { try { const e = document.getElementById('kbuild'); if (!e || !KT_COMMIT) return; let s = document.getElementById('kcommit'); if (s && s.parentNode === e) return; s = document.createElement('span'); s.id = 'kcommit'; s.textContent = txt(); e.appendChild(s); } catch (x) {} };
put(); setInterval(put, 1000);
window.KT_COMMIT = KT_COMMIT;
})();
