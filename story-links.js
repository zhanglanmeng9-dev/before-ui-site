// Rendering helpers for the same recommendation engine on search, direction and plan pages.
const storyRecommender=window.BeforeStoryRecommendation;
let storyQuery='';
function storySearchText(s){
    const m=s.methodIds.map(lookupMethod).filter(Boolean);
    return [s.number,s.title,s.person,s.category,s.sourceHeading,...s.paragraphs,s.question,...m.map(x=>x.label),
        ...Object.entries(s.tags).filter(([k,v])=>k!=='interestKeys'&&Array.isArray(v)).flatMap(([,v])=>v)].join(' ');
}
function filteredStories(){
    const q=storyQuery.trim().toLowerCase();
    return stories.filter(s=>(storyFilter==='全部'||(storyFilter==='已收藏'?state.savedStories.includes(s.id):s.category===storyFilter))&&
        (!q||storySearchText(s).toLowerCase().includes(q)||storyRecommender.recommend([s],{query:q}).some(r=>r.tier<=2)));
}
function recommendationCards(rows){
    return rows.map(({story:s,reason,tier})=>button(
        `<small>${tier===1?'直接关联':tier===2?'领域相关':'延伸阅读'} · ${esc(s.number)} · ${esc(s.category)}</small><h3>${esc(s.title)}</h3><p class="hint">${esc(reason.replace(/^(直接关联|兴趣领域相关|延伸阅读) · /,''))}</p>`,
        'story:'+s.id,'class="card"')).join('');
}
function recommendBlock(context,{limit=5,empty=false}={}){
    const results=storyRecommender.recommend(stories,context).slice(0,limit);
    const methodIds=[...new Set(context.methodIds||[])].filter(id=>methods.some(m=>m.id===id));
    if(!results.length&&!empty&&!methodIds.length)return '';
    const methodLinks=methodIds.map(id=>button(esc(lookupMethod(id).label||lookupMethod(id).name),'method:'+id,'class="pill"')).join(' ');
    return `<section class="space" aria-label="关联故事推荐"><h3>关联故事</h3>${results.length?recommendationCards(results):'<p class="hint">目前没有与这个方向充分相关的故事。</p>'}
      ${methodLinks?`<h3>相关科学方法</h3><div class="chips">${methodLinks}</div>`:''}</section>`;
}
function planStoryContext(plan){
    if(plan.choiceId)return {directionId:plan.directionId,goal:plan.goal,problem:plan.problem,methodIds:plan.methodIds};
    const d=directionCatalog[plan.directionId];
    const goal=plan.goal||'';
    const recognized=storyRecommender.contextFor(goal);
    if(plan.recommendationGoalEdited&&goal.trim()&&!recognized.interests.length&&!d?.tags.some(tag=>goal.includes(tag)))return {goal,problem:goal};
    return {directionId:d?.id,directionName:d?.name,goal,
        query:d||recognized.interests.length?'':plan.title,problem:plan.problem||'',
        methodIds:!recognized.interests.length||recognized.interests.some(k=>(storyRecommender.directionDomains[d?.id]||[]).includes(k))?d?.methodIds||[]:[]};
}
function browseRelatedStory(s){
    const related=directions.filter(d=>storyRecommender.relatedDirection(s,d)>0).sort((a,b)=>storyRecommender.relatedDirection(s,b)-storyRecommender.relatedDirection(s,a));
    const old=industries.map((d,i)=>({d,i})).filter(({d})=>storyRecommender.recommend([s],{query:d.title}).some(r=>r.tier===1));
    return related.slice(0,5).map(d=>button(esc(d.name),'linked-direction:'+d.id,'class="card"')).join('')+
        old.slice(0,3).map(({d,i})=>button(esc(d.title),'industry:'+i,'class="card"')).join('');
}
function homeStoryItems(){
    const main=state.plans.find(p=>p.id===state.primary);
    const ctx=main?planStoryContext(main):{interest:state.preferences.interest,problem:state.preferences.problem};
    const relevant=storyRecommender.recommend(stories,ctx);
    if(relevant.length)return recommendationCards(relevant.slice(0,3));
    // With no stated goal, offer a rotating editorial sample from distinct categories.
    if(!main&&!state.preferences.interest&&!state.preferences.problem){
        const groups=[...new Set(stories.map(s=>s.category))];
        const day=Math.floor(Date.now()/86400000);
        return Array.from({length:3},(_,i)=>{
            const group=groups[(day+i*3)%groups.length],items=stories.filter(s=>s.category===group);
            const s=items[day%items.length];
            return button(`<small>${s.number} · ${esc(s.category)}</small><h3>${esc(s.title)}</h3>`,'story:'+s.id,'class="card"');
        }).join('');
    }
    return '<p class="hint">可浏览其他分类或打开方法库，等待更多相关正式故事。</p>';
}
document.addEventListener('input',e=>{
    if(e.target.id==='story-search'){
        storyQuery=e.target.value;
        document.querySelector('#story-list').innerHTML=storyCards();
    }
});
