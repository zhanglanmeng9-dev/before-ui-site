// Discovery context is transient. Only explicit preferences, bookmarks and plans are saved.
const categories=['自我探索','学业选择','职业探索','商业实践','创作与梦想','机会与取舍','城市与生活','独立与关系','失败与重新开始'];
const directions=Object.values(directionCatalog);
let query='',topic='',originStory='',originMethod='',parentPlan='',directionId='',compareIds=[],onlySaved=false;
state.preferences ||= {};
state.savedDirections ||= [];
const directionTasks=d=>d.taskIds.map(id=>taskCatalog[id]);
const timeFor=d=>directionTasks(d).reduce((n,t)=>n+t.minutes,0);
const materials=d=>[...new Set(directionTasks(d).flatMap(t=>t.resources))];
function resourceList(ids,context=''){
    return [...new Set(Array.isArray(ids)?ids:[])].filter(id=>Object.hasOwn(resourceCatalog,id)).map(id=>{
        const r=resourceCatalog[id];
        return `<div class="card"><a href="${esc(r.url)}" target="_blank" rel="noopener noreferrer">${esc(r.name)} ↗</a><p>${esc(r.description)}</p>
        <small>${esc([r.type,r.audience,r.price].join(' · '))}</small>${context?`<p class="hint">用于 · ${esc(context)}</p>`:''}</div>`;
    }).join('');
}
function match(d,text){
    const raw=text.trim().toLowerCase();
    const q=raw.replace(/我对|我想|感兴趣|有兴趣|想尝试|想学习/g,'').trim()||raw;
    return q ? [d.name,d.category,...d.tags].reduce((n,tag)=>n+(q.includes(tag.toLowerCase())||tag.toLowerCase().includes(q)?1:0),0):0;
}
function ranked(){
    const p=state.preferences;
    const score=d=>match(d,query)*20+match(d,[p.interest,p.skills,p.problem].filter(Boolean).join(' '))*3+
        (originStory?storyRecommender.relatedDirection(stories.find(s=>s.id===originStory),d)*12:0)+(d.methodIds.includes(originMethod)?10:0)+
        (p.resources&&d.equipment.includes(p.resources)?4:0)+(p.resources?.includes('手机')&&d.id==='mobile'?6:0)+
        (p.level==='初次尝试'&&d.difficulty==='入门'?2:0)+(p.level==='已有经验'&&d.difficulty!=='入门'?2:0)+
        (p.minutes&&Math.max(...directionTasks(d).map(t=>t.minutes))<=+p.minutes?2:0);
    return directions.filter(d=>(!topic||topic===d.category)&&(!query||match(d,query))&&(!onlySaved||state.savedDirections.includes(d.id)))
        .sort((a,b)=>score(b)-score(a));
}
function beginDiscovery(opts={}){
    query=opts.query||'';originStory=opts.story||'';originMethod=opts.method||'';parentPlan=opts.parent||'';
    topic=opts.category||'';onlySaved=false;go('discover');
}
function directionCard(d){
    return `<section class="card"><small>${esc(d.category)} · 约 ${timeFor(d)} 分钟</small><h3>${esc(d.name)}</h3><p>${esc(directionTasks(d)[1].guide)}</p>
    <div class="tools">${button('查看方向',(route==='home'?'home-direction:':'direction:')+d.id)}${button(compareIds.includes(d.id)?'移出比较':'加入比较','compare:'+d.id)}${route==='home'&&compareIds.length?button('查看比较','show-compare'):''}</div></section>`;
}
function discoverResults(){
    const list=ranked();
    return `<h3>你正在面临哪个第一次？</h3><p class="hint">兴趣只是线索。先选具体选择，再设计一个能验证想法的小实验。</p>${choiceCards(query?list[0]:null)}<details open><summary>按兴趣细选方向、收藏与比较</summary><div class="tools">${button('按自己的想法建计划','custom-plan')}${compareIds.length?button('比较已选方向（'+compareIds.length+'）','show-compare'):''}</div>
    ${list.map(directionCard).join('')||'<p class="empty">没有匹配的方向，可以换个关键词或自定义计划。</p>'}</details>${relatedScenes()}`;
}
function searchBox(value='',id='direction-query'){
    return `<label class="search">${icon('search')}<input id="${id}" name="interest" value="${esc(value)}" maxlength="120" placeholder="搜索兴趣或目标，如「我对摄影感兴趣」" aria-label="搜索兴趣或目标"></label>`;
}
let pickedDirIdx = 0;
function discoveryPage(){
    const list = ranked();
    const top3 = list.slice(0, 3);
    if (pickedDirIdx >= top3.length) pickedDirIdx = 0;
    const activeDir = top3[pickedDirIdx] || list[0] || directions[0];
    const dirIcons = ['note', 'rocket', 'book'];
    return page(`${header('探索方向')}<div class="display-en size-md">FIND YOUR WAY</div><p class="home-subtitle">找到你的探索方向</p>
    <div class="topic-pill-bar"><span>当前主题：${esc(query || topic || '出售自己的原创作品')}</span>${button('修改','preferences','class="text-button"')}</div>
    <div class="dir-v2-list">
      ${top3.map((d, i) => {
        const sel = i === pickedDirIdx;
        return button(`<div class="dir-v2-info"><div class="dir-v2-head"><h3>${esc(d.name)}</h3>${sel?'<span class="dir-sel-badge">已选</span>':''}</div><p>${esc(d.description || directionTasks(d)[1]?.guide || '')}</p><span class="dir-v2-est">约 ${timeFor(d)} 分钟 · 预估 ¥${esc(d.cost || '0')}</span></div><div class="dir-v2-icon">${icon(dirIcons[i % 3])}</div>`, 'pick-dir:' + i, `class="dir-v2-card ${sel ? 'selected' : ''}"`);
      }).join('')}
    </div>
    <p class="dir-disclaimer">以上时间与成本均为初步估计，可根据个人节奏自由调整</p>
    <div class="sticky-bottom-cta">${button('选择这个方向', activeDir ? 'direction-plan-id:' + activeDir.id : 'custom-plan', 'class="primary"')}</div>`);
}
function directionPage(){
    const d=directionCatalog[directionId],ts=directionTasks(d);
    return page(`${header('方向详情')}<small>${d.category}</small><h2>${d.name}</h2><p>${d.description}</p><p>${ts[1].guide}</p>
    <div class="card"><p>适合 · ${d.audience}</p><p>难度 · ${d.difficulty}</p><p>设备 · ${d.equipment}</p><p>首轮估计 · ${timeFor(d)} 分钟，可分次完成</p><p>预计新增费用 · 使用已有设备约 ${esc(d.cost)} 元</p></div>
    <div class="tools">${button(state.savedDirections.includes(d.id)?'已收藏方向':'收藏方向','star-direction')}${button(compareIds.includes(d.id)?'移出比较':'加入比较','compare:'+d.id)}${compareIds.length?button('查看比较','show-compare'):''}</div>
    <h3>同一个兴趣，不同的第一次</h3>${choiceCards(d)}
    <h3>可用的练习素材</h3><ol>${ts.map(t=>`<li>${t.title} → ${t.result}</li>`).join('')}</ol>
    ${button('开始试玩','direction-plan','class="primary"')}
    ${recommendBlock({directionId:d.id,directionName:d.name,methodIds:d.methodIds},{empty:true})}
    <h3 class="space">学习资源</h3>${materials(d).map(id=>resourceList([id],ts.filter(t=>t.resources.includes(id)).map(t=>t.title).join('、'))).join('')}`);
}
const preferenceLabels={interest:'当前兴趣',skills:'已有技能',resources:'已有设备和资源',minutes:'每次可投入分钟',budget:'可接受预算（元）',problem:'希望解决的问题'};
function preferencesForm(){
    const p=state.preferences;
    showModal('我的探索条件',`<form id="preferences-form">${Object.entries(preferenceLabels).map(([k,label])=>
        `<label class="field"><span>${label}</span><input name="${k}" value="${esc(p[k]||'')}" maxlength="160" ${k==='budget'?'type="number" min="0" step=".01"':k==='minutes'?'type="number" min="1" max="1440"':''}></label>`).join('')}
        <label class="field"><span>经验水平</span><select name="level">${['初次尝试','有些基础','已有经验'].map(v=>`<option ${p.level===v?'selected':''}>${v}</option>`).join('')}</select></label>
        <button class="primary">保存并推荐</button></form>`);
}
function directionPlan(d,choiceId){
    const p=state.preferences;
    const title=d?.name||query||p.interest||'我的第一次尝试';
    const source=stories.find(s=>s.id===originStory);
    const relevantSource=source&&(!d?(!query||storyRecommender.recommend([source],{query}).some(r=>r.tier<=2)):storyRecommender.relatedDirection(source,d)>0);
    const sourceMethod=originMethod||(relevantSource?source.methodIds[0]:'');
    const inherited=!choiceId&&Object.entries(choiceCatalog).find(([,c])=>c.methods.includes(sourceMethod));
    choiceId ||= inherited?.[0]||'try';
    const defaults=choiceDefaults(choiceId,d);
    if(inherited)defaults.experimentMethod=sourceMethod;
    if(p.problem)defaults.problem=p.problem;
    startPlan({...p,...defaults,title:choiceId==='custom'?title:defaults.lifeChoice.slice(0,40),category:d?(d.kind==='销售'?'行业探索':d.kind==='实践'?'生活方式':'技能提升'):'行业探索',goal:query||p.problem||'',directionId:d?.id||'',methodIds:[...new Set([...(d?.methodIds||(!d&&relevantSource?source.methodIds:[])||[]),...(originMethod?[originMethod]:[])])],
        estimatedCost:d?.cost,discoveryCategory:d?.category,storyId:relevantSource?originStory:undefined,parentId:parentPlan||undefined,kind:d?.kind||'自动匹配',budget:p.budget??(d?'0':''),
        end:Trial.dateAfter(Model.today(),Math.max(1,Math.ceil((d?timeFor(d):30)/(Number(p.minutes)||30)))-1)});
    if(route==='newplan')parentPlan='';
}
function buildDirectionTasks(draft){
    const d=directionCatalog[draft.directionId],limit=Number(draft.minutes)||Infinity;
    const templates=directionTasks(d);
    const tasks=templates.map((t,i)=>{
        const duration=t.minutes;
        let guide=t.guide;
        if(draft.level==='已有经验'&&i===0)guide+=' 可直接拿旧作品做对照，记录这次要改变的一个变量。';
        if(i===0&&draft.skills)guide+=' 先试用你已有的技能：'+draft.skills+'。';
        if(i===0&&draft.resources)guide+=' 本轮优先使用：'+draft.resources+'。';
        if(i===1&&draft.problem)guide+=' 在这一步观察：'+draft.problem+'。';
        if(duration>limit)guide+=' 分 '+Math.ceil(duration/limit)+' 次完成，每次最多 '+limit+' 分钟。';
        return Trial.task(t.title,{...t,guide,templateId:d.taskIds[i],reviewTask:d.taskIds[i]==='reflect'});
    });
    if(draft.level==='初次尝试')tasks.unshift(Trial.task('准备第一次试做的材料',{stage:'准备',minutes:3,guide:'检查'+d.equipment+'，打开下方资料，选一个最小示例。',result:'一份可用材料清单',resources:materials(d).slice(0,1)}));
    if(Number(draft.budget)>0)tasks.splice(1,0,Trial.task('比较已有资源和额外支出',{stage:'准备',minutes:5,guide:'列出可借用的材料，额外开支上限为 '+draft.budget+' 元。',result:'一份支出上限清单',resources:[]}));
    return {kind:d.kind,tasks};
}
function verificationOptions(p){
    const ids=directionCatalog[p.directionId]?.validation||({销售:['sell','evaluate','collaborate'],创作:['publish','evaluate','commission'],学习:['evaluate','collaborate'],实践:['evaluate','collaborate']}[p.kind]);
    showModal('想看看真实世界的回应吗？',ids.map(id=>{
        const v=validationCatalog[id];
        return `<section class="card"><h3>${v.title}</h3><p>${v.guide}</p>${resourceList(v.resources)}${button('添加到计划','verify:'+id,p.tasks.some(t=>t.validationId===id)?'disabled':'class="pill"')}</section>`;
    }).join('')+button('暂时不进行外部验证','defer-validation','class="primary"'));
}
function discoveryAction(a,v){
    switch(a){
        case 'choice':{const [id,choice]=v.split('~');directionPlan(directionCatalog[id],choice);break;}
        case 'other-stories':if(modal.open)modal.close();storyOrigin=null;storyQuery='';storyFilter='全部';go('stories');break;
        case 'linked-direction':originStory=selectedStory;originMethod=parentPlan=query=topic='';directionId=v;go('direction');break;
        case 'home-direction':originStory=originMethod=parentPlan=query=topic='';directionId=v;go('direction');break;
        case 'recent':selectedPlan=v;detailTab='记录';go('detail');break;
        case 'discover': beginDiscovery();break;
        case 'topic':topic=v;render();break;
        case 'scene':beginDiscovery({category:v});break;
        case 'saved-directions':onlySaved=!onlySaved;render();break;
        case 'preferences':preferencesForm();break;
        case 'direction':if(modal.open)modal.close();directionId=v;go('direction');break;
        case 'star-direction':state.savedDirections=state.savedDirections.includes(directionId)?state.savedDirections.filter(k=>k!==directionId):[...state.savedDirections,directionId];save();render();break;
        case 'compare':compareIds=compareIds.includes(v)?compareIds.filter(k=>k!==v):[...compareIds,v];render();break;
        case 'show-compare':showModal('方向比较',compareIds.map(id=>{const d=directionCatalog[id];return `<div class="card"><h3>${d.name}</h3><p>${d.audience}</p><p>${d.equipment} · ${d.difficulty} · 约 ${timeFor(d)} 分钟 · 预计 ${esc(d.cost)} 元</p><p>可留下 · ${directionTasks(d).at(-2).result}</p>${button('查看方向','direction:'+id)}</div>`}).join(''));break;
        case 'direction-plan':directionPlan(directionCatalog[directionId]);break;
        case 'pick-dir':pickedDirIdx=Number(v)||0;render();break;
        case 'direction-plan-id':directionPlan(directionCatalog[v]);break;
        case 'custom-plan':directionPlan(null);break;
        case 'verify':{
            const p=currentPlan(),vfy=validationCatalog[v];
            p.tasks.push(Trial.task(vfy.title,{...vfy,optional:true,stage:'外部验证',validationId:v,minutes:15,result:'一次真实回应或零反馈的记录'}));
            p.deferValidation=false;commitView();break;
        }
        case 'defer-validation':currentPlan().deferValidation=true;commitView();break;
        default:return false;
    }
    return true;
}
document.addEventListener('input',e=>{
    if(e.target.id==='direction-query'){query=e.target.value;document.querySelector('#direction-results').innerHTML=discoverResults()}
});


