/* كتالوج العقل — منطق التطبيق. كل البيانات محلية على الجهاز (localStorage). */
const $ = s => document.querySelector(s);
const app = $('#app');
const LS = {
  get(k, d) { try { const v = localStorage.getItem('mc.' + k); return v === null ? d : JSON.parse(v); } catch (e) { return d; } },
  set(k, v) { try { localStorage.setItem('mc.' + k, JSON.stringify(v)); } catch (e) {} }
};
let lastRoute = '';
function testScores() {
  if (!TEST) return [];
  if (Array.isArray(TEST)) return TEST;
  if (Array.isArray(TEST.scores)) return TEST.scores;
  return [];
}
let P = LS.get('p', {}), PLANP = LS.get('plan', {}), TEST = LS.get('test', null),
    BOARD = LS.get('board', {}), START = LS.get('start', null), DAYS = LS.get('days', {}),
    THIST = LS.get('thist', []),
    WS = LS.get('ws', {});

const CHB = {}; CH.forEach(c => CHB[c.id] = c);
const ALLEX = [];
CH.forEach(c => c.ex.forEach((e, i) => ALLEX.push({ id: c.id + 'e' + i, ch: c.id, i: i, name: e.n, g: e.g, t: e.t })));
const TOTAL = ALLEX.length;

const todayStr = () => new Date().toLocaleDateString('en-CA');
function doneCount() { return ALLEX.filter(x => P[x.id]).length; }
function chDone(c) { let n = 0; c.ex.forEach((e, i) => { if (P[c.id + 'e' + i]) n++; }); return n; }
function streak() {
  let n = 0; const d = new Date();
  for (let k = 0; k < 400; k++) {
    const key = new Date(d.getTime() - k * 864e5).toLocaleDateString('en-CA');
    if (DAYS[key]) n++; else { if (k === 0) continue; else break; }
  }
  return n;
}
function toggleEx(id) {
  if (P[id]) delete P[id]; else { P[id] = 1; DAYS[todayStr()] = (DAYS[todayStr()] || 0) + 1; LS.set('days', DAYS); }
  LS.set('p', P);
  render();
}
function ring(pct, size) {
  const r = (size || 88) / 2 - 7, c = 2 * Math.PI * r, off = c * (1 - pct / 100);
  return `<div class="ring" style="width:${size || 88}px;height:${size || 88}px">
    <svg width="${size || 88}" height="${size || 88}">
      <circle cx="${(size || 88) / 2}" cy="${(size || 88) / 2}" r="${r}" fill="none" stroke="var(--bg2)" stroke-width="7"/>
      <circle cx="${(size || 88) / 2}" cy="${(size || 88) / 2}" r="${r}" fill="none" stroke="var(--gold)" stroke-width="7"
        stroke-linecap="round" stroke-dasharray="${c}" stroke-dashoffset="${off}" style="transition:stroke-dashoffset .5s"/>
    </svg><div class="val">${Math.round(pct)}%</div></div>`;
}
const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

/* ---------- Home ---------- */
function viewHome() {
  const pct = TOTAL ? doneCount() / TOTAL * 100 : 0;
  const dayIdx = START ? Math.min(PLAN.length, Math.floor((Date.now() - new Date(START + 'T00:00:00').getTime()) / 864e5) + 1) : 0;
  let todayCard = '';
  if (dayIdx) {
    const d = PLAN[dayIdx - 1], c = CHB[d.c], ex = c.ex[d.e];
    todayCard = `<div class="section-title"><h2>تمرين النهارده</h2><span>يوم ${dayIdx} من ${PLAN.length}</span></div>
      <div class="card">
        <div style="display:flex;align-items:center;gap:8px;margin-bottom:6px">
          <span class="pill gold">${esc(ex.t)}</span><span class="pill grey">${esc(c.title)}</span>
        </div>
        <h3 style="font-size:15.5px;font-weight:800">${esc(ex.n)}</h3>
        <p class="muted" style="margin:4px 0 12px">${esc(ex.g)}</p>
        <div class="row"><a class="btn" href="#/ws/${dayIdx}">افتح ورقة التمرين</a>
        <button class="btn ghost" data-ex="${c.id}e${d.e}">${P[c.id + 'e' + d.e] ? 'تم ✓' : 'علّم كمنجز'}</button></div>
      </div>`;
  } else {
    todayCard = `<div class="section-title"><h2>ابدأ من هنا</h2></div>
      <div class="card">
        <h3 style="font-size:15.5px;font-weight:800">خطة 42 يوم</h3>
        <p class="muted" style="margin:4px 0 12px">تمرين واحد في اليوم، من أول ملاحظة الدماغ إلى نظامك الشخصي. تقدر تبدأ في أي وقت وتوقف وترجع.</p>
        <button class="btn gold" id="startPlan">ابدأ الخطة النهارده</button>
      </div>`;
  }
  const quick = `<div class="card" style="margin-top:12px;display:flex;align-items:center;gap:12px">
      <span style="font-size:26px">🔥</span>
      <div><b style="font-size:14px">${streak()} يوم متتابع</b>
      <p class="muted" style="margin:2px 0 0;font-size:12.5px">${streak() > 0 ? 'كمّل على نفس الحماس، النهارده كمان.' : 'أول يوم هو الأصعب. علّم تمرين واحد وابدأ السلسلة.'}</p></div>
    </div>
    ${REM.on && new Date().getHours() >= (+(REM.time || '20:00').split(':')[0]) && !(dayIdx && PLANP[dayIdx]) ? '<div class="note" style="margin-top:12px">🔔 فاضل تمرين النهارده. 5 دقايق وخلاص.</div>' : ''}
    <div class="grid two" style="margin-top:12px">
    <div class="card tap" onclick="location.hash='#/test'"><b style="font-size:14px">اختبار البداية</b><p class="muted" style="margin:2px 0 0;font-size:12.5px">11 سؤالاً تكشف من أين تبدأ</p></div>
    <div class="card tap" onclick="location.hash='#/board'"><b style="font-size:14px">لوحة نظامي</b><p class="muted" style="margin:2px 0 0;font-size:12.5px">مشكلة واحدة، أداتان، خطة</p></div>
  </div>`;
  let parts = '';
  PARTS.forEach(part => {
    const list = CH.filter(c => c.part === part.id);
    parts += `<div class="section-title"><h2>${esc(part.title)}</h2><span>${list.length} فصول</span></div>
      <div class="grid">` + list.map(c => {
      const d = chDone(c), t = c.ex.length, pc = t ? d / t * 100 : 0;
      return `<div class="card tap ch-card" onclick="location.hash='#/chapter/${c.id}'">
        <div class="num p${part.id}">${c.n}</div>
        <div class="ch-body"><h3>${esc(c.title)}</h3><p>${esc(c.sub)}</p>
        <div class="bar"><i style="width:${pc}%"></i></div></div>
        <div class="pill ${d ? 'gold' : 'grey'}">${d}/${t}</div>
      </div>`;
    }).join('') + `</div>`;
  });
  return `<div class="hero">
      <h1>كتالوج العقل</h1>
      <p>${esc(META.sub)}</p>
      <div class="ring-row">${ring(pct)}
        <div class="stat"><b>${doneCount()} من ${TOTAL} تمرين</b>
        <small>${streak() ? 'سلسلة ' + streak() + ' يوم' : 'ابدأ بتمرين واحد النهارده'}</small>
        <small>${PARTS.length} أجزاء · ${CH.length} فصلاً · ${CH.reduce((a, c) => a + c.tools.length, 0)} أداة</small></div>
      </div>
    </div>
    ${todayCard}${quick}
    <div class="section-title"><h2>المحتوى</h2><span>أفكار وتمارين</span></div>
    <div class="chip-row"><button class="chip on" data-search="1">ابحث في المحتوى</button>
      <button class="chip" onclick="location.hash='#/tools'">كل الأدوات</button>
      <button class="chip" onclick="location.hash='#/plan'">الخطة</button>
      <button class="chip" onclick="location.hash='#/guide'">الدليل</button></div>
    ${parts}`;
}

