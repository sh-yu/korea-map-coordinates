import { test } from 'node:test';
import assert from 'node:assert/strict';
import {readMap, formats} from '../extension/coordinates.mjs';

const urls = [
  ['서울 장소와 화면 중심', 'https://www.google.co.kr/maps/place/서울/@37.56,126.97,16z/data=!3d37.5665!4d126.9780', [[37.5665,126.978],[37.56,126.97]]],
  ['제주 어스 보기', 'https://earth.google.com/web/@33.3617,126.5292,1400a,4000d,35y,0h,40t,0r', [[33.3617,126.5292]]],
  ['독도 검색', 'https://www.google.com/maps/search/?api=1&query=37.2411%2C131.8642', [[37.2411,131.8642]]],
  ['지도 중심 매개변수', 'https://maps.google.com/?ll=33,126', [[33,126]]],
  ['경로의 지점 혼동 방지', 'https://www.google.com/maps/dir/A/B/@35,128,12z/data=!3d36!4d128!3d37!4d129', [[35,128]]],
  ['장소 ID 우선', 'https://www.google.com/maps/search/?query=35,129&query_place_id=X', []],
  ['범위 초과', 'https://earth.google.com/web/@91,127,1a', []],
  ['다른 서비스', 'https://www.google.com/search?q=37,127', []],
  ['잘못된 주소', 'https://www.google.com/maps/%', []],
  ['단축 주소', 'https://maps.app.goo.gl/example', []],
  ['유사 도메인', 'https://earth.google.com.example.org/web/@37,127', []],
];
for (const [name,url,expected] of urls) {
  test(name, () => assert.deepEqual(readMap(url).map(p => [p.lat,p.lon]),expected));
}
test('DMS 반올림 올림과 반구', () => {
  assert.equal(formats({lat:-12.99999999,lon:-179.99999999}).dms,'13°00′00.00″S 180°00′00.00″W');
});
test('서울 DD와 DMS', () => {
  assert.deepEqual(formats({lat:37.5665,lon:126.978}),{dd:'37.5665000, 126.9780000',dms:'37°33′59.40″N 126°58′40.80″E'});
});
