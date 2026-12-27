// Existing directions, advice, backup and report tools. One render pass per action.
const currentPlan = () => state.plans.find(p=>p.id===selectedPlan);
let searchText='';
const field = (label,name,value='',placeholder='') => `<label class="field"><span>${esc(label)}</span><textarea name="${esc(name)}" placeholder="${esc(placeholder)}">${esc(value)}</textarea></label>`;
function adviceFor(p){const query=p.title+' '+(p.goal||'');const item=industries.map(i=>({i,score:scoreRoad(i,query)})).filter(x=>x.score>0).sort((a,b)=>b.score-a.score)[0]?.i;return `<aside class="advice"><h3>把这次尝试变得更具体</h3><p>${item?.result?esc('先留下：'+item.result):'先留下一个能查看的结果：一页比较表、一段练习，或一份观察记录。'}</p><p>${p.criteria?'判断标准：'+esc(p.criteria):'补充一个判断标准：做完什么算完成？什么发现会让你继续或暂停？'}</p><p>${p.tasks.length>4?'步骤较多，先把第一步作为最小尝试，其余可以后移。':'第一步只做一件能观察结果的事；卡住时写下阻碍，再缩小任务。'}</p><small>依据当前计划的规则提示 · 非 AI 评估；耗时请以自己的试做记录为准。</small></aside>`;}
const aliases=[['主播','直播','口播','播音','短视频','自媒体'],['游戏','unity','开发'],['ai','codex','人工智能','工作流'],['法律','法学','律师'],['健身','运动','锻炼'],['时尚','穿搭','服装'],['留学','考研','升学'],['工作','求职','转行','换工作']];
const normalize = s=>s.toLowerCase().replace(/\s+/g,'');
function scoreRoad(item,q){q=normalize(q);if(!q)return 1;const text=normalize([item.title,item.subtitle,item.body,...(item.steps||[])].join(' '));if(text.includes(q))return 10;const group=aliases.find(g=>g.some(w=>q.includes(w)));if(group?.some(w=>text.includes(w)))return 5;return q.length>1&&[...q].filter(c=>text.includes(c)).length/q.length>=.7?1:0;}
function industryCards(query=''){searchText=query;const all=industries.map((item,index)=>({item,index,score:scoreRoad(item,query)})).filter(x=>(exploreTab==='推荐'||x.item.category===exploreTab)&&x.score).sort((a,b)=>b.score-a.score);return all.length?all.map(({item,index})=>button(`<h3>${esc(item.title)}</h3><p class="muted">${esc(item.subtitle)}</p>`,`industry:${index}`,'class="card"')).join(''):`<div class="card"><h3>这个方向还没收录</h3><p>可换一个关键词，或先用通用模板设计一次尝试。</p>${button('查看所有方向','reset-search','class="pill"')}${button('记录我想探索的方向','request-road','class="pill"')}${button('从空白计划开始','new-plan','class="pill"')}</div><h3>也许可以从这里开始</h3>${industries.slice(0,3).map((i,n)=>button(esc(i.title),`industry:${n}`,'class="card"')).join('')}`;}
const extraTemplates=[
 ['主播与口播','技能','录一次不公开的开场，观察自己的表达体验','一段开场练习和两条修改记录',['选一个熟悉话题，写三句开场','录制或对着镜子讲一遍，不必发布','回看并改一句，记录喜欢与不喜欢的部分']],
 ['健身习惯探索','生活','先观察现有活动习惯，选择自己能接受的轻量活动','一次活动体验记录',['记录平时活动情况与自己的限制','选择熟悉、舒适的轻量活动，感到不适就停止','记录实际时长、感受与是否愿意再试']],
 ['考研与留学','行业','对比具体项目要求与自己的条件','一张两个项目的对照表',['选择两个实际项目，找到官方招生说明','记录申请条件、费用、时间与待核实问题','圈出差距和下一项需核实的信息']],
 ['换工作与行业探索','行业','先看真实工作内容，再决定是否深入','一张岗位任务与能力差距表',['选两份感兴趣的岗位描述','提取日常任务，标出已会与不会的部分','选择一个可模拟的小任务，记录体验']]
];
extraTemplates.forEach(([title,category,subtitle,result,steps])=>industries.push({title,category,subtitle,body:subtitle,result,steps,icon:'note',time:'耗时待试做记录',needs:'备忘录与可核实资料',question:'你愿意继续哪一步？有什么需要调整？',articles:[]}));

