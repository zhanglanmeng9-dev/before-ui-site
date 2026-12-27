// Plan wizard, lifecycle, feedback and task events. One dispatcher, no render overrides.
function switchMode(demo){
    if(window.parent!==window)window.parent.postMessage(demo?'before:demo':'before:personal','*');
    else location.replace(demo?'app.html?demo=1':'app.html');
}
function persistDraft(){
    savedDraft=draft?{draft,step:draftStep}:null;
    const next=savedDraft?JSON.stringify(savedDraft):null;
    if(storeLocal(draftKey,next,lastDraft))lastDraft=next;
}
const profileKeys=['title','goal','category','skills','kind','level','minutes','budget','resources','problem','criteria','start','end','choiceId','lifeChoice','expectation','experimentMethod'];
function captureDraft(){
    const form=document.querySelector('#plan-form');
    if(!form||!draft)return;
    const data=new FormData(form);
    if(draftStep===1){
        for(const key of profileKeys)if(data.has(key))draft[key]=String(data.get(key)).trim();
    }else if(draftStep===2)draft.tasks.forEach((t,i)=>t.title=String(data.get('task-'+i)||'').trim());
    persistDraft();
}
function signature(d){return JSON.stringify(profileKeys.map(k=>d[k]))}
function startPlan(options){
    if(!options&&savedDraft){
        draft=structuredClone(savedDraft.draft);
        draftStep=savedDraft.step||1;
        draft.kind ||= '自动匹配';
        draft.level ||= '有些基础';
        draft.matchedKind ||= draft.kind==='自动匹配'?Trial.infer(draft):draft.kind;
        draft.tasks.forEach(t=>t.id ||= Trial.id());
        if(!draft.signature&&draft.tasks.some(t=>t.title))draft.signature=signature(draft);
    }else{
        if(savedDraft&&!confirm('已有未完成草稿。另建计划会替换这份草稿，是否继续？'))return;
        const start=Model.today();
        draft={title:'',category:'行业探索',goal:'',criteria:'',level:'初次尝试',kind:'自动匹配',methodIds:[],
            budget:'',minutes:'',resources:'',problem:'',start,end:Trial.dateAfter(start,6),tasks:[],...(options?.baseSteps?{}:choiceDefaults('custom')),...options};
        draftStep=1;
    }
    persistDraft();
    go('newplan');
}
function createRoadPlan(){
    const item=industries[selectedIndustry];
    const kind=Trial.infer({title:item.title});
    startPlan({title:item.title+' · 第一次尝试',roadTitle:item.title,kind,baseKind:kind,baseSteps:item.steps,
        category:{生活:'生活方式',行业:'行业探索',技能:'技能提升'}[item.category],
        goal:item.result||'留下一份体验记录，判断是否愿意继续'});
}
function submitPlan(){
    captureDraft();
    const error=document.querySelector('#plan-error');
    if(draftStep===1){
        if(!draft.title||!draft.start||!draft.end||draft.start>draft.end){
            error.textContent=!draft.title?'请输入计划名称':'结束日期不能早于开始日期';return;
        }
        if(draft.choiceId&&['lifeChoice','expectation','problem','criteria'].some(k=>!draft[k]?.trim())){
            error.textContent='请写下具体选择、原先预期、待验证问题和判断标准，不能只填空格。';return;
        }
        const sig=signature(draft);
        if(!draft.tasks.length||draft.signature!==sig){
            if(draft.tasks.some(t=>t.title)&&!confirm('输入条件已改变。确定按新条件重新匹配任务吗？取消可返回检查，已编辑的任务仍保留在草稿中。')){
                error.textContent='请检查新的条件；重新匹配后再进入下一步。';return;
            }else{
                const match=draft.choiceId?buildChoiceTasks(draft):directionCatalog[draft.directionId]?buildDirectionTasks(draft):genericPlanTasks(draft);
                draft.tasks=match.tasks;
                draft.matchedKind=match.kind;
            }
            draft.signature=sig;
        }
    }else{
        const message=Model.validatePlan(draft);
        if(message){error.textContent=message;return}
    }
    if(draftStep<3){draftStep++;persistDraft();render();window.scrollTo(0,0);return}
    const plan=Trial.normalizePlan({...draft,id:Trial.id(),kind:draft.matchedKind,status:'待开始'});
    delete plan.baseSteps;delete plan.signature;
    const original=state.plans.find(p=>p.id===plan.parentId);
    const wasMain=original&&state.primary===original.id;
    if(original&&!original.archived){
        logDecision(original,'调整方向 · 更换目标',plan.title);
        original.archived=true;original.status='已终止';
    }
    state.plans.push(plan);
    if(wasMain||!state.primary)state.primary=plan.id;
    const saved=save();
    selectedPlan=plan.id;draft=null;
    if(saved) persistDraft();
    detailTab='任务';trail=['plans'];planTab='我的计划';route='detail';render();window.scrollTo(0,0);
    if(saved)toast('试玩计划已创建');
}
function logDecision(p,action,change=''){
    if((detailTab==='复盘'&&route==='detail')||p.id===draft?.parentId){
        for(const t of p.tasks.filter(t=>t.reviewTask&&!t.done&&!t.hold)){
            t.done=true;t.completedAt=new Date().toISOString();
        }
    }
    p.history.push({date:new Date().toLocaleString('zh-CN'),action,change,review:{...p.review},
        results:resultPairs(p).map(row=>row.join(' ')).join(' · ')});
}
function commitView(){
    Trial.ensurePrimary(state);save();if(modal.open)modal.close();render();
}
function startPractice(p){
    if(p.status==='待开始')p.status='进行中';
    Trial.practice(state,p);
}
function toggleTask(p,t,i,anyway=false){
    const waiting=missingTasks(p,t);
    if(!t.done&&!anyway&&waiting.length){
        return showModal('还有前置步骤',`<p>建议先完成「${waiting.map(t=>esc(t.title)).join('」「')}」。你也可以按实际情况记录进度。</p>
            ${button('仍然标为完成','override:'+i,'class="primary"')}`);
    }
    t.done=!t.done;t.completedAt=t.done?new Date().toISOString():null;
    delete t.hold;
    if(t.done)startPractice(p);
    commitView();
}
function submitFeedback(form,data){
    const p=currentPlan();
    const values={},basis={};
    const fields=Object.fromEntries(Object.keys(Trial.textFields).map(k=>[k,String(data.get(k)).trim()]));
    const error=form.querySelector('.form-error');
    for(const key of Object.keys(Trial.metrics)){
        const value=data.get(key);
        if(value===''||value===null)continue;
        values[key]=Number(value);
        if(data.get('basis-'+key))basis[key]=data.get('basis-'+key);
    }
    if(!Object.keys(values).length&&!Object.values(fields).some(Boolean)){error.textContent='请至少记录一项，数字可以填 0。';return}
    if(fields.url&&!/^https?:\/\//i.test(fields.url)){error.textContent='作品链接请用 http:// 或 https:// 开头。';return}
    const existing=state.records.find(r=>r.id===form.dataset.record&&r.planId===p.id);
    const record={type:'feedback',planId:p.id,mode:data.get('mode'),basis,values,...fields,text:fields.feeling};
    if(existing)Object.assign(existing,record);
    else state.records.unshift({...record,id:Trial.id(),date:new Date().toLocaleString('zh-CN')});
    clearTextDraft(form);
    startPractice(p);
    detailTab='记录';commitView();
    toast('反馈已记录，复盘汇总已更新');
}
function stageDialog(change){
    const p=currentPlan();
    const sample=change?'改用线下展示，比较路人的反应':p.kind==='销售'?'对意向用户做一次回访，核实可接受的价格':'换一组对象复试，比较两次观察';
    showModal(change?'调整实践方式':'添加下一阶段任务',`<form id="stage-form">
        ${change?`<label class="field"><span>新的实践方式</span><input name="approach" required maxlength="160" placeholder="例如从线上问卷改为线下访谈"></label>`:''}
        <label class="field"><span>追加任务，每行一条</span><textarea name="steps" required maxlength="2000">${sample}</textarea></label>
        <p class="hint">保留原任务、反馈和本次复盘，可继续编辑原步骤。</p>
        <p class="form-error"></p><button class="primary">保存并继续</button></form>`);
}
function practiceSubmit(form,data){
    const p=currentPlan();
    switch(form.id){
        case 'goal-form':
            if(p.goal!==String(data.get('goal')))p.recommendationGoalEdited=true;
            p.goal=String(data.get('goal'));p.criteria=String(data.get('criteria'));clearTextDraft(form);commitView();break;
        case 'request-form':
            state.records.unshift({id:Trial.id(),text:'希望新增的方向 · '+data.get('request'),date:new Date().toLocaleString('zh-CN'),planId:null});
            save();modal.close();toast('已保存到本机记录');break;
        case 'feedback-form':submitFeedback(form,data);break;
        case 'stage-form':{
            const tasks=String(data.get('steps')).split('\n').map(s=>s.trim()).filter(Boolean);
            const approach=String(data.get('approach')||'').trim();
            if(!tasks.length||tasks.some(t=>t.length>500)||(data.has('approach')&&!approach)){
                form.querySelector('.form-error').textContent='请完整填写，至少有一条任务，每条不超过 500 字。';return true;
            }
            logDecision(p,approach?'调整方向 · 修改实践方式':'继续探索',[approach,...tasks].filter(Boolean).join(' · '));
            if(approach)p.approach=approach;
            p.tasks.push(...tasks.map(t=>Trial.task(t)));
            p.review={};p.status='进行中';detailTab='任务';
            commitView();
            document.querySelectorAll('.task-editor')[p.tasks.length-tasks.length]?.scrollIntoView();break;
        }
        default:return false;
    }
    return true;
}
function practiceAction(a,v,el){
    const p=currentPlan(),i=Number(v),t=p?.tasks[i];
    switch(a){
        case 'enter-demo':switchMode(true);break;
        case 'exit-demo':switchMode(false);break;
        case 'reset-demo':if(isDemo)showModal('重置体验？','<p>清空当前独立体验空间的计划、记录和草稿。</p>'+button('确认重置体验','confirm-demo','class="primary"'));break;
        case 'confirm-demo':
            if(!isDemo)break;
            state=freshState();state.preferences={};state.savedDirections=[];draft=null;persistDraft();
            route='home';selectedPlan=state.primary;storyOrigin=null;trail=[];
            methodQuery=searchText='';storyFilter=methodFilter='全部';planTab='我的计划';exploreTab='推荐';
            commitView();window.scrollTo(0,0);break;
        case 'theme':state.theme=state.theme==='dark'?'light':'dark';commitView();break;
        case 'backup':backup();break;
        case 'import':importFile();break;
        case 'confirm-import':importBackup();break;
        case 'image-plan':case 'print-plan':exportReport(a==='image-plan');break;
        case 'reset-search':exploreTab='推荐';searchText='';render();break;
        case 'request-road':
            showModal('记下想探索的方向',`<form id="request-form">${field('方向和你想了解的问题','request',searchText)}
                <p class="hint">仅保存到本机记录，不会自动发送。</p><button class="primary">保存到记录</button></form>`);break;
        case 'fresh-plan':startPlan({});break;
        case 'draft-up':case 'draft-down':{
            captureDraft();
            const to=i+(a==='draft-up'?-1:1);
            draft.tasks.splice(to,0,draft.tasks.splice(i,1)[0]);persistDraft();render();break;
        }
        case 'primary-plan':state.primary=p.id;commitView();toast('首页将优先展示这个计划');break;
        case 'plan-status':p.status=p.status==='进行中'?'已暂停':'进行中';commitView();break;
        case 'resume-plan':p.archived=false;p.status='进行中';commitView();break;
        case 'edit-goal':
            showModal('修改目标与标准',`<form id="goal-form">${field('目标','goal',p.goal||'')}${field('验证标准','criteria',p.criteria||'')}<button class="primary">保存</button></form>`);break;
        case 'confirm-delete':
            state.plans=state.plans.filter(item=>item.id!==selectedPlan);trail=[];route='plans';commitView();break;
        case 'related':selectedPlan=v;detailTab='任务';render();window.scrollTo(0,0);break;
        case 'task-open':{
            const box=el.closest('[data-task]').querySelector('.task-fields');
            box.hidden=!box.hidden;el.setAttribute('aria-expanded',String(!box.hidden));
            el.textContent=box.hidden?(p.archived?'查看':'编辑'):'收起';
            break;
        }
        case 'toggle':case 'override':toggleTask(p,t,i,a==='override');break;
        case 'skip-task':case 'pause-task':{
            const label=a==='skip-task'?'已跳过':'已暂停';
            t.hold=t.hold===label?'':label;commitView();break;
        }
        case 'move-up':case 'move-down':moveTask(i,i+(a==='move-up'?-1:1));break;
        case 'remove-task':
            showModal('移除这个步骤？',`<p>这一步的笔记也会移除，其他步骤会保留。</p>${button('确认移除','confirm-remove-task:'+i,'class="primary"')}`);break;
        case 'confirm-remove-task':p.tasks.splice(i,1);commitView();break;
        case 'check-task':verificationOptions(p);break;
        case 'feedback':feedbackForm(p);break;
        case 'edit-feedback':feedbackForm(p,state.records.find(r=>r.id===v));break;
        case 'decide':showModal('下一步，怎么选？',markup('decision-options'));break;
        case 'next-stage':stageDialog(false);break;
        case 'redirect-plan':
            showModal('想调整什么？',button('只改实践方式，保留本计划','change-approach','class="card"')+
                button('改变探索目标，创建关联计划','change-goal','class="card"'));break;
        case 'change-approach':stageDialog(true);break;
        case 'change-goal':modal.close();beginDiscovery({parent:p.id,method:p.methodIds[0]});break;
        case 'end-plan':
            showModal('结束本次试玩',`<p>按实际情况选择，全部任务与记录都会保留在「已归档」。</p>
            ${button('已完成 · 归档','finish:已完成','class="primary"')}
            ${button('提前终止 · 归档','finish:已终止','class="text-button space"')}`);break;
        case 'finish':
            logDecision(p,'结束本次试玩 · '+v);
            p.status=v;p.archived=true;planTab='已归档';detailTab='复盘';
            commitView();window.scrollTo(0,0);toast('计划已归档');break;
        default:return false;
    }
    return true;
}
document.addEventListener('input',e=>{
    const el=e.target,form=el.closest('form');
    if(form?.id==='plan-form'){
        captureDraft();
        const panel=document.querySelector('.advice');
        if(panel)panel.outerHTML=adviceFor(draft);
    }
    if(el.dataset.taskField){
        const i=+el.dataset.index,task=currentPlan().tasks[i],k=el.dataset.taskField;
        if(k==='title'){
            if(!el.value.trim())return;
            el.closest('[data-task]').querySelector('h3').textContent=(i+1)+'. '+el.value;
            el.closest('[data-task]').querySelector('.check').setAttribute('aria-label','切换完成状态 · '+el.value);
        }
        if(k==='minutes'&&(!el.validity.valid||!el.value))return;
        task[k]=k==='minutes'?Number(el.value):el.value;save();
    }
    if(el.name?.startsWith('review-')){
        const p=currentPlan();p.review ||= {};p.review[el.name.slice(7)]=el.value;save();
    }
    const scope=form&&draftScope(form);
    if(scope&&el.name){state.formDrafts[scope+':'+el.name]=el.value;save()}
});
document.addEventListener('change',e=>{
    const el=e.target;
    if(!el.dataset.taskField)return;
    const i=+el.dataset.index,t=currentPlan().tasks[i];
    if(el.dataset.taskField==='minutes'){if(!el.validity.valid||!el.value)el.value=t.minutes||'';const summary=el.closest('[data-task]').querySelector(':scope > small');if(summary)summary.textContent=t.stage+' · 预计 '+(t.minutes||'未设')+' 分钟 · 阶段成果 '+(t.result||'');}
    if(el.dataset.taskField==='title'&&!el.value.trim()){el.value=t.title;toast('任务名不能为空')}
    if(el.dataset.taskField==='deadline')el.closest('[data-task]').querySelector('small').textContent=taskStatus(t)+' · '+remaining(t.deadline);
});
document.addEventListener('focusin',e=>{
    if(e.target.matches('input,textarea')&&e.target.getBoundingClientRect().bottom>innerHeight-65)
        e.target.scrollIntoView({block:'center'});
});
document.addEventListener('invalid',e=>{
    const group=e.target.closest('#other-metrics');
    if(group)group.open=true;
},true);
if(isDemo&&lastSaved===null)save();
render();
