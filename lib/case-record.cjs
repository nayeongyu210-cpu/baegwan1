'use strict';

const { observation, prevention } = require('./case-guidance.cjs');
const esc = value => String(value ?? '').replace(/[&<>"']/g, c => ({
  '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
})[c]);
const won = new Intl.NumberFormat('ko-KR');
const recorded = n => Number.isSafeInteger(n) && n >= 0;

// Never infer a photo's phase from the file name, order or the work summary.
function photos(p) {
  const staged = [[p.beforeImage, '작업 전'], [p.afterImage, '작업 후']].filter(([src]) => src?.trim());
  if (staged.length === 2 && staged[0][0] !== staged[1][0]) return staged;
  if (staged.length === 2) staged.length = 0;
  const fallback = p.image || p.beforeImage;
  if (fallback && fallback !== staged[0]?.[0]) staged.push([fallback, '현장 사진 · 작업 전후 구분 기록 없음']);
  return staged;
}

function images(p) {
  return photos(p).map(([src]) => src);
}

function facts(p, compact) {
  const rows = [];
  function add(label, value, result) {
    const extra = result ? `<span class="case-result">작업 결과 · ${esc(result)}</span>` : '';
    rows.push(`<div><dt>${esc(label)}</dt><dd>${esc(value || '미기록')}${extra}</dd></div>`);
  }
  if (compact) add('작업 전후 사진', photos(p).map(([,label]) => label).join(' · '));
  add('동네와 건물 유형', [p.fullRegion || p.shortLoc || '지역 미특정', p.building].filter(Boolean).join(' · '));
  const observed = p.symptom?.trim() ? '' : observation(p);
  add('고객이 문의한 증상', observed ? '현장 기록상 ' + observed : p.symptom?.trim());
  const blockage = ['toilet', 'drain', 'sink', 'jetting'].includes(p.service);
  const issue = p.cause === '설거지 시 배수구 꿀렁거림과 하부장 악취·역류 동반' && p.action?.includes('기름 덩어리')
    ? '배관에서 제거한 기름 덩어리' : p.cause;
  add(blockage && !issue?.includes('상태 점검') ? '실제 막힘 원인' : '원인과 점검 내용', issue);
  const equipment = Array.isArray(p.equipment) ? p.equipment.join(' · ') : p.equipment;
  add('사용 장비와 해결 과정', [equipment, p.action].filter(Boolean).join(' · '), p.result);
  add('작업 시간', recorded(p.durationMinutes) ? p.durationMinutes + '분' : '');
  add('실제 결제 금액', recorded(p.paidAmountKRW) ? won.format(p.paidAmountKRW) + '원' : '');
  add('재발 방지 방법', prevention(p));
  return `<dl class="case-facts${compact ? ' case-facts-compact' : ''}">${rows.join('')}</dl>`;
}

function compact(p) {
  return facts(p, true);
}

function details(p) {
  const date = p.workDate ? `<div class="case-date">작업일 <time datetime="${esc(p.workDate)}">${esc(p.workDate.replaceAll('-', '.'))}</time></div>` : '';
  const pictures = photos(p);
  const figures = pictures.map(([src, label]) => {
    const alt = [p.fullRegion, p.building, p.cause, label.split(' · ')[0]].filter(Boolean).join(' ');
    return `<figure><img src="${esc(src)}" alt="${esc(alt)}" decoding="async"><figcaption>${esc(label)}</figcaption></figure>`;
  }).join('');
  return `<section class="content-section case-record"><h2>작업 전후 사진</h2>${date}<div class="case-photos${pictures.length > 1 ? ' case-photos-pair' : ''}">${figures || '미기록'}</div></section><section class="content-section case-record"><h2>현장 작업 기록</h2>${facts(p, false)}</section>`;
}

module.exports = { details, compact, images };
