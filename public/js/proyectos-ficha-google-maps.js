(function () {

  const BRAND_COLOR = '#ED7833';
  const LABEL_COLOR = '#FFFFFF';

  function buildNumberedMarkerIcon(google, number) {
    const svg = [
      '<svg xmlns="http://www.w3.org/2000/svg" width="36" height="36" viewBox="0 0 36 36">',
        '<circle cx="18" cy="18" r="15" fill="' + BRAND_COLOR + '" stroke="#FFFFFF" stroke-width="2"/>',
        '<text x="18" y="18" text-anchor="middle" dominant-baseline="central" ',
              'font-family="Arial, Helvetica, sans-serif" font-size="15" font-weight="700" fill="' + LABEL_COLOR + '">',
          number,
        '</text>',
      '</svg>'
    ].join('');

    return {
      url: 'data:image/svg+xml;charset=UTF-8,' + encodeURIComponent(svg),
      scaledSize: new google.maps.Size(36, 36),
      anchor: new google.maps.Point(18, 18),
    };
  }

  function buildMainMarkerIcon(google) {
    const svg = [
      '<svg xmlns="http://www.w3.org/2000/svg" width="40" height="52" viewBox="0 0 40 52">',
        '<path d="M20 1C10.06 1 2 9.06 2 19c0 13.5 18 32 18 32s18-18.5 18-32C38 9.06 29.94 1 20 1z" ',
              'fill="' + BRAND_COLOR + '" stroke="#FFFFFF" stroke-width="2"/>',
        '<circle cx="20" cy="19" r="6" fill="#FFFFFF"/>',
      '</svg>'
    ].join('');

    return {
      url: 'data:image/svg+xml;charset=UTF-8,' + encodeURIComponent(svg),
      scaledSize: new google.maps.Size(40, 52),
      anchor: new google.maps.Point(20, 52),
    };
  }

  function initProyectosFichaGoogleMap() {
    const section = document.getElementById('proyectos-ficha-google-map');
    const canvas = document.getElementById('proyectos-ficha-google-map-canvas');
    if (!section || !canvas || !window.google || !window.google.maps) return;

    let data;
    try {
      data = JSON.parse(section.getAttribute('data-map'));
    } catch (e) {
      return;
    }
    if (!data || !data.center) return;

    const google = window.google;
    const center = { lat: parseFloat(data.center.lat), lng: parseFloat(data.center.lng) };

    const map = new google.maps.Map(canvas, {
      center: center,
      zoom: 15,
      mapTypeControl: false,
      streetViewControl: false,
      fullscreenControl: true,
      zoomControl: true,
      clickableIcons: false,
    });

    const bounds = new google.maps.LatLngBounds();
    const infoWindow = new google.maps.InfoWindow();

    new google.maps.Marker({
      position: center,
      map: map,
      icon: buildMainMarkerIcon(google),
      title: data.name || '',
      zIndex: 9999,
    });
    bounds.extend(center);

    let counter = 1;
    (data.categories || []).forEach(function (cat) {
      (cat.locations || []).forEach(function (loc) {
        const position = { lat: parseFloat(loc.lat), lng: parseFloat(loc.lng) };
        const marker = new google.maps.Marker({
          position: position,
          map: map,
          icon: buildNumberedMarkerIcon(google, counter),
          title: loc.name,
        });
        marker.addListener('click', function () {
          infoWindow.setContent(
            '<div class="google-map-infowindow">' +
              '<strong>' + counter + '. ' + loc.name + '</strong>' +
              '<br><span>' + cat.name + '</span>' +
            '</div>'
          );
          infoWindow.open(map, marker);
        });
        bounds.extend(position);
        counter++;
      });
    });

    if (!bounds.isEmpty()) {
      map.fitBounds(bounds, 40);
    }
  }

  window.initProyectosFichaGoogleMap = initProyectosFichaGoogleMap;
})();
