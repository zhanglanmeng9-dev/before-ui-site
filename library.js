// Reuse the film motifs in the reading covers, including in offline file mode.
const coverPaths=Object.fromEntries(['S001','M048','M018','M017','M037','M045','M040'].map((key,i)=>[key,['','M-65 38V-18L0-61L65-18V38H22V-7H-22V38Z','M-76 39L-26-53L-5-24L20-59L79 39Z','M-64-52H64V31H8L-28 60V31H-64Z','M-24-49L-24 14C-90-2-98 78-36 59Q-2 54-2 25V-18L48-30V2C-12-13-18 63 40 47Q71 42 70 11V-65Z','M-22 25C-24 0-56-8-47-40C-38-87 38-87 47-40C56-8 24 0 22 25ZM-21 38H21V54H-21Z','M-69-51L-9-34V56L-69 38ZM69-51L9-34V56L69 38Z'][i]]));
function coverArt(s) {
    const motif=s.id==='S001'?
        '<path fill="#3162df" d="M-63-20h126v78h-126z"/><path fill="#ff673d" d="M-74-24L0-68L74-24ZM-72 50h144v11h-144Z"/><path stroke="#fffdf8" stroke-width="25" stroke-linecap="round" d="M-45 37V5M0 37V5M45 37V5"/>':
        '<path fill="currentColor" d="'+(coverPaths[s.id]||'M0-62L62 0L0 62L-62 0Z')+'"/>';
    return '<svg class="cover-art" aria-hidden="true" viewBox="-105 -105 210 210"><rect x="-90" y="-84" width="180" height="180" rx="34" fill="#162849"/><rect x="-90" y="-94" width="180" height="180" rx="34" fill="#fffdf8"/>'+motif+'</svg>';
}
// Story playback and the open method catalogue use stable IDs, never list positions.
let storyMode='图文', methodQuery='', methodFilter='全部', selectedMethod;
const lookupMethod = key => methods.find(m=>m.id===key)||window.BeforeLegacyMethods.find(m=>m.id===key);
const linkedStories = key => stories.filter(s=>s.methodIds.includes(key));
const learned = key => state.methods[key] || '未探索';
const methodStar = key => button(state.savedMethods.includes(key)?'已收藏':'收藏方法','star-method:'+key,
    `class="text-button" aria-pressed="${state.savedMethods.includes(key)}"`);
