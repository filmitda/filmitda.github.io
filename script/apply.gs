/**
 * 필름잇다 입부원서와 영화 신청 받기
 *
 * 홈페이지에서 낸 것을 구글 드라이브에 정리합니다.
 *   필름잇다 입부원서 / 입부원서 명단 (시트, 한 사람에 한 줄)
 *   필름잇다 입부원서 / 2027-03-05 홍길동 1학년 3반 5번 / 출력용 PDF, 원서 문서, 올린 파일
 *   필름잇다 영화 신청 / 영화 신청 명단 (시트), 신청서 PDF
 *
 * 폴더와 시트는 없으면 저절로 만들고, 옮기거나 이름을 바꿔도 계속 그곳에 저장합니다.
 * 열고 닫는 것은 각 시트의 "설정" 탭에서 합니다.
 * 고친 뒤에는 배포 > 배포 관리 > 연필 > 버전 "새 버전" > 배포. "새 배포"를 만들면 주소가 바뀝니다.
 */
const VERSION = 2;
const ROOT_NAME = '필름잇다 입부원서';
const LIST_NAME = '입부원서 명단';
const MOVIE_ROOT_NAME = '필름잇다 영화 신청';
const MOVIE_LIST_NAME = '영화 신청 명단';
const DAYS = ['월', '화', '수', '목', '금'];
const PARTS = ['연출', '촬영', '조명', '음향', '편집'];
const RATES = ['전체 관람가', '12세 이상 관람가', '15세 이상 관람가'];
const STATES = ['새 원서', '면접 예정', '합류', '보류'];
const MOVIE_STATES = ['새 신청', '확정', '보류'];
const DAY_LIMIT = 100;                 // 하루에 받는 수 (원서와 영화 신청 따로)
const FILE_LIMIT = 10 * 1024 * 1024;   // 한 사람이 보내는 파일을 모두 더한 크기
const FILE_TYPES = ['jpg', 'jpeg', 'png', 'heic', 'webp', 'gif', 'pdf', 'docx', 'pptx', 'hwp', 'hwpx', 'txt', 'mp4', 'mov'];
const HEAD = ['받은 시각', '상태', '이름', '학년', '반', '번호', '연락처', '이메일', '집주소', '오고 싶은 이유',
  '1순위', '1순위 이유', '2순위', '해 본 것', '해 본 것 설명', '좋아하는 작품', '좋아하는 이유', '만들어 보고 싶은 것',
  '월', '화', '수', '목', '금', '겹치는 일정', '작품 링크', '올린 파일', '원서 폴더', '접수 번호'];
const MOVIE_HEAD = ['받은 시각', '상태', '이름', '학년', '날짜', '시간', '영화', '감독', '연도', '구분', '고른 이유',
  '볼 포인트 1', '볼 포인트 2', '볼 포인트 3', '상영 시간(분)', '관람 등급', '신청서', '접수 번호'];

const props_ = () => PropertiesService.getScriptProperties();

/** 폴더와 시트를 만들고 주소를 알려 줍니다. 여러 번 실행해도 새로 만들지 않습니다. */
function setup() {
  const list = applyList_(), movie = movieList_(), P = props_();
  const root = DriveApp.getFolderById(P.getProperty('ROOT'));
  Logger.log('입부원서 폴더: ' + root.getUrl());
  Logger.log('입부원서 명단: ' + list.getParent().getUrl());
  Logger.log('영화 신청 폴더: ' + DriveApp.getFolderById(P.getProperty('MOVIE_ROOT')).getUrl());
  Logger.log('영화 신청 명단: ' + movie.getParent().getUrl());
  if (shared_(root)) Logger.log('주의: 입부원서 폴더나 그 위의 폴더가 링크로 공유되어 있어 원서를 받지 않습니다. 일반 액세스를 "제한됨"으로 바꿔 주세요.');
}

/** 홈페이지가 지금 받는 중인지, 확정된 영화가 있는지 물어볼 때 */
function doGet(e) {
  try {
    if (e && e.parameter && e.parameter.q === 'movies') return json_({ movies: movies_() });
    const s = state_();
    s.v = VERSION; s.movie = movieState_();
    return json_(s);
  } catch (x) { console.error(x); return json_({ v: VERSION, open: false, msg: '원서 접수를 준비하고 있습니다.', movie: { open: false, msg: '신청 받기를 준비하고 있습니다.' } }); }
}

