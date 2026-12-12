const number = String.raw`[+-]?(?:\d+(?:\.\d*)?|\.\d+)`;
const pair = new RegExp(`^\\s*(${number})\\s*,\\s*(${number})\\s*$`);
const view = new RegExp(`/@(${number}),(${number})(?=[,/]|$)`);
const placeData = new RegExp(`!3d(${number})!4d(${number})(?=[!/]|$)`, 'g');

export function readMap(input) {
  let url, path;
  try {
    url = new URL(input);
    path = decodeURIComponent(url.pathname);
  } catch {
    return [];
  }
  if (url.protocol !== 'https:') return [];
  const earth = url.hostname === 'earth.google.com' && /^\/web(?:\/|$)/.test(path);
  const mapsHost = /^(?:(?:www|maps)\.)?google\.(?:com|co\.kr)$/.test(url.hostname);
  const maps = mapsHost && (/^\/maps(?:\/|$)/.test(path) || (url.hostname.startsWith('maps.') && path === '/'));
  if (!earth && !maps) return [];

  const results = [];
  function add(label, match) {
    if (!match) return;
    const lat = Number(match[1]), lon = Number(match[2]);
    if (Math.abs(lat) <= 90 && Math.abs(lon) <= 180) results.push({ label, lat, lon });
  }

  if (maps) {
    // A route can contain several coordinate pairs. Only label unambiguous place URLs.
    if (path.startsWith('/maps/place/')) {
      const places = Array.from(path.matchAll(placeData));
      if (places.length === 1) add('장소 좌표', places[0]);
    }
    const query = url.searchParams.get('query') ?? url.searchParams.get('q');
    if (!url.searchParams.has('query_place_id')) add('검색 좌표', pair.exec(query ?? ''));
    const search = path.match(/^\/maps\/(?:place|search)\/([^/]+)/);
    if (search && !results.length) add('검색 좌표', pair.exec(search[1].replace(/\+/g, ' ')));
    add('URL에 지정된 지도 중심', pair.exec(url.searchParams.get('center') ?? url.searchParams.get('ll') ?? ''));
  }
  add(earth ? '어스 보기 중심' : '지도 보기 중심', view.exec(path));
  return results;
}

export function formats({lat, lon}) {
  function angle(value, positive, negative) {
    const hundredths = Math.round(Math.abs(value) * 360000);
    const degrees = Math.floor(hundredths / 360000);
    const minutes = Math.floor(hundredths / 6000) % 60;
    const seconds = ((hundredths % 6000) / 100).toFixed(2).padStart(5, '0');
    return `${degrees}°${String(minutes).padStart(2, '0')}′${seconds}″${value < 0 ? negative : positive}`;
  }
  return {dd: `${lat.toFixed(7)}, ${lon.toFixed(7)}`, dms: `${angle(lat,'N','S')} ${angle(lon,'E','W')}`};
}
