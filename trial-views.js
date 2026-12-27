// Render into the original page shell. Behaviour lives in practice.js.
const markup = name => document.getElementById(name).innerHTML;
const reviewFields=[['evidence','哪些实际证据支持或反对原先的想法？'],['uncertainty','哪些问题还没有足够证据？'],['enjoy','我喜欢实际过程中的哪些部分？'],['expect','体验与原来的想象有什么不同？'],['invest','我愿意继续投入多少时间和精力？'],['difficulty','遇到了哪些困难？'],['outside','外界反馈是否改变了我的判断？'],['gain','个人收获'],['risk','风险与顾虑'],['gap','我还需要哪些能力和资源？'],['alternative','备选方案'],['decision','最终决定与下一步（继续、调整、暂缓或停止）']];
const formatNumber = (key,v) => key==='net'||Trial.metrics[key][1]==='元' ? v.toFixed(2)+' 元' : v+' '+Trial.metrics[key][1];
const basisName = mode => mode==='total'?'累计':'新增';
function wizardProfile(){
    return choiceFields()+markup('profile-fields')+field('怎样验证这次尝试？','criteria',draft.criteria||'','留下什么结果，才会让你继续或调整？')+adviceFor(draft);
}
function setupWizard(){
    const form=document.querySelector('#plan-form');
    if(draftStep===1){
        for(const key of ['kind','level','minutes','budget','skills','resources','problem']) form.elements[key].value=draft[key]||'';
        if(draft.directionId)form.elements.kind.disabled=true;
        if(draft.choiceId){form.elements.problem.required=true;form.elements.criteria.required=true;}
        form.querySelector('button[type=submit]').textContent='匹配试玩任务 →';
        if(draft.parentId) form.insertAdjacentHTML('afterbegin','<p class="advice">创建关联计划后，原计划将归档。创建前可以返回，原计划不变。</p>');
    }
    if(draftStep===2) form.querySelectorAll('.field').forEach((el,i)=>{
        const t=draft.tasks[i];
        el.insertAdjacentHTML('beforeend',`${t.guide?`<p class="hint">${esc(t.guide)}</p>`:''}
        <div class="task-tools">${button('↑ 上移','draft-up:'+i,i===0?'disabled':'')}${button('↓ 下移','draft-down:'+i,i===draft.tasks.length-1?'disabled':'')}</div>`);
    });
    if(draftStep>=2&&draft.choiceId)form.insertAdjacentHTML('afterbegin',experimentContext(draft));
}
function plans(){
    const archived=planTab==='已归档';
    const list=state.plans.filter(p=>!!p.archived===archived);
    return page(`<h1>计划</h1><div class="tools">
        ${button(savedDraft?'继续草稿':'新建计划 +','new-plan')}
        ${savedDraft?button('另建空白计划','fresh-plan'):''}
        ${button('导出备份','backup')}${button('导入备份','import')}</div>
        <div class="tabs">${['我的计划','推荐计划','已归档'].map(t=>button(t,'plans-tab:'+t,`class="${t===planTab?'active':''}"`)).join('')}</div>
        ${planTab==='推荐计划'?industries.map((i,n)=>button(`<h3>${esc(i.title)}</h3><p>先查看并修改，再创建计划 →</p>`,'use-template:'+n,'class="card"')).join(''):list.map(planCard).join('')||'<p class="empty">这里还没有计划。</p>'}
        <p class="hint">计划与草稿仅保存在此浏览器。换设备前请导出备份。</p>`,'plans');
}
function remaining(date){
    if(!date)return '未设截止日期';
    const days=Math.round((Date.parse(date)-Date.parse(Model.today()))/86400000);
    return days<0?`已超过 ${-days} 天`:days===0?'今天截止':`还剩 ${days} 天`;
}
const taskStatus = t=>t.done?'已完成':t.hold||'待完成';
function missingTasks(p,t) {
    return p.tasks.filter(other=>t.requires?.includes(other.id)&&!other.done);
}
function taskView(p,t,i){
    const needs=missingTasks(p,t);
    const locked=p.archived;
    const block=locked||p.status==='已暂停'?'disabled':'';
    return `<section class="task-editor" draggable="${!locked}" data-task="${i}">
        <div class="task">
        ${button(t.done?'✓':'','toggle:'+i,`class="check ${t.done?'done':''}" aria-label="切换完成状态 · ${esc(t.title)}" aria-pressed="${!!t.done}" ${block}`)}
        <div class="grow"><h3>${i+1}. ${esc(t.title)}</h3><small>${taskStatus(t)}${t.optional?' · 可选验证':''} · ${t.done?esc((t.completedAt||'').slice(0,10)):remaining(t.deadline)}</small></div>
        ${button(locked?'查看':'编辑','task-open:'+i,`class="text-button" aria-expanded="false"`)}</div>
        ${t.guide?`<p class="hint">${esc(t.guide)}</p>`:''}
        ${needs.length&&!t.done?`<p class="dependency">建议先完成「${needs.map(t=>esc(t.title)).join('」「')}」</p>`:''}
        ${t.stage?'<small>'+esc(t.stage)+' · 预计 '+esc(t.minutes)+' 分钟 · 阶段成果 '+esc(t.result)+'</small>':''}
        <div class="task-fields" hidden>
        <label class="field"><span>预计所需时间（分钟）</span><input type="number" min="1" max="10080" data-task-field="minutes" data-index="${i}" value="${esc(t.minutes||'')}" ${locked?'readonly':''}></label>
        ${resourceList(t.resources,t.title)}
        <label class="field"><span>实际作品与成果</span><textarea data-task-field="artifact" data-index="${i}" ${locked?'readonly':''}>${esc(t.artifact||'')}</textarea></label>
        <label class="field"><span>作品链接</span><input type="url" data-task-field="workUrl" data-index="${i}" value="${esc(t.workUrl||'')}" ${locked?'readonly':''}></label>
        <label class="field"><span>任务名称</span><input value="${esc(t.title)}" data-task-field="title" data-index="${i}" maxlength="500" ${locked?'readonly':''}></label>
        <label class="field"><span>截止日期</span><input type="date" data-task-field="deadline" data-index="${i}" value="${esc(t.deadline||'')}" ${locked?'readonly':''}></label>
        <label class="field"><span>观察与笔记</span><textarea data-task-field="note" data-index="${i}" ${locked?'readonly':''}>${esc(t.note||'')}</textarea></label>
        ${locked?'':`<div class="task-tools">
            ${button('↑ 上移','move-up:'+i,i===0?'disabled':'')}${button('↓ 下移','move-down:'+i,i===p.tasks.length-1?'disabled':'')}
            ${t.done?'':button(t.hold==='已跳过'?'取消跳过':'跳过','skip-task:'+i,block)+button(t.hold==='已暂停'?'恢复任务':'暂停任务','pause-task:'+i,block)}
            ${button('移除','remove-task:'+i,'class="danger"')}</div>`}
        </div></section>`;
}
function taskList(p) {
    return `<p class="hint">推荐顺序，可拖动或编辑排序。点击圆圈标记完成，随时都能复盘。</p>
        ${p.tasks.map((t,i)=>taskView(p,t,i)).join('')}
        ${p.archived?'':`<div class="tools">${button('+ 添加任务','add-task') }${button('+ 现实验证','check-task')}</div>`}
        ${!p.archived&&p.tasks.some(t=>t.done)&&!p.deferValidation&&!p.tasks.some(t=>t.validationId)?button('想看看真实世界会如何回应这次尝试？','check-task','class="card"'):''}
        ${planStoryPanel(p)}`;
}
function feedbackLines(r){
    const numeric=Object.keys(Trial.metrics).filter(k=>Number.isFinite(r.values?.[k])).map(k=>
        Trial.metrics[k][0]+' · '+basisName(r.basis?.[k]||r.mode)+' '+formatNumber(k,r.values[k]));
    return numeric.concat(Object.keys(Trial.textFields).filter(k=>r[k]).map(k=>Trial.textFields[k]+' · '+r[k]));
}
function recordCards(planId) {
    const records=state.records.filter(r=>!planId||r.planId===planId);
    return records.map(r=>{
        const feedback=r.type==='feedback';
        const linked=state.plans.find(p=>p.id===r.planId);
        const info=recordDescription(r);
        return `<article class="card"><small>${feedback?'现实反馈':'日常记录'} · ${esc(r.date)}</small>
            ${!planId&&linked?button(esc(linked.title),'plan:'+linked.id,'class="text-button"'):''}
            <p class="record-text">${esc(info)}</p>
            ${feedback&&/^https?:\/\//i.test(r.url)?`<a href="${esc(r.url)}" target="_blank" rel="noopener noreferrer">打开作品 ↗</a>`:''}
            ${linked?.archived?'':(feedback&&planId?button('修改','edit-feedback:'+r.id,'class="text-button"'):'')+button('删除','delete-record:'+r.id,'class="text-button danger"')}</article>`;
    }).join('')||'<div class="empty">还没有记录，写下今天的小收获吧。</div>';
}
function feedbackForm(p,r) {
    showModal(r?'修改现实反馈':'记录现实反馈',markup('feedback-form-template'));
    const form=document.querySelector('#feedback-form');
    form.dataset.record=r?.id||'';
    const common=Trial.defaults[p.kind];
    const more=form.querySelector('#other-metrics');
    more.hidden=common.length===Object.keys(Trial.metrics).length;
    for(const [key,[label,unit]] of Object.entries(Trial.metrics)){
        const el=common.includes(key)?form.querySelector('#common-metrics'):more.querySelector('.metric-grid');
        el.insertAdjacentHTML('beforeend',`<div class="field"><label for="metric-${key}">${label}（${unit}）</label>
            <input id="metric-${key}" name="${key}" type="number" min="0" max="999999999" step="${unit==='元'?'.01':'1'}" inputmode="${unit==='元'?'decimal':'numeric'}">
            <select name="basis-${key}" aria-label="${label}口径"><option value="">跟随默认</option><option value="delta">本次新增</option><option value="total">计划累计</option></select></div>`);
        form.elements[key].value=r?.values?.[key]??'';
        form.elements['basis-'+key].value=r?.basis?.[key]||'';
    }
    form.elements.mode.value=r?.mode||'delta';
    for(const key of Object.keys(Trial.textFields))form.elements[key].value=r?.[key]||'';
    restoreTextDrafts();
    more.open=Object.keys(Trial.metrics).some(k=>!common.includes(k)&&form.elements[k].value!=='');
    if(r)form.insertAdjacentHTML('afterbegin','<p class="hint">修改后仍按原来的记录顺序汇总。</p>');
}
function resultPairs(p){
    const totals=Trial.summary(state.records,p.id);
    return ['net','income','cost',...Object.keys(Trial.metrics).filter(k=>!['cost','income'].includes(k))].filter(k=>k in totals)
        .map(k=>[k==='net'?'现金结余':Trial.metrics[k][0],formatNumber(k,totals[k])]);
}
function resultView(p){
    const pairs=resultPairs(p);
    const count=state.records.filter(r=>r.type==='feedback'&&r.planId===p.id).length;
    return `<article class="card results"><div class="row split"><h3>试玩成果汇总</h3><small>${count} 条现实反馈</small></div>
        <dl class="metric-grid">${pairs.map(([label,value])=>`<div><dt>${label}</dt><dd>${value}</dd></div>`).join('')}</dl>
        ${(p.kind==='销售'||pairs.some(([label])=>label==='实际收入'))&&!pairs.some(([label])=>label==='现金结余')?'<p class="hint">收入与支出都有记录时才计算现金结余。没有收支可填 0。</p>':''}
        <details><summary>如何汇总？</summary><p class="hint">现金结余 = 实际收入 − 实际投入金额。每项从最近一次填写的计划累计值开始，加上此后的新增值。未填不参与，填写 0 会保留。人数按填报数相加，请自行去重。</p></details>
        ${p.archived?'':button('选填 · 记录现实反馈','feedback','class="text-button"')}</article>`;
}
function reviewView(p){
    const past=p.history.slice().reverse().map(h=>`<details class="card"><summary>${esc(h.date)} · ${esc(h.action)}</summary>
        <p>${esc(h.change||'')}</p>${reviewFields.map(([k,label])=>`<p>${label} · ${esc(h.review?.[k]||'未填')}</p>`).join('')}
        <p class="hint">${esc(h.results||'')}</p></details>`).join('');
    return experimentContext(p)+personalReview(p)+resultView(p)+(past?'<h3>历次复盘</h3>'+past:'')+
        `<h3>本次复盘</h3><p class="hint">${p.archived?'已归档，恢复后可继续填写。':'随时可以复盘，输入自动保存。选择下一步后会保留本次复盘。'}</p>
        <fieldset ${p.archived?'disabled':''}>${reviewFields.map(([k,label])=>field(label,'review-'+k,p.review?.[k]||'')).join('')}</fieldset>
        ${p.archived?'':button('完成复盘，选择下一步','decide','class="primary"')}`;
}
function planDetail(){
    const p=currentPlan();
    if(!p)return page(header('计划详情')+'<p class="empty">该计划已移除。</p>');
    const links=state.plans.filter(item=>item.parentId===p.id||p.parentId===item.id);
    const content={
        任务:()=>experimentContext(p)+taskList(p),
        复盘:()=>reviewView(p),
        记录:()=> (p.archived?'':`<div class="tools">${button('+ 日常记录','write-record')}${button('+ 现实反馈','feedback')}</div>`)+recordCards(p.id),
        资源:()=>planResources(p)+recommendBlock(planStoryContext(p),{empty:true})+adviceFor(p)+p.methodIds.filter(lookupMethod).map(key=>methodCard(lookupMethod(key))).join('')+button('浏览更多方向 →','go:explore','class="card"')
    };
    const detailHero = detailTab==='任务' ? `<div class="display-en size-lg">LET'S TRY</div>` : detailTab==='记录' ? `<div class="display-en size-lg">I DID IT!</div><img class="outcome-banner-img" src="assets/img/user-outcome.jpg" alt="我的尝试成果">` : detailTab==='复盘' ? `<div class="display-en size-md">TEST IT OUT</div>` : '';
    return page(`${header('计划详情')}${detailHero}
        <div class="row split"><span class="status">${p.status}${state.primary===p.id?' · 主计划':''}</span><small>${p.kind} · ${esc(p.start)} ～ ${esc(p.end)}</small></div>
        <h2>${esc(p.title)}</h2><p>${esc(p.goal||'先做一次小尝试')}</p>
        ${p.approach?`<p class="hint">当前做法 · ${esc(p.approach)}</p>`:''}${progress(p)}<p class="hint">预计投入 · ${p.estimatedCost!=null?esc(p.estimatedCost)+" 元（使用已有资源）":"尚未估算"}<br>预算上限 · ${p.budget!==undefined&&p.budget!==""?esc(p.budget)+" 元":"未设置"}</p>
        <div class="tools">
        ${p.archived?button('恢复计划','resume-plan'):
            button(p.status==='已暂停'?'恢复计划':p.status==='待开始'?'开始计划':'暂停计划','plan-status')+
            (state.primary===p.id?'':button('设为主计划','primary-plan'))+button('修改目标','edit-goal')+button('归档计划','end-plan')}
        </div>
        ${links.map(item=>button((item.id===p.parentId?'原计划':'关联计划')+' · '+esc(item.title)+' ›','related:'+item.id,'class="text-button"')).join('')}
        <div class="tabs detail-tabs">${['任务','记录','复盘','资源'].map(t=>button(t,'detail-tab:'+t,`class="${t===detailTab?'active':''}"`)).join('')}</div>
        ${content[detailTab]()}
        <div class="tools space">${button('导出 PDF / 打印','print-plan')}${button('导出长图','image-plan')}</div>
        ${button('删除计划','delete-plan','class="text-button danger space"')}`);
}
