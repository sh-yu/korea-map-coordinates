import {readMap, formats} from './coordinates.mjs';

const byId = id => document.getElementById(id);
let points = [];

function render() {
  const point = points[Number(byId('source').value)];
  const values = formats(point);
  byId('dd').textContent = values.dd;
  byId('dms').textContent = values.dms;
  byId('feedback').textContent = '';
}

function show(next, emptyMessage) {
  points = next;
  const found = points.length > 0;
  byId('result').hidden = !found;
  byId('feedback').textContent = '';
  byId('source').replaceChildren(...points.map((point,i) => new Option(point.label, String(i))));
  byId('message').textContent = found ? '위도, 경도 순서입니다.' : emptyMessage;
  byId('manual').open = !found;
  if (found) render();
}

function load(url) {
  show(readMap(url), '주소에 좌표가 없습니다. 단축 링크는 먼저 브라우저에서 여세요. 어스에서는 전체 보기 링크 또는 장소표시 KML을 사용할 수 있습니다.');
}

byId('kml').addEventListener('change', async event => {
  const file = event.target.files[0];
  if (!file) return;
  try {
    const doc = new DOMParser().parseFromString(await file.text(), 'application/xml');
    if (doc.querySelector('parsererror')) throw new Error('Invalid XML');
    const places = [];
    for (const mark of doc.getElementsByTagNameNS('*', 'Placemark')) {
      const name = Array.from(mark.children).find(el => el.localName === 'name')?.textContent.trim();
      for (const point of mark.getElementsByTagNameNS('*', 'Point')) {
        const coords = point.getElementsByTagNameNS('*', 'coordinates')[0]?.textContent.trim().split(',');
        if (!coords || coords.length < 2 || !coords[0].trim() || !coords[1].trim()) continue;
        const lon = Number(coords[0]), lat = Number(coords[1]);
        if (Math.abs(lat) <= 90 && Math.abs(lon) <= 180) {
          places.push({label: name || '장소표시 ' + (places.length + 1), lat, lon});
        }
      }
    }
    show(places, '이 KML 파일에 읽을 수 있는 점 장소표시가 없습니다.');
  } catch {
    show([], 'KML 파일을 읽을 수 없습니다. .kml 형식으로 다시 내보내 주세요.');
  }
});

byId('source').addEventListener('change', render);
document.querySelector('form').addEventListener('submit', event => {
  event.preventDefault();
  load(byId('link').value.trim());
});
for (const button of document.querySelectorAll('[data-copy]')) {
  button.addEventListener('click', async () => {
    try {
      await navigator.clipboard.writeText(byId(button.dataset.copy).textContent);
      byId('feedback').textContent = button.dataset.copy.toUpperCase() + ' 좌표를 복사했습니다.';
    } catch {
      byId('feedback').textContent = '좌표를 선택한 뒤 직접 복사해 주세요.';
    }
  });
}
try {
  const [tab] = await chrome.tabs.query({active: true, currentWindow: true});
  load(tab?.url);
} catch {
  load('');
}
