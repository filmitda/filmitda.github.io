/**
 * 필름잇다 입부원서 받기
 *
 * 홈페이지에서 낸 원서를 구글 드라이브의 "필름잇다 입부원서" 폴더에 정리합니다.
 *   필름잇다 입부원서 / 입부원서 명단 (시트, 한 사람에 한 줄)
 *   필름잇다 입부원서 / 2027-03-05 홍길동 1학년 3반 5번 / 원서 문서, 올린 파일
 *
 * 처음 한 번 setup 을 실행하고, 웹 앱으로 배포한 뒤 그 주소를 홈페이지에 넣습니다.
 * 모집을 열고 닫는 것은 "입부원서 명단" 시트의 "설정" 탭에서 합니다.
 */
const ROOT_NAME = '필름잇다 입부원서';
const LIST_NAME = '입부원서 명단';
const DAYS = ['월', '화', '수', '목', '금'];
const PARTS = ['연출', '촬영', '조명', '음향', '편집'];
const STATES = ['새 원서', '면접 예정', '합류', '보류'];
const DAY_LIMIT = 100;                 // 하루에 받는 원서 수
const FILE_LIMIT = 10 * 1024 * 1024;   // 한 사람이 올리는 파일을 모두 더한 크기
const FILE_TYPES = ['jpg', 'jpeg', 'png', 'heic', 'webp', 'gif', 'pdf', 'docx', 'pptx', 'hwp', 'hwpx', 'txt', 'mp4', 'mov'];
const HEAD = ['받은 시각', '상태', '이름', '학년', '반', '번호', '연락처', '이메일', '오고 싶은 이유',
  '1순위', '1순위 이유', '2순위', '해 본 것', '해 본 것 설명', '좋아하는 작품', '좋아하는 이유', '만들어 보고 싶은 것',
  '월', '화', '수', '목', '금', '겹치는 일정', '작품 링크', '올린 파일', '원서 폴더', '접수 번호'];

/** 처음 한 번만 실행합니다. 폴더와 시트를 만듭니다. 다시 실행해도 새로 만들지 않습니다. */
function setup() {
  const P = PropertiesService.getScriptProperties();
  if (!P.getProperty('LIST')) {
    const root = DriveApp.createFolder(ROOT_NAME);
    const ss = SpreadsheetApp.create(LIST_NAME);
    DriveApp.getFileById(ss.getId()).moveTo(root);

    const list = ss.getSheets()[0].setName('명단');
    list.getRange(1, 1, 1, HEAD.length).setValues([HEAD]).setFontWeight('bold').setBackground('#d3e2f6');
    list.setFrozenRows(1);
    list.setFrozenColumns(3);
    list.getRange(2, 2, 500, 1).setDataValidation(
      SpreadsheetApp.newDataValidation().requireValueInList(STATES, true).build());

    const set = ss.insertSheet('설정');
    set.getRange(1, 1, 2, 2).setValues([
      ['모집 (열림 또는 닫힘)', '닫힘'],
      ['닫혀 있을 때 보여 줄 말', '지금은 모집 기간이 아닙니다.']]);
    set.getRange('B1').setDataValidation(
      SpreadsheetApp.newDataValidation().requireValueInList(['열림', '닫힘'], true).build());
    set.setColumnWidth(1, 220).setColumnWidth(2, 420);

    P.setProperty('ROOT', root.getId());
    P.setProperty('LIST', ss.getId());
  }
  Logger.log('폴더: ' + DriveApp.getFolderById(P.getProperty('ROOT')).getUrl());
  Logger.log('명단: ' + SpreadsheetApp.openById(P.getProperty('LIST')).getUrl());
}

/** 홈페이지가 지금 모집 중인지 물어볼 때 */
function doGet() {
  try { return json_(state_()); }
  catch (e) { console.error(e); return json_({ open: false, msg: '원서 접수를 준비하고 있습니다.' }); }
}

