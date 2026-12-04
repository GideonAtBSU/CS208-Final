const toggles = document.querySelectorAll('.nav-toggle');
const nav = document.getElementById('site-nav');

if (toggles.length && nav) {
  function setOpen(open) {
    nav.classList.toggle('open', open);
    toggles.forEach((btn) => btn.setAttribute('aria-expanded', String(open)));
  }

  toggles.forEach((btn) => {
    btn.addEventListener('click', () => {
      setOpen(!nav.classList.contains('open'));
    });
  });

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && nav.classList.contains('open')) {
      setOpen(false);
      toggles[0].focus();
    }
  });

  nav.addEventListener('click', (e) => {
    if (e.target.closest('a')) setOpen(false);
  });

  window.matchMedia('(width > 768px)').addEventListener('change', (e) => {
    if (e.matches) setOpen(false);
  });
}