/* ---------- Chapter ---------- */
function viewChapter(id) {
  const c = CHB[id]; if (!c) return `<p>الفصل غير موجود.</p>`;
  const dayOf = {}; PLAN.forEach(p => { dayOf[p.c + 'e' + p.e] = p.d; });
  const d = chDone(c), t = c.ex.length;
  const ideas = c.ideas.map(([tt, bb]) => `<div class="idea"><h3>${esc(tt)}</h3><p>${esc(bb)}</p></div>`).join('');
  const tools = c.tools.map(tl => `<div class="tool">
      <div class="tool-head"><h4>أداة: ${esc(tl.name)}</h4><span class="pill ${tl.s.includes('قوي') ? 'gold' : 'grey'}">${esc(tl.s)}</span></div>
      <p class="why">${esc(tl.w)}</p>
      <ol class="steps">${tl.st.map(s => `<li>${esc(s)}</li>`).join('')}</ol></div>`).join('');
  const mis = c.mistakes.map(m => `<div class="mistake"><i>⚠</i><span>${esc(m)}</span></div>`).join('');
  const ex = c.ex.map((e, i) => {
    const eid = c.id + 'e' + i, on = !!P[eid];
    return `<div class="check ${on ? 'done' : ''}" data-ex="${eid}">
      <div class="box">✓</div>
      <div class="txt"><b>${esc(e.n)}</b><small>${esc(e.g)} · ${esc(e.t)}</small>
      <div style="margin-top:6px"><ol class="steps" style="font-size:13px">${e.st.map(s => `<li>${esc(s)}</li>`).join('')}</ol></div>
      ${e.done ? `<div class="ws-done">خلصت لما: ${esc(e.done)}</div>` : ''}
      ${e.tip ? `<p class="why" style="margin:6px 0 0">${esc(e.tip)}</p>` : ''}
      ${dayOf[eid] ? `<a class="btn ghost" style="width:auto;padding:6px 12px;font-size:12.5px;margin-top:8px;display:inline-block" href="#/ws/${dayOf[eid]}">افتح ورقة الشغل</a>` : ''}</div>
    </div>`;
  }).join('');
  const idx = CH.indexOf(c), prev = CH[idx - 1], next = CH[idx + 1];
  return `<div class="card" style="padding:18px">
      <div style="display:flex;justify-content:space-between;align-items:center;gap:10px">
        <span class="pill grey">الفصل ${c.n}</span><span class="pill ${d ? 'gold' : 'grey'}">${d}/${t} تمرين</span>
      </div>
      <h1 style="font-size:21px;font-weight:800;margin:10px 0 4px">${esc(c.title)}</h1>
      <p class="muted" style="margin:0">${esc(c.sub)}</p>
      <div class="bar" style="margin-top:12px"><i style="width:${t ? d / t * 100 : 0}%"></i></div>
    </div>
    <div class="section-title"><h2>الفكرة</h2></div>
    <div class="card">${esc(c.intro)}</div>
    <div class="section-title"><h2>أفكار الفصل</h2><span>${c.ideas.length} أفكار</span></div>
    <div class="card">${ideas}</div>
    ${tools ? `<div class="section-title"><h2>أدوات عملية</h2></div>${tools}` : ''}
    ${mis ? `<div class="section-title"><h2>أخطاء شائعة</h2></div><div class="card">${mis}</div>` : ''}
    <div class="section-title"><h2>التمارين</h2><span>علّم لما تخلص</span></div>
    ${ex}
    <div class="row" style="margin:22px 0 8px">
      ${prev ? `<a class="btn ghost" href="#/chapter/${prev.id}">→ السابق</a>` : '<span></span>'}
      ${next ? `<a class="btn ghost" href="#/chapter/${next.id}">التالي ←</a>` : '<span></span>'}
    </div>`;
}

/* ---------- Plan ---------- */
function viewPlan() {
  const dayIdx = START ? Math.min(PLAN.length, Math.floor((Date.now() - new Date(START + 'T00:00:00').getTime()) / 864e5) + 1) : 0;
  const doneN = PLAN.filter(p => PLANP[p.d]).length;
  const rows = PLAN.map(p => {
    const c = CHB[p.c], e = c.ex[p.e], on = !!PLANP[p.d];
    return `<div class="day-row ${on ? 'done' : ''} ${p.d === dayIdx ? 'today' : ''}">
      <div class="day-n">${on ? '✓' : p.d}</div>
      <a class="d-txt" href="#/ws/${p.d}" style="text-decoration:none;color:inherit"><b>${esc(e.n)}</b><small>${esc(c.title)} · ${esc(e.t)}${p.note ? ' · ' + esc(p.note) : ''}</small></a>
      <button class="btn ghost" style="width:auto;padding:8px 12px;font-size:12.5px" data-plan="${p.d}">${on ? 'تم' : 'علّم'}</button>
    </div>`;
  }).join('');
  return `<div class="card">
      <h1 style="font-size:19px;font-weight:800">خطة 42 يوم</h1>
      <p class="muted" style="margin:6px 0 12px">تمرين واحد كل يوم. لو فوّت يوم، كمّل من غير لوم. الخطة ترتيب مقترح، مش امتحان.</p>
      <div class="bar"><i style="width:${doneN / PLAN.length * 100}%"></i></div>
      <div style="display:flex;justify-content:space-between;margin-top:8px;font-size:12.5px" class="muted">
        <span>${doneN} من ${PLAN.length} يوم</span><span>${dayIdx ? 'إنت في اليوم ' + dayIdx : 'لم تبدأ بعد'}</span></div>
      ${!START ? `<button class="btn gold" id="startPlan" style="margin-top:12px">ابدأ الخطة النهارده</button>` : ''}
      <div class="row" style="margin-top:12px">
        <button class="btn ghost" id="printPlan">طباعة / PDF</button>
        <button class="btn ghost" id="icsPlan">أضف للتقويم</button>
      </div>
      <p class="muted small" style="margin-top:8px">دوس على اسم أي تمرين تفتح ورقة الشغل بتاعته: ملاحظات، جدول، رسم، وقائمة مهام. الطباعة تطلع ورقة مرتبة بكل الأيام. «أضف للتقويم» ينزّل ملف تفتحه في تقويم جوجل على الموبايل فيضيف الـ42 يوم، كل يوم في وقت التنبيه ومعاه تنبيه قبله بـ15 دقيقة. ظهور التنبيه بيعتمد على تقويمك إنه بيعرض تنبيهات المواعيد المستوردة.</p>
    </div>
    <div class="section-title"><h2>الأيام</h2><span>علّم كل يوم تخلصه</span></div>
    <div class="card">${rows}</div>`;
}

/* ---------- Tools ---------- */
function viewTools() {
  const map = TOOLS_MAP.map(m => `<div class="day-row">
      <div class="day-n">${CHB[m.ch].n}</div>
      <div class="d-txt"><b>${esc(m.p)}</b><small>${m.t.map(esc).join(' · ')}</small></div>
      <a class="btn ghost" style="width:auto;padding:8px 12px;font-size:12.5px" href="#/chapter/${m.ch}">افتح</a>
    </div>`).join('');
  const all = CH.map(c => `<div style="margin-bottom:16px">
      <div class="section-title" style="margin:14px 0 8px"><h2 style="font-size:14px">${esc(c.title)}</h2><span>${c.tools.length} أداة</span></div>
      ${c.tools.map(t => `<div class="tool"><div class="tool-head"><h4>${esc(t.name)}</h4>
        <span class="pill ${t.s.includes('قوي') ? 'gold' : 'grey'}">${esc(t.s)}</span></div>
        <ol class="steps">${t.st.map(s => `<li>${esc(s)}</li>`).join('')}</ol></div>`).join('')}
    </div>`).join('');
  return `<div class="card"><h1 style="font-size:19px;font-weight:800">الأدوات</h1>
      <p class="muted" style="margin:6px 0 0">${CH.reduce((a, c) => a + c.tools.length, 0)} أداة قصيرة، كل واحدة بخطوات تنفذها فوراً. اختر من المشكلة أو اقرأ الكل.</p></div>
    <div class="section-title"><h2>أي أداة لمشكلتي؟</h2></div>
    <div class="card">${map}</div>
    <div class="section-title"><h2>كل الأدوات</h2><span>مجمّعة بالفصل</span></div>
    <div class="card">${all}</div>`;
}

