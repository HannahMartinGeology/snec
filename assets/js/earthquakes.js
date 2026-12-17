/* Earthquake maps and lists, with live data from the USGS catalog. Settings live in _config.yml. */
(function () {
  var NS = 'http://www.w3.org/2000/svg';
  var API = 'https://earthquake.usgs.gov/fdsnws/event/1/query?format=geojson&eventtype=earthquake&orderby=time';
  var PAGE = 'https://earthquake.usgs.gov/earthquakes/eventpage/';

  function el(name, attrs, parent, text) {
    var n = document.createElementNS(NS, name);
    for (var a in attrs) n.setAttribute(a, attrs[a]);
    if (text) n.textContent = text;
    parent.appendChild(n);
    return n;
  }

  // Draws the empty map and returns a way to place earthquakes on it.
  function drawMap(s, holder, label) {
    // Map: a simple projection that keeps shapes true at this latitude.
    var H = 720, k = H / (s.north - s.south);
    var cos = Math.cos((s.north + s.south) / 2 * Math.PI / 180);
    var W = (s.east - s.west) * k * cos;
    function xy(lon, lat) { return [(lon - s.west) * k * cos, (s.north - lat) * k]; }
    var svg = el('svg', { viewBox: '0 0 ' + W.toFixed(0) + ' ' + H, role: 'img', 'aria-label': label }, holder);

    // California and Nevada boundary
    var border = [[-120, 42], [-120, 39], [-114.63, 35]].map(function (p) { return xy(p[0], p[1]).join(','); }).join(' ');
    el('polyline', { points: border, 'class': 'map-border' }, svg);
    [['California', -120.95, 38.35], ['Nevada', -119.1, 40.12]].forEach(function (t) {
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
    return { xy: xy, dots: el('g', {}, svg) };
  }

  function inRegion(s, f) {
    var c = f.geometry.coordinates;
    var t = (c[1] - s.south) / (s.north - s.south);
    return c[0] >= s.ws + t * (s.wn - s.ws);
  }
  function tidy(place) {
    return (place || 'Location pending')
      .replace(/^(The )?\d{4} /, '').replace(/ Earthquake Sequence$/, ', California').replace(/ Earthquake$/, '')
      .replace(/Californiaa$/, 'California').replace(/, CA$/, ', California').replace(/, NV$/, ', Nevada')
      .replace(/^(\d+)km /, '$1 km ');
  }
  // Adds one circle per earthquake, largest first so that small ones stay visible.
  function plot(map, quakes, radius) {
    var dotFor = {};
    quakes.slice().sort(function (a, b) { return b.properties.mag - a.properties.mag; }).forEach(function (f) {
      var c = f.geometry.coordinates, p = map.xy(c[0], c[1]);
      var d = el('circle', { cx: p[0], cy: p[1], r: radius(f.properties.mag), 'class': 'map-quake' }, map.dots);
      el('title', {}, d, new Date(f.properties.time).getUTCFullYear() + ', magnitude ' + f.properties.mag.toFixed(1) + ', ' + tidy(f.properties.place));
      dotFor[f.id] = d;
    });
    return dotFor;
  }
  function settings(node) {
    var s = {};
    Object.keys(node.dataset).forEach(function (k) { s[k] = Number(node.dataset[k]); });
    return s;
  }
  function getQuakes(s, start) {
    return fetch(API + '&limit=2000&minmagnitude=' + s.min + '&starttime=' + start +
      '&minlatitude=' + s.south + '&maxlatitude=' + s.north + '&minlongitude=' + s.west + '&maxlongitude=' + s.east)
      .then(function (r) { if (!r.ok) throw new Error(r.status); return r.json(); })
      .then(function (d) { return d.features.filter(function (f) { return inRegion(s, f); }); });
  }
  function linkHover(node, dot) {
    ['mouseenter', 'focus'].forEach(function (e) { node.addEventListener(e, function () { dot.classList.add('on'); }); });
    ['mouseleave', 'blur'].forEach(function (e) { node.addEventListener(e, function () { dot.classList.remove('on'); }); });
  }

  // Home page: recent earthquakes
  var recent = document.getElementById('quakes');
  if (recent) (function (root) {
    var s = settings(root), summary = root.querySelector('.quakes-summary'), list = root.querySelector('.quake-list');
    var map = drawMap(s, root.querySelector('.quake-map'), 'Map of recent earthquakes along the Sierra Nevada. The same events are listed beside it.');
    getQuakes(s, new Date(Date.now() - s.days * 864e5).toISOString().slice(0, 19)).then(function (quakes) {
      if (!quakes.length) {
        summary.textContent = 'No earthquakes of magnitude ' + s.min + ' or above were recorded in the last ' + s.days + ' days.';
        return;
      }
      var top = quakes.reduce(function (a, b) { return b.properties.mag > a.properties.mag ? b : a; });
      summary.textContent = (quakes.length === 1 ? '1 earthquake' : quakes.length + ' earthquakes') +
        ' recorded. The largest was magnitude ' + top.properties.mag.toFixed(1) + ', ' + tidy(top.properties.place) + '.';
      var dotFor = plot(map, quakes, function (m) { return Math.max(3, Math.pow(1.75, m) * 1.25); });
      var fmt = new Intl.DateTimeFormat('en-US', { month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit', timeZone: 'America/Los_Angeles', timeZoneName: 'short' });
      quakes.slice(0, s.list).forEach(function (f) {
        var li = document.createElement('li'), a = document.createElement('a');
        a.href = PAGE + encodeURIComponent(f.id);
        [['quake-mag', f.properties.mag.toFixed(1)], ['quake-place', tidy(f.properties.place)], ['quake-time', fmt.format(new Date(f.properties.time))]].forEach(function (x) {
          var sp = document.createElement('span'); sp.className = x[0]; sp.textContent = x[1]; a.appendChild(sp);
        });
        linkHover(a, dotFor[f.id]);
        li.appendChild(a); list.appendChild(li);
      });
    }).catch(function () { summary.textContent = 'The latest data could not be loaded. See the USGS map, linked below, for current activity.'; });
  })(recent);

  // About page: every large earthquake on record
  var past = document.getElementById('past-quakes');
  if (past) (function (root) {
    var s = settings(root), holder = root.querySelector('.quake-map'), body = root.querySelector('tbody'), note = root.querySelector('.past-count');
    getQuakes(s, s.since + '-01-01').then(function (quakes) {
      if (!quakes.length) throw new Error('empty');
      var map = drawMap(s, holder, 'Map of earthquakes of magnitude ' + s.min + ' and greater since ' + s.since + '. The same events are listed beside it.');
      var radius = function (m) { return 4.2 * Math.pow(1.9, m - 5.3); };
      var dotFor = plot(map, quakes, radius);
      quakes.filter(function (f) { return f.properties.mag >= 7; }).forEach(function (f) {
        var p = map.xy(f.geometry.coordinates[0], f.geometry.coordinates[1]);
        el('text', { x: p[0], y: p[1] - radius(f.properties.mag) - 5, 'text-anchor': 'middle', 'class': 'map-year' }, map.dots, String(new Date(f.properties.time).getUTCFullYear()));
      });
      var fmt = new Intl.DateTimeFormat('en-US', { year: 'numeric', month: 'short', day: 'numeric', timeZone: 'UTC' });
      body.textContent = '';
      quakes.forEach(function (f) {
        var tr = document.createElement('tr'), td = [0, 1, 2].map(function () { return tr.appendChild(document.createElement('td')); });
        var a = document.createElement('a');
        a.href = PAGE + encodeURIComponent(f.id); a.textContent = tidy(f.properties.place);
        td[0].textContent = fmt.format(new Date(f.properties.time));
        td[1].appendChild(a);
        td[2].textContent = f.properties.mag.toFixed(1); td[2].className = 'num';
        linkHover(tr, dotFor[f.id]); linkHover(a, dotFor[f.id]);
        body.appendChild(tr);
      });
      note.textContent = quakes.length + ' earthquakes of magnitude ' + s.min + ' and greater since ' + s.since;
      root.classList.add('loaded');
    }).catch(function () { /* The short list already on the page stays in place. */ });
  })(past);
})();