function render(){
    document.documentElement.dataset.theme=state.theme||'light';
    renderPage();
    if(route==='industry'){const item=industries[selectedIndustry];app.querySelector('.page')?.insertAdjacentHTML('beforeend',recommendBlock({query:item.title},{empty:true}));}
    app.querySelector('.top.center')?.insertAdjacentHTML('beforeend',button('首页','nav:home','class="home-link"'));
    if(route==='newplan')setupWizard();
    restoreTextDrafts();
    if(state.session&&!state.feedbackWelcome){
        state.feedbackWelcome=true;
        save();
        showModal('先试一小步，再做决定','<p>从大学里的第一次出发。看故事、选方法，做个小尝试，再用现实反馈决定下一步。</p><p>计划自动保存在当前浏览器，换设备前请在「计划」里导出备份。</p>');
    }
}
function draftScope(form){
    switch(form.id){
        case 'record-form':return 'record:'+(route==='detail'?selectedPlan:'personal');
        case 'story-response':return 'story:'+selectedStory+':'+(storyOrigin?.route==='detail'?storyOrigin.planId:'personal');
        case 'goal-form':return 'goal:'+selectedPlan;
        case 'feedback-form':return 'feedback:'+selectedPlan+':'+(form.dataset.record||'new');
        default:return null;
    }
}
function clearTextDraft(form){
    const prefix=draftScope(form)+':';
    for(const k of Object.keys(state.formDrafts))if(k.startsWith(prefix))delete state.formDrafts[k];
}
function restoreTextDrafts(){
    document.querySelectorAll('form').forEach(form=>{
        const scope=draftScope(form);
        if(!scope)return;
        for(const el of form.elements){
            const v=state.formDrafts[scope+':'+el.name];
            if(el.name&&typeof v==='string')el.value=v;
        }
    });
}
function moveTask(from,to){
    const tasks=currentPlan().tasks;
    if(to<0||to>=tasks.length||from===to)return;
    tasks.splice(to,0,tasks.splice(from,1)[0]);
    save();render();
}
let dragged=null;
document.addEventListener('dragstart',e=>{
    const row=e.target.closest('[data-task]');
    if(row&&row.draggable){dragged=+row.dataset.task;e.dataTransfer.setData('text/plain',String(dragged))}
});
document.addEventListener('dragend',()=>{dragged=null});
document.addEventListener('dragover',e=>{if(e.target.closest('[data-task]'))e.preventDefault()});
document.addEventListener('drop',e=>{
    const row=e.target.closest('[data-task]');
    if(row&&dragged!==null){e.preventDefault();moveTask(dragged,+row.dataset.task);dragged=null}
});
function download(blob,name){const url=URL.createObjectURL(blob),a=document.createElement('a');a.href=url;a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);}