/** 원서나 영화 신청이 들어올 때 */
function doPost(e) {
  let d;
  try { d = JSON.parse(e.postData.contents); } catch (x) { return json_({ ok: false, msg: '내용을 읽지 못했습니다. 다시 내 주세요.' }); }
  if (d.site) return json_({ ok: true });   // 사람에게는 안 보이는 칸. 채워져 있으면 자동 프로그램입니다

  const lock = LockService.getScriptLock();
  if (!lock.tryLock(30000)) return json_({ ok: false, msg: '지금 신청이 몰리고 있습니다. 잠시 뒤 다시 내 주세요.' });
  try { return json_(d.kind === 'movie' ? takeMovie_(d) : takeApply_(d)); }
  catch (x) { console.error(x); return json_({ ok: false, msg: '저장하지 못했습니다. 잠시 뒤 다시 내 주세요.' }); }
  finally { lock.releaseLock(); }
}

function takeApply_(d) {
  const s = state_();
  if (!s.open) return { ok: false, msg: s.msg };
  const a = clean_(d), wrong = check_(a);
  if (wrong) return { ok: false, msg: wrong };
  const list = applyList_();
  if (again_(list, a.id)) return { ok: true };
  const now = new Date(), day = Utilities.formatDate(now, 'Asia/Seoul', 'yyyy-MM-dd');
  if (!count_('COUNT', day)) return { ok: false, msg: '오늘 받을 수 있는 원서가 다 찼습니다. 내일 다시 내 주세요.' };

  const who = `${a.name} ${a.grade}학년` + (a.cls ? ` ${a.cls}반` : '') + (a.no ? ` ${a.no}번` : '');
  const folder = DriveApp.getFolderById(props_().getProperty('ROOT')).createFolder(`${day} ${who}`);

  // 답을 먼저 시트에 남깁니다. 문서나 파일에서 문제가 생겨도 원서는 남습니다
  const put = append_(list, {
    '받은 시각': now, '상태': STATES[0], '이름': a.name, '학년': a.grade, '반': a.cls, '번호': a.no, '연락처': a.tel, '이메일': a.mail, '집주소': a.addr,
    '오고 싶은 이유': a.why, '1순위': a.p1, '1순위 이유': a.p1why, '2순위': a.p2, '해 본 것': a.done.join(', '), '해 본 것 설명': a.doneText,
    '좋아하는 작품': a.fav, '좋아하는 이유': a.favWhy, '만들어 보고 싶은 것': a.make,
    '월': a.days['월'], '화': a.days['화'], '수': a.days['수'], '목': a.days['목'], '금': a.days['금'],
    '겹치는 일정': a.busy, '작품 링크': a.links, '원서 폴더': folder.getUrl(), '접수 번호': a.id });

  const files = files_(folder, a.files);
  let docOk = true;
  try { doc_(folder, who, day, a, files.saved); } catch (x) { docOk = false; console.error(x); }
  put('올린 파일', files.saved.concat(files.lost.map(n => n + ' (저장 못 함)'), docOk ? [] : ['원서 문서를 만들지 못함. 답은 이 줄에 있음']).join('\n'));
  return { ok: true, lost: files.lost };
}

function takeMovie_(d) {
  const s = movieState_();
  if (!s.open) return { ok: false, msg: s.msg };
  const m = {
    id: one_(d.id, 40), name: one_(d.name, 20), grade: num_(d.grade), title: one_(d.title, 80), director: one_(d.director, 60), year: one_(d.year, 6).replace(/\D/g, '').slice(0, 4),
    len: one_(d.len, 6).replace(/\D/g, '').slice(0, 3), rate: one_(d.rate, 20), type: one_(d.type, 20), why: str_(d.why, 1000), p1: one_(d.p1, 200), p2: one_(d.p2, 200), p3: one_(d.p3, 200)
  };
  if (!m.id || !m.name || !/^[1-3]$/.test(m.grade)) return { ok: false, msg: '이름과 학년을 확인해 주세요.' };
  if (!m.title || RATES.indexOf(m.rate) < 0) return { ok: false, msg: '영화 제목과 관람 등급을 확인해 주세요.' };
  if (!m.why || !m.p1) return { ok: false, msg: '고른 이유와 볼 포인트를 확인해 주세요.' };
  const list = movieList_();
  if (again_(list, m.id)) return { ok: true };
  const now = new Date();
  if (!count_('COUNT_MOVIE', Utilities.formatDate(now, 'Asia/Seoul', 'yyyy-MM-dd'))) return { ok: false, msg: '오늘 받을 수 있는 신청이 다 찼습니다. 내일 다시 내 주세요.' };
  const put = append_(list, {
    '받은 시각': now, '상태': MOVIE_STATES[0], '이름': m.name, '학년': m.grade, '영화': m.title, '감독': m.director, '연도': m.year, '구분': m.type, '고른 이유': m.why,
    '볼 포인트 1': m.p1, '볼 포인트 2': m.p2, '볼 포인트 3': m.p3, '상영 시간(분)': m.len, '관람 등급': m.rate, '접수 번호': m.id });
  // 신청서 PDF 한 장. 없어도 신청은 남습니다
  const f = files_(DriveApp.getFolderById(props_().getProperty('MOVIE_ROOT')), (Array.isArray(d.files) ? d.files : []).slice(0, 1));
  put('신청서', f.saved[0] || '');
  return { ok: true };
}