function methodCard(m) {
    return `<section class="card method-card">
        <div class="row split"><h3>${esc(m.label||m.name)}</h3>${methodStar(m.id)}</div>
        <small>${esc(m.category)} · ${learned(m.id)}</small>
        <p>${esc(m.description)}</p>
        ${route!=='method'?button('查看方法与关联故事','method:'+m.id,'class="text-button"'):''}<details><summary>实践引导</summary><p>${esc(m.exercise)}</p>${m.boundary?`<p>${esc(m.boundary)}</p>`:''} </details>
    </section>`;
}
function methodList() {
    const rows=methods.filter(m=>(methodFilter==='全部'||m.category===methodFilter||
        (methodFilter==='已收藏'&&state.savedMethods.includes(m.id)))&&
        normalize([m.label,m.name,m.category,m.description,m.exercise,...linkedStories(m.id).map(s=>s.title+s.scenario)].join(' ')).includes(normalize(methodQuery)));
    return rows.map(m=>`<section class="card method-item">
        ${button(`<small>${esc(m.category)} · ${learned(m.id)}</small><h3>${esc(m.label||m.name)}</h3><p class="hint">${esc(m.exercise)}</p>`,'method:'+m.id,'class="method-link"')}
        ${methodStar(m.id)}</section>`).join('') || '<p class="empty">没有符合条件的方法，换个筛选试试。</p>';
}
function methodsPage(){
    return page(`${header('科学方法库')}<h2>先找一个能用的方法</h2>
        <p class="hint">已收录 ${methods.length} 个方法，全部开放。</p>
        <label class="search">${icon('search')}<input type="search" id="method-search" placeholder="搜索方法、问题或故事" aria-label="搜索方法" value="${esc(methodQuery)}"></label>
        <div class="chips">${['全部',...new Set(methods.map(m=>m.category)),'已收藏'].map(label=>button(esc(label),'method-filter:'+label,`class="pill ${label===methodFilter?'selected':''}"`)).join('')}</div>
        <div id="method-list" class="space">${methodList()}</div>`,'explore');
}
function methodPage(){
    const m=lookupMethod(selectedMethod);
    if(!m)return page(header('方法详情')+'<p>该方法尚未导入。</p>');
    return page(`${header('方法详情')}${methodCard(m)}
        ${button('用这个方法创建试玩计划','method-plan:'+m.id,'class="primary"')}
        <h3 class="space">关联故事</h3>${linkedStories(m.id).map(s=>button(`<small>${esc(s.scenario)}</small><h3>${esc(s.title)}</h3>`,'story:'+s.id,'class="card"')).join('')}`,'explore');
}
function showFavorites() {
    const rows=[
        ...state.savedDirections.filter(id=>directionCatalog[id]).map(id=>button(esc(directionCatalog[id].name),"direction:"+id,'class="card"')),
        ...state.savedMethods.filter(lookupMethod).map(key=>button('方法 · '+esc(lookupMethod(key).name),'method:'+key,'class="card"')),
        ...stories.filter(s=>state.savedStories.includes(s.id)).map(s=>button('故事 · '+esc(s.title),'story:'+s.id,'class="card"')),
        ...state.favorites.filter(i=>industries[i]).map(i=>button('方向 · '+esc(industries[i].title),'open-favorite:'+i,'class="card"'))
    ];
    showModal('我的收藏', rows.join('') || '<p class="muted">还没有收藏的方法、故事或方向。</p>');
}
function storySegment(s,index,from,to) {
    const prose=`<div class="story-prose">${s.paragraphs.slice(from,to).map(p=>`<p>${esc(p)}</p>`).join('')}</div>`;
    if(storyMode==='图文'||!s.videos?.[index])return prose;
    return `<section class="segment"><h3>${index?'回到主线':'故事开始'}</h3>
        <video playsinline controls preload="metadata" aria-label="故事视频第 ${index+1} 段" src="${esc(s.videos[index])}"></video>
        <details><summary>查看本段文字</summary>${prose}</details></section>`;
}
function storyPage() {
    const s=stories.find(item=>item.id===selectedStory);
    const linkedPlan=storyOrigin?.route==='detail'?state.plans.find(p=>p.id===storyOrigin.planId):null;
    const responseKey=s.id+':'+(linkedPlan?.id||'personal');
    const related=browseRelatedStory(s);
    const answers=state.choices[s.id]||[];
    let text='',from=0,finished=true;
    for(const [i,node] of s.nodes.entries()){
        const answer=answers[i],picked=node.options[answer?.index];
        text+=storySegment(s,i,from,node.after);
        from=node.after;
        text+=`<section class="decision card" id="choice-${i}"><small>关键选择 · ${i+1} / ${s.nodes.length}</small><h3>${esc(node.question)}</h3>
        ${node.options.map(([label],j)=>button(`${String.fromCharCode(65+j)}. ${esc(label)}`,`choose:${i}:${j}`,`class="option" aria-pressed="${answer?.index===j}"`)).join('')}
        ${picked?`<div class="outcome"><strong>可能的结果</strong><p>${esc(picked[1])}</p>
        ${answer.continued?'':button('回到故事主线 →','continue-story:'+i,'class="primary"')}</div>`:'<p class="hint">没有标准答案，可以切换选择看不同推演。</p>'}</section><div id="after-${i}"></div>`;
        if(!picked||!answer.continued){finished=false;break}
    }
    if(finished){
        const linked=s.methodIds.map(lookupMethod).filter(Boolean);
        if(linked.some(m=>!state.methods[m.id])){
            for(const m of linked) state.methods[m.id] ||= '已了解';
            save();
        }
        text+=storySegment(s,s.nodes.length,from)+`<section class="method-note"><h3>故事里的科学方法</h3>
            ${linked.map(methodCard).join('')}
            ${button('我也想试一试','story-plan','class="primary"')}
            ${button('探索相关方向','story-plan','class="text-button"')}${button('浏览其他故事','other-stories','class="text-button"')}${button(state.savedStories.includes(s.id)?'已收藏':'收藏故事','story-save','class="text-button"')}
        </section><h3 class="space">实践引导</h3><p class="story-body">${esc(s.question)}</p>
        <form id="story-response"><label class="field"><span>${esc(s.actionQuestion)}</span>
        <textarea name="response" maxlength="2000" placeholder="可选，写一句也可以。">${esc(state.storyResponses[responseKey]||'')}</textarea></label>
        <button class="primary" type="submit">${linkedPlan?'保存到这个计划的记录':'保存到我的记录'}</button></form>
        ${related?`<h3 class="space">相关探索方向</h3>${related}`:''}`;
    }
    return page(`${header(s.nodes.length?'互动故事':'故事阅读')}<article>
        <img class="story-cover-photo" src="assets/img/xiaoman-cover.jpg" alt="${esc(s.title)}">
        <div class="reader-meta"><span>${esc(s.number)} · ${esc(s.category)}</span>
        ${button(state.savedStories.includes(s.id)?'已收藏':'收藏故事','story-save',`class="text-button" aria-pressed="${state.savedStories.includes(s.id)}"`)}</div>
        <h1 class="reader-title">${esc(s.title)}</h1><p>${esc(s.person)}</p><p class="hint">${esc(s.sourceHeading)}</p><details><summary>故事标签</summary><p>${esc(Object.entries(s.tags).filter(([k,v])=>k!=='interestKeys'&&Array.isArray(v)).flatMap(([,v])=>v).join(' · '))}</p><p>${s.tags.commercial?'涉及商业实践':'一般个人探索'}</p></details>
        ${s.videos?.length?`<div class="tabs">${['图文','视频'].map(m=>button(m==='视频'?'视频 · 无声字幕':m,'story-mode:'+m,`class="${m===storyMode?'active':''}"`)).join('')}</div>`:''}
        ${text}</article><div class="story-return">${button(linkedPlan?'返回当前任务':'返回继续浏览','story-return','class="primary"')}</div>`);
}
function libraryAction(a,v,el) {
    const story=stories.find(s=>s.id===selectedStory);
    switch(a) {
        case 'method-filter': methodFilter=v;render();break;
        case 'method':
            if(modal.open)modal.close();
            selectedMethod=v;
            if(!state.methods[v]) {state.methods[v]='已了解';save()}
            go('method');break;
        case 'star-method':
            state.savedMethods=state.savedMethods.includes(v)?state.savedMethods.filter(k=>k!==v):[...state.savedMethods,v];
            save();
            if(route==='methods') document.querySelector('#method-list').innerHTML=methodList();
            else el.outerHTML=methodStar(v);
            break;
        case 'story-mode': storyMode=v;render();break;
        case 'choose': {
            const [i,j]=v.split(':').map(Number);
            const answers=state.choices[selectedStory] ||= [];
            answers.splice(i,answers.length,{index:j,continued:false});
            save();render();document.querySelector('#choice-'+i).scrollIntoView();break;
        }
        case 'continue-story':
            state.choices[selectedStory][+v].continued=true;
            save();render();document.querySelector('#after-'+v).scrollIntoView();break;
        case 'story-plan':
        case 'method-plan': {
            beginDiscovery(a==='story-plan'?{story:selectedStory}:{method:v});
            break;
        }
        default:return false;
    }
    return true;
}
document.addEventListener('input',e=>{
    if(e.target.id==='method-search'){
        methodQuery=e.target.value;
        document.querySelector('#method-list').innerHTML=methodList();
    }
});