function backup(){
    const payload={format:'before-backup',version:2,demo:isDemo,plans:state.plans,records:state.records,
        savedStories:state.savedStories,storyResponses:state.storyResponses,draft:savedDraft,choices:state.choices,
        savedDirections:state.savedDirections,preferences:state.preferences,methods:state.methods,savedMethods:state.savedMethods};
    download(new Blob([JSON.stringify(payload,null,2)],{type:'application/json'}),isDemo?'Before-演示数据备份.json':'Before-备份.json');
}
function checkBackup(b){if(b?.format!=='before-backup'||b.version!==2||!Array.isArray(b.plans)||b.plans.length>200)throw Error('不是有效的 Before 备份');for(const p of b.plans){if(typeof p.id!=='string'||typeof p.title!=='string'||typeof p.start!=='string'||typeof p.end!=='string'||!Array.isArray(p.tasks)||p.tasks.length>200||p.tasks.some(t=>typeof t.title!=='string'||typeof t.done!=='boolean'))throw Error('计划数据不完整');}if(b.records&&!Array.isArray(b.records))throw Error('记录格式不正确');if(b.draft&&(!b.draft.draft||!Array.isArray(b.draft.draft.tasks)||![1,2,3].includes(b.draft.step)))throw Error('草稿格式不正确');return b;}
let pendingImport;
function importFile(){const input=document.createElement('input');input.type='file';input.accept='.json,application/json';input.onchange=async()=>{try{const f=input.files[0];if(!f)return;if(f.size>3000000)throw Error('文件过大，请选择 3MB 以内的备份');pendingImport=validateBackup(JSON.parse(await f.text()));showModal('导入为独立副本',`<p>将新增 ${pendingImport.plans.length} 个计划，保留现有计划。备份草稿会作为新计划副本导入，不覆盖当前草稿。</p>${button('确认导入','confirm-import','class="primary"')}`);}catch(e){toast('无法导入：'+e.message);}};input.click();}
function looseValidateBackup(b){checkBackup(b);const checkPlan=p=>{for(const k of ['title','goal','criteria','category','roadTitle','start','end'])if(p[k]!=null&&typeof p[k]!=='string')throw Error('计划字段格式不正确');if(p.review&&(typeof p.review!=='object'||Array.isArray(p.review)||reviewFields.some(([k])=>p.review[k]!=null&&typeof p.review[k]!=='string')))throw Error('复盘格式不正确');for(const t of p.tasks){if(!t||typeof t.title!=='string'||['note','deadline','completedAt'].some(k=>t[k]!=null&&typeof t[k]!=='string'))throw Error('步骤格式不正确');}};b.plans.forEach(checkPlan);if(b.draft)checkPlan(b.draft.draft);return b;};

