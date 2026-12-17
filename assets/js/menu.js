(function () {
  var button = document.querySelector('.menu-button');
  var menu = document.getElementById('menu');
  button.addEventListener('click', function () {
    var open = menu.classList.toggle('open');
    button.setAttribute('aria-expanded', open);
  });
})();
