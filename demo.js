// The phone people can tap. Every screen is drawn by the app itself, with made-up data.
const demoTheme = (() => {
  const scr = document.getElementById('scr'), say = document.getElementById('say'), pay = document.getElementById('pay');
  const img = scr.querySelector('img');
  let theme = 'black', now = 'home', paid = 0, busy = false;

  // Tap areas are in the app's own 400 x 866 points: label, x, y, width, height, where it goes.
  const tabs = ['home', 'transactions', 'insights', 'ledger', 'settings']
    .map((s, i) => [s[0].toUpperCase() + s.slice(1), i * 80, 790, 80, 76, s]);
  const screens = {
    home: { tap: [['Safe to spend today', 16, 314, 368, 146, 'safe'], ['See all payments', 300, 482, 84, 38, 'transactions'], ['Add a payment', 328, 717, 56, 56, 'add'], ...tabs],
      say: () => paid ? ['Lunch is already here', 'Trackely keeps ₹389 at Swiggy under Food. Tap "Safe to spend today" to see what is left.'] : ['This is Home', 'Your month at a glance, with the latest payments below.'] },
    transactions: { tap: [['Add a payment', 328, 717, 56, 56, 'add'], ...tabs], say: () => ['Every payment, by day', 'Trackely fills in the shop and the category for you.'] },
    insights: { tap: tabs, say: () => ['Where your money goes', 'What you spent, what you kept, and your top categories. Rent and bills take the most here.'] },
    ledger: { tap: [['Open Arjun Nair', 0, 320, 400, 76, 'person'], ...tabs], say: () => ['Who owes you', 'Money you lent or borrowed. Tap Arjun to see what is between you.'] },
    settings: { tap: tabs, say: () => ['Make it yours', 'Choose when your month starts, back up to your own Google Drive, and more.'] },
    safe: { tap: [['Close', 0, 0, 400, 476, 'home']], say: () => ['Safe to spend, worked out', `Income, less what you spent, bills still due and savings. That leaves ₹${paid ? '3,492' : '3,547'} a day. Tap above it to close.`] },
    add: { tap: [['Close', 0, 0, 400, 88, 'home']], say: () => ['Paid in cash? Add it yourself', 'You can even type a sum like 240+60. Tap the top to close.'] },
    person: { tap: [['Back to Ledger', 0, 40, 64, 60, 'ledger']], say: () => ['Arjun owes you ₹2,500', 'Send a reminder by SMS or WhatsApp, or settle up when Arjun pays. Tap the arrow to go back.'] },
  };
  const next = { safe: 'home', person: 'ledger', add: 'home' };
  const file = s => `demo/${s}${['home', 'transactions', 'insights', 'safe'].includes(s) ? '_' + paid : ''}_${theme}.webp`;
  const load = src => { const i = new Image(); i.src = src; return i.decode().catch(() => {}); };

  async function show(s, words = true) {
    const hadFocus = scr.contains(document.activeElement);
    now = s;
    const src = file(s);
    await load(src);
    if (now !== s || src !== file(s)) return;
    img.src = src;
    img.alt = `Trackely ${s} screen`;
    scr.querySelectorAll('button, .added').forEach(e => e.remove());
    for (const [label, x, y, w, h, to] of screens[s].tap) {
      const b = document.createElement('button');
      b.type = 'button';
      b.setAttribute('aria-label', label);
      if (to === s) b.setAttribute('aria-current', 'page');
      const guide = next[s] ? next[s] === to && s === 'person' : s === 'home' && paid && to === 'safe' || s === 'ledger' && to === 'person';
      if (guide) b.className = 'next';
      b.style.cssText = `left:${x / 4}%;top:${y / 8.66}%;width:${w / 4}%;height:${h / 8.66}%`;
      b.onclick = e => { e.stopPropagation(); if (!busy) show(to); };
      scr.append(b);
    }
    if (hadFocus) scr.querySelector('button').focus({ preventScroll: true });
    if (words) tell(...screens[s].say());
  }
  function tell(head, body) {
    const b = document.createElement('b');
    b.textContent = head;
    say.replaceChildren(b, body);
  }
  // A tap that hits nothing shows what can be tapped.
  scr.addEventListener('click', () => {
    scr.classList.remove('hint'); void scr.offsetWidth; scr.classList.add('hint');
  });
  scr.addEventListener('animationend', e => { if (e.animationName === 'hint') scr.classList.remove('hint'); });

  const wait = ms => new Promise(r => setTimeout(r, ms));
  pay.addEventListener('click', async () => {
    if (busy) return;
    if (paid) {
      paid = 0;
      pay.textContent = 'Make a pretend payment';
      return show('home');
    }
    busy = true;
    await show('home', false);
    scr.scrollIntoView({ block: 'nearest', behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
    tell('Your bank sends a message', 'Trackely reads it on your phone. You do nothing.');
    const sms = document.createElement('div');
    sms.className = 'sms';
    sms.innerHTML = '<b>Your bank</b>Rs 389.00 debited from A/c XX4321 to SWIGGY by UPI.';
    scr.append(sms);
    paid = 1;
    const ready = load(file('home'));
    await wait(50);
    sms.classList.add('in-view');
    await Promise.all([ready, wait(2200)]);
    await show('home', false);
    const added = document.createElement('div');
    added.className = 'added';
    scr.append(added);
    tell('Lunch is added', 'Trackely sorted it under Food, and safe to spend went from ₹3,547 to ₹3,492 a day.');
    sms.classList.remove('in-view');
    await wait(450);
    sms.remove();
    pay.textContent = 'Start again';
    busy = false;
  });

  show('home');
  new IntersectionObserver((es, o) => es.forEach(e => {
    if (!e.isIntersecting) return;
    o.disconnect();
    Object.keys(screens).forEach(s => load(file(s)));
  }), { rootMargin: '200px' }).observe(scr);
  return t => { theme = t; show(now); };
})();