/** 상태가 "확정"이고 날짜가 있는 영화만 홈페이지에 보냅니다. 신청한 사람은 보내지 않습니다 */
function movies_() {
  const id = props_().getProperty('MOVIE');
  if (!id) return [];
  const ss = SpreadsheetApp.openById(id), v = ss.getSheetByName('명단').getDataRange().getValues(), h = v.shift();
  const day = x => x instanceof Date ? Utilities.formatDate(x, ss.getSpreadsheetTimeZone(), 'yyyy-MM-dd') : String(x).trim();
  return v.map(r => { const g = k => String(r[h.indexOf(k)] == null ? '' : r[h.indexOf(k)]).trim();
    return { ok: g('상태') === '확정', date: day(r[h.indexOf('날짜')]), time: g('시간'), title: g('영화'), director: g('감독'), year: g('연도'), kind: g('구분'), why: g('고른 이유'), p1: g('볼 포인트 1'), p2: g('볼 포인트 2'), p3: g('볼 포인트 3') }; })
    .filter(m => m.ok && m.date && m.title).map(m => { delete m.ok; return m; });
}

// ───── 시트와 폴더

function make_(rootKey, listKey, rootName, listName, head, states, open, shut) {
  const root = DriveApp.createFolder(rootName), ss = SpreadsheetApp.create(listName);
  ss.setSpreadsheetTimeZone('Asia/Seoul');
  DriveApp.getFileById(ss.getId()).moveTo(root);
  const list = ss.getSheets()[0].setName('명단');
  list.getRange(1, 1, 1, head.length).setValues([head]).setFontWeight('bold').setBackground('#d3e2f6');
  list.setFrozenRows(1);
  list.setFrozenColumns(3);
  pick_(list.getRange(2, 2, 500, 1), states);
  const set = ss.insertSheet('설정');
  set.getRange(1, 1, 2, 2).setValues([['받기 (열림 또는 닫힘)', open], ['닫혀 있을 때 보여 줄 말', shut]]);
  pick_(set.getRange('B1'), ['열림', '닫힘']);
  set.setColumnWidth(1, 220).setColumnWidth(2, 420);
  props_().setProperty(rootKey, root.getId());
  props_().setProperty(listKey, ss.getId());
  return { list: list, set: set };
}
function pick_(range, items) { range.setDataValidation(SpreadsheetApp.newDataValidation().requireValueInList(items, true).build()); }

function applyList_() {
  const id = props_().getProperty('LIST');
  if (!id) return make_('ROOT', 'LIST', ROOT_NAME, LIST_NAME, HEAD, STATES, '닫힘', '지금은 모집 기간이 아닙니다.').list;
  const list = SpreadsheetApp.openById(id).getSheetByName('명단');
  // 예전에 만든 명단에는 집주소 칸이 없어 이메일 옆에 하나 끼워 넣습니다
  const h = head_(list);
  if (h.indexOf('집주소') < 0) { const at = h.indexOf('이메일') + 1; list.insertColumnAfter(at); list.getRange(1, at + 1).setValue('집주소'); }
  return list;
}

