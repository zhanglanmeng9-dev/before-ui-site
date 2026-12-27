const Model = window.BeforeModel;
const app = document.querySelector('#app');
const modal = document.querySelector('#modal');
const Trial = window.BeforeTrial;
const methods = window.BeforeMethods;
const stories = window.BeforeStories;
const isDemo = new URLSearchParams(location.search).get('demo')==='1';
const stateKey = isDemo ? 'before.sandbox.v1' : Model.key;
const draftKey = isDemo ? 'before.sandbox.draft.v2' : 'before.draft.v2';
const modeBar = document.querySelector('#mode-bar');
modeBar.hidden=!isDemo;
const storageError = message => {
    const el=document.querySelector('#storage-warning');
    el.hidden=false;
    el.textContent=message;
};
let state, savedDraft=null, lastSaved=null, lastDraft=null;
const freshState = () => Trial.normalize({...Model.seed(),session:isDemo,feedbackWelcome:isDemo});
try {
    lastSaved=localStorage.getItem(stateKey);
    lastDraft=localStorage.getItem(draftKey);
    const previous=lastSaved===null?null:JSON.parse(lastSaved);
    if(lastSaved!==null&&(!previous||typeof previous!=='object'||Array.isArray(previous)||
        ['plans','records'].some(key=>previous[key]!=null&&!Array.isArray(previous[key]))))throw Error('state');
    state=previous ? Trial.normalize(previous) : freshState();
    if(lastDraft) savedDraft=JSON.parse(lastDraft);
    if(savedDraft && (!Array.isArray(savedDraft.draft?.tasks)||![1,2,3].includes(savedDraft.step))) throw Error('draft');
} catch {
    state = freshState();
    savedDraft=null;
    lastSaved=lastDraft=undefined;
    storageError('无法读取本机数据。已停止写入以保护原记录，请检查浏览器存储。');
}
function storeLocal(key,value,previous) {
    if(previous===undefined)return false;
    try {
        if(localStorage.getItem(key)!==previous) {
            storageError('其他页面已更新数据。请刷新后继续，当前页面的改动未保存。');
            return false;
        }
        if(value===null) localStorage.removeItem(key); else localStorage.setItem(key,value);
        return true;
    } catch {
        storageError('当前更改无法保存，请先导出备份并检查存储空间。');
        return false;
    }
}
function save(){
    const text=JSON.stringify(state);
    if(!storeLocal(stateKey,text,lastSaved))return false;
    lastSaved=text;
    return true;
}
let route = 'welcome';
let trail = [];
let selectedIndustry = 0;
let selectedPlan = state.primary || '';
let exploreTab = '推荐';
let planTab = '我的计划';
let detailTab = '任务';
let draft = null;
let draftStep = 1;
let loginMode = 'code';
let codeUntil = 0;
let toastTimer;
const esc = Model.escape;
const industries = [
    { title: '游戏行业', subtitle: '从兴趣到职业，了解游戏行业的真实一面', count: '12.6k', icon: 'game', category: '行业', body: '从游戏策划、美术到程序，不同岗位有不同的成长路径。这里有行业动态、入门指南和真实的从业视角。', articles: ['游戏策划需要具备哪些能力？', '游戏美术的学习路径', '独立游戏开发的经验分享'] },
    { title: '自媒体与内容创作', subtitle: '记录生活，也能成为职业', count: '8.3k', icon: 'note', category: '技能', body: '从选题、表达、制作到复盘，用一个小作品开始探索内容创作。先验证兴趣，再建立稳定的创作节奏。', articles: ['如何找到你的第一个内容选题？', '从零开始制作第一条视频', '建立可持续的创作习惯'] },
    { title: '跨专业学习', subtitle: '用新的知识打开更多可能', count: '6.4k', icon: 'book', category: '技能', body: '不必一开始就决定未来。通过基础课程、小型项目和学习记录，逐步判断一个新方向是否适合你。', articles: ['为自己设计一份入门学习地图', '跨专业学习的三个小步骤', '如何验证学习成果'] },
    { title: '城市生活', subtitle: '不同的城市，不同的生活方式', count: '5.2k', icon: 'city', category: '生活', body: '从居住、通勤、工作机会到日常节奏，探索适合自己的城市生活。用一次实地观察代替想象。', articles: ['选择城市前应该了解什么？', '用一个周末认识一座城市', '记录你的理想生活清单'] }
];
industries.push(...window.BeforeExplorations);
let selectedStory = 'story-01';
let storyOrigin = null;
let storyFilter = '全部';
const paths = {
    home: 'M3 10 12 3l9 7v11h-6v-7H9v7H3Z', search: 'M20 20l-5-5M17 10a7 7 0 1 1-14 0 7 7 0 0 1 14 0',
    plan: 'M5 4h14v17H5ZM8 2v4m8-4v4M8 10h8m-8 4h5', user: 'M16 6a4 4 0 1 1-8 0 4 4 0 0 1 8 0M3 21v-3a9 9 0 0 1 18 0v3Z',
    rocket: 'M8 16 5 19m3-9-5 1v5h5m6-8 1-5h5v5m-12 8C7 9 13 3 21 3c0 8-6 14-13 13Zm6-7h.01',
    note: 'M5 3h14v18H5Zm4 5h6m-6 4h6m-6 4h3', game: 'M7 6h10l4 11-3 2-4-4h-4l-4 4-3-2Zm0 3v5m-2-2h4m6-2h.01m3 3h.01',
    book: 'm2 8 10-6 10 6-10 6Zm3 4v6l7 4 7-4v-6', city: 'M3 21V8h7v13m0 0V3h8v18m0-10h3v10M6 12h1m-1 4h1m6-9h2m-2 4h2m-2 4h2',
    star: 'm12 2 3 6 7 1-5 5 1 7-6-3-6 3 1-7-5-5 7-1Z', settings: 'm9 3 6 0 1 4 4 2v6l-4 2-1 4H9l-1-4-4-2V9l4-2Zm6 9a3 3 0 1 0-6 0 3 3 0 0 0 6 0',
    bell: 'M5 17h14l-2-4V8a5 5 0 0 0-10 0v5Zm5 3h4', lock: 'M6 10h12v11H6Zm3 0V6a3 3 0 0 1 6 0v4', phone: 'M7 2h10v20H7Zm3 3h4m-3 14h2', check: 'm5 12 4 4L19 6'
};
const icon = name => `<svg class="icon" viewBox="0 0 24 24" aria-hidden="true"><path d="${paths[name] || paths.note}"/></svg>`;
const button = (label, action, extra = '') => `<button type="button" data-action="${esc(action)}" ${extra}>${label}</button>`;
const header = title => `<header class="top center">${button('‹', 'back', 'class="back" aria-label="返回"')}<strong>${title}</strong></header>`;
function toast(message) { const element = document.querySelector('#toast'); element.textContent = message; element.classList.add('show'); clearTimeout(toastTimer); toastTimer = setTimeout(() => element.classList.remove('show'), 2800); }
function go(next) { if (next !== route) trail.push(route); route = next; render(); window.scrollTo(0, 0); }
window.beforeBack = function () { if (modal.open) { modal.close(); return true; } if (route === 'story' && storyOrigin) { returnFromStory(); return true; } if (trail.length) { route = trail.pop(); render(); window.scrollTo(0,0); return true; } if (route !== 'home' && state.session) { route = 'home'; render(); return true; } return false; };
function nav(active) { return `<nav class="nav" aria-label="主导航">${[['home','home','首页'],['explore','search','探索·方法库'],['plans','plan','试玩计划'],['profile','user','我的']].map(([page, glyph, label]) => button(`${icon(glyph)}${label}`, `nav:${page}`, `class="${active === page ? 'active' : ''}" aria-label="${label}"`)).join('')}</nav>`; }
function page(content, active) { return `<section class="page ${active ? '' : 'no-nav'}" data-page="${route}">${content}</section>${active ? nav(active) : ''}`; }
function progress(plan) { const percent = Model.progress(plan); return `<div class="progress-row"><div class="track"><span style="width:${percent}%"></span></div><span>${percent}%</span></div>`; }
function planCard(plan) { return button(`<div class="row"><span class="bubble small">${icon('rocket')}</span><div class="grow"><h3>${esc(plan.title)}</h3><div style="margin-top:6px"><span class="status">● ${esc(plan.status) + (state.primary===plan.id ? ' · 主计划' : '')}</span> <small>${esc(plan.start)} · ${esc(plan.end)}</small></div></div></div>${progress(plan)}`, `plan:${plan.id}`, 'class="card"'); }
function showModal(title, body) { modal.innerHTML = `${isDemo?'<small class="demo-label">独立体验空间</small>':''}<h2>${title}</h2>${body}${button('关闭', 'close', 'class="text-button" style="display:block;margin:15px auto 0"')}`; modal.showModal(); modal.scrollTop=0; restoreTextDrafts(); }
function welcome() { return `<section class="welcome" data-page="welcome"><div class="welcome-top"><span class="brand-logo-wrap"><img src="assets/img/logo-before.png" alt="Before"></span></div><img class="welcome-art-img" src="assets/img/find-your-type.png?v=2" alt="FIND YOUR TYPE"><div class="welcome-pills" aria-hidden="true"><span class="welcome-pill">发现</span><span class="welcome-pill">尝试</span><span class="welcome-pill">验证</span><span class="welcome-pill">复盘</span></div>${button(`<img class="welcome-card-img" src="assets/img/hero-building.png" alt="开始体验">`, 'guest', 'class="welcome-card-btn" aria-label="开始体验"')}${button('开始探索 →', 'go:login', 'class="primary"')}</section>`; }
function auth(register) { return page(`${register ? header('') : '<div class="brand">Before</div>'}<div class="auth"><h1>${register ? '注册账号' : '欢迎回来'}</h1>${register ? '<p class="muted">创建你的专属探索空间</p>' : '<h2>开始你的第一次校园探索</h2>'}<form id="auth-form"><div class="input-group">${icon('phone')}<input name="phone" type="tel" inputmode="numeric" maxlength="11" placeholder="请输入手机号" aria-label="手机号" required></div><div class="input-group">${icon('lock')}<input name="credential" ${loginMode === 'password' && !register ? 'type="password" placeholder="请输入密码"' : 'inputmode="numeric" maxlength="6" placeholder="请输入验证码"'} aria-label="${loginMode === 'password' && !register ? '密码' : '验证码'}" required>${loginMode === 'code' || register ? button('获取验证码','code','id="code-button"') : ''}</div>${register ? `<div class="input-group">${icon('lock')}<input name="password" type="password" minlength="6" maxlength="16" placeholder="请输入密码（6–16位）" aria-label="设置密码" required></div><label class="agreement"><input name="agree" type="checkbox" required><span>我已阅读并同意 ${button('《用户协议》','legal:terms')} 和 ${button('《隐私政策》','legal:privacy')}</span></label>` : ''}<div class="form-error" id="auth-error" role="alert"></div><button class="primary" type="submit">${register ? '注册' : '登录'}</button></form>${register ? '' : button(loginMode === 'code' ? '密码登录' : '验证码登录','login-mode','style="display:block;margin:12px auto"')}<div class="auth-footer">${register ? '已有账号？' : '还没有账号？'}${button(register ? '去登录' : '立即注册',register ? 'go:login' : 'go:register','class="text-button"')}</div><p class="auth-note">离线体验版 · 不发送短信、不连接真实账号服务</p>${!register ? button('先体验一下 →','guest','class="text-button" style="display:block;margin:12px auto"') : ''}</div>`); }
function demoEntry() {return isDemo ? '' : button('独立体验','enter-demo','class="pill"');}
function themeButton(){return button(state.theme==='dark'?'浅色模式':'深色模式','theme','class="pill"')}
function home() {
    const main=state.plans.find(p=>p.id===state.primary);
    const doneCount=main?main.tasks.filter(t=>t.done).length:2;
    const totalCount=main?main.tasks.length:5;
    const pct=totalCount?Math.round(doneCount/totalCount*100):40;
    const s1=stories[0], s2=stories[1]||stories[0], s3=stories[2]||stories[0];
    const quickCats=[['全部',''],['接单','商业实践'],['创作','创作与梦想'],['实习','职业探索'],['专业','学业选择'],['成长','自我探索']];
    return page(`<header class="top">${button('<span class="brand-logo-wrap"><img src="assets/img/logo-before.png" alt="Before"></span>','go:welcome','style="padding:0" aria-label="返回启动页"')}${button(icon('user'),'nav:profile','class="profile-circle-btn" aria-label="个人中心"')}</header>
        <div class="display-en size-xl">EXPLORE</div>
        <h2 class="home-subtitle">大学里的第一次，你想先试哪一个？</h2>
        <form id="interest-form" class="search-form-inline"><label class="search">${icon('search')}<input id="home-query" name="interest" maxlength="120" placeholder="你最近想尝试什么？" aria-label="搜索兴趣或目标"><button class="search-go-btn" type="submit" aria-label="搜索">→</button></label></form>
        <div class="chips" style="margin:12px 0 18px">${quickCats.map(([lb,cat],i)=>button(lb,cat?'scene:'+cat:'discover',`class="pill ${i===0?'selected':''}"`)).join('')}</div>
        <div class="section-heading" style="margin-top:0"><h2>第一次故事</h2>${button('查看全部','go:stories','class="text-button"')}</div>
        <div class="bento-stories">
            ${button(`<img src="assets/img/sell-work.jpg" alt=""><div><h3>${esc(s1?.title||'第一次卖作品')}</h3><p>${esc(s1?.scenario||'真的会有人买吗？')}</p></div><span style="align-self:flex-end;font-size:16px">→</span>`,'story:'+(s1?.id||'story-01'),'class="bento-featured"')}
            <div class="bento-right">
                ${button(`<div><h3>${esc(s2?.title||'第一次接单')}</h3><p>${esc(s2?.scenario||'我该报多少钱？')}</p></div><span class="bento-arrow">→</span>`,'story:'+(s2?.id||'story-02'),'class="bento-mini blue"')}
                ${button(`<div><h3>${esc(s3?.title||'第一次实习')}</h3><p>${esc(s3?.scenario||'什么都不会怎么办？')}</p></div><span class="bento-arrow">→</span>`,'story:'+(s3?.id||'story-03'),'class="bento-mini gray"')}
            </div>
        </div>
        ${button(`<div class="trial-hero-top"><span class="trial-dot"></span><span>正在试玩</span></div><div class="trial-hero-title">${esc(main?main.title:'第一次出售原创作品')}</div><div class="trial-hero-foot"><div class="track"><span style="width:${pct}%"></span></div><span>${doneCount}/${totalCount} · 继续尝试</span></div>`, main?'plan:'+main.id:'discover', 'class="active-trial-hero"')}`,'home');
}
function explore() {
    return page(`<h2>探索</h2><form id="interest-form">${searchBox('','explore-query')}<button class="primary">搜索探索方向</button></form><div class="tools">${button('第一次 · 故事','go:stories')}${button('科学方法库','go:methods')}</div>
    ${button('找到我面临的第一次选择 →','discover','class="primary"')}<div class="chips space">${categories.map(c=>button(c,'scene:'+c,'class="pill"')).join('')}</div>
    <div class="tabs">${['推荐','行业','技能','生活'].map(label=>button(label,`filter:${label}`,`class="${label===exploreTab?'active':''}"`)).join('')}</div>
    <label class="search">${icon('search')}<input id="explore-search" value="${esc(searchText)}" placeholder="搜索行业、技能或生活" aria-label="搜索方向"></label>
    <h3>你可能感兴趣的方向</h3><div id="industry-list">${industryCards(searchText)}</div>`,'explore');
}
function industry() { const item = industries[selectedIndustry]; if (item.steps) return roadDetail(item); return page(`${header('行业详情')}<img class="banner" src="art.svg" alt="${item.title}主题插画"><div class="row"><h2 class="grow">${item.title}</h2>${button(icon('star'), 'favorite', `aria-label="${state.favorites.includes(selectedIndustry) ? '取消收藏' : '收藏'}" style="color:${state.favorites.includes(selectedIndustry) ? '#1450ff' : '#8c91a0'}"`)}</div><p><span class="tag">${item.category}</span> <span class="tag">职业</span> <span class="tag">推荐</span></p><p class="muted" style="font-size:13px;margin-top:12px">${item.body}</p><div class="stats"><div>${item.count}<small>关注</small></div><div>89<small>内容</small></div><div>4.8<small>评分</small></div></div><h3 style="margin-bottom:12px">热门内容</h3>${item.articles.map((title,index) => button(`<div class="row"><img class="thumb" style="filter:hue-rotate(${index * 16}deg)" src="art.svg" alt=""><div class="grow"><h3 style="font-size:13px">${title}</h3><small>${[2.3,4.1,1.7][index]}k 阅读 · ${[12,28,15][index]} 评论</small></div><span class="chevron">›</span></div>`,`article:${index}`,'class="card"')).join('')}${button('为这个方向新建计划 +','industry-plan','class="primary space"')}<p class="auth-note">内容与关注、阅读数据为本地演示资料</p>`); }
function newPlan() { return page(`${header('新建计划')}<div class="display-en size-lg">MAKE A PLAN</div><p class="home-subtitle">按你的节奏，试一次</p><div class="stepper">${['基本信息','匹配与编辑','完成'].map((label,index) => `<div class="${draftStep >= index + 1 ? 'active' : ''}"><b>${index + 1}</b>${label}</div>`).join('')}</div><p class="save-state">自动保存草稿 · 结合选择、方法与个人条件设计试玩</p><form id="plan-form">${draftStep === 1 ? `<label class="field"><span>计划名称</span><input name="title" maxlength="40" placeholder="例如：尝试新媒体方向" value="${esc(draft.title)}" required></label><div class="field"><span>选择分类</span><div class="chips">${['行业探索','技能提升','生活方式'].map(label => button(label,`category:${label}`,`class="pill ${draft.category === label ? 'selected' : ''}"`)).join('')}</div></div><div class="field"><span>计划时间</span><div class="date-range"><input type="date" name="start" aria-label="开始时间" value="${esc(draft.start)}" required><span>～</span><input type="date" name="end" aria-label="结束时间" value="${esc(draft.end)}" required></div></div><label class="field"><span>探索目标</span><textarea name="goal" maxlength="500" placeholder="简单描述你的目标和想要达成的结果...">${esc(draft.goal)}</textarea></label>${wizardProfile()}` : draftStep === 2 ? `<h3>用小实验验证自己的想法</h3><p class="muted">按「${esc(draft.matchedKind)}」规则推荐，可自由调整。</p>${draft.tasks.map((task,index) => `<label class="field"><span>步骤 ${index + 1} ${button('移除',`remove-draft-task:${index}`,'class="text-button"')}</span><input name="task-${index}" maxlength="500" value="${esc(task.title)}" placeholder="填写一个具体行动" required></label>`).join('')}${button('+ 添加步骤','add-draft-task','class="text-button"')}` : `<div class="plan-preview-banner"><div><small style="color:#DFE8FC">${esc(draft.category)} · ${esc(draft.start)} ～ ${esc(draft.end)}</small><h2 style="color:#FFFFFF;margin-top:4px">${esc(draft.title)}</h2></div><img src="assets/img/plan-badge.jpg" alt=""></div><div class="card"><p>${esc(draft.goal)}</p><ol class="plain-list">${draft.tasks.map(task => `<li>${esc(task.title)}</li>`).join('')}</ol></div><p class="muted">确认后将保存到「我的计划」。${draft.parentId?'原计划将保留记录并归档。':''}</p>`}<div id="plan-error" class="form-error" role="alert"></div><button class="primary space" type="submit">${draftStep === 3 ? '完成并创建计划' : '下一步'}</button>${draftStep > 1 ? button('上一步','previous-step','class="text-button" style="display:block;margin:12px auto"') : ''}</form>`); }
function stats() { return `<div class="stats card"><div>${state.plans.filter(plan => plan.status==='进行中').length}<small>进行中计划</small></div><div>${state.plans.filter(plan => plan.status==='已完成').length}<small>完成计划</small></div><div>${state.records.length}<small>记录</small></div></div>`; }
function profileHead() { return `<div class="profile-head"><div class="avatar" aria-hidden="true">👩🏻</div><div class="grow"><h3>${esc(state.name)}</h3><small>正在探索更多可能</small></div>${button('›','edit-name','class="chevron" aria-label="修改昵称"')}</div>`; }
function menus() { return `<div class="card menu">${[['star','我的收藏','favorites'],['note','我的记录','go:records'],['book','我的课程','courses'],['note','成长报告','go:report'],['settings','设置','settings']].map(([glyph,label,action]) => button(`${icon(glyph)}${label}<span class="chevron">›</span>`,action)).join('')}</div>`; }
function profile(records) { return page(`${records ? header('记录') : `<div class="row split"><h3>个人中心</h3>${demoEntry()}${themeButton()}</div>`}${profileHead()}${stats()}${records ? button('+ 记录今天的探索','write-record','class="primary"') + `<div class="space">${recordCards()}</div>` : ''}${menus()}`, 'profile'); }
function report() { const totalTasks = state.plans.reduce((total,plan) => total + plan.tasks.length,0); const doneTasks = state.plans.reduce((total,plan) => total + plan.tasks.filter(task => task.done).length,0); const values = [Math.min(100,Math.round(state.visits.length / industries.length * 100)), totalTasks ? Math.round(doneTasks / totalTasks * 100) : 0, Math.min(100,state.plans.filter(plan => plan.category === '生活方式').length * 25),Math.min(100,state.records.length * 10)]; const days = Math.max(1,Math.floor((Date.now() - new Date(state.joined).getTime()) / 86400000) + 1); return page(`${header('成长报告')}<p class="muted">你在路上，已经走了 <strong style="color:#161b28">${days}</strong> 天</p><div class="hero"><h3>阶段性总结</h3><p style="font-size:13px">你已探索 ${state.visits.length} 个方向，<br>完成 ${doneTasks} 个行动步骤。<br>每一个小行动，都在让未来更清晰。</p><div class="hero-art"></div></div><div class="card"><h3>你的探索偏好</h3><div class="rings">${['行业探索','技能提升','生活方式','自我认知'].map((label,index) => `<div class="ring-item"><div class="ring" style="--value:${values[index]};--ring-color:${['#1450ff','#ff623b','#25bf9a','#1450ff'][index]}"><span>${values[index]}%</span></div><small>${label}</small></div>`).join('')}</div><p class="auth-note">基于本机探索与行动记录，不是专业能力测评</p></div><div class="card"><h3>下一步建议</h3><ul class="suggestions"><li>继续深入了解你感兴趣的行业</li><li>尝试参与更多实践项目</li><li>定期回顾和调整计划</li></ul></div>${button('查看详细报告','full-report','class="primary space"')}`); }
function renderPage() { app.innerHTML = ({welcome,login:() => auth(false),register:() => auth(true),home,discover:discoveryPage,direction:directionPage,explore,industry,plans,newplan:newPlan,detail:planDetail,records:() => profile(true),profile:() => profile(false),report,stories:storiesPage,story:storyPage,methods:methodsPage,method:methodPage}[route] || home)(); updateCodeButton(); }
function updateCodeButton() { const element = document.querySelector('#code-button'); if (!element) return; const seconds = Math.max(0,Math.ceil((codeUntil - Date.now()) / 1000)); element.disabled = seconds > 0; element.textContent = seconds ? `${seconds}秒后重试` : '获取验证码'; }
setInterval(updateCodeButton,1000);
document.addEventListener('input',event => { if (event.target.id === 'explore-search') document.querySelector('#industry-list').innerHTML = industryCards(event.target.value.trim()); });
document.addEventListener('click',event => {
    const element = event.target.closest('[data-action]'); if (!element) return;
    const [action,...parts] = element.dataset.action.split(':'); const value = parts.join(':');
    if (discoveryAction(action,value) || libraryAction(action,value,element) || practiceAction(action,value,element)) return;
    if (action === 'story') openStory(value);
    else if (action === 'story-return') returnFromStory();
    else if (action === 'story-save') { state.savedStories = state.savedStories.includes(selectedStory) ? state.savedStories.filter(id=>id!==selectedStory) : [...state.savedStories,selectedStory]; save(); document.querySelectorAll('[data-action=story-save]').forEach(b=>{b.textContent=state.savedStories.includes(selectedStory)?'已收藏':'收藏故事';b.setAttribute('aria-pressed',String(state.savedStories.includes(selectedStory)))}); }
    else if (action === 'story-filter') { storyFilter=value; render(); }
    else if (action === 'story-help') showStoryHelp();
    else if (action === 'story-dismiss') { const plan=state.plans.find(p=>p.id===selectedPlan); if(plan) {state.dismissedStories[storyStageKey(plan)]=true;save();render();} }

    else if (action === 'road-plan') createRoadPlan();
    else if (action === 'go') go(value);
    else if (action === 'nav') { trail = []; route = value; render(); window.scrollTo(0,0); }
    else if (action === 'back') window.beforeBack();
    else if (action === 'close') modal.close();
    else if (action === 'guest') { state.session = true; save(); trail = []; route = 'home'; render(); }
    else if (action === 'login-mode') { loginMode = loginMode === 'code' ? 'password' : 'code'; render(); }
    else if (action === 'code') { const phone = document.querySelector('[name="phone"]').value; if (!/^1\d{10}$/.test(phone)) { document.querySelector('#auth-error').textContent = '请输入有效的 11 位手机号'; return; } codeUntil = Date.now() + 60000; updateCodeButton(); showModal('离线验证码', '<p>本版本不会发送短信。演示验证码为 <strong>123456</strong>，仅用于本机体验。</p>'); }
    else if (action === 'legal') showModal(value === 'terms' ? '用户协议（体验版）' : '隐私政策', '<p>本应用为离线原型，不提供真实账号、短信、课程购买或专业咨询服务。计划、昵称与记录仅保存在本机；卸载或清除数据会永久删除。请勿录入敏感个人信息。</p>');
    else if (action === 'industry') { selectedIndustry = Number(value); if (!state.visits.includes(selectedIndustry)) state.visits.push(selectedIndustry); save(); go('industry'); }
    else if (action === 'filter') { exploreTab = value; render(); }
    else if (action === 'favorite') { state.favorites = state.favorites.includes(selectedIndustry) ? state.favorites.filter(item => item !== selectedIndustry) : [...state.favorites,selectedIndustry]; save(); render(); }
    else if (action === 'article') { const item = industries[selectedIndustry]; showModal(item.articles[Number(value)], `<p>${item.body}</p><ol class="plain-list"><li>先了解岗位与实际工作内容，列出三个想验证的问题。</li><li>选择一个一周内能完成的小项目，亲手尝试。</li><li>记录过程中的兴趣、困难和收获，再决定是否继续。</li></ol><small>Before 本地入门资料 · 演示内容</small>${button('把想法变成计划','industry-plan','class="primary"')}`); }
    else if (action === 'industry-plan' || action === 'template' || action === 'use-template') { if (modal.open) modal.close(); if (value) selectedIndustry = Number(value); createRoadPlan(); }
    else if (action === 'new-plan') startPlan(null);
    else if (action === 'plans-tab') { planTab = value; render(); }
    else if (action === 'category') { captureDraft(); draft.category = value; persistDraft(); render(); }
    else if (action === 'previous-step') { captureDraft(); draftStep--; persistDraft(); render(); window.scrollTo(0,0); }
    else if (action === 'add-draft-task') { captureDraft(); draft.tasks.push(Trial.task('')); persistDraft(); render(); }
    else if (action === 'remove-draft-task') { captureDraft(); if (draft.tasks.length === 1) { toast('请至少保留一个步骤'); return; } draft.tasks.splice(Number(value),1); persistDraft(); render(); }
    else if (action === 'plan') { selectedPlan = value; detailTab = '任务'; go('detail'); }
    else if (action === 'detail-tab') { detailTab = value; render(); }
    else if (action === 'add-task') showModal('添加任务', '<form id="task-form"><input name="title" maxlength="500" placeholder="下一步想做什么？" aria-label="任务名称" required><button type="submit" class="primary">添加</button></form>');
    else if (action === 'write-record') dailyEditor();
    else if (action === 'delete-record') showModal('删除这条记录？', `<p>删除后无法恢复。</p>${button('确认删除',`confirm-record:${value}`,'class="primary"')}`);
    else if (action === 'confirm-record') { state.records = state.records.filter(record => record.id !== value); save(); modal.close(); render(); }
    else if (action === 'delete-plan') showModal('删除这个计划？', `<p>计划与任务会被删除，探索记录仍会保留。</p>${button('确认删除','confirm-delete','class="primary"')}`);
    else if (action === 'edit-name') showModal('修改昵称', `<form id="name-form"><input name="name" maxlength="20" value="${esc(state.name)}" aria-label="昵称" required><button type="submit" class="primary">保存</button></form>`);
    else if (action === 'favorites') showFavorites();
    else if (action === 'open-favorite') { selectedIndustry = Number(value); modal.close(); go('industry'); }
    else if (action === 'courses') showModal('我的课程', '<p>体验版不包含付费课程。你可以使用免费的行业入门资料开始探索。</p>' + button('查看入门资料','open-explore','class="primary"'));
    else if (action === 'open-explore') { modal.close(); go('explore'); }
    else if (action === 'notifications') showModal('消息提醒', `<p>你有 ${state.plans.filter(plan => plan.status==='进行中').length} 个进行中的计划。今天也为目标迈出一小步吧。</p>`);
    else if (action === 'settings') showModal('设置', '<p>Before 试玩人生 · 本地体验版</p><p class="muted">数据仅保存在本机，不申请网络或通讯录权限。</p>' + button('隐私政策','legal:privacy','class="text-button"') + button('退出当前体验','logout','class="primary"'));
    else if (action === 'logout') { if (isDemo) return switchMode(false); state.session = false; save(); modal.close(); trail = []; route = 'login'; render(); }
    else if (action === 'full-report') showModal('详细成长报告', `<p>探索方向：${state.visits.length} / ${industries.length}</p><p>计划总数：${state.plans.length}</p><p>完成计划：${state.plans.filter(plan => plan.status==='已完成').length}</p><p>行动记录：${state.records.length}</p><p class="space muted">行业探索按浏览方向数计算；技能提升按任务完成率计算；生活方式按相关计划数量计算；自我认知按记录数量计算。此报告仅用于自我回顾。</p>`);
});
document.addEventListener('submit', async event => {
    event.preventDefault(); const form = event.target; const data = new FormData(form);
    if (form.id==="interest-form"){beginDiscovery({query:String(data.get("interest")||"").trim()});return}
    if (form.id==="preferences-form"){state.preferences=Object.fromEntries(data);save();modal.close();render();return}
    if (practiceSubmit(form,data)) return;
    if (form.id === 'story-response') {
        const response=String(data.get('response')||'').trim();
        if(!response) { toast('可以先不写，随时返回继续'); return; }
        const story=window.BeforeStories.find(item=>item.id===selectedStory);
        const planId=storyOrigin?.route==='detail' && state.plans.some(p=>p.id===storyOrigin.planId) ? storyOrigin.planId : null;
        const key=selectedStory+':'+(planId||'personal');
        const id='story-response:'+key;
        clearTextDraft(form); state.storyResponses[key]=response;
        const record={id,text:'读《'+story.title+'》之后：\n'+response,date:new Date().toLocaleString('zh-CN'),planId};
        const existing=state.records.findIndex(r=>r.id===id);
        if(existing>=0) state.records[existing]=record; else state.records.unshift(record);
        save(); toast(planId?'已保存到这个计划的记录':'已保存到我的记录');
    } else if (form.id === 'auth-form') {
        const phone = String(data.get('phone')); const credential = String(data.get('credential')); const error = document.querySelector('#auth-error');
        if (!/^1\d{10}$/.test(phone)) { error.textContent = '请输入有效的 11 位手机号'; return; }
        if (route === 'register' || loginMode === 'code') { if (codeUntil <= 0 || credential !== '123456') { error.textContent = '请先获取演示验证码，再输入 123456'; return; } }
        if (route === 'register') { const password = String(data.get('password')); if (password.length < 6 || password.length > 16 || !data.get('agree')) { error.textContent = '请设置 6–16 位密码并同意协议'; return; } state.localCredential = { phone, hash: await hashPassword(phone,password) }; }
        else if (loginMode === 'password' && (!state.localCredential || state.localCredential.phone !== phone || state.localCredential.hash !== await hashPassword(phone,credential))) { error.textContent = '本机账号或密码不正确；可使用演示验证码进入'; return; }
        state.session = true; save(); trail = []; route = 'home'; render();
    } else if (form.id === 'plan-form') {
        submitPlan();
    } else if (form.id === 'task-form') { const title = String(data.get('title')).trim(); if (!title) return; state.plans.find(plan => plan.id === selectedPlan).tasks.push(Trial.task(title)); save(); modal.close(); render(); }
    else if (form.id === 'record-form') { const text = String(data.get('text')).trim(); if (!text) return; clearTextDraft(form); state.records.unshift({ id:Trial.id(),type:'daily',values:dailyValues(data),text,date:new Date().toLocaleString('zh-CN'),planId:route === 'detail' ? selectedPlan : null }); save(); modal.close(); render(); toast('记录已保存'); }
    else if (form.id === 'name-form') { const name = String(data.get('name')).trim(); if (!name) return; state.name = name; save(); modal.close(); render(); }
});
async function hashPassword(phone,password) { if (!window.crypto?.subtle) { toast('当前环境不支持安全密码存储，请使用演示验证码'); throw new Error('Secure hashing unavailable'); } const bytes = new TextEncoder().encode(`before-local:${phone}:${password}`); const digest = await crypto.subtle.digest('SHA-256',bytes); return Array.from(new Uint8Array(digest),byte => byte.toString(16).padStart(2,'0')).join(''); }

