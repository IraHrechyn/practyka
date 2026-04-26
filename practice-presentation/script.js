const revealBlocks = document.querySelectorAll('.reveal');
const modal = document.getElementById('preview-modal');
const modalCaption = document.getElementById('modal-caption');
const modalClose = document.getElementById('modal-close');
const modalImage = document.getElementById('modal-image');
const shots = document.querySelectorAll('.shot');
const tabButtons = document.querySelectorAll('.tab-btn');
const tabPanels = document.querySelectorAll('.tab-panel');
const filterButtons = document.querySelectorAll('.filter-btn');
const accordionHeaders = document.querySelectorAll('.accordion__header');

const observer = new IntersectionObserver(
  (entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add('visible');
        observer.unobserve(entry.target);
      }
    });
  },
  { threshold: 0.12 }
);

revealBlocks.forEach((block) => observer.observe(block));

shots.forEach((shot) => {
  shot.addEventListener('click', () => {
    modal.classList.add('show');
    modal.setAttribute('aria-hidden', 'false');
    modalCaption.textContent = shot.dataset.caption || 'Скріншот';
    const image = shot.querySelector('img');
    modalImage.src = image?.src || '';
  });
});

modalClose.addEventListener('click', () => {
  modal.classList.remove('show');
  modal.setAttribute('aria-hidden', 'true');
});

modal.addEventListener('click', (event) => {
  if (event.target === modal) {
    modal.classList.remove('show');
    modal.setAttribute('aria-hidden', 'true');
    modalImage.src = '';
  }
});

tabButtons.forEach((button) => {
  button.addEventListener('click', () => {
    tabButtons.forEach((btn) => btn.classList.remove('active'));
    button.classList.add('active');
    const targetId = button.dataset.tab;
    tabPanels.forEach((panel) => panel.classList.toggle('active', panel.id === targetId));
  });
});

filterButtons.forEach((button) => {
  button.addEventListener('click', () => {
    filterButtons.forEach((btn) => btn.classList.remove('active'));
    button.classList.add('active');
    const filter = button.dataset.filter;
    shots.forEach((shot) => {
      const category = shot.dataset.category;
      shot.style.display = filter === 'all' || category === filter ? 'block' : 'none';
    });
  });
});

accordionHeaders.forEach((header) => {
  header.addEventListener('click', () => {
    header.parentElement?.classList.toggle('open');
  });
});
