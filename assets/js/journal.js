const dialog = document.querySelector('dialog');
const search = dialog.querySelector('input');
const links = dialog.querySelectorAll('.results a');
document.querySelector('#search-open').addEventListener('click', () => dialog.showModal());
search.addEventListener('input', () => {
  const query = search.value.trim().toLowerCase();
  let found = false;
  for (const link of links) {
    link.hidden = !(link.textContent + ' ' + link.dataset.tags).toLowerCase().includes(query);
    if (!link.hidden) found = true;
  }
  dialog.querySelector('p').hidden = found;
});
const views = document.querySelectorAll('.views button');
views.forEach((button, index) => button.addEventListener('click', () => {
  document.querySelector('.entries').classList.toggle('compact', index === 1);
  for (const view of views) view.setAttribute('aria-pressed', view === button);
}));