function movieList_() {
  const id = props_().getProperty('MOVIE');
  if (id) return SpreadsheetApp.openById(id).getSheetByName('명단');
  const m = make_('MOVIE_ROOT', 'MOVIE', MOVIE_ROOT_NAME, MOVIE_LIST_NAME, MOVIE_HEAD, MOVIE_STATES, '열림', '지금은 영화 신청을 받지 않습니다.');
  m.list.getRange(2, 5, 500, 1).setNumberFormat('yyyy-mm-dd');
  pick_(m.list.getRange(2, 6, 500, 1), ['수요일 6교시 뒤', '목요일 7교시 뒤']);
  m.set.getRange(4, 1, 1, 2).setValues([['홈페이지에 올리려면', '명단에서 날짜와 시간을 적고 상태를 "확정"으로 바꿉니다. 이름은 나가지 않습니다.']]);
  return m.list;
}

function head_(sheet) { return sheet.getRange(1, 1, 1, sheet.getLastColumn()).getValues()[0]; }

/** 첫 줄의 이름을 보고 칸을 찾아 넣습니다. 선생님이 칸을 옮기거나 더해도 됩니다 */
function append_(sheet, rec) {
  const h = head_(sheet), row = sheet.getLastRow() + 1;
  sheet.getRange(row, 1, 1, h.length).setValues([h.map(k => rec[k] instanceof Date ? rec[k] : text_(rec[k] == null ? '' : rec[k]))]);
  return (k, v) => { const c = h.indexOf(k) + 1; if (c) sheet.getRange(row, c).setValue(text_(v)); };
}

/** 같은 것이 두 번 오면(전송이 끊겨 다시 누른 경우) 한 번만 남깁니다 */
function again_(sheet, id) {
  const last = sheet.getLastRow(), c = head_(sheet).indexOf('접수 번호') + 1;
  return last > 1 && c > 0 && sheet.getRange(2, c, last - 1, 1).getValues().some(r => r[0] === id);
}

function count_(key, day) {
  const c = JSON.parse(props_().getProperty(key) || '{}'), n = c.day === day ? c.n : 0;
  if (n >= DAY_LIMIT) return false;
  props_().setProperty(key, JSON.stringify({ day: day, n: n + 1 }));
  return true;
}

function state_() {
  const id = props_().getProperty('LIST');
  if (!id) return { open: false, msg: '원서 접수를 준비하고 있습니다.' };
  const s = setting_(id, '지금은 모집 기간이 아닙니다.');
  // 원서에는 연락처와 집주소가 있습니다. 누구나 열 수 있는 폴더에는 받지 않습니다
  if (s.open && shared_(DriveApp.getFolderById(props_().getProperty('ROOT')))) return { open: false, msg: '원서 접수를 잠시 멈췄습니다. 선생님께 알려 주세요.' };
  return s;
}
function movieState_() {
  const id = props_().getProperty('MOVIE');
  return id ? setting_(id, '지금은 영화 신청을 받지 않습니다.') : { open: true, msg: '' };
}
function setting_(id, msg) {
  const v = SpreadsheetApp.openById(id).getSheetByName('설정').getRange(1, 2, 2, 1).getValues();
  return { open: String(v[0][0]).trim() === '열림', msg: String(v[1][0]).trim() || msg };
}

/** 이 폴더나 그 위의 폴더가 링크만 있으면 열리게 공유되어 있는지 (모든 사용자, 또는 학교 전체) */
function shared_(folder) {
  const A = DriveApp.Access, open = [A.ANYONE, A.ANYONE_WITH_LINK, A.DOMAIN, A.DOMAIN_WITH_LINK];
  try {
    for (let f = folder, i = 0; f && i < 10; i++) {
      if (open.indexOf(f.getSharingAccess()) >= 0) return true;
      const p = f.getParents();
      f = p.hasNext() ? p.next() : null;
    }
  } catch (x) { console.error(x); }
  return false;
}

// ───── 답 다듬기

function str_(v, n) { return String(v == null ? '' : v).replace(/\r/g, '').replace(/[\u0000-\u0009\u000b-\u001f]/g, ' ').trim().slice(0, n); }
function one_(v, n) { return str_(v, n).replace(/\n/g, ' '); }
function num_(v) { return one_(v, 4).replace(/\D/g, '').slice(0, 2); }