function storySection() {
 return `<div class="section-heading"><h3>大学生的第一次</h3>${button('查看全部 ›','go:stories')}</div>${homeStoryItems()}`;
}
function storyCards() {
 return filteredStories().map(item => button(`<div class="story-cover ${item.color}"><span class="story-category">${esc(item.number)} · ${esc(item.category)}${coverArt(item)}</span><span class="cover-line">${esc(item.title)}</span><span class="cover-format">图文故事</span></div><div class="story-preview"><h3>${esc(item.title)}</h3><p class="muted">${esc(item.paragraphs[0])}</p><span class="text-button">进入故事 →</span></div>`,`story:${item.id}`,'class="card story-card"')).join('') || '<p class="empty">没有符合条件的正式故事。</p>';
}
function storiesPage() {
 return page(`${header('第一次 · 故事')}<h2>别急着决定，先看一种可能</h2><p class="muted story-caption">已收录 ${stories.length} 篇 · 人物与情节为虚构</p>
   <label class="search">${icon('search')}<input type="search" id="story-search" value="${esc(storyQuery)}" placeholder="搜索编号、故事、领域或方法" aria-label="搜索故事"></label>
   <div class="chips" aria-label="故事筛选">${['全部','已收藏',...new Set(stories.map(s=>s.category))].map(label=>button(label,`story-filter:${label}`,`class="pill ${storyFilter===label?'selected':''}" aria-pressed="${storyFilter===label}"`)).join('')}</div>
   <div id="story-list" class="space">${storyCards()}</div>`);
}
function openStory(id) {
 if(!window.BeforeStories.some(item=>item.id===id)) return;
 if(modal.open) modal.close();
 storyOrigin={route,planId:selectedPlan,detailTab,industry:selectedIndustry,scrollY:window.scrollY||0};
 selectedStory=id;storyMode='图文';go('story');
}
function returnFromStory() {
 const origin=storyOrigin;storyOrigin=null;
 if(!origin) {route='stories';render();return;}
 route=origin.route;selectedPlan=origin.planId;detailTab=origin.detailTab;selectedIndustry=origin.industry;
 if(route==='detail'&&!state.plans.some(p=>p.id===selectedPlan)) route='plans';
 if(trail.at(-1)===origin.route) trail.pop();
 render();window.scrollTo(0,origin.scrollY);
}
function storyStageKey(plan) {return plan.id+':'+plan.tasks.filter(t=>t.done).length;}
function planStoryPanel(plan) {
 const hidden=state.dismissedStories[storyStageKey(plan)];
 if(hidden)return button('查看相关故事','story-help','class="text-button"');
 return `<section class="task-story space">${recommendBlock(planStoryContext(plan),{limit:3,empty:true})}
     <div class="tools">${button('查看更多相关故事','story-help')}${button('这次先不看','story-dismiss')}</div></section>`;
}
function showStoryHelp() {
 const plan=state.plans.find(p=>p.id===selectedPlan);
 const context=plan?planStoryContext(plan):{interest:state.preferences.interest,problem:state.preferences.problem};
 showModal('与这次尝试有关的阅读',recommendBlock(context,{limit:8,empty:true})+button('浏览全部故事','other-stories','class="primary"'));
}
function roadDetail(item) {
 return page(`${header('道路选择')}<span class="tag">${esc(item.category)} · 微体验</span><h1>${esc(item.title)}</h1><p class="muted story-body">${esc(item.body)}</p><div class="card"><h3>这次需要什么</h3><p>预计时间：${esc(item.time)}</p><p>准备：${esc(item.needs)}</p><p>留下：${esc(item.result)}</p><small>这些步骤是待验证草案；可以暂停，也可以只做第一步。</small></div><h3>今天可以这样试</h3><ol class="road-steps">${item.steps.map(step=>`<li>${esc(step)}</li>`).join('')}</ol><div class="card"><h3>体验后问问自己</h3><p>${esc(item.question)}</p><p class="muted">继续尝试、换个方向、暂时停下，都可以。把感受写进计划中的「记录」。</p></div>${button('把这次小尝试加入计划','road-plan','class="primary"')}<p class="auth-note">编辑设计的体验任务，尚待内测验证；不用于判断职业适配度。</p>`);
}