/* ---------- Progress ---------- */
function viewMe() {
  const pct = doneCount() / TOTAL * 100;
  const parts = PARTS.map(p => {
    const list = CH.filter(c => c.part === p.id);
    const d = list.reduce((a, c) => a + chDone(c), 0), t = list.reduce((a, c) => a + c.ex.length, 0);
    return `<div style="margin-bottom:14px"><div style="display:flex;justify-content:space-between;font-size:13px">
      <b>${esc(p.title)}</b><span class="muted">${d}/${t}</span></div>
      <div class="bar"><i style="width:${t ? d / t * 100 : 0}%"></i></div></div>`;
  }).join('');
  let testBlock = '';
  const tscores = testScores();
  if (tscores.length) {
    const top = tscores.map((v, i) => ({ v, i })).sort((a, b) => b.v - a.v).slice(0, 3).filter(x => x.v >= 3);
    testBlock = `<div class="card"><b style="font-size:14px">اختبار البداية</b>
      <p class="muted" style="margin:4px 0 8px;font-size:12.5px">آخر محاولة: ${esc(TEST.date || '')}</p>
      ${top.length ? top.map(x => `<div class="mistake"><i>●</i><span>${esc(TEST_ITEMS[x.i][0])} — <a href="#/chapter/${TEST_ITEMS[x.i][1]}">ابدأ بالفصل ${CHB[TEST_ITEMS[x.i][1]].n}</a></span></div>`).join('') : '<p class="muted small">درجاتك منخفضة في كل البنود. ابدأ بالفصل الأول ثم 2 ثم 9.</p>'}
      <a class="btn ghost" href="#/test" style="margin-top:8px">أعد الاختبار</a></div>`;
  } else {
    testBlock = `<div class="card"><b style="font-size:14px">اختبار البداية</b>
      <p class="muted" style="margin:4px 0 10px;font-size:12.5px">11 سؤالاً تعطيك صورة سريعة، وترشدك إلى الفصل الأنسب.</p>
      <a class="btn" href="#/test">ابدأ الاختبار</a></div>`;
  }
  return `<div class="hero"><h1 style="font-size:19px">تقدمي</h1>
      <div class="ring-row">${ring(pct)}
        <div class="stat"><b>${doneCount()} من ${TOTAL} تمرين</b>
        <small>${streak()} يوم متتابع</small>
        <small>${Object.keys(DAYS).length} يوم نشاط مسجّل</small></div></div></div>
    <div class="section-title"><h2>الأجزاء</h2></div>
    <div class="card">${parts}</div>
    <div class="section-title"><h2>حالتك</h2></div>
    ${testBlock}
    <div class="section-title"><h2>تقدمك أسبوع بأسبوع</h2><span>آخر 8 أسابيع</span></div>
    <div class="card">${weekChart()}</div>
    <div class="section-title"><h2>شارك تقدمك</h2></div>
    <div class="card">
      <p class="muted" style="margin:0 0 12px;font-size:12.5px">صورة جاهزة فيها نسبتك وسلسلتك، تبعتها لنفسك أو لحد بيشجعك.</p>
      <button class="btn gold" id="shareBtn">شارك تقدمك كصورة</button>
    </div>
    <div class="section-title"><h2>التذكير اليومي</h2></div>
    <div class="card">
      <p class="muted" style="margin:0 0 12px;font-size:12.5px">تنبيه واحد في اليوم بتمرين النهارده. التطبيق مفتوح: بيجي في الوقت اللي تختاره. التطبيق مقفول: المتصفح هو اللي بيحدد الوقت، وممكن يتأخر، فالأفضل تثبّته على الشاشة وتفتحه كل يوم.</p>
      <label style="display:flex;align-items:center;gap:10px;font-size:13.5px;font-weight:800"><input type="checkbox" id="remOn" ${REM.on ? 'checked' : ''} style="width:20px;height:20px;accent-color:#7a6dd8"> تنبيه يومي</label>
      <label class="fld">وقت التنبيه</label>
      <input type="time" id="remTime" value="${esc(REM.time || '20:00')}">
      <p class="muted small" id="remMsg" style="margin-top:8px">${REM.on ? 'التنبيه مفعّل الساعة ' + esc(REM.time || '20:00') + '.' : 'التنبيه مقفول.'}</p>
      <button class="btn ghost" id="remTest" style="margin-top:10px">جرّب التنبيه دلوقتي</button>
    </div>
    <div class="section-title"><h2>بياناتك</h2></div>
    <div class="card">
      <p class="muted" style="margin:0 0 12px;font-size:12.5px">كل ما تحفظه هنا يبقى على جهازك فقط. لا حساب ولا سيرفر. تقدر تصدّر نسخة احتياطية أو تستوردها.</p>
      <div class="row"><button class="btn ghost" id="exportBtn">تصدير نسخة</button>
      <button class="btn ghost" id="importBtn">استيراد</button></div>
      <input type="file" id="importFile" accept="application/json" style="display:none">
      <button class="btn ghost" id="resetBtn" style="margin-top:10px;color:var(--danger)">مسح كل التقدم</button>
    </div>`;
}

/* ---------- Test ---------- */
function viewTest() {
  const prev = testScores();
  const rows = TEST_ITEMS.map((it, i) => {
    const v = prev[i] || 0;
    return `<div class="test-row" id="trow${i}"><p>${esc(it[0])}</p>
      <div class="scale" data-scale="${i}" data-value="${v}">${[1, 2, 3, 4, 5].map(n => `<button data-v="${n}" class="${v === n ? 'on' : ''}">${n}</button>`).join('')}</div></div>`;
  }).join('');
  const answered = prev.filter(x => x > 0).length;
  return `<div class="card"><h1 style="font-size:19px;font-weight:800">اختبار البداية</h1>
      <p class="muted" style="margin:6px 0 0;font-size:13px">هذا ليس مقياساً علمياً ولا تشخيصاً. صورة سريعة لحالك الآن لتقارن بها بعد أسابيع. قيّم كل جملة من 1 (لا تنطبق) إلى 5 (تنطبق معظم الوقت).</p></div>
    <div class="card" style="margin-top:12px">${rows}</div>
    <p class="muted small center" id="testCount" style="margin-top:14px">جاوبت ${answered} من ${TEST_ITEMS.length}</p>
    <button class="btn gold" id="saveTest" style="margin-top:8px">احفظ وشوف النتيجة</button>
    <p class="muted small center" id="testMsg" style="margin-top:10px">الأعلى عندك هو أقرب مكان تبدأ منه، لا حكم عليك.</p>`;
}

/* ---------- Board ---------- */
function viewBoard() {
  const b = BOARD;
  const opts = TEST_ITEMS.map((it, i) => `<option value="${i}" ${b.problem === String(i) ? 'selected' : ''}>${esc(it[0])}</option>`).join('');
  return `<div class="card"><h1 style="font-size:19px;font-weight:800">لوحة نظامي</h1>
      <p class="muted" style="margin:6px 0 0;font-size:13px">صفحة واحدة تجمع المشكلة والمقياس والأدوات والخطط. املأها مرة، وارجع لها أسبوعياً.</p></div>
    <div class="card" style="margin-top:12px">
      <label class="fld">المشكلة التي أعمل عليها</label>
      <select id="bProblem"><option value="">اختر…</option>${opts}</select>
      <label class="fld">المقياس (إيه اللي هقيسه؟)</label>
      <input type="text" id="bMeasure" value="${esc(b.measure || '')}" placeholder="مثلاً: عدد مرات التشتت في ساعة العمل">
      <label class="fld">خط الأساس (قياس 3-7 أيام)</label>
      <input type="text" id="bBase" value="${esc(b.base || '')}" placeholder="مثلاً: 7 مرات في المتوسط">
      <label class="fld">الأدوات (2-3 بالكتير)</label>
      <input type="text" id="bTools" value="${esc(b.tools || '')}" placeholder="مثلاً: قائمة بعدين + أسبوع الإشعارات">
      <label class="fld">خطة «لما… هعمل…» الأولى</label>
      <input type="text" id="bIf1" value="${esc(b.if1 || '')}" placeholder="لما أجي أفتح الشغل، هحط الموبايل في أوضة تانية">
      <label class="fld">خطة العقبة</label>
      <input type="text" id="bIf2" value="${esc(b.if2 || '')}" placeholder="لو حسيت إني عايز أفتح السوشيال، هعمل قائمة بعدين وأرجع">
      <label class="fld">النسخة الدنيا</label>
      <input type="text" id="bMin" value="${esc(b.min || '')}" placeholder="أقل حاجة هعملها في أسوأ يوم">
      <label class="fld">يوم المراجعة الأسبوعية</label>
      <input type="text" id="bRev" value="${esc(b.rev || '')}" placeholder="مثلاً: الجمعة الصبح 15 دقيقة">
      <label class="fld">رسالة لنفسك بعد 90 يوم</label>
      <textarea id="bLetter" placeholder="اكتب لنفسك: إيه المشكلة؟ إيه المتوقع يتحسن؟ وإيه اللي هيخلي التجربة مفيدة حتى لو النتيجة أصغر؟">${esc(b.letter || '')}</textarea>
      <button class="btn gold" id="saveBoard" style="margin-top:14px">احفظ اللوحة</button>
      <p class="muted small" id="boardMsg" style="margin:8px 0 0"></p>
    </div>`;
}