function clean_(d) {
  const s = str_, one = one_, num = num_;
  const days = d.days || {};
  return {
    id: one(d.id, 40), name: one(d.name, 20).replace(/[\/\\]/g, ' '), grade: num(d.grade), cls: num(d.cls), no: num(d.no), tel: one(d.tel, 20), mail: one(d.mail, 80), addr: one(d.addr, 120),
    why: s(d.why, 1000), p1: one(d.p1, 10), p1why: s(d.p1why, 1000), p2: one(d.p2, 10),
    done: (Array.isArray(d.done) ? d.done : []).slice(0, 10).map(x => one(x, 30)), doneText: s(d.doneText, 1000),
    fav: one(d.fav, 100), favWhy: s(d.favWhy, 1000), make: s(d.make, 1000),
    days: DAYS.reduce((o, k) => (o[k] = one(days[k], 20), o), {}), busy: s(d.busy, 500), links: s(d.links, 1000),
    files: (Array.isArray(d.files) ? d.files : []).slice(0, 3), agree: d.agree === true
  };
}

function check_(a) {
  if (!a.name || !/^[1-3]$/.test(a.grade)) return '이름과 학년을 확인해 주세요.';
  if (a.tel.replace(/\D/g, '').length < 9) return '연락처를 확인해 주세요.';
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(a.mail)) return '이메일을 확인해 주세요.';
  if (!a.addr) return '집주소를 확인해 주세요.';
  if (!a.why || !a.p1why || PARTS.indexOf(a.p1) < 0) return '오고 싶은 이유와 하고 싶은 파트를 확인해 주세요.';
  if (!a.done.length) return '해 본 것이 있는지 골라 주세요.';
  if (!a.fav || !a.favWhy || !a.make) return '좋아하는 작품과 만들어 보고 싶은 것을 확인해 주세요.';
  if (DAYS.some(k => !a.days[k])) return '요일마다 올 수 있는지 골라 주세요.';
  if (!a.id || !a.agree) return '개인정보 수집에 동의해야 낼 수 있습니다.';
  return '';
}

function files_(folder, arr) {
  const saved = [], lost = [];
  let sum = 0;
  arr.forEach(f => {
    const name = String((f && f.name) || '').replace(/[\/\\\u0000-\u001f]/g, ' ').slice(-80) || '이름 없는 파일';
    try {
      if (FILE_TYPES.indexOf(name.split('.').pop().toLowerCase()) < 0) throw new Error('받지 않는 형식: ' + name);
      const bytes = Utilities.base64Decode(f.data);
      sum += bytes.length;
      if (sum > FILE_LIMIT) throw new Error('너무 큰 파일: ' + name);
      folder.createFile(Utilities.newBlob(bytes, f.type || 'application/octet-stream', name));
      saved.push(name);
    } catch (x) { console.error(x); lost.push(name); }
  });
  return { saved: saved, lost: lost };
}

function doc_(folder, who, day, a, saved) {
  const doc = DocumentApp.create(`입부원서 ${who}`), b = doc.getBody();
  DriveApp.getFileById(doc.getId()).moveTo(folder);
  b.appendParagraph('필름잇다 입부원서').setHeading(DocumentApp.ParagraphHeading.TITLE);
  b.appendTable([['이름', who], ['연락처', a.tel], ['이메일', a.mail], ['집주소', a.addr], ['낸 날', day]]);
  const put = (q, v) => {
    b.appendParagraph(q).setHeading(DocumentApp.ParagraphHeading.HEADING2);
    b.appendParagraph(v || '쓰지 않음').setHeading(DocumentApp.ParagraphHeading.NORMAL);
  };
  put('필름잇다에 오고 싶은 이유', a.why);
  put(`하고 싶은 파트: ${a.p1}` + (a.p2 ? ` (2순위 ${a.p2})` : ''), a.p1why);
  put(`해 본 것: ${a.done.join(', ')}`, a.doneText);
  put(`좋아하는 작품: ${a.fav}`, a.favWhy);
  put('만들어 보고 싶은 것', a.make);
  b.appendParagraph('평일 오후 5시부터 8시').setHeading(DocumentApp.ParagraphHeading.HEADING2);
  b.appendTable([DAYS, DAYS.map(k => a.days[k])]);
  put('겹치는 일정', a.busy);
  put('작품 링크', a.links);
  put('올린 파일', saved.join('\n'));
  doc.saveAndClose();
}

/** 학생이 쓴 글이 시트에서 수식으로 바뀌거나 010의 0이 사라지지 않게 글자로 넣습니다 */
function text_(v) { return v === '' ? '' : "'" + v; }
function json_(o) { return ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON); }
