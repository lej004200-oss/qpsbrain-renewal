/* =========================================================
   QPS브레인 홈페이지 리뉴얼 – 공통 스크립트
   ========================================================= */
(function () {
  'use strict';

  var body = document.body;
  var ROOT = body.getAttribute('data-root') || './';
  var PAGE = body.getAttribute('data-page') || '';

  /* ---------------------------------------------------------
     문의 폼 전송 설정
     ---------------------------------------------------------
     - 비어 있으면 "데모 모드"로 동작합니다(전송 없이 완료 화면만 표시).
     - 실제 연동 시 아래 주소에 POST 하면 됩니다.
       예) Google Apps Script 웹앱 URL, Formspree, 자체 API 등
       전송 데이터는 JSON: { category, name, company, tel, email, zipcode,
                             address, title, content, file, agree, page, createdAt }
     --------------------------------------------------------- */
  var INQUIRY_ENDPOINT = '';

  /* ---------------------------------------------------------
     공통 UI
     --------------------------------------------------------- */
  function initHeader() {
    var header = document.getElementById('header');
    var burger = document.querySelector('.burger');
    var toTop = document.querySelector('.to-top');

    function onScroll() {
      var y = window.scrollY || window.pageYOffset;
      if (header) header.classList.toggle('is-scrolled', y > 10);
      if (toTop) toTop.classList.toggle('is-on', y > 500);
    }
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();

    if (burger) {
      burger.addEventListener('click', function () {
        var open = body.classList.toggle('nav-open');
        burger.setAttribute('aria-expanded', open ? 'true' : 'false');
      });
    }
    if (toTop) {
      toTop.addEventListener('click', function () {
        window.scrollTo({ top: 0, behavior: 'smooth' });
      });
    }
    // mobile nav: #gnb 구조를 복제
    var mnav = document.getElementById('mnav');
    var gnb = document.getElementById('gnb');
    if (mnav && gnb) {
      var box = mnav.querySelector('.mnav-body');
      if (box) {
        gnb.querySelectorAll(':scope > ul > li').forEach(function (li) {
          var g = document.createElement('div');
          g.className = 'group';
          var top = li.querySelector(':scope > a');
          var a = document.createElement('a');
          a.href = top.getAttribute('href');
          a.textContent = top.textContent;
          g.appendChild(a);
          var ul = document.createElement('ul');
          li.querySelectorAll('.submenu a').forEach(function (s) {
            var l = document.createElement('li');
            var sa = document.createElement('a');
            sa.href = s.getAttribute('href');
            sa.textContent = s.textContent;
            if (s.classList.contains('is-current')) sa.className = 'is-current';
            l.appendChild(sa);
            ul.appendChild(l);
          });
          g.appendChild(ul);
          box.appendChild(g);
        });
      }
      mnav.querySelectorAll('a').forEach(function (a) {
        a.addEventListener('click', function () { body.classList.remove('nav-open'); });
      });
    }
    // ESC 로 모바일 메뉴/모달 닫기
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape') {
        body.classList.remove('nav-open');
        document.querySelectorAll('.modal.is-open').forEach(function (m) {
          m.classList.remove('is-open');
        });
      }
    });
  }

  function initReveal() {
    var targets = document.querySelectorAll('.reveal');
    if (!targets.length) return;
    if (!('IntersectionObserver' in window)) {
      targets.forEach(function (t) { t.classList.add('is-in'); });
      return;
    }
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting) {
          en.target.classList.add('is-in');
          io.unobserve(en.target);
        }
      });
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.06 });
    targets.forEach(function (t) { io.observe(t); });
  }

  function initModals() {
    document.querySelectorAll('[data-modal-open]').forEach(function (btn) {
      btn.addEventListener('click', function (e) {
        e.preventDefault();
        var m = document.getElementById(btn.getAttribute('data-modal-open'));
        if (m) m.classList.add('is-open');
      });
    });
    document.querySelectorAll('.modal').forEach(function (m) {
      m.addEventListener('click', function (e) {
        if (e.target === m) m.classList.remove('is-open');
      });
      var close = m.querySelector('[data-modal-close]');
      if (close) close.addEventListener('click', function () { m.classList.remove('is-open'); });
    });
  }

  /* ---------------------------------------------------------
     Curriculum – 목록 페이지
     --------------------------------------------------------- */
  function cssPath(p) { return ROOT + 'assets/images/sub/' + p; }

  function courseHref(id) { return ROOT + 'curriculum/course.html?id=' + encodeURIComponent(id); }

  function renderCurriculum(key) {
    var data = window.QPS_CURRICULUM && window.QPS_CURRICULUM[key];
    if (!data) return;
    var catList = document.getElementById('catList');
    var panel = document.getElementById('catPanel');
    if (!catList || !panel) return;

    var allCourses = [];
    data.categories.forEach(function (c) { allCourses = allCourses.concat(c.courses || []); });
    var counter = document.getElementById('courseCount');
    if (counter) counter.textContent = allCourses.length;

    catList.innerHTML = data.categories.map(function (c, i) {
      return '<button type="button" class="cat-btn" role="tab" data-idx="' + i + '" aria-selected="' + (i === 0) + '">' +
        '<span class="ic">' +
        '<img class="off" src="' + cssPath(c.icon) + '.png" alt="">' +
        '<img class="on" src="' + cssPath(c.icon + '-on') + '.png" alt="">' +
        '</span><span>' + c.name + '</span></button>';
    }).join('');

    function paint(i) {
      var c = data.categories[i];
      var courses = c.courses || [];
      var html = '';
      html += '<div class="cat-photo"><img src="' + cssPath(c.img) + '.jpg" alt="' + c.name + ' 교육"></div>';
      html += '<div class="cat-bar"><h2>' + c.name + '</h2><span>' + data.eng + '</span></div>';
      html += '<div class="cat-body">' +
        '<div><div class="tit">목적</div><ul class="dot-list">' +
        c.purpose.map(function (t) { return '<li>' + t + '</li>'; }).join('') +
        '</ul></div>' +
        '<div><div class="tit">내용</div><ul class="dot-list">' +
        c.content.map(function (t) { return '<li>' + t + '</li>'; }).join('') +
        '</ul></div>' +
        '</div>';

      // 과정 목록 (클릭하면 상세 소개 페이지)
      html += '<div class="courses"><div class="courses-head"><h3>교육 과정</h3><span>' +
        (courses.length ? '총 ' + courses.length + '개 과정 · 과정을 선택하면 상세 소개를 볼 수 있습니다' : '과정 소개 준비 중') +
        '</span></div>';
      if (courses.length) {
        html += '<div class="course-grid">' + courses.map(function (co) {
          return '<a class="course-card" href="' + courseHref(co.id) + '">' +
            '<span class="no">' + co.no + '</span>' +
            '<h4>' + co.title + '</h4>' +
            '<p class="goal">' + co.goal[0] + '</p>' +
            '<span class="meta-line"><em>' + co.method + '</em><em>' + co.time + '</em></span>' +
            '<span class="more">자세히 보기 →</span>' +
            '</a>';
        }).join('') + '</div>';
      } else {
        if (c.link) {
          html += '<div class="empty-note"><strong>' + c.name + '</strong> 과정의 상세 소개는 ' +
            (c.link.type === 'personal' ? 'Personal 교육' : 'Business 교육') + ' 커리큘럼에서 이어집니다. ' +
            '같은 주제의 과정을 아래에서 확인하실 수 있습니다.' +
            '<div><a class="btn btn-line btn-sm" href="' + ROOT + 'curriculum/' + c.link.type + '.html#' + c.link.category + '">' + c.link.label + ' →</a></div>' +
            '</div>';
        } else {
          html += '<div class="empty-note"><strong>' + c.name + '</strong> 세부 과정 소개를 준비하고 있습니다. ' +
            '교육 목적과 내용을 참고하시고, 기업·기관 맞춤 구성은 온라인 문의로 상담받으실 수 있습니다.' +
            '<div><a class="btn btn-line btn-sm" href="' + ROOT + 'contact/inquiry.html?course=' + encodeURIComponent(c.name) + '">이 과정 문의하기 →</a></div>' +
            '</div>';
        }
      }
      html += '</div>';

      panel.innerHTML = html;
      catList.querySelectorAll('.cat-btn').forEach(function (b, bi) {
        b.setAttribute('aria-selected', String(bi === i));
      });
    }

    catList.addEventListener('click', function (e) {
      var btn = e.target.closest('.cat-btn');
      if (!btn) return;
      paint(Number(btn.getAttribute('data-idx')));
    });

    // URL hash 로 특정 카테고리 열기 (#self 등)
    var start = 0;
    if (location.hash) {
      var id = location.hash.slice(1);
      var found = data.categories.findIndex(function (c) { return c.id === id; });
      if (found > -1) start = found;
    }
    paint(start);
  }

  /* ---------------------------------------------------------
     Curriculum – 과정 상세
     --------------------------------------------------------- */
  function findCourse(id) {
    var cur = window.QPS_CURRICULUM || {};
    var keys = ['business', 'personal'];
    for (var k = 0; k < keys.length; k++) {
      var d = cur[keys[k]];
      if (!d) continue;
      for (var i = 0; i < d.categories.length; i++) {
        var c = d.categories[i];
        for (var j = 0; j < (c.courses || []).length; j++) {
          if (c.courses[j].id === id) {
            return { track: d, trackKey: keys[k], cat: c, course: c.courses[j], catIndex: i };
          }
        }
      }
    }
    return null;
  }

  function renderCourse() {
    var host = document.getElementById('coursePage');
    if (!host) return;
    var id = new URLSearchParams(location.search).get('id');
    var hit = id ? findCourse(id) : null;
    if (!hit) {
      host.innerHTML = '<div class="wrap page"><div class="empty-note">요청하신 과정을 찾을 수 없습니다.' +
        '<div><a class="btn btn-primary btn-sm" href="' + ROOT + 'curriculum/business.html">Business 교육 과정 보기</a></div></div></div>';
      return;
    }
    var c = hit.cat, co = hit.course, track = hit.track;
    var target = c.target || track.target;
    document.title = co.title + ' | ' + c.name + ' | QPS브레인';

    var head = document.getElementById('courseHead');
    head.innerHTML = '<div class="wrap">' +
      '<a class="badge" href="' + ROOT + 'curriculum/' + hit.trackKey + '.html#' + c.id + '">' + track.label + ' · ' + c.name + '</a>' +
      '<h1>' + co.title + '</h1>' +
      '<p class="sub">' + co.goal[0] + '</p>' +
      '<div class="chips">' +
      '<span><b>교육 방법</b> ' + co.method + '</span>' +
      '<span><b>교육 시간</b> ' + co.time + '</span>' +
      '<span><b>교육 대상</b> ' + target + '</span>' +
      '</div></div>';

    var related = (c.courses || []).filter(function (x) { return x.id !== co.id; }).slice(0, 4);
    var bodyHtml = '<div class="wrap">' +
      '<nav class="crumb" style="margin:0 0 26px;color:#8b93a3">' +
      '<a href="' + ROOT + 'index.html">HOME</a><span>›</span>' +
      '<a href="' + ROOT + 'curriculum/' + hit.trackKey + '.html">' + track.label + '</a><span>›</span>' +
      '<span class="here" style="color:#4b5568">' + c.name + '</span><span>›</span>' +
      '<span class="here" style="color:#4b5568">' + co.title + '</span>' +
      '</nav>' +
      '<div class="course-layout">' +
      '<div class="course-main">' +
      '<section><h2>교육 목표 · 기대 효과</h2><div class="box"><ul class="goal-list">' +
      co.goal.map(function (g) { return '<li>' + g + '</li>'; }).join('') +
      '</ul></div></section>' +
      '<section><h2>주요 내용</h2><div class="box soft"><div class="outline-grid">' +
      co.outline.map(function (o, i) {
        return '<div class="outline-item"><span class="n">0' + (i + 1) + '</span><p>' + o + '</p></div>';
      }).join('') +
      '</div></div></section>' +
      '<section><h2>QPS브레인 교육의 특징</h2><div class="box"><div class="outline-grid cols-3">' +
      '<div class="outline-item"><span class="n">01</span><p><b>진단 기반 설계</b><br>자가진단·유형 진단으로 참여자의 현재 상태를 먼저 확인합니다.</p></div>' +
      '<div class="outline-item"><span class="n">02</span><p><b>실습 중심 진행</b><br>시뮬레이션·롤플레잉·조별 실습으로 배운 내용을 바로 적용합니다.</p></div>' +
      '<div class="outline-item"><span class="n">03</span><p><b>현장 적용</b><br>사례와 데이터를 활용해 실무에 옮길 수 있는 형태로 정리합니다.</p></div>' +
      '</div></div></section>' +
      '</div>' +
      '<aside class="course-aside">' +
      '<div class="aside-photo"><img src="' + cssPath(c.img) + '.jpg" alt="' + co.title + '"></div>' +
      '<div class="spec"><dl>' +
      '<div class="row"><dt>구분</dt><dd>' + track.label + ' · ' + c.name + '</dd></div>' +
      '<div class="row"><dt>교육 방법</dt><dd>' + co.method + '</dd></div>' +
      '<div class="row"><dt>교육 시간</dt><dd>' + co.time + '</dd></div>' +
      '<div class="row"><dt>교육 대상</dt><dd>' + target + '</dd></div>' +
      '</dl></div>' +
      '<div class="cta-box"><h3>이 과정, 우리 조직에 맞게</h3>' +
      '<p>대상·인원·시간에 맞춘 맞춤 구성을 제안해 드립니다.</p>' +
      '<a class="btn btn-white" href="' + ROOT + 'contact/inquiry.html?course=' + encodeURIComponent(co.title) + '">온라인 문의하기</a>' +
      '<div class="tel">T. 02-400-1447</div></div>' +
      '</aside></div>';
    if (related.length) {
      bodyHtml += '<div class="related"><h2>' + c.name + '의 다른 과정</h2><div class="related-grid">' +
        related.map(function (r) {
          return '<a href="' + courseHref(r.id) + '"><small>' + r.no + '</small>' + r.title + '</a>';
        }).join('') + '</div></div>';
    }
    bodyHtml += '<div class="related" style="border-top:0;padding-top:0"><a class="btn btn-line" href="' +
      ROOT + 'curriculum/' + hit.trackKey + '.html#' + c.id + '">← ' + c.name + ' 과정 목록으로</a></div>';
    bodyHtml += '</div>';
    host.innerHTML = bodyHtml;
  }

  /* ---------------------------------------------------------
     Contact – 온라인 컨텐츠
     --------------------------------------------------------- */
  function renderBoard() {
    var list = document.getElementById('boardList');
    if (!list) return;
    var items = window.QPS_BOARD || [];
    var tabs = document.querySelectorAll('.board-tabs button');
    var pager = document.getElementById('boardPager');
    var totalEl = document.getElementById('boardTotal');
    var PER = 9;
    var state = { cat: '전체', page: 1 };

    function filtered() {
      return state.cat === '전체' ? items : items.filter(function (i) { return i.cat === state.cat; });
    }

    function paint() {
      var data = filtered();
      var pages = Math.max(1, Math.ceil(data.length / PER));
      if (state.page > pages) state.page = pages;
      var slice = data.slice((state.page - 1) * PER, state.page * PER);
      if (totalEl) totalEl.innerHTML = '전체 <b>' + data.length + '</b>건';
      list.innerHTML = slice.length ? slice.map(function (it) {
        var link = 'https://qpsbrain.com/contact/contents.php?boardid=contents&mode=view&idx=' + it.idx;
        var thumb = it.thumb
          ? '<img src="' + ROOT + 'assets/' + it.thumb + '" alt="" loading="lazy">'
          : '<span class="ph">QPS BRAIN</span>';
        return '<a class="post" href="' + link + '" target="_blank" rel="noopener">' +
          '<div class="thumb">' + thumb + '</div>' +
          '<div class="body"><span class="cat">' + (it.cat || '소식') + '</span>' +
          '<h3>' + it.title + '</h3>' +
          '<span class="date">' + it.date + '</span></div></a>';
      }).join('') : '<div class="empty-note" style="grid-column:1/-1">해당 분류의 게시글이 없습니다.</div>';

      if (pager) {
        var html = '<button type="button" data-go="prev" ' + (state.page === 1 ? 'disabled' : '') + '>‹</button>';
        for (var p = 1; p <= pages; p++) {
          html += '<button type="button" data-page="' + p + '" class="' + (p === state.page ? 'active' : '') + '">' + p + '</button>';
        }
        html += '<button type="button" data-go="next" ' + (state.page === pages ? 'disabled' : '') + '>›</button>';
        pager.innerHTML = html;
      }
    }

    tabs.forEach(function (t) {
      t.addEventListener('click', function () {
        tabs.forEach(function (x) { x.classList.remove('active'); });
        t.classList.add('active');
        state.cat = t.getAttribute('data-cat');
        state.page = 1;
        paint();
      });
    });
    if (pager) {
      pager.addEventListener('click', function (e) {
        var b = e.target.closest('button');
        if (!b) return;
        var go = b.getAttribute('data-go');
        if (go === 'prev') state.page = Math.max(1, state.page - 1);
        else if (go === 'next') state.page = state.page + 1;
        else if (b.getAttribute('data-page')) state.page = Number(b.getAttribute('data-page'));
        paint();
        list.scrollIntoView({ behavior: 'smooth', block: 'start' });
      });
    }
    paint();
  }

  /* ---------------------------------------------------------
     Contact – 온라인 문의
     --------------------------------------------------------- */
  function initInquiry() {
    var form = document.getElementById('inquiryForm');
    if (!form) return;

    // 과정 상세에서 넘어온 경우 제목/문의분류 자동 채움
    var course = new URLSearchParams(location.search).get('course');
    if (course) {
      var titleEl = form.querySelector('[name="title"]');
      var contentEl = form.querySelector('[name="content"]');
      var catEl = form.querySelector('[name="category"]');
      if (titleEl && !titleEl.value) titleEl.value = course + ' 과정 문의';
      if (contentEl && !contentEl.value) contentEl.value = '「' + course + '」 과정에 대해 문의드립니다.\n\n· 희망 교육 시기 : \n· 교육 대상 / 인원 : ';
      if (catEl) catEl.value = '강의 문의';
    }

    // 이메일 도메인 선택
    var domain = form.querySelector('[name="emailDomain"]');
    var domainInput = form.querySelector('[name="emailDomainText"]');
    if (domain) {
      domain.addEventListener('change', function () {
        if (domain.value === 'direct') {
          if (domainInput) { domainInput.style.display = ''; domainInput.readOnly = false; domainInput.value = ''; domainInput.focus(); }
        } else if (domainInput) {
          domainInput.style.display = 'none';
          domainInput.value = domain.value;
        }
      });
    }

    // 첨부파일 이름 표시
    var file = form.querySelector('[name="file"]');
    var fileName = form.querySelector('.file-name');
    if (file && fileName) {
      file.addEventListener('change', function () {
        fileName.textContent = file.files && file.files[0] ? file.files[0].name : '선택된 파일 없음';
      });
    }

    function setError(field, msg) {
      var wrap = field.closest('.field');
      if (!wrap) return;
      wrap.classList.add('has-error');
      var err = wrap.querySelector('.err');
      if (err && msg) err.textContent = msg;
    }
    form.querySelectorAll('.field').forEach(function (f) {
      f.addEventListener('input', function () { f.classList.remove('has-error'); });
      f.addEventListener('change', function () { f.classList.remove('has-error'); });
    });

    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var data = new FormData(form);
      var required = [
        ['name', '성명을 입력해 주세요.'],
        ['tel', '연락처를 입력해 주세요.'],
        ['emailId', '이메일을 입력해 주세요.'],
        ['title', '제목을 입력해 주세요.'],
        ['content', '문의 내용을 입력해 주세요.']
      ];
      var ok = true;
      required.forEach(function (r) {
        var el = form.querySelector('[name="' + r[0] + '"]');
        if (el && !String(el.value || '').trim()) { setError(el, r[1]); ok = false; }
      });
      var emailId = form.querySelector('[name="emailId"]');
      var emailDomain = form.querySelector('[name="emailDomainText"]');
      var email = (emailId ? emailId.value : '') + '@' + (emailDomain ? emailDomain.value : '');
      if (emailId && emailId.value && !/^[^@\s]+@[^@\s]+\.[^@\s]{2,}$/.test(email)) {
        setError(emailId, '이메일 형식을 확인해 주세요.');
        ok = false;
      }
      var agree = form.querySelector('[name="agree"]');
      if (agree && !agree.checked) {
        setError(agree, '개인정보 수집·이용에 동의해 주세요.');
        ok = false;
      }
      if (!ok) {
        var firstErr = form.querySelector('.field.has-error');
        if (firstErr) firstErr.scrollIntoView({ behavior: 'smooth', block: 'center' });
        return;
      }

      var payload = {
        category: data.get('category') || '',
        name: data.get('name') || '',
        company: data.get('company') || '',
        tel: data.get('tel') || '',
        email: email,
        zipcode: data.get('zipcode') || '',
        address: data.get('address') || '',
        title: data.get('title') || '',
        content: data.get('content') || '',
        file: file && file.files[0] ? file.files[0].name : '',
        agree: !!(agree && agree.checked),
        page: PAGE,
        createdAt: new Date().toISOString()
      };

      var doneEl = document.getElementById('inquiryDone');
      var wrapEl = document.getElementById('inquiryWrap');
      var summary = document.getElementById('doneSummary');
      if (summary) {
        summary.innerHTML =
          '<div><dt>문의분류</dt><dd>' + payload.category + '</dd></div>' +
          '<div><dt>성명</dt><dd>' + payload.name + (payload.company ? ' / ' + payload.company : '') + '</dd></div>' +
          '<div><dt>연락처</dt><dd>' + payload.tel + '</dd></div>' +
          '<div><dt>이메일</dt><dd>' + payload.email + '</dd></div>' +
          '<div><dt>제목</dt><dd>' + payload.title + '</dd></div>';
      }

      function showDone() {
        if (wrapEl) wrapEl.style.display = 'none';
        if (doneEl) {
          doneEl.style.display = 'block';
          doneEl.scrollIntoView({ behavior: 'smooth', block: 'center' });
        }
      }

      if (!INQUIRY_ENDPOINT) {
        // 데모 모드: 실제 전송 없이 완료 화면만 표시
        console.info('[QPS브레인 문의 – 데모] 전송 데이터', payload);
        showDone();
        return;
      }
      fetch(INQUIRY_ENDPOINT, {
        method: 'POST',
        mode: 'no-cors',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      }).then(showDone).catch(function (err) {
        console.error('문의 전송 실패', err);
        alert('문의 전송에 실패했습니다. 잠시 후 다시 시도하시거나 02-400-1447로 연락해 주세요.');
      });
    });

    var resetBtn = document.getElementById('inquiryReset');
    if (resetBtn) {
      resetBtn.addEventListener('click', function () {
        form.reset();
        var dn = document.getElementById('inquiryDone');
        var wr = document.getElementById('inquiryWrap');
        if (dn) dn.style.display = 'none';
        if (wr) wr.style.display = 'block';
        window.scrollTo({ top: 0, behavior: 'smooth' });
      });
    }
  }

  /* ---------------------------------------------------------
     boot
     --------------------------------------------------------- */
  document.addEventListener('DOMContentLoaded', function () {
    initHeader();
    initReveal();
    initModals();
    if (PAGE === 'curriculum') {
      renderCurriculum(body.getAttribute('data-track') || 'business');
    }
    if (PAGE === 'course') renderCourse();
    if (PAGE === 'contents') renderBoard();
    if (PAGE === 'inquiry') initInquiry();
  });
})();
