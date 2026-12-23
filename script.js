// The spot-the-bug screen at the top of the page.
const reports = {
  cents: 'the total drops the cents. The envelopes add up to $2,252.09, not $2,246.00. That makes Left wrong too.',
  over: '$214.00 spent of $200.00 is $14.00 over. The app says $0.00 left and never warns you.',
};
const names = { cents: 'Spent', over: 'Eating out' };
const correct = {
  income: 'Income is right. Keep looking.',
  housing: 'Housing is right. All $1,450.00 is spent, so $0.00 is left.',
  groceries: 'Groceries is right: $450.00 minus $293.67 is $156.33.',
  utilities: 'Utilities is right: $180.00 minus $134.17 is $45.83.',
  transport: 'Transport is right: $120.00 minus $83.75 is $36.25.',
  fun: 'Fun is right: $150.00 minus $76.50 is $73.50.',
};
const found = new Set();
const say = document.getElementById('say');
const reveal = document.getElementById('reveal');

function mark(bug) {
  if (found.has(bug)) return;
  found.add(bug);
  const button = document.querySelector(`[data-bug="${bug}"]`);
  button.querySelector('b').insertAdjacentHTML('beforeend', '<svg class="ring" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true"><path d="M58 3C25 0 2 18 2 50s24 47 52 46 45-18 44-48S72 3 38 7"/></svg>');
  button.setAttribute('aria-description', 'Bug found');
}

function report(bug) {
  const line = document.createElement('span');
  const title = document.createElement('strong');
  title.textContent = `${names[bug]}: `;
  line.append(title, reports[bug]);
  return line;
}

function show(bugs) {
  say.replaceChildren();
  bugs.forEach((bug) => say.append(report(bug), document.createElement('br')));
  if (found.size < 2) { say.append('One more to find.'); return; }
  const link = document.createElement('a');
  link.href = 'https://amanda-richwalski.github.io/budget-demo/?bugs=1';
  link.textContent = 'Five more are in the full app.';
  say.append('That’s both. ', link);
  reveal.hidden = true;
}

document.querySelectorAll('.screen button').forEach((button) => {
  button.addEventListener('click', () => {
    const key = button.dataset.k;
    const bug = key === 'left' ? 'cents' : button.dataset.bug;
    if (!bug) { say.textContent = `${correct[key]} Found ${found.size} of 2.`; return; }
    mark(bug);
    show([bug]);
  });
});
reveal.addEventListener('click', () => {
  mark('cents'); mark('over'); show(['cents', 'over']);
  say.tabIndex = -1; say.focus();
});

// While you scroll: slide the color layers apart, move the intro slower than the page,
// fill the progress bar, and mark the current section in the menu.
const root = document.documentElement;
const links = [...document.querySelectorAll('nav a')];
const sections = links.map((link) => document.querySelector(link.getAttribute('href')));
const trails = document.querySelectorAll('.trail');
const intro = document.querySelector('.intro');
const game = document.querySelector('.game');
const wide = matchMedia('(min-width: 56rem)');
const calm = matchMedia('(prefers-reduced-motion: reduce)');
let waiting = false;

function onScroll() {
  waiting = false;
  const height = innerHeight;
  const max = root.scrollHeight - height;
  document.querySelector('.progress').style.setProperty('--read', `${max > 0 ? Math.min(100, (scrollY / max) * 100) : 0}%`);

  let current = sections.findLastIndex((section) => section.getBoundingClientRect().top <= height * 0.4);
  if (scrollY >= max - 2) current = sections.length - 1;
  links.forEach((link, i) => {
    if (i === current) link.setAttribute('aria-current', 'true');
    else link.removeAttribute('aria-current');
  });

  trails.forEach((el) => {
    if (calm.matches) { el.style.removeProperty('--open'); return; }
    const box = el.getBoundingClientRect();
    if (box.bottom < -80 || box.top > height + 80) return;
    // The game starts open and closes as it leaves. The others open as they arrive.
    const start = box.top + scrollY - height;
    const end = Math.min(max, start + height * 0.6);
    const open = el === game
      ? 1 - scrollY / (box.bottom + scrollY)
      : (scrollY - start) / (end - start || 1);
    el.style.setProperty('--open', Math.max(0.1, Math.min(1, open)).toFixed(3));
  });
  const room = game.offsetHeight - intro.firstElementChild.offsetHeight - 420;
  intro.style.setProperty('--drift', wide.matches && !calm.matches ? `${Math.max(0, Math.min(room, scrollY * 0.4))}px` : '0px');
}
function queue() { if (!waiting) { waiting = true; requestAnimationFrame(onScroll); } }
addEventListener('scroll', queue, { passive: true });
addEventListener('resize', queue);
onScroll();