function homeDirections(){
    const p=state.preferences;
    const taste=[p.interest,p.skills,p.problem].filter(Boolean).join(' ');
    const defaults=['mobile','web','self'];
    const priority=d=>match(d,taste)*10+(state.savedDirections.includes(d.id)?4:0)+(defaults.includes(d.id)?1:0);
    return [...directions].sort((a,b)=>priority(b)-priority(a)).slice(0,3);
}
function genericPlanTasks(d){
    const matchResult=Trial.generate(d,methods);
    const baseResource={实践:'form',销售:'market',学习:'mooc',创作:'editLearn'}[matchResult.kind];
    matchResult.tasks=matchResult.tasks.map((t,i)=>({...t,stage:t.reviewTask?'复盘':i===0?'准备':'实践',
        guide:t.guide||('围绕「'+(d.goal||d.title)+'」，先完成这一步的一个小例子，再记下发现。'),
        minutes:Math.min(15,Number(d.minutes)||15),result:t.reviewTask?'一次复盘':'本步骤的笔记或样稿',
        resources:t.reviewTask?[]:[baseResource]}));
    return matchResult;
}
function planResources(p){
    const ids=[...new Set(p.tasks.flatMap(t=>Array.isArray(t.resources)?t.resources:[]))];
    if(!ids.length)return '<p class="hint">可从方向库查看相关学习资源。</p>'+button('浏览方向','discover','class="pill"');
    return ids.map(id=>resourceList([id],p.tasks.filter(t=>t.resources?.includes(id)).map(t=>t.title).join('、'))).join('');
}
function personalReview(p){
    const artifacts=p.tasks.filter(t=>t.artifact||t.workUrl||t.note);
    const records=state.records.filter(r=>r.planId===p.id);
    return `<section class="card"><h3>我的探索档案</h3><p>最初想尝试 · ${esc(p.goal||p.title)}</p>
    <p>已完成 · ${p.tasks.filter(t=>t.done).map(t=>esc(t.title)).join('、')||'尚无完成任务'}</p>
    <details><summary>作品、笔记与反馈（${artifacts.length+records.length}）</summary>
    ${artifacts.map(t=>`<p><b>${esc(t.title)}</b> · ${esc([t.artifact,t.note].filter(Boolean).join(' · '))}
        ${/^https?:\/\//i.test(t.workUrl)?`<a href="${esc(t.workUrl)}" target="_blank" rel="noopener noreferrer">打开作品 ↗</a>`:esc(t.workUrl||'')}</p>`).join('')}
    ${records.map(r=>`<p>${esc(r.date)} · ${esc(recordDescription(r))}</p>`).join('')}</details></section>`;
}

function dailyEditor(){
    showModal('日常实践记录',`<form id="record-form">
        <label class="field"><span>尝试了什么？</span><textarea name="text" required maxlength="2000"></textarea></label>
        ${route==='detail'?`<div class="metric-grid">
        <label class="field"><span>本次新增时间（分钟）</span><input type="number" name="minutes" min="0" max="999999" step="1"></label>
        <label class="field"><span>本次新增支出（元）</span><input type="number" name="cost" min="0" max="99999999" step=".01"></label></div>
        <p class="hint">这两项选填。已写进现实反馈的同一笔投入，请只记录一次。</p>`:''}
        <button class="primary" type="submit">保存记录</button></form>`);
}
function dailyValues(data){
    return Object.fromEntries(['minutes','cost'].filter(k=>data.has(k)&&data.get(k)!=='').map(k=>[k,Number(data.get(k))]));
}
function recordDescription(r){
    if(r.type==='feedback')return feedbackLines(r).join('\n');
    return [r.text,...(r.type==='daily'?feedbackLines(r):[])].join('\n');
}
function relatedScenes(){
    if(query.trim())return recommendBlock({query},{empty:true});
    if(topic){
        const rows=stories.filter(s=>s.category===topic).map(story=>({story,tier:2,reason:'同一探索分类'}));
        return rows.length?`<section class="space"><h3>这个场景的故事</h3>${recommendationCards(rows)}</section>`:'';
    }
    if(originStory)return '';
    return recommendBlock({interest:state.preferences.interest,problem:state.preferences.problem});

}
