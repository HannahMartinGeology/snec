/* Recent earthquakes panel. Settings live in _config.yml. */
(function () {
  var root = document.getElementById('quakes');
  if (!root) return;
  var s = {};
  Object.keys(root.dataset).forEach(function (k) { s[k] = Number(root.dataset[k]); });
  var summary = root.querySelector('.quakes-summary');
  var list = root.querySelector('.quake-list');
  var NS = 'http://www.w3.org/2000/svg';

  // Map: a simple projection that keeps shapes true at this latitude.
  var H = 720, k = H / (s.north - s.south);
  var cos = Math.cos((s.north + s.south) / 2 * Math.PI / 180);
  var W = (s.east - s.west) * k * cos;
  function xy(lon, lat) { return [(lon - s.west) * k * cos, (s.north - lat) * k]; }
  function el(name, attrs, parent, text) {
    var n = document.createElementNS(NS, name);
    for (var a in attrs) n.setAttribute(a, attrs[a]);
    if (text) n.textContent = text;
    parent.appendChild(n);
    return n;
  }
  var svg = el('svg', { viewBox: '0 0 ' + W.toFixed(0) + ' ' + H, role: 'img', 'aria-label': 'Map of recent earthquakes along the Sierra Nevada. The same events are listed beside it.' }, root.querySelector('.quake-map'));

  // California and Nevada boundary
  var border = [[-120, 42], [-120, 39], [-114.63, 35]].map(function (p) { return xy(p[0], p[1]).join(','); }).join(' ');
  el('polyline', { points: border, 'class': 'map-border' }, svg);
  [['California', -120.95, 38.35], ['Nevada', -118.1, 39.75]].forEach(function (t) {
    var p = xy(t[1], t[2]); el('text', { x: p[0], y: p[1], 'class': 'map-state' }, svg, t[0]);
  });
  // Lakes: longitude, latitude, half-width, half-height in degrees
  [[-120.04, 39.09, .105, .16], [-119.01, 38.01, .11, .07], [-119.56, 40.06, .07, .17], [-118.72, 38.69, .05, .12]].forEach(function (l) {
    var p = xy(l[0], l[1]); el('ellipse', { cx: p[0], cy: p[1], rx: l[2] * k * cos, ry: l[3] * k, 'class': 'map-lake' }, svg);
  });
  [['Reno', -119.81, 39.53], ['South Lake Tahoe', -119.98, 38.94, 'left'], ['Mammoth Lakes', -118.97, 37.65, 'left'], ['Bishop', -118.40, 37.36], ['Lone Pine', -118.06, 36.61], ['Fresno', -119.79, 36.74], ['Ridgecrest', -117.67, 35.62, 'left']].forEach(function (c) {
    var p = xy(c[1], c[2]), left = c[3] === 'left';
    el('rect', { x: p[0] - 2.5, y: p[1] - 2.5, width: 5, height: 5, 'class': 'map-city' }, svg);
    el('text', { x: p[0] + (left ? -9 : 9), y: p[1] + 5, 'text-anchor': left ? 'end' : 'start', 'class': 'map-label' }, svg, c[0]);
  });
  var dots = el('g', {}, svg);

  function inRegion(f) {
    var c = f.geometry.coordinates;
    var t = (c[1] - s.south) / (s.north - s.south);
    return c[0] >= s.ws + t * (s.wn - s.ws);
  }
  function tidy(place) {
    return (place || 'Location pending').replace(/, CA$/, ', California').replace(/, NV$/, ', Nevada');
  }
  function show(features) {
    var quakes = features.filter(inRegion);
    if (!quakes.length) {
      summary.textContent = 'No earthquakes of magnitude ' + s.min + ' or above were recorded in the last ' + s.days + ' days.';
      return;
    }
    var top = quakes.reduce(function (a, b) { return b.properties.mag > a.properties.mag ? b : a; });
    summary.textContent = (quakes.length === 1 ? '1 earthquake' : quakes.length + ' earthquakes') +
      ' recorded. The largest was magnitude ' + top.properties.mag.toFixed(1) + ', ' + tidy(top.properties.place) + '.';

    var dotFor = {};
    quakes.slice().sort(function (a, b) { return b.properties.mag - a.properties.mag; }).forEach(function (f) {
      var c = f.geometry.coordinates, p = xy(c[0], c[1]);
      var d = el('circle', { cx: p[0], cy: p[1], r: Math.max(3, Math.pow(1.75, f.properties.mag) * 1.25), 'class': 'map-quake' }, dots);
      el('title', {}, d, 'Magnitude ' + f.properties.mag.toFixed(1) + ', ' + tidy(f.properties.place));
      dotFor[f.id] = d;
    });
    var fmt = new Intl.DateTimeFormat('en-US', { month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit', timeZone: 'America/Los_Angeles', timeZoneName: 'short' });
    quakes.slice(0, s.list).forEach(function (f) {
      var li = document.createElement('li'), a = document.createElement('a');
      a.href = 'https://earthquake.usgs.gov/earthquakes/eventpage/' + encodeURIComponent(f.id);
      [['quake-mag', f.properties.mag.toFixed(1)], ['quake-place', tidy(f.properties.place)], ['quake-time', fmt.format(new Date(f.properties.time))]].forEach(function (x) {
        var sp = document.createElement('span'); sp.className = x[0]; sp.textContent = x[1]; a.appendChild(sp);
      });
      ['mouseenter', 'focus'].forEach(function (e) { a.addEventListener(e, function () { dotFor[f.id].classList.add('on'); }); });
      ['mouseleave', 'blur'].forEach(function (e) { a.addEventListener(e, function () { dotFor[f.id].classList.remove('on'); }); });
      li.appendChild(a); list.appendChild(li);
    });
  }

  var start = new Date(Date.now() - s.days * 864e5).toISOString().slice(0, 19);
  fetch('https://earthquake.usgs.gov/fdsnws/event/1/query?format=geojson&eventtype=earthquake&orderby=time&limit=500' +
    '&minmagnitude=' + s.min + '&starttime=' + start +
    '&minlatitude=' + s.south + '&maxlatitude=' + s.north + '&minlongitude=' + s.west + '&maxlongitude=' + s.east)
    .then(function (r) { if (!r.ok) throw new Error(r.status); return r.json(); })
    .then(function (d) { show(d.features); })
    .catch(function () { summary.textContent = 'The latest data could not be loaded. See the USGS map, linked below, for current activity.'; });
})();
