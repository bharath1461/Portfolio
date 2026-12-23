const menu = document.querySelector('#menu');
const nav = document.querySelector('nav');

function showMenu(open) {
  nav.classList.toggle('open', open);
  menu.setAttribute('aria-expanded', String(open));
}
menu.addEventListener('click', () => showMenu(!nav.classList.contains('open')));
document.addEventListener('click', event => {
  if (!menu.contains(event.target)) showMenu(false);
});
document.addEventListener('keydown', event => {
  if (event.key === 'Escape' && nav.classList.contains('open')) {
    showMenu(false);
    menu.focus();
  }
});
document.addEventListener('focusin', event => {
  if (!nav.contains(event.target) && event.target !== menu) showMenu(false);
});
// Keep keyboard order in sync with the visible navigation on each layout.
const wide = matchMedia('(min-width: 761px)');
function positionNavigation() {
  showMenu(false);
  const utilities = menu.parentElement;
  if (wide.matches) utilities.before(nav);
  else utilities.after(nav);
}
wide.addEventListener('change', positionNavigation);
positionNavigation();

const views = document.querySelectorAll('.switch button');
views.forEach((button,index) => {
  button.addEventListener('click', () => {
    document.querySelector('.projects').classList.toggle('list',index === 1);
    views.forEach(view => view.setAttribute('aria-pressed',String(view === button)));
  });
});

const feedback = document.querySelector('#feedback');
let timer;
document.querySelectorAll('.contact-line button').forEach(button => {
  button.addEventListener('click',async () => {
    const link = button.previousElementSibling;
    try {
      await navigator.clipboard.writeText(link.textContent);
      feedback.textContent = link.protocol === 'mailto:' ? 'Email copied' : 'Phone number copied';
    } catch {
      const selection = window.getSelection();
      selection.selectAllChildren(link);
      feedback.textContent = 'Text selected. Use Copy to save it.';
    }
    clearTimeout(timer);
    timer = setTimeout(() => { feedback.textContent = ''; }, 3500);
  });
});
