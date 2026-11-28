/* STEP 1's "Fix something in your profile", edited right in the card (Appy,
   2026-11-28: pointing at the profile on the left went unnoticed, the PM thought
   the button did nothing). The read-back card turns into the brand facts as
   fields; Save writes them to the report and the profile on the left catches up,
   each changed fact flashing there. The profile itself still edits one fact at a
   time, unchanged. OB.runPitchEdit(out, r, api) wires the card's [data-fix]. */
(function () {
  'use strict';
  var OB = window.OB, e = OB.esc;
  var FIELDS = [['sell', 'What you sell'], ['buyers', 'Who buys'], ['where', 'Market'], ['edge', 'Your edge'], ['voice', 'How you sound']];

  OB.runPitchEdit = function (out, r, api) {
    var card = out.querySelector('.ob-pitch'), btn = card && card.querySelector('[data-fix]');
    if (!btn) { return; }
    var form = null, read = card.innerHTML;

    function field(f, i) {
      var id = 'ob-pe-' + f[0];
      if (f[0] === 'where') {
        return '<div class="ob-pe-row"><span class="ob-pe-label" id="' + id + '">' + e(f[1]) + '</span><span class="ob-picks" role="group" aria-labelledby="' + id + '">' +
          OB.runKit.WHERE.map(function (w) { return '<button class="ob-pick" type="button" data-where aria-pressed="' + (w === r.where) + '">' + e(w) + '</button>'; }).join('') + '</span></div>';
      }
      return '<div class="ob-pe-row"><label class="ob-pe-label" for="' + id + '">' + e(f[1]) + '</label>' +
        '<textarea class="ob-input ob-pe-input" id="' + id + '" rows="1" data-key="' + f[0] + '"' + (i ? '' : ' data-first') + '>' + e(r[f[0]] || '') + '</textarea></div>';
    }

    function open() {
      card.classList.add('is-editing');
      card.innerHTML = '<span class="ob-chip ob-chip--volt">Fix your profile</span>' +
        '<form class="ob-pe" novalidate>' + FIELDS.map(field).join('') +
        '<div class="ob-pe-acts"><button class="ob-btn ob-btn--ink ob-btn--sm" type="submit">Save changes</button>' +
        '<button class="ob-btn ob-btn--sm" type="button" data-cancel>Cancel</button></div></form>';
      form = card.querySelector('form');
      form.querySelectorAll('textarea').forEach(function (t) {
        var grow = function () { t.style.height = 'auto'; t.style.height = (t.scrollHeight + 2) + 'px'; };   // + the 1px borders
        grow(); t.addEventListener('input', grow);
        t.addEventListener('keydown', function (ev) { if (ev.key === 'Enter' && !ev.shiftKey) { ev.preventDefault(); save(); } });
      });
      form.addEventListener('click', function (ev) {
        var p = ev.target.closest('[data-where]');
        if (p) { form.querySelectorAll('[data-where]').forEach(function (b) { b.setAttribute('aria-pressed', String(b === p)); }); }
        if (ev.target.closest('[data-cancel]')) { close(); }
      });
      form.addEventListener('keydown', function (ev) { if (ev.key === 'Escape') { ev.preventDefault(); close(); } });
      form.addEventListener('submit', function (ev) { ev.preventDefault(); save(); });
      var first = form.querySelector('[data-first]');
      first.focus(); first.setSelectionRange(first.value.length, first.value.length);
    }

    // nothing typed is lost: "Looks right" while the fields are open saves them first
    function save() {
      if (!form) { return; }
      var changed = [];
      form.querySelectorAll('textarea').forEach(function (t) {
        var k = t.getAttribute('data-key'), v = t.value.replace(/\s+/g, ' ').trim();
        if (v && v !== String(r[k] || '')) { r[k] = v; changed.push(k); }
      });
      var pick = form.querySelector('[data-where][aria-pressed="true"]');
      if (pick && pick.textContent !== r.where) { r.where = pick.textContent; r.whereSet = true; changed.push('where'); }
      form = null;
      if (!changed.length) { close(); return; }
      api.save(); api.facts(); api.flash(changed); api.redo();
      var o = document.querySelector('[data-stage] .ob-out'); if (o) { o.style.animation = 'none'; }
      api.toast(changed.length === 1 ? 'Saved. Your profile is updated.' : 'Saved ' + changed.length + ' changes. Your profile is updated.');
    }
    function close() {
      form = null; card.classList.remove('is-editing'); card.innerHTML = read;
      var b = card.querySelector('[data-fix]'); b.addEventListener('click', open); b.focus();
    }

    btn.addEventListener('click', open);
    var next = out.querySelector('[data-next]');
    if (next) { next.addEventListener('click', save, true); }
  };
})();
