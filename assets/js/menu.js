/* Drop-down lists in the top menu: the arrow opens them by click, tap or keyboard. */
document.querySelectorAll('.has-menu').forEach(function (item) {
  var button = item.querySelector('button');
  function set(open) {
    item.classList.toggle('open', open);
    button.setAttribute('aria-expanded', open);
  }
  button.addEventListener('click', function () { set(!item.classList.contains('open')); });
  item.querySelector('.submenu').addEventListener('click', function () { set(false); });
  item.addEventListener('keydown', function (e) {
    if (e.key === 'Escape' && item.classList.contains('open')) { set(false); button.focus(); }
  });
  item.addEventListener('focusout', function (e) { if (!item.contains(e.relatedTarget)) set(false); });
  document.addEventListener('click', function (e) { if (!item.contains(e.target)) set(false); });
});