/* ---------- About ---------- */
function viewAbout() {
  return `<div class="card"><h1 style="font-size:19px;font-weight:800">عن التطبيق</h1>
      <p style="font-size:13.5px;margin:8px 0">${esc(META.creditLong)}</p>
      <p class="credit">${esc(META.credit)}</p>
      <hr class="sep">
      <p style="font-size:13.5px;margin:0 0 8px">${esc(META.disclaimer)} لو استمر الحزن أو القلق أسابيع وأثّر على النوم أو العمل أو العلاقات، أو وُجدت أفكار إيذاء نفس، فالمكان المناسب طبيب أو أخصائي نفسي مؤهل.</p>
      <hr class="sep">
      <p style="font-size:13.5px;margin:0"><b>خصوصيتك:</b> التطبيق يعمل بدون حساب. كل تقدمك وملاحظاتك تُحفظ في متصفح جهازك فقط، ولا تُرسل إلى أي سيرفر. مسح بيانات المتصفح يمسح التقدم، لذلك صدّر نسخة احتياطية من صفحة تقدمي.</p>
      <hr class="sep">
      <p class="credit" dir="ltr">Powered by: <b>Fr.charbel</b></p>
      <p class="credit">النسخة 1.7 · يعمل بدون إنترنت بعد أول تحميل · قابل للتثبيت على الهاتف</p>
    </div>`;
}


/* ---------- Guide ---------- */
function viewGuide() {
  const rows = [
    ["1. المحتوى", "أربع أجزاء و16 فصل. كل فصل فيه أفكار قصيرة، وأدوات عملية، وتمارين. افتح أي فصل من الرئيسية، اقرا الفكرة اللي تهمك، واضغط على التمرين لما تخلصه عشان يتعلّم عندك."],
    ["2. الخطة", "خطة 42 يوم: تمرين واحد كل يوم، مرتب من أول ملاحظة الدماغ لحد ما تبني نظامك الشخصي. اضغط «علّم» بعد ما تعمل تمرين اليوم، والخطة تتقدم لوحدها. تقدر تبدأ في أي وقت وتوقف وترجع."],
    ["3. الأدوات", "18 أداة عملية، كل واحدة بخطوات تنفيذ. لو مش عارف تبدأ منين، ابحث باسم المشكلة (مثلاً: بشتت بسهولة، بنسى حاجات، بأجل) وهتلاقي الأدوات المناسبة والفصل اللي تبدأ منه."],
    ["4. الاختبار", "11 سؤال عن حالتك دلوقتي. جاوب كل الجمل من 1 إلى 5، واضغط «احفظ وشوف النتيجة». النتيجة مش حكم عليك، بس بتوريك أقرب فصل تبدأ منه، وبتخليك تقارن بعد أسابيع."],
    ["5. لوحة نظامي", "مكان واحد تجمع فيه: مشكلة واحدة تختارها، مقياس تقيس بيه، أداتين تستخدمهم، خطط «لما… هعمل…»، ورسالة لنفسك بعد 90 يوم. اكتبها مرة وارجع لها."],
    ["6. تقدمي", "هنا نسبة إنجازك، عدد الأيام، نتيجة آخر اختبار، وكل بياناتك. من هنا تصدّر نسخة احتياطية (ملف على جهازك) أو تستوردها لو غيّرت الموبايل. وفيه زر مسح كل التقدم لو حبيت تبدأ من جديد."],
    ["7. التثبيت على الشاشة الرئيسية", "التطبيق يشتغل كتطبيق عادي على الشاشة، ويفتح بدون إنترنت بعد أول مرة. على أندرويد كروم: افتح القائمة (⋮) واختار «تثبيت التطبيق» أو «إضافة إلى الشاشة الرئيسية». على آيفون سفاري: زر المشاركة، ثم «إضافة إلى الشاشة الرئيسية»."],
    ["8. الخصوصية", "مفيش حساب ومفيش سيرفر. كل إجاباتك وملاحظاتك وتقدمك محفوظة في متصفح جهازك بس. مسح بيانات المتصفح يمسح التقدم، عشان كده صدّر نسخة احتياطية كل فترة."],
    ["9. ابدأ في 3 خطوات", "اعمل الاختبار مرة واحدة. اختار فصل واحد من اللي النتيجة رشحتهم. استخدم أداة واحدة منه لمدة أسبوع، وبعدها زوّد واحدة."]
  ];
  const body = rows.map(r => '<div class="card" style="margin-top:12px"><b style="font-size:15px">' + esc(r[0]) + '</b><p style="margin:6px 0 0;font-size:13.5px;color:color-mix(in srgb,var(--ink) 88%, var(--muted))">' + esc(r[1]) + '</p></div>').join('');
  return '<div class="card"><h1 style="font-size:19px;font-weight:800">الدليل</h1>' +
    '<p style="margin:8px 0 0;font-size:13.5px">التطبيق ده مش كتاب تقراه مرة واحدة. هو دليل عملي ترجع له. كل جزء فيه وظيفة واحدة، والشرح هنا قصير عشان توصل لأي حاجة في أقل من دقيقة.</p></div>' +
    body +
    '<a class="btn gold" href="#/test" style="margin-top:16px">ابدأ بالاختبار</a>' +
    '<a class="btn ghost" href="#/plan" style="margin-top:10px">افتح الخطة</a>' +
    '<p class="muted small center" style="margin-top:12px">لو حاجة مش واضحة، ابدأ من الأداة مش من القراية.</p>';
}


function viewPrint() {
  const start = START || todayStr();
  const rows = PLAN.map(function (p) {
    const c = CHB[p.c], e = c.ex[p.e];
    const d = new Date(start + 'T00:00:00'); d.setDate(d.getDate() + p.d - 1);
    return '<tr><td>' + p.d + '</td><td>' + d.toLocaleDateString('ar-EG') + '</td><td>' + esc(e.n) + '</td><td>' + esc(c.title) + '</td><td>' + (p.m || '') + ' د</td><td>' + (PLANP[p.d] ? '✓' : '') + '</td></tr>';
  }).join('');
  return '<div class="card"><h1 style="font-size:19px;font-weight:800">خطة 42 يوم</h1>' +
    '<p class="muted" style="margin:6px 0 12px;font-size:12.5px">' + doneCount() + ' من ' + TOTAL + ' تمرين مكتمل · ' + new Date().toLocaleDateString('ar-EG') + '</p>' +
    '<button class="btn gold no-print" id="doPrint">اطبع أو احفظ PDF</button>' +
    '<a class="btn ghost no-print" href="#/plan" style="margin-top:10px">رجوع للخطة</a></div>' +
    '<div class="card" style="margin-top:12px;overflow-x:auto"><table class="ptable"><thead><tr><th>اليوم</th><th>التاريخ</th><th>التمرين</th><th>الفصل</th><th>المدة</th><th>تم</th></tr></thead><tbody>' + rows + '</tbody></table></div>' +
    '<p class="credit center no-print" style="margin-top:12px">مستوحى من كتاب «عقلك بالكتالوج» من MindFrames · Powered by: Fr.charbel</p>';
}

