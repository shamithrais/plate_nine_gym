(function () {
  'use strict';

  var MAX_PER_SIDE = 4;
  var BAR_WEIGHT = 20;
  var SLIDE_MS = 220;
  var reduced = window.matchMedia('(prefers-reduced-motion: reduce)');

  /* ---------- Load the bar ---------- */

  var stack = [];
  var leftPlates = document.querySelector('[data-plates="left"]');
  var rightPlates = document.querySelector('[data-plates="right"]');
  var totalEl = document.querySelector('[data-total]');
  var totalValueEl = document.querySelector('.total__value');
  var shownTotal = null;
  var barEl = document.querySelector('[data-bar]');
  var addButtons = Array.prototype.slice.call(document.querySelectorAll('[data-add]'));
  var removeBtn = document.querySelector('[data-remove]');
  var emptyBtn = document.querySelector('[data-empty]');
  var barListeners = [];

  function barWeights() {
    return stack.map(function (entry) { return entry.weight; });
  }

  function notifyBar() {
    var weights = barWeights();
    barListeners.slice().forEach(function (fn) { fn(weights); });
  }

  /* Public hook for the 3D barbell (three-bar.js). */
  window.plateNineBar = {
    get: barWeights,
    subscribe: function (fn) {
      barListeners.push(fn);
      return function () {
        var i = barListeners.indexOf(fn);
        if (i !== -1) barListeners.splice(i, 1);
      };
    }
  };
  var originalLabels = addButtons.map(function (btn) {
    return btn.querySelector('.plate-btn__label').textContent;
  });

  function makePlate(weight, side) {
    var el = document.createElement('span');
    el.className = 'plate plate--' + weight + ' plate--in-' + side;
    el.textContent = String(weight);
    el.setAttribute('aria-hidden', 'true');
    (side === 'left' ? leftPlates : rightPlates).appendChild(el);
    /* Flush layout so the entered state paints before it slides on. */
    el.getBoundingClientRect();
    el.classList.remove('plate--in-' + side);
    return el;
  }

  function slideOff(el, side) {
    if (reduced.matches) {
      if (el.parentNode) el.parentNode.removeChild(el);
      return;
    }
    el.classList.add('plate--out-' + side);
    window.setTimeout(function () {
      if (el.parentNode) el.parentNode.removeChild(el);
    }, SLIDE_MS);
  }

  function update() {
    var added = stack.reduce(function (sum, entry) { return sum + entry.weight; }, 0);
    var total = BAR_WEIGHT + 2 * added;
    totalEl.textContent = String(total);

    if (totalValueEl && shownTotal !== null && shownTotal !== total && !reduced.matches) {
      totalValueEl.classList.remove('is-bump');
      void totalValueEl.offsetWidth;
      totalValueEl.classList.add('is-bump');
    }
    shownTotal = total;

    var full = stack.length >= MAX_PER_SIDE;
    addButtons.forEach(function (btn, i) {
      btn.querySelector('.plate-btn__label').textContent = full ? 'Sleeve is full' : originalLabels[i];
      btn.disabled = full;
    });

    var empty = stack.length === 0;
    removeBtn.disabled = empty;
    emptyBtn.disabled = empty;

    barEl.setAttribute('aria-label', 'Barbell loaded to ' + total + ' kg');
    notifyBar();
  }

  function addPlate(weight) {
    if (stack.length >= MAX_PER_SIDE) return;
    stack.push({
      weight: weight,
      left: makePlate(weight, 'left'),
      right: makePlate(weight, 'right')
    });
    update();
  }

  function removeLast() {
    if (stack.length === 0) return;
    var entry = stack.pop();
    update();
    slideOff(entry.left, 'left');
    slideOff(entry.right, 'right');
  }

  function emptyBar() {
    if (stack.length === 0) return;
    var entries = stack.slice();
    stack.length = 0;
    update();
    entries.forEach(function (entry) {
      slideOff(entry.left, 'left');
      slideOff(entry.right, 'right');
    });
  }

  if (leftPlates && rightPlates && totalEl && barEl) {
    addButtons.forEach(function (btn) {
      btn.addEventListener('click', function () {
        addPlate(Number(btn.getAttribute('data-add')));
      });
    });
    removeBtn.addEventListener('click', removeLast);
    emptyBtn.addEventListener('click', emptyBar);
    update();
  }

  /* ---------- Timetable day tabs ---------- */

  var tabs = Array.prototype.slice.call(document.querySelectorAll('[data-day-tab]'));
  var cols = Array.prototype.slice.call(document.querySelectorAll('[data-col]'));

  function selectDay(day) {
    tabs.forEach(function (tab) {
      tab.setAttribute('aria-pressed', tab.getAttribute('data-day-tab') === day ? 'true' : 'false');
    });
    cols.forEach(function (cell) {
      cell.classList.toggle('is-on', cell.getAttribute('data-col') === day);
    });
  }

  if (tabs.length) {
    tabs.forEach(function (tab, i) {
      tab.addEventListener('click', function () {
        selectDay(tab.getAttribute('data-day-tab'));
      });
      tab.addEventListener('keydown', function (event) {
        if (event.key !== 'ArrowRight' && event.key !== 'ArrowLeft') return;
        event.preventDefault();
        var step = event.key === 'ArrowRight' ? 1 : tabs.length - 1;
        var next = tabs[(i + step) % tabs.length];
        next.focus();
        selectDay(next.getAttribute('data-day-tab'));
      });
    });
    selectDay('mon');
  }

  /* ---------- Booking dialog (demo only, nothing is sent) ---------- */

  var dialog = document.getElementById('booking');
  var form = document.getElementById('booking-form');
  var nameInput = document.getElementById('bk-name');
  var phoneInput = document.getElementById('bk-phone');
  var statusEl = document.getElementById('booking-status');

  if (dialog && typeof dialog.showModal === 'function') {
    Array.prototype.forEach.call(document.querySelectorAll('[data-book]'), function (btn) {
      btn.addEventListener('click', function () {
        statusEl.textContent = '';
        dialog.showModal();
        nameInput.focus();
      });
    });

    Array.prototype.forEach.call(document.querySelectorAll('[data-close]'), function (btn) {
      btn.addEventListener('click', function () {
        dialog.close();
      });
    });

    form.addEventListener('submit', function (event) {
      event.preventDefault();
      if (!nameInput.value.trim() || !phoneInput.value.trim()) {
        statusEl.textContent = 'Add your name and phone number first. Nothing was sent.';
        return;
      }
      statusEl.textContent = 'Nothing was sent. This is a demo website.';
    });
  }
})();