function validateBackup(b){
    looseValidateBackup(b);
    if(!!b.demo!==isDemo)throw Error('演示与个人备份不能互相导入');
    for(const p of [...b.plans,...(b.draft?[b.draft.draft]:[])]){
        if(p.history&&(!Array.isArray(p.history)||p.history.some(h=>!h||typeof h.action!=='string')))throw Error('复盘历史格式错误');
        if(p.methodIds&&(!Array.isArray(p.methodIds)||p.methodIds.some(k=>typeof k!=='string')))throw Error('关联方法格式错误');
        if(p.tasks.some(t=>t.requires&&!Array.isArray(t.requires)))throw Error('前置条件格式错误');
    }
    for(const r of b.records||[])if(!r||typeof r.date!=='string'||typeof r.text!=='string')throw Error('记录格式错误');
    return b;
}
function importBackup(){
    const b=pendingImport;if(!b)return;
    const ids=new Map(b.plans.map(p=>[p.id,Trial.id()]));
    const imported=b.plans.map(p=>Trial.normalizePlan({...p,id:ids.get(p.id),parentId:ids.get(p.parentId),title:p.title+'（导入）'}));
    if(b.draft?.draft){
        const d=b.draft.draft;
        imported.push(Trial.normalizePlan({...d,id:Trial.id(),parentId:ids.get(d.parentId),title:(d.title||'未命名草稿')+'（导入草稿）',
            tasks:d.tasks.map(t=>({...t,title:t.title||'待填写步骤'}))}));
    }
    state.plans.push(...imported);
    for(const r of b.records||[])state.records.push({...r,id:Trial.id(),planId:ids.get(r.planId)||null});
    for(const m of [...methods,...window.BeforeLegacyMethods]){
        if(b.savedMethods?.includes?.(m.id)&&!state.savedMethods.includes(m.id))state.savedMethods.push(m.id);
        const status=b.methods?.[m.id];
        if(['已了解','已实践'].includes(status)&&state.methods[m.id]!=='已实践')state.methods[m.id]=status;
    }
    for(const s of stories){
        if(b.savedStories?.includes?.(s.id)&&!state.savedStories.includes(s.id))state.savedStories.push(s.id);
        const answers=b.choices?.[s.id];
        if(Array.isArray(answers)&&answers.every((ans,i)=>Number.isInteger(ans?.index)&&s.nodes[i]?.options[ans.index]))state.choices[s.id]??=answers;
        for(const [oldId,newId] of [...ids,['personal','personal']]){
            const note=b.storyResponses?.[s.id+':'+oldId];
            if(typeof note==='string')state.storyResponses[s.id+':'+newId]??=note;
        }
    }
    for(const [key,answers] of Object.entries(b.choices||{}))if(Array.isArray(answers)&&answers.every(a=>Number.isInteger(a?.index)&&a.index>=0&&typeof a.continued==='boolean'))state.choices[key]??=answers;
    if(Array.isArray(b.savedStories))for(const id of b.savedStories)if(typeof id==='string'&&!state.savedStories.includes(id))state.savedStories.push(id);
    for(const [key,note] of Object.entries(b.storyResponses||{})){
        if(typeof note!=='string')continue;
        const cut=key.lastIndexOf(':'),story=key.slice(0,cut),oldId=key.slice(cut+1);
        const next=oldId==='personal'?'personal':ids.get(oldId);
        if(next)state.storyResponses[story+':'+next]??=note;
    }
    for(const id of Array.isArray(b.savedDirections)?b.savedDirections:[])if(Object.hasOwn(directionCatalog,id)&&!state.savedDirections.includes(id))state.savedDirections.push(id);
    for(const key of [...Object.keys(preferenceLabels),'level'])if(typeof b.preferences?.[key]==='string'&&!state.preferences[key])state.preferences[key]=b.preferences[key];
    Trial.normalize(state);
    const saved=save();
    pendingImport=null;modal.close();planTab='我的计划';go('plans');
    if(saved)toast('已导入独立副本');
}
function reportLines(p){
    return [(isDemo?'【演示数据】':'')+'Before · '+p.title,p.start+' ～ '+p.end+' · '+p.status,'目标 · '+(p.goal||''),'验证标准 · '+(p.criteria||'未填写'),
        ...(p.choiceId?['具体选择 · '+p.lifeChoice,'原先预期 · '+p.expectation,'验证问题 · '+p.problem,'实验方法 · '+(lookupMethod(p.experimentMethod)?.label||''),'来源故事 · '+(stories.find(s=>s.id===p.storyId)?.title||'')]:[]),
        ...p.tasks.flatMap((t,i)=>[`${i+1}. [${taskStatus(t)}] ${t.title}`,`截止 ${t.deadline||'未设'}　完成 ${t.completedAt||'未完成'}`,t.note||'',t.artifact||'',t.workUrl||'']),
        '试玩成果汇总',...resultPairs(p).map(([l,v])=>l+' '+v),
        ...p.history.flatMap(h=>[h.date+' '+h.action,h.change||'',h.results||'',...reviewFields.map(([k,label])=>label+' · '+(h.review?.[k]||'未填写'))]),
        ...reviewFields.map(([k,label])=>label+' · '+(p.review?.[k]||'未填写')),
        ...state.records.filter(r=>r.planId===p.id).map(r=>r.date+' '+(recordDescription(r)))];
}
function exportReport(asImage){const lines=reportLines(currentPlan());if(!asImage){const w=window.open('','_blank');if(!w){toast('请允许弹窗后重试');return;}w.document.write(`<html lang="zh-CN"><title>Before 计划与复盘</title><style>body{font:16px/1.8 sans-serif;padding:28px}p{white-space:pre-wrap;overflow-wrap:anywhere}@media print{button{display:none}}</style><button onclick="window.print()">打印 / 另存为 PDF</button>${lines.map(l=>`<p>${esc(l)}</p>`).join('')}</html>`);w.document.close();return;}const canvas=document.createElement('canvas'),ctx=canvas.getContext('2d');ctx.font='24px sans-serif';const wrapped=[];for(const l of lines){let row='';for(const c of l){if(c==='\n'||ctx.measureText(row+c).width>700){wrapped.push(row);row=c==='\n'?'':c;}else row+=c;}wrapped.push(row);}if(wrapped.length>350){toast('内容较长，请使用 PDF 导出保留完整内容');return;}canvas.width=800;canvas.height=80+wrapped.length*38;ctx.fillStyle='#f7f6ef';ctx.fillRect(0,0,800,canvas.height);ctx.fillStyle='#202735';ctx.font='24px sans-serif';wrapped.forEach((l,i)=>ctx.fillText(l,50,50+i*38));canvas.toBlob(b=>{if(b)download(b,'Before-计划与复盘.png');});}
