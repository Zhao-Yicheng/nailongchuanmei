/* 奶龙传媒学院 · 开场动画与校区转盘 */

(() => {
  const stay = new URLSearchParams(location.search).has('stay'); // 演示用：选了校区也不跳转，重新播放
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const DELAY = reduce ? 1200 : 2450; // 阶段B固定时长：进度条后 70% + logo 扫色（ms）
  const EXIT = reduce ? 0 : 450;      // 选中扇区后的离场动画时长（ms）
  const CLICK_GUARD = 350;            // 扇区刚出现时忽略点击，免得「跳过动画」的那一下直接点进某个校区

  /* ==================== 校区配置 ====================
     想改成 3 / 4 / 5 个校区：只需在下面数组里增删条目，保存刷新即可。
     - name  校区名（显示在大字）
     - img   校区截图（建议 1920 宽 webp；原始大图见 resource/，用 PIL 等工具转一下）
     - href  点击后跳转的网址
     扇形、射线数量、标签位置都会按数量自动重算，无其它需要改的地方。
     LQIP（模糊占位底图，key 对应上面的 img 路径）：内联 base64、零额外请求，
     清晰图就绪前先以 CSS 背景渲染；换图后想保留该效果，用同款图重生成即可。 */
  const LQIP = {
    "assets/campus-mtgc.webp": "data:image/webp;base64,UklGRqoAAABXRUJQVlA4IJ4AAACQBgCdASowABsAPqFEmUmmJCKhOrZoAMAUCWIAnTAGhFky34M3MmWewRBap5WegR40H2irqozxjws3BfGAAP6jaqQf2BqsxAgUui0mfTJ79ZlNspJpi+29LMamat0FOf3eUHE6vD2OFebbCMp3RCiJuuVcXj3agRTVLLjcgIv3L3fz/xzC0ptPGTIJWX0dEy7SZl644/oz/kvSjChAAA==",
    "assets/campus-cuz.webp": "data:image/webp;base64,UklGRsgAAABXRUJQVlA4ILwAAABwBgCdASowABsAPqU8m0mmIyKhOrmYAMAUiWgAnTNHOred8Q8FvQFgi5xfMJ72B4+/sh8NyXXj2HribgAA/uRYuXZx665g2BQH4f+LxLWo3KP/f3TW0zRMB+FlMhGki73L52AKHJC+1u2Sn4dMWHlRx8Ywniy+zRPNgC25qD6sQLYTYoDhNugkaDQdVzy8JbkdgTCyn0SLEWy5CRErt9J7eC0IQcxmZip1sNF21FXVPgpq4bi9vevKs8sAAA==",
  };
  const UNIV = "奶龙传媒学院";
  const CAMPUSES = [
    { name: "媒体工程学院", img: "assets/campus-mtgc.webp", href: "https://mtgc.cuz.edu.cn/" },
    { name: "总校官网",     img: "assets/campus-cuz.webp",  href: "https://www.cuz.edu.cn/" },
  ];
  /* ================================================= */

  const body = document.body;
  body.style.setProperty('--delay', DELAY + 'ms');
  if (stay) document.getElementById('hint').textContent += '（演示模式，不会真的跳转）';

  /* ---------- 按配置生成 N 个扇区 + N 条射线（替换静态兜底） ---------- */
  const wheel = document.querySelector('.wheel');
  const N = CAMPUSES.length;
  const R = 150;  // 扇形顶点距离（vmax）
  const D = 27;   // 标签距中心距离（vmin）
  const rad = d => d * Math.PI / 180;
  // 极坐标 -> calc() 坐标点（屏幕坐标：0° 向右，顺时针为正）
  const fmt = (v, unit) => (v < 0 ? `- ${(-v).toFixed(2)}${unit}` : `+ ${v.toFixed(2)}${unit}`);
  const pt = deg => { const a = rad(deg); return `calc(50% ${fmt(R * Math.cos(a), 'vmax')}) calc(50% ${fmt(R * Math.sin(a), 'vmax')})`; };
  const labelPos = (deg, d) => { const a = rad(deg); return `left: calc(50% ${fmt(d * Math.cos(a), 'vmin')}); top: calc(50% ${fmt(d * Math.sin(a), 'vmin')})`; };

  let html = '';
  for (let i = 0; i < N; i++) {
    const c = (270 - i * 360 / N + 360) % 360;   // 第 i 个扇区的中线角度：270° 起，依次均分
    const h = 180 / N;                            // 每个扇区半角
    const clip = N === 1 ? 'none' : `polygon(50% 50%, ${pt(c - h)}, ${pt(c)}, ${pt(c + h)})`;
    const c2 = CAMPUSES[i];
    const bg = LQIP[c2.img]; // 模糊占位底图（内联，零请求）
    html += `<a class="sector" href="${c2.href}" aria-label="${UNIV}${c2.name}" style="clip-path: ${clip}${bg ? `; background-image: url(${bg})` : ''}">`
          + `<img src="${c2.img}" alt="" width="1920" height="1090">`
          + `<span class="sector-label" style="${labelPos(c, D)}"><small>${UNIV}</small><b>${c2.name}</b></span></a>`;
  }
  for (let i = 0; i < N; i++) {                   // 射线 = 相邻扇区的边界
    const b = (270 - i * 360 / N - 180 / N + 360) % 360;
    html += `<i class="ray" style="--a: ${b.toFixed(2)}deg"></i>`;
  }
  wheel.innerHTML = html;

  // 清晰截图加载完再加 .loaded 触发淡入；缓存已就绪的直接显示
  wheel.querySelectorAll('img').forEach(img => {
    if (img.complete) img.classList.add('loaded');
    else img.addEventListener('load', () => img.classList.add('loaded'), { once: true });
  });

  const sectorsNav = document.querySelector('.sectors');
  const sectors = [...document.querySelectorAll('.sector')];
  const aboutBtn = document.getElementById('about-btn');
  const about = document.getElementById('about');
  aboutBtn.hidden = false; // 没有 JS 时弹窗打不开，按钮也就不显示

  let state, timer, deadline, remaining, chooseAt = 0; // state: intro → choosing → leaving

  function arm(ms) {
    deadline = performance.now() + ms;
    timer = setTimeout(choose, ms);
  }

  function start() {
    state = 'intro';
    body.classList.remove('run', 'ready', 'choosing', 'leaving', 'paused');
    sectors.forEach(a => a.classList.remove('picked'));
    sectorsNav.style.setProperty('--spin-at', Math.random().toFixed(4)); // 转盘的随机初始角度
    void body.offsetWidth; // 重新触发 CSS 动画
    body.classList.add('run');
    if (logosDone) markReady(); // 图片早已解码（如 ?stay 重播）：直接进入阶段B
  }

  /* 阶段A → B 的切换：两张 logo 都解码完成后，进度条从当前位置走完剩余部分（固定时长），logo 同步登场 */
  let logosDone = false;
  function markReady() {
    if (state !== 'intro' || body.classList.contains('ready')) return;
    logosDone = true;
    const t = getComputedStyle(document.querySelector('.bar')).transform;
    const sx = t === 'none' ? 0 : Math.max(0, parseFloat(t.slice(7, -1).split(',')[0]) || 0);
    body.style.setProperty('--bar-from', sx.toFixed(4)); // fillbar 从进度条当前位置无缝续走
    body.classList.add('ready');
    if (!body.classList.contains('paused')) arm(DELAY); // 「关于」开着时先不倒计时，关闭后再继续
  }
  Promise.all([...document.querySelectorAll('.logo-box img')].map(i => i.decode().catch(() => {})))
    .then(markReady);
  setTimeout(markReady, 4000); // decode() 迟迟不返回的兜底

  function choose(viaKey) {
    if (state !== 'intro') return;
    state = 'choosing';
    clearTimeout(timer);
    chooseAt = performance.now();
    body.classList.add('choosing');
    if (viaKey === true) sectors[0].focus();
  }

  function leave(link) {
    state = 'leaving';
    link.classList.add('picked');
    body.classList.add('leaving');
    setTimeout(stay ? start : () => { location.href = link.href; }, stay ? EXIT + 600 : EXIT);
  }

  sectors.forEach(a => a.addEventListener('click', e => {
    if (e.ctrlKey || e.metaKey || e.shiftKey || e.button !== 0) return; // 新标签页打开等交给浏览器
    e.preventDefault();
    if (state !== 'choosing' || performance.now() - chooseAt < CLICK_GUARD) return;
    leave(a);
  }));

  // 从校区网站点「返回」时页面可能是从缓存恢复的，直接回到选校区界面
  addEventListener('pageshow', e => {
    if (!e.persisted || state !== 'leaving') return;
    state = 'choosing';
    body.classList.remove('leaving');
    sectors.forEach(a => a.classList.remove('picked'));
  });

  // 开场阶段打开「关于」时暂停倒计时和进度条，关闭后从剩余时间继续
  aboutBtn.addEventListener('click', () => {
    if (state === 'leaving') return;
    if (state === 'intro') {
      clearTimeout(timer);
      remaining = deadline ? Math.max(0, deadline - performance.now()) : DELAY; // 阶段A还没走完时按整段B计
      body.classList.add('paused');
    }
    about.showModal();
  });
  about.addEventListener('close', () => {
    if (!body.classList.contains('paused')) return;
    body.classList.remove('paused');
    if (state !== 'intro') return;
    if (body.classList.contains('ready')) arm(remaining); // 还没 ready 的话，markReady 解锁后会自己 arm
  });
  about.addEventListener('click', e => { if (e.target === about) about.close(); }); // 点遮罩关闭

  // 开场阶段点击或按键直接切到选校区；「关于」相关的操作和 Tab、修饰键除外
  const IGNORED_KEYS = ['Tab', 'Shift', 'Control', 'Alt', 'Meta'];
  function skip(e) {
    if (state !== 'intro' || about.open || aboutBtn.contains(e.target)) return;
    if (e.type === 'keydown' && IGNORED_KEYS.includes(e.key)) return;
    choose(e.type === 'keydown');
  }
  addEventListener('pointerdown', skip);
  addEventListener('keydown', skip);
  start();
})();