/* ---------- Router ---------- */
function render() {
  const h = (location.hash || '#/home').replace(/^#\/?/, '');
  const [route, arg] = h.split('/');
  let html = '', tab = route, title = META.title, sub = META.sub, back = false;
  if (route === 'home' || route === '') html = viewHome();
  else if (route === 'chapter') { html = viewChapter(arg); const c = CHB[arg]; title = c ? 'الفصل ' + c.n : META.title; sub = c ? c.sub : ''; back = true; tab = 'home'; }
  else if (route === 'plan') { html = viewPlan(); title = 'الخطة'; sub = '42 يوم، تمرين كل يوم'; }
  else if (route === 'tools') { html = viewTools(); title = 'الأدوات'; sub = 'كل الأدوات العملية'; }
  else if (route === 'me') { html = viewMe(); title = 'تقدمي'; sub = 'أرقامك وبياناتك'; }
  else if (route === 'test') { html = viewTest(); title = 'اختبار البداية'; sub = 'صورة سريعة لحالك'; back = true; tab = 'me'; }
  else if (route === 'board') { html = viewBoard(); title = 'لوحة نظامي'; sub = 'مشكلة واحدة وأداتان'; back = true; tab = 'me'; }
  else if (route === 'ws') { html = viewWS(+arg); title = 'ورقة التمرين'; sub = PLAN[+arg - 1] ? 'اليوم ' + arg + ' من 42' : ''; back = true; tab = 'plan'; }
  else if (route === 'print') { html = viewPrint(); title = 'خطة 42 يوم'; sub = 'للطباعة أو حفظ PDF'; back = true; tab = 'plan'; }
  else if (route === 'guide') { html = viewGuide(); title = 'الدليل'; sub = 'إزاي تستخدم التطبيق'; }
  else if (route === 'about') { html = viewAbout(); title = 'عن التطبيق'; sub = 'الحقوق والخصوصية'; back = true; tab = 'home'; }
  else html = viewHome();
  const routeKey = route + '/' + (arg || '');
  const changed = routeKey !== lastRoute; lastRoute = routeKey;
  app.innerHTML = `<div class="fade-in">${html}</div>`;
  $('#topTitle').textContent = title;
  $('#topSub').textContent = sub;
  $('#backBtn').style.display = back ? 'grid' : 'none';
  document.querySelectorAll('nav.tabs a').forEach(a => a.classList.toggle('on', a.dataset.tab === tab));
  document.body.classList.toggle('print-view', route === 'print');
  if (changed) window.scrollTo({ top: 0 });
  bind();
}

function bind() {
  if ($('#wsNote') || $('#wsCanvas') || document.querySelector('[data-wcell]')) bindWS();
  const sp = $('#startPlan');
  if (sp) sp.addEventListener('click', () => { START = todayStr(); LS.set('start', START); location.hash = '#/plan'; render(); });
  const ex = $('#exportBtn');
  if (ex) ex.addEventListener('click', () => {
    const data = { app: 'mind-catalog', v: 2, p: P, plan: PLANP, days: DAYS, test: TEST, thist: THIST, board: BOARD, start: START, ws: WS };
    const blob = new Blob([JSON.stringify(data, null, 1)], { type: 'application/json' });
    const a = document.createElement('a'); a.href = URL.createObjectURL(blob);
    a.download = 'mind-catalog-backup.json'; a.click();
  });
  const ib = $('#importBtn'), ifile = $('#importFile');
  if (ib) ib.addEventListener('click', () => ifile.click());
  if (ifile) ifile.addEventListener('change', () => {
    const f = ifile.files[0]; if (!f) return;
    const r = new FileReader();
    r.onload = () => {
      try {
        const d = JSON.parse(r.result);
        P = d.p || {}; PLANP = d.plan || {}; DAYS = d.days || {}; TEST = d.test || null; THIST = d.thist || []; BOARD = d.board || {}; START = d.start || null;
        WS = d.ws || {};
        ['p', 'plan', 'days', 'test', 'thist', 'board', 'start', 'ws'].forEach(k => LS.set(k, { p: P, plan: PLANP, days: DAYS, test: TEST, thist: THIST, board: BOARD, start: START, ws: WS }[k]));
        alert('تم الاستيراد'); render();
      } catch (e) { alert('الملف غير صالح'); }
    };
    r.readAsText(f);
  });
  const rb = $('#resetBtn');
  if (rb) rb.addEventListener('click', () => {
    if (confirm('هل تريد مسح كل التقدم والملاحظات من هذا الجهاز؟')) {
      ['p', 'plan', 'days', 'test', 'thist', 'board', 'start', 'ws'].forEach(k => localStorage.removeItem('mc.' + k));
      P = {}; PLANP = {}; DAYS = {}; TEST = null; THIST = []; BOARD = {}; START = null; WS = {}; render();
    }
  });
  const ro = $('#remOn');
  if (ro) ro.addEventListener('change', async () => {
    const m = $('#remMsg'); if (m) m.textContent = '...';
    const msg = await enableReminder(ro.checked);
    if (m) m.textContent = msg;
  });
  const rt = $('#remTime');
  if (rt) rt.addEventListener('change', () => {
    REM.time = rt.value || '20:00'; LS.set('rem', REM);
    armReminder();
    const m = $('#remMsg'); if (m) m.textContent = REM.on ? 'التنبيه مفعّل الساعة ' + REM.time + '.' : 'التنبيه مقفول.';
  });
  const sBtn = document.querySelector('[data-search]');
  if (sBtn) sBtn.addEventListener('click', () => { location.hash = '#/tools'; });
}


/* ---------- Taps (delegated so a single bind error cannot kill the UI) ---------- */
function togglePlanDay(d) {
  if (PLANP[d]) delete PLANP[d];
  else { PLANP[d] = 1; DAYS[todayStr()] = (DAYS[todayStr()] || 0) + 1; LS.set('days', DAYS); }
  LS.set('plan', PLANP); render();
}
function answeredCount() {
  let n = 0;
  document.querySelectorAll('[data-scale]').forEach(sc => { if (+(sc.dataset.value || 0) > 0) n++; });
  return n;
}
function updateTestCount() {
  const c = $('#testCount'); if (c) c.textContent = 'جاوبت ' + answeredCount() + ' من ' + TEST_ITEMS.length;
}
function saveTest() {
  const scores = [];
  document.querySelectorAll('[data-scale]').forEach(sc => scores.push(+(sc.dataset.value || 0)));
  const answered = scores.filter(x => x > 0).length;
  if (answered < TEST_ITEMS.length) {
    const left = TEST_ITEMS.length - answered;
    const msg = $('#testMsg'); if (msg) msg.textContent = 'لسه فاضل ' + left + ' جملة. جاوب كل الجمل من 1 إلى 5 الأول.';
    updateTestCount();
    const first = Array.from(document.querySelectorAll('[data-scale]')).find(sc => !(+(sc.dataset.value || 0)));
    if (first) { const row = first.closest('.test-row'); if (row) row.scrollIntoView({ behavior: 'smooth', block: 'center' }); }
    return;
  }
  TEST = { date: new Date().toLocaleDateString('ar-EG'), scores };
  THIST = Array.isArray(THIST) ? THIST : [];
  THIST.push({ date: Date.now(), scores });
  LS.set('test', TEST); LS.set('thist', THIST);
  location.hash = '#/me';
  render();
}
function saveBoard() {
  BOARD = {
    problem: $('#bProblem').value, measure: $('#bMeasure').value.trim(), base: $('#bBase').value.trim(),
    tools: $('#bTools').value.trim(), if1: $('#bIf1').value.trim(), if2: $('#bIf2').value.trim(),
    min: $('#bMin').value.trim(), rev: $('#bRev').value.trim(), letter: $('#bLetter').value.trim()
  };
  LS.set('board', BOARD);
  const m = $('#boardMsg'); if (m) m.textContent = 'تم الحفظ على جهازك ✓';
}

/* ---------- Extras: streak chart, reminder, print, calendar, share ---------- */
const REM = LS.get('rem', { on: false, time: '20:00' });

function weekChart() {
  const today = new Date();
  const weeks = [];
  for (let w = 7; w >= 0; w--) {
    let n = 0;
    for (let k = 0; k < 7; k++) {
      const d = new Date(today.getTime() - ((w * 7) + k) * 864e5);
      if (DAYS[d.toLocaleDateString('en-CA')]) n++;
    }
    weeks.push(n);
  }
  const max = Math.max.apply(null, weeks.concat([1]));
  const bars = weeks.map(function (n, i) {
    const h = Math.round(n / max * 88);
    return '<div style="flex:1;display:flex;flex-direction:column;justify-content:flex-end;align-items:center;gap:6px">' +
      '<div style="width:100%;height:' + Math.max(6, h) + 'px;border-radius:8px;background:linear-gradient(180deg,var(--grad-1),var(--grad-2));opacity:' + (0.45 + 0.55 * (n / max)) + '"></div>' +
      '<small style="font-size:10px;color:var(--muted)">' + (i === 7 ? 'هذا' : i + 1) + '</small></div>';
  }).join('');
  const total = weeks.reduce(function (a, b) { return a + b; }, 0);
  return '<div style="display:flex;align-items:flex-end;gap:6px;height:118px">' + bars + '</div>' +
    '<p class="muted" style="margin:10px 0 0;font-size:12.5px">' + total + ' يوم نشاط في آخر 8 أسابيع. العمود بيطول لما تعمل تمرين في اليوم.</p>';
}

/* SW-readable config: the service worker checks the on flag and the day's task here. */
const REMKEY = new URL('./__mc-rem', location.href).href;
let remTimer = null;

function remTask() {
  if (!START) return '';
  const i = Math.min(PLAN.length, Math.floor((Date.now() - new Date(START + 'T00:00:00').getTime()) / 864e5) + 1);
  const p = PLAN[i - 1]; if (!p) return '';
  return 'تمرين ' + p.d + ': ' + CHB[p.c].ex[p.e].n;
}

async function writeRemCfg() {
  try {
    const c = await caches.open('mc-cfg');
    const body = JSON.stringify({ on: !!REM.on, time: REM.time || '20:00', task: remTask(), saved: Date.now() });
    await c.put(REMKEY, new Response(body, { headers: { 'Content-Type': 'application/json' } }));
  } catch (e) {}
}

function remDueAt() {
  const t = (REM.time || '20:00').split(':');
  const now = new Date();
  return new Date(now.getFullYear(), now.getMonth(), now.getDate(), +t[0] || 0, +t[1] || 0, 0, 0);
}

function armReminder() {
  if (remTimer) { clearTimeout(remTimer); remTimer = null; }
  writeRemCfg();
  if (!REM.on) return;
  const now = new Date(), due = remDueAt();
  if (now >= due && LS.get('remShown', '') !== todayStr()) fireReminder();
  const next = new Date(due.getTime());
  if (next.getTime() <= now.getTime()) next.setDate(next.getDate() + 1);
  const delay = Math.min(next.getTime() - now.getTime(), 2147483000);
  remTimer = setTimeout(function () { fireReminder(); armReminder(); }, delay);
}

async function fireReminder() {
  if (!REM.on) return;
  LS.set('remShown', todayStr());
  try {
    const reg = await navigator.serviceWorker.ready;
    reg.showNotification('تمرين النهارده', {
      body: remTask() || 'افتح كتالوج العقل وخد تمرينك في 5 دقايق.',
      icon: './icon-192.png', badge: './icon-192.png', tag: 'mc-daily', data: { url: './#/plan' }
    });
  } catch (e) {}
}

async function enableReminder(on) {
  if (!on) {
    REM.on = false; LS.set('rem', REM);
    if (remTimer) { clearTimeout(remTimer); remTimer = null; }
    try {
      const reg = await navigator.serviceWorker.ready;
      if (reg.periodicSync && reg.periodicSync.unregister) { try { await reg.periodicSync.unregister('mc-daily'); } catch (e) {} }
      if (reg.getNotifications) { const ns = await reg.getNotifications({ tag: 'mc-daily' }); ns.forEach(function (n) { n.close(); }); }
    } catch (e) {}
    await writeRemCfg();
    return 'التنبيه مقفول، وأي تنبيه كان مجدول اتلغى.';
  }
  if (!('Notification' in window)) return 'المتصفح ده مش بيدعم الإشعارات.';
  let perm = Notification.permission;
  if (perm === 'default') perm = await Notification.requestPermission();
  if (perm !== 'granted') return 'الإشعارات مرفوضة من إعدادات المتصفح. افتح إعدادات الموقع وفعّل الإشعارات.';
  REM.on = true; LS.set('rem', REM);
  await writeRemCfg();
  try {
    const reg = await navigator.serviceWorker.ready;
    if (reg.periodicSync && reg.periodicSync.register) {
      try { await reg.periodicSync.register('mc-daily', { minInterval: 12 * 60 * 60 * 1000 }); } catch (e) {}
    }
  } catch (e) {}
  armReminder();
  return 'التنبيه اتفعّل الساعة ' + (REM.time || '20:00') + '. جرّبه من الزرار تحت.';
}

async function testReminder() {
  if (!('Notification' in window)) return 'المتصفح ده مش بيدعم الإشعارات.';
  let perm = Notification.permission;
  if (perm === 'default') perm = await Notification.requestPermission();
  if (perm !== 'granted') return 'الإشعارات مرفوضة من إعدادات المتصفح. افتح إعدادات الموقع وفعّل الإشعارات.';
  try {
    const reg = await navigator.serviceWorker.ready;
    reg.showNotification('تجربة التنبيه', {
      body: remTask() || 'كده شكل التنبيه اللي هيوصلك كل يوم.',
      icon: './icon-192.png', badge: './icon-192.png', tag: 'mc-test', data: { url: './#/plan' }
    });
    return 'بعتنا تنبيه تجربة. لو مش ظهر، راجع إعدادات الإشعارات في المتصفح.';
  } catch (e) { return 'مش قادر أبعت تنبيه دلوقتي.'; }
}

function icsEsc(v) {
  return String(v == null ? '' : v).replace(/\\/g, '\\\\').replace(/;/g, '\\;').replace(/,/g, '\\,').replace(/\r?\n/g, '\\n');
}
function icsFold(line) {
  const enc = new TextEncoder();
  if (enc.encode(line).length <= 73) return line;
  let out = '', cur = '', n = 0;
  for (const ch of line) {
    const b = enc.encode(ch).length;
    if (n + b > 73) { out += cur + '\r\n '; cur = ''; n = 0; }
    cur += ch; n += b;
  }
  return out + cur;
}
function planICS() {
  const start = START || todayStr();
  const pad = function (n) { return n < 10 ? '0' + n : '' + n; };
  const ds = function (d) { return d.getFullYear() + pad(d.getMonth() + 1) + pad(d.getDate()); };
  const st = function (d) { return ds(d) + 'T' + pad(d.getHours()) + pad(d.getMinutes()) + '00'; };
  const t = (REM.time || '20:00').split(':');
  const hh = +t[0] || 20, mm = +t[1] || 0;
  const now = new Date();
  const stamp = ds(now) + 'T' + pad(now.getHours()) + pad(now.getMinutes()) + pad(now.getSeconds()) + 'Z';
  const L = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//MindCatalog//AR//EN', 'CALSCALE:GREGORIAN', 'METHOD:PUBLISH', 'X-WR-CALNAME:خطة كتالوج العقل'];
  PLAN.forEach(function (p) {
    const c = CHB[p.c], e = c.ex[p.e];
    const d = new Date(start + 'T00:00:00'); d.setDate(d.getDate() + p.d - 1);
    const a = new Date(d.getFullYear(), d.getMonth(), d.getDate(), hh, mm, 0, 0);
    const b = new Date(a.getTime() + 20 * 60000);
    const title = 'تمرين ' + p.d + ': ' + e.n;
    L.push('BEGIN:VEVENT', 'UID:mc-' + p.d + '-plan@mind-catalog', 'DTSTAMP:' + stamp,
      'DTSTART:' + st(a), 'DTEND:' + st(b),
      'SUMMARY:' + icsEsc(title),
      'DESCRIPTION:' + icsEsc(c.title + ' - ' + e.t + (p.m ? ' (' + p.m + ' دقيقة)' : '')),
      'BEGIN:VALARM', 'ACTION:DISPLAY', 'TRIGGER:-PT15M', 'DESCRIPTION:' + icsEsc(title), 'END:VALARM',
      'END:VEVENT');
  });
  L.push('END:VCALENDAR');
  const blob = new Blob([L.map(icsFold).join('\r\n') + '\r\n'], { type: 'text/calendar;charset=utf-8' });
  const a2 = document.createElement('a');
  a2.href = URL.createObjectURL(blob); a2.download = 'mind-catalog-plan.ics';
  document.body.appendChild(a2); a2.click(); a2.remove();
}

/* ---------- Worksheets: notes, table, drawing, checklist per exercise ---------- */
let wsCur = 0, wsTimer = null;
const WS_CFG = {
  1:{cols:3,heads:['الموقف','الساعة والمكان','اللي كان بيحصل']},
  2:{cols:2,heads:['من برّه','من جوه'],draw:true},
  3:{cols:2,heads:['التطبيق','القرار']},
  4:{cols:2,heads:['وقفت فين','كلمتين']},
  5:{cols:2,heads:['الشيء','المكان الثابت']},
  6:{cols:2,heads:['المحطة','العنصر'],draw:true},
  7:{cols:2,heads:['الاسم','الربط']},
  8:{cols:2,heads:['اللي فاكره','اللي نسيته']},
  9:{cols:2,heads:['السؤال','الإجابة']},
  10:{cols:4,heads:['المادة','بعد يوم','بعد 3 أيام','بعد 7 أيام']},
  11:{cols:2,heads:['السؤال','الجواب']},
  12:{cols:3,heads:['المحاولة','النتيجة','ملاحظة'],seed:['6 أرقام مرة واحدة','4 أرقام','6 أرقام مقسمة 3 و3','أرقام ليها معنى']},
  13:{cols:2,heads:['الموقف','نفعت ولا لأ']},
  14:{cols:2,heads:['الموقف','الفرق']},
  15:{cols:2,heads:['الضغط','في إيدي / أأثر / خارج إيدي'],draw:true},
  16:{cols:3,heads:['الحقائق','الافتراضات','أفكار'],draw:true},
  17:{cols:2,heads:['الشيء','3 استخدامات']},
  18:{cols:2,heads:['المجال','هو حلها إزاي']},
  19:{cols:2,heads:['السؤال','إجابتي']},
  20:{cols:2,heads:['اللي مكمل فيه','لو بدأت النهارده؟']},
  21:{cols:2,heads:['الموقف','تفسير بديل']},
  22:{cols:3,heads:['المهمة','المتوقع','الحقيقي']},
  23:{cols:2,heads:['رأيي','حجج الطرف التاني']},
  24:{cols:2,heads:['المهمة','أصغر خطوة']},
  25:{cols:2,heads:['المهمة','الإحساس']},
  26:{cols:2,heads:['الجزء','الموعد']},
  27:{cols:2,heads:['الساعة والمكان','الإشارة'],draw:true},
  28:{cols:2,heads:['بعد إيه','هعمل إيه']},
  29:{cols:2,heads:['المكان','يسهّل / يصعّب'],draw:true},
  30:{cols:2,heads:['الأمنية','الخطة لو…']},
  31:{cols:2,heads:['الأسبوع','إيه اللي ساعدني / وقفني'],seed:['الأسبوع 1','الأسبوع 2','الأسبوع 3','الأسبوع 4']},
  32:{cols:4,heads:['اليوم','نمت','صحيت','الطاقة والتركيز 1-5'],seed:['يوم 1','يوم 2','يوم 3','يوم 4','يوم 5','يوم 6','يوم 7','يوم 8','يوم 9','يوم 10','يوم 11','يوم 12','يوم 13','يوم 14']},
  33:{cols:4,heads:['اليوم','آخر كوباية','نمت امتى','صحيت حاسس بإيه'],seed:['يوم 1','يوم 2','يوم 3','يوم 4','يوم 5','يوم 6','يوم 7']},
  34:{cols:4,heads:['اليوم','مشيت؟','المزاج قبل','المزاج بعد'],seed:['يوم 1','يوم 2','يوم 3','يوم 4','يوم 5','يوم 6','يوم 7']},
  35:{cols:3,heads:['الكلمة','الموقف','الحاجة']},
  36:{cols:2,heads:['التفسير','الرد']},
  37:{cols:2,heads:['القلق','الخطوة']},
  38:{cols:2,heads:['المهارة الفرعية','تقييمي 1-5']},
  39:{cols:2,heads:['الملاحظة','الهدف القادم']},
  40:{cols:2,heads:['التاريخ','إيه اللي في التسجيل']},
  41:{cols:2,heads:['الخاطرة','أعملها بعدين']},
  42:{cols:2,heads:['الأداة','الخطة'],draw:true}
};
function wsCfg(day) {
  const base = WS_CFG[day] || { cols: 2, heads: ['', ''] };
  const own = WS[day] || {};
  return {
    cols: Math.max(2, own.cols || base.cols || 2),
    heads: own.heads || base.heads || ['', ''],
    draw: true
  };
}
function wsInit(day) {
  const cfg = wsCfg(day), p = PLAN[day - 1], e = p ? CHB[p.c].ex[p.e] : null;
  let checks = (e && e.st ? e.st.map(function (x) { return { t: x, d: false }; }) : []);
  const n = day === 31 ? 28 : (day === 32 ? 14 : ((day === 33 || day === 34) ? 7 : 0));
  if (n) checks = Array.from({ length: n }, function (_, i) { return { t: 'يوم ' + (i + 1), d: false }; });
  const seed = (WS_CFG[day] && WS_CFG[day].seed) || null;
  const rows = seed ? seed.map(function (t) { const r = new Array(Math.max(cfg.cols, 1)).fill(''); r[0] = t; return r; })
                    : [new Array(Math.max(cfg.cols, 1)).fill('')];
  return { note: '', rows: rows, checks: checks, draw: '' };
}
function wsGet(day) {
  day = +day;
  if (!WS[day]) WS[day] = wsInit(day);
  const w = WS[day];
  if (!w.rows) w.rows = [];
  if (!w.checks) w.checks = [];
  return w;
}
function wsSaveSoon(ms) {
  if (wsTimer) clearTimeout(wsTimer);
  wsTimer = setTimeout(function () { LS.set('ws', WS); wsTimer = null; }, ms === undefined ? 400 : ms);
}
function viewWS(day) {
  day = +day; wsCur = day;
  const p = PLAN[day - 1];
  if (!p) return '<div class="card">التمرين مش موجود.</div>';
  const c = CHB[p.c], e = c.ex[p.e], cfg = wsCfg(day), w = wsGet(day);
  const doneN = w.checks.filter(function (x) { return x.d; }).length;
  const checks = w.checks.map(function (it, i) {
    return '<label class="ws-check"><input type="checkbox" data-wchk="' + i + '"' + (it.d ? ' checked' : '') + '><span>' + esc(it.t) + '</span></label>';
  }).join('');
  const rows = w.rows.map(function (r, ri) {
    const cells = [];
    for (let ci = 0; ci < Math.max(cfg.cols, 1); ci++) cells.push('<td><input data-wcell="' + ri + '-' + ci + '" value="' + esc(r[ci] || '') + '" placeholder="…"></td>');
    return '<tr>' + cells.join('') + '<td><button class="ws-del" data-wdel="' + ri + '">✕</button></td></tr>';
  }).join('');
  const isTracker = [31, 32, 33, 34].indexOf(day) >= 0;
  const stepList = isTracker ? '<ol class="steps" style="margin:0 0 14px;font-size:13px">' + e.st.map(function (x) { return '<li>' + esc(x) + '</li>'; }).join('') + '</ol>' : '';
  const tipCard = e.tip ? '<div class="card" style="margin-top:10px"><p class="why" style="margin:0">' + esc(e.tip) + '</p></div>' : '';
  const headCells = cfg.heads.slice(0, cfg.cols).map(function (h) { return '<th>' + esc(h || '') + '</th>'; }).join('');
  const heads = cfg.heads.slice(0, cfg.cols).some(function (h) { return !!(h || '').trim(); }) ? '<thead><tr>' + headCells + '<th></th></tr></thead>' : '';
  return '<div class="card">' +
      '<h1 style="font-size:18px;font-weight:800">' + esc(e.n) + '</h1>' +
      '<p class="muted small" style="margin:6px 0 0">اليوم ' + day + ' من ' + PLAN.length + ' · ' + esc(c.title) + ' · ' + esc(e.t) + '</p>' +
      '<p style="margin:8px 0 0;font-size:13px">' + esc(e.g) + '</p>' +
      (e.done ? '<p class="ws-done">خلصت لما: ' + esc(e.done) + '</p>' : '') +
    '</div>' +
    '<div class="section-title"><h2>خطوات التمرين</h2><span id="wsChkCount">' + doneN + ' من ' + w.checks.length + '</span></div>' +
    '<div class="card">' + stepList + '<div class="ws-checks">' + checks + '</div>' +
      '<div class="ws-addrow"><input id="wsNewChk" placeholder="أضف مهمة أو خطوة"><button class="btn ghost" id="wsAddChk" style="width:auto;padding:8px 14px">أضف</button></div>' +
    '</div>' + tipCard +
    '<div class="section-title"><h2>ملاحظاتي</h2><span>بتتحفظ لوحدها</span></div>' +
    '<div class="card" style="padding:12px"><textarea id="wsNote" class="ws-note" rows="12" placeholder="اكتب هنا كل اللي عايزه عن التمرين…">' + esc(w.note || '') + '</textarea></div>' +
    (cfg.cols ? '<div class="section-title"><h2>الجدول</h2><span>' + cfg.cols + ' أعمدة</span></div>' +
      '<div class="card"><div class="ws-tablewrap"><table class="ws-table">' + heads + '<tbody>' + rows + '</tbody></table></div>' +
      '<div class="row" style="margin-top:10px"><button class="btn ghost" id="wsAddRow">+ صف</button><button class="btn ghost" id="wsAddCol">+ عمود</button></div></div>' : '') +
    (cfg.draw ? '<div class="section-title"><h2>لوحة الرسم</h2><span>ارسم بصباعك</span></div>' +
      '<div class="card"><canvas id="wsCanvas" class="ws-canvas" width="900" height="1200"></canvas>' +
      '<div class="row" style="margin-top:10px"><button class="btn ghost" id="wsClear">امسح اللوحة</button></div></div>' : '') +
    '<p class="credit center" style="margin-top:14px">ورقة شغل جوه التطبيق · مش نقل من نص الكتاب</p>';
}

function bindWS() {
  const day = wsCur, w = wsGet(day);
  const note = $('#wsNote');
  if (note) {
    const fit = function () { note.style.height = 'auto'; note.style.height = Math.max(note.scrollHeight, Math.round(window.innerHeight * 0.55)) + 'px'; };
    fit();
    note.addEventListener('input', function () { w.note = note.value; fit(); wsSaveSoon(); });
    window.addEventListener('resize', fit);
  }
  document.querySelectorAll('[data-wcell]').forEach(function (inp) {
    inp.addEventListener('input', function () {
      const q = inp.dataset.wcell.split('-'), r = +q[0], ci = +q[1];
      if (!w.rows[r]) w.rows[r] = [];
      w.rows[r][ci] = inp.value;
      wsSaveSoon();
    });
  });
  document.querySelectorAll('[data-wchk]').forEach(function (cb) {
    cb.addEventListener('change', function () {
      const it = w.checks[+cb.dataset.wchk];
      if (!it) return;
      it.d = cb.checked;
      const cnt = $('#wsChkCount');
      if (cnt) cnt.textContent = w.checks.filter(function (x) { return x.d; }).length + ' من ' + w.checks.length;
      wsSaveSoon(0);
    });
  });
  const cv = $('#wsCanvas');
  if (cv) {
    const ctx = cv.getContext('2d');
    ctx.fillStyle = '#ffffff'; ctx.fillRect(0, 0, cv.width, cv.height);
    ctx.lineWidth = 4; ctx.lineCap = 'round'; ctx.lineJoin = 'round'; ctx.strokeStyle = '#26314a';
    if (w.draw) { const img = new Image(); img.onload = function () { ctx.drawImage(img, 0, 0, cv.width, cv.height); }; img.src = w.draw; }
    let on = false, lx = 0, ly = 0;
    const pos = function (ev) { const r = cv.getBoundingClientRect(); return { x: (ev.clientX - r.left) * cv.width / r.width, y: (ev.clientY - r.top) * cv.height / r.height }; };
    cv.addEventListener('pointerdown', function (ev) {
      on = true; try { cv.setPointerCapture(ev.pointerId); } catch (e) {}
      const q = pos(ev); lx = q.x; ly = q.y;
      ctx.beginPath(); ctx.moveTo(lx, ly); ctx.lineTo(lx + 0.1, ly + 0.1); ctx.stroke();
      ev.preventDefault();
    });
    cv.addEventListener('pointermove', function (ev) {
      if (!on) return;
      const q = pos(ev);
      ctx.beginPath(); ctx.moveTo(lx, ly); ctx.lineTo(q.x, q.y); ctx.stroke();
      lx = q.x; ly = q.y; ev.preventDefault();
    });
    const stop = function () {
      if (!on) return;
      on = false;
      try { w.draw = cv.toDataURL('image/jpeg', 0.6); } catch (e) {}
      wsSaveSoon(0);
    };
    cv.addEventListener('pointerup', stop);
    cv.addEventListener('pointercancel', stop);
    cv.addEventListener('pointerleave', stop);
  }
}

async function shareProgress() {
  const pct = Math.round(TOTAL ? doneCount() / TOTAL * 100 : 0);
  const cv = document.createElement('canvas');
  cv.width = 1080; cv.height = 1350;
  const x = cv.getContext('2d');
  const g = x.createLinearGradient(0, 0, 1080, 1350);
  g.addColorStop(0, '#8a72e6'); g.addColorStop(1, '#45aedd');
  x.fillStyle = g; x.fillRect(0, 0, 1080, 1350);
  x.fillStyle = 'rgba(255,255,255,.12)'; x.beginPath(); x.arc(960, 180, 300, 0, 7); x.fill();
  x.fillStyle = 'rgba(255,255,255,.10)'; x.beginPath(); x.arc(90, 1180, 260, 0, 7); x.fill();
  x.textAlign = 'center'; x.direction = 'rtl'; x.fillStyle = '#fff';
  x.font = 'bold 74px Cairo, system-ui, sans-serif'; x.fillText('كتالوج العقل', 540, 220);
  x.font = '36px Cairo, system-ui, sans-serif'; x.fillText('دليل عملي للانتباه والذاكرة والقرارات', 540, 288);
  x.font = 'bold 210px Cairo, system-ui, sans-serif'; x.fillText(pct + '%', 540, 640);
  x.font = 'bold 46px Cairo, system-ui, sans-serif'; x.fillText(doneCount() + ' من ' + TOTAL + ' تمرين', 540, 748);
  x.fillText('🔥 ' + streak() + ' يوم متتابع', 540, 840);
  x.font = '36px Cairo, system-ui, sans-serif'; x.fillText('كل يوم خطوة صغيرة، والخطوة بتفرق.', 540, 972);
  x.font = '26px Cairo, system-ui, sans-serif'; x.fillStyle = 'rgba(255,255,255,.85)';
  x.fillText('mind-catalog · Powered by: Fr.charbel', 540, 1272);
  const blob = await new Promise(function (r) { cv.toBlob(r, 'image/png'); });
  if (!blob) { alert('مش قادر أجهز الصورة.'); return; }
  const file = new File([blob], 'mind-catalog.png', { type: 'image/png' });
  if (navigator.canShare && navigator.canShare({ files: [file] })) {
    try { await navigator.share({ files: [file], text: 'تقدمي في كتالوج العقل' }); return; }
    catch (e) { if (e && e.name === 'AbortError') return; }
  }
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob); a.download = 'mind-catalog.png';
  document.body.appendChild(a); a.click(); a.remove();
}