/** 원서가 들어올 때 */
function doPost(e) {
  let d;
  try { d = JSON.parse(e.postData.contents); } catch (x) { return json_({ ok: false, msg: '내용을 읽지 못했습니다. 다시 내 주세요.' }); }
  if (d.site) return json_({ ok: true });   // 사람에게는 안 보이는 칸. 채워져 있으면 자동 프로그램입니다

  const lock = LockService.getScriptLock();
  if (!lock.tryLock(30000)) return json_({ ok: false, msg: '지금 원서가 몰리고 있습니다. 잠시 뒤 다시 내 주세요.' });
  try {
    const s = state_();
    if (!s.open) return json_({ ok: false, msg: s.msg });
    const a = clean_(d), wrong = check_(a);
    if (wrong) return json_({ ok: false, msg: wrong });

    const P = PropertiesService.getScriptProperties();
    const list = SpreadsheetApp.openById(P.getProperty('LIST')).getSheetByName('명단');
    const last = list.getLastRow();
    // 같은 원서가 두 번 오면(전송이 끊겨 다시 누른 경우) 한 번만 남깁니다
    if (last > 1 && list.getRange(2, HEAD.length, last - 1, 1).getValues().some(r => r[0] === a.id)) return json_({ ok: true });

    const now = new Date(), day = Utilities.formatDate(now, 'Asia/Seoul', 'yyyy-MM-dd');
    const count = JSON.parse(P.getProperty('COUNT') || '{}');
    if (count.day === day && count.n >= DAY_LIMIT) return json_({ ok: false, msg: '오늘 받을 수 있는 원서가 다 찼습니다. 내일 다시 내 주세요.' });

    const who = `${a.name} ${a.grade}학년` + (a.cls ? ` ${a.cls}반` : '') + (a.no ? ` ${a.no}번` : '');
    const folder = DriveApp.getFolderById(P.getProperty('ROOT')).createFolder(`${day} ${who}`);

    // 답을 먼저 시트에 남깁니다. 문서나 파일에서 문제가 생겨도 원서는 남습니다
    const row = last + 1;
    list.getRange(row, 1, 1, HEAD.length).setValues([[now, STATES[0]].concat([
      a.name, a.grade, a.cls, a.no, a.tel, a.mail, a.why, a.p1, a.p1why, a.p2, a.done.join(', '), a.doneText,
      a.fav, a.favWhy, a.make].concat(DAYS.map(k => a.days[k]), [a.busy, a.links, '', folder.getUrl(), a.id]).map(text_))]);
    P.setProperty('COUNT', JSON.stringify({ day: day, n: count.day === day ? count.n + 1 : 1 }));

    const files = files_(folder, a.files);
    let docOk = true;
    try { doc_(folder, who, day, a, files.saved); } catch (x) { docOk = false; console.error(x); }
    list.getRange(row, HEAD.indexOf('올린 파일') + 1).setValue(text_(files.saved.concat(
      files.lost.map(n => n + ' (저장 못 함)'), docOk ? [] : ['원서 문서를 만들지 못함. 답은 이 줄에 있음']).join('\n')));
    return json_({ ok: true, lost: files.lost });
  } catch (x) {
    console.error(x);
    return json_({ ok: false, msg: '원서를 저장하지 못했습니다. 잠시 뒤 다시 내 주세요.' });
  } finally { lock.releaseLock(); }
}

function state_() {
  const id = PropertiesService.getScriptProperties().getProperty('LIST');
  if (!id) return { open: false, msg: '원서 접수를 준비하고 있습니다.' };
  const v = SpreadsheetApp.openById(id).getSheetByName('설정').getRange(1, 2, 2, 1).getValues();
  return { open: String(v[0][0]).trim() === '열림', msg: String(v[1][0]).trim() || '지금은 모집 기간이 아닙니다.' };
}

function clean_(d) {
  const s = (v, n) => String(v == null ? '' : v).replace(/\r/g, '').replace(/[\u0000-\u0009\u000b-\u001f]/g, ' ').trim().slice(0, n);
  const one = (v, n) => s(v, n).replace(/\n/g, ' ');
  const num = v => one(v, 4).replace(/\D/g, '').slice(0, 2);
  const days = d.days || {};
  return {
    id: one(d.id, 40), name: one(d.name, 20).replace(/[\/\\]/g, ' '), grade: num(d.grade), cls: num(d.cls), no: num(d.no), tel: one(d.tel, 20), mail: one(d.mail, 80),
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
  b.appendTable([['이름', who], ['연락처', a.tel], ['이메일', a.mail], ['낸 날', day]]);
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