document.addEventListener('click', (ev) => {
  const t = ev.target;
  if (!t || !t.closest) return;
  const sbtn = t.closest('[data-scale] button');
  if (sbtn) {
    const sc = sbtn.closest('[data-scale]');
    sc.querySelectorAll('button').forEach(x => x.classList.remove('on'));
    sbtn.classList.add('on');
    sc.dataset.value = sbtn.dataset.v;
    updateTestCount();
    return;
  }
  const pl = t.closest('[data-plan]');
  if (pl) { togglePlanDay(+pl.dataset.plan); return; }
  const ex = t.closest('[data-ex]');
  if (ex) { if (t.closest('a')) return; toggleEx(ex.dataset.ex); return; }
  if (t.closest('#printPlan')) { location.hash = '#/print'; return; }
  if (t.closest('#doPrint')) { window.print(); return; }
  if (t.closest('#icsPlan')) { planICS(); return; }
  if (t.closest('#remTest')) { testReminder().then(function (m) { const el = $('#remMsg'); if (el) el.textContent = m; }); return; }
  if (t.closest('#shareBtn')) { shareProgress(); return; }
  if (t.closest('#wsAddRow')) { const w = wsGet(wsCur); w.rows.push(new Array(wsCfg(wsCur).cols).fill('')); LS.set('ws', WS); render(); return; }
  if (t.closest('#wsAddCol')) {
    const w = wsGet(wsCur), cfg = wsCfg(wsCur);
    w.cols = cfg.cols + 1;
    w.heads = cfg.heads.slice(0, cfg.cols).concat(['']);
    w.rows.forEach(function (r) { while (r.length < w.cols) r.push(''); });
    LS.set('ws', WS); render(); return;
  }
  const wdel = t.closest('[data-wdel]');
  if (wdel) { const w = wsGet(wsCur); w.rows.splice(+wdel.dataset.wdel, 1); LS.set('ws', WS); render(); return; }
  if (t.closest('#wsAddChk')) {
    const inp = $('#wsNewChk'), v = inp ? inp.value.trim() : '';
    if (v) { const w = wsGet(wsCur); w.checks.push({ t: v, d: false }); LS.set('ws', WS); render(); }
    return;
  }
  if (t.closest('#wsClear')) { if (confirm('تمسح الرسم كله؟')) { const w = wsGet(wsCur); w.draw = ''; LS.set('ws', WS); render(); } return; }
  if (t.closest('#saveTest')) { saveTest(); return; }
  if (t.closest('#saveBoard')) { saveBoard(); return; }
});

$('#backBtn').addEventListener('click', () => history.back());
$('#themeBtn').addEventListener('click', () => {
  const cur = document.documentElement.getAttribute('data-theme') === 'dark' ? 'light' : 'dark';
  document.documentElement.setAttribute('data-theme', cur);
  LS.set('theme', cur);
  $('#themeBtn').textContent = cur === 'dark' ? '☀️' : '🌙';
});
const savedTheme = LS.get('theme', 'light');
document.documentElement.setAttribute('data-theme', savedTheme);
$('#themeBtn').textContent = savedTheme === 'dark' ? '☀️' : '🌙';
window.addEventListener('hashchange', render);
render();
armReminder();
if ('serviceWorker' in navigator) navigator.serviceWorker.register('sw.js').catch(() => {});
