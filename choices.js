// Life choices select an experimental design; interests only supply the practice material.
const choiceCatalog = {
    try: {name:'第一次尝试这个兴趣', question:'我喜欢实际过程，还是只喜欢想象中的成果？', methods:['M092','M047'], criterion:'试做后记录喜欢和不喜欢的环节，再决定是否愿意自发多做一次。'},
    career: {name:'第一次考虑把兴趣变成职业', question:'加入交付、沟通和修改后，我还愿意做这份工作吗？', methods:['M033','M029','M016','M058'], criterion:'比较自由体验和受约束任务的投入感、耗时及疲惫程度，写出愿意接受的工作条件。'},
    paid: {name:'第一次尝试收费或商业约单', question:'目标用户愿意为我的成果付费吗，成本是否可承受？', methods:['M059','M042','M009'], criterion:'提前写下可接受的价格、投入上限和最低有效回应数；将夸赞、意向和真实成交分开记录。'},
    public: {name:'第一次公开自己的作品', question:'面对具体评价，我还愿意继续创作吗？', methods:['FACT02','FACT06'], criterion:'区分对作品的具体意见与对自我的评价，记录修改前后感受，再决定公开范围。'},
    invest: {name:'第一次考虑购买设备或增加投入', question:'新增投入会解决真实瓶颈，还是只是让我感觉更专业？', methods:['M048','M039','FACT03','M099'], criterion:'先借用或免费模拟，记录相比已有资源的改善；没有证据时暂缓购买也是结果。'},
    study: {name:'第一次考虑转专业或跨专业', question:'我愿意承担新专业日常学习的困难吗？', methods:['M048','FACT01','M089'], criterion:'体验一个有代表性的基础任务，比较全转、辅修和保留原专业的代价。'},
    tradeoff: {name:'第一次面对两个机会的取舍', question:'时间冲突时，我最不愿失去的是什么？', methods:['M039','M061'], criterion:'列出两种安排放弃的机会，试排一周日程，并检查是否存在可以兼顾的小方案。'},
    restart: {name:'第一次受挫后考虑放弃', question:'这次不顺来自整个方向，还是一个可以改变的环节？', methods:['FACT09','M092'], criterion:'记录具体卡点，只改一个环节再试；根据新证据决定继续、调整或停止。'},
    partner: {name:'第一次考虑和朋友合作', question:'合作是否带来额外价值，分工能否接受？', methods:['M085','M074'], criterion:'先分别做一个小样，再合做一次，记录新增价值、交付责任与分歧。'},
    custom: {name:'我的其他第一次选择', question:'我现在最想用一次实践验证什么？', methods:['M048','M033','M092','M022'], criterion:'写清一个可观察的结果，以及什么证据会让自己改变想法。'}
};
const choiceLabel=(c,d)=>d?`${c.name} · ${d.name}`:c.name;
function choiceCards(d){
    const ids=d?['try','career','paid','public','invest']:['study','tradeoff','restart','partner','custom'];
    return ids.map(id=>{const c=choiceCatalog[id];return `<section class="card"><h3>${esc(choiceLabel(c,d))}</h3><p>${esc(c.question)}</p>${button('探索这个第一次','choice:'+(d?.id||'')+'~'+id,'class="pill"')}</section>`}).join('');
}
function choiceFields(){
    if(!draft.choiceId)return '';
    const c=choiceCatalog[draft.choiceId]||choiceCatalog.custom;
    return `<section class="card"><h3>这次面临什么选择？</h3>
        <label class="field"><span>第一次情境</span><select name="choiceId">${Object.entries(choiceCatalog).map(([id,c])=>`<option value="${id}" ${draft.choiceId===id?'selected':''}>${esc(c.name)}</option>`).join('')}</select></label>
        <label class="field"><span>我的具体选择</span><input name="lifeChoice" value="${esc(draft.lifeChoice||'')}" maxlength="160" required></label>
        <label class="field"><span>试玩前的想象与预期</span><textarea name="expectation" maxlength="500" placeholder="例如：我认为有客户要求的摄影也会让我投入，因为……" required>${esc(draft.expectation||'')}</textarea></label>
        <label class="field"><span>实验设计方法</span><select name="experimentMethod">${c.methods.map(id=>`<option value="${id}" ${draft.experimentMethod===id?'selected':''}>${esc(lookupMethod(id).label)}</option>`).join('')}</select></label>
        <p class="hint">先写下自己的猜想，再用真实经历验证。可更换方法，下一步会生成不同的实验。</p></section>`;
}
function choiceDefaults(id,d){
    const c=choiceCatalog[id]||choiceCatalog.custom;
    return {choiceId:id,lifeChoice:choiceLabel(c,d),experimentMethod:c.methods[0],expectation:'',problem:c.question,criteria:c.criterion};
}
function experimentContext(p){
    if(!p.choiceId)return '';
    const m=lookupMethod(p.experimentMethod),s=stories.find(s=>s.id===m?.sourceStory);
    return `<section class="card"><h3>这次试玩要验证什么？</h3><p>人生选择 · ${esc(p.lifeChoice)}</p><p>原先预期 · ${esc(p.expectation||'尚未填写')}</p><p>待验证问题 · ${esc(p.problem)}</p><p>判断标准 · ${esc(p.criteria||'尚未填写')}</p>
        ${m?`<p>设计方法 · ${esc(m.label)}</p><p class="hint">${esc(m.description)}</p>${button('查看科学方法','method:'+m.id,'class="pill"')}`:''}
        ${s?`<p class="hint">方法来源：第 ${esc(s.number)} 篇《${esc(s.title)}》。${p.directionId&&!s.tags?.directionIds?.includes(p.directionId)?'这里迁移的是方法，不代表故事主人公经历了你的情境。':''}</p>${button('阅读来源故事','story:'+s.id,'class="pill"')}`:''}
        <p class="hint">以下试玩步骤是依据方法与个人条件设计的实践建议，不是原故事内容。一次小实验用于更新判断，不证明长期适合或不适合。</p></section>`;
}
function buildChoiceTasks(p){
    const c=choiceCatalog[p.choiceId]||choiceCatalog.custom;
    const methodId=c.methods.includes(p.experimentMethod)?p.experimentMethod:c.methods[0];
    const m=lookupMethod(methodId),d=directionCatalog[p.directionId];
    p.experimentMethod=methodId;p.methodIds=[methodId];p.storyId=m.sourceStory;p.estimatedCost=0;
    const subject=d?.name||p.title;
    const resources=d?materials(d):[];
    const limit=Math.max(1,Math.min(60,Number(p.minutes)||15));
    const budget=p.budget===''||p.budget==null?'本轮先按 0 元':`不超过 ${p.budget} 元`;
    const constraints=`每次最多 ${limit} 分钟，超时停止并记下卡点，可分次继续；新增支出${budget}。优先使用${p.resources||d?.equipment||'已有或可免费借用的资源'}，不具备条件时先做免费模拟，不默认购买。`;
    const task=(title,guide,result,stage='实践',extra={})=>Trial.task(title,{guide,stage,minutes:limit,result,resources:[],methodId,...extra});
    const tasks=[task('写下预期、证据和停止条件',`我的选择：${p.lifeChoice}。原先预期：${p.expectation}。验证问题：${p.problem}。判断标准：${p.criteria}。${constraints}`, '一份试玩前的判断记录','准备')];
    const seed=d?directionTasks(d).find(t=>t.stage!=='复盘'&&t.minutes>=15):null;
    const material=`围绕「${subject}」${seed?'，可取这个最小练习作材料：'+seed.guide:'，选一个今天能完成、能直接观察的小任务'}。${p.skills?'先用已有技能：'+p.skills+'。':''}${p.level==='已有经验'?'可使用旧作作基线。':'只做一个最小样本，暂不追求完整作品。'}`;
    const add=(title,guide,result)=>tasks.push(task(title,`${guide} ${constraints}`,result,'实践',{resources:resources.slice(0,3)}));
    switch(methodId){
        case 'M016':
            add('列出最影响选择的未知信息','比较候选方向，分别写下日常工作、门槛和合作方式中最不确定的一项。先查能最大改变决定的信息，不按名气排序。','候选方向与关键未知项');
            add('用一次接触减少关键未知','请愿意交流的从业者描述普通任务，或完成一个代表性小样。'+material+'记录哪些未知减少了，哪些仍需验证。','新信息与更新后的方向排序');break;
        case 'M058':
            add('拆出完整交付链，找最弱一环','把成果从开始到被使用所需的环节列全，标出自己最不愿或最不会做的一环。','完整流程与瓶颈假设');
            add('暂放擅长部分，专试瓶颈','优先试做那个薄弱环节，而非继续打磨最喜欢的部分。'+material+'记录能否交付及是否愿意重复做。','瓶颈试做与职业意愿');break;
        case 'M089':
            add('从已有能力画出可行路径','列出目标要求、自己的旧作与技能，比较至少两条衔接路径的时间和门槛。','能力差距与两条路径');
            add('试做最短路径的一个关键步骤',material+'复用已有成果，只补一项关键缺口；记录实际难度后再修正路线。','衔接样本与修正路线');break;
        case 'FACT03':
            add('拆出最近表现变好的原因','列出近期结果和促成它的条件，标明哪些偶然因素下次可能消失，避免直接按一次增长推算未来。','事实与增长条件');
            add('在普通条件下再试一次',material+'去掉一次特殊资源或热度后试做，比较实际结果。暂不以最好的一次决定长期投入。','普通条件结果与投入判断');break;
        case 'M099':
            add('画出资源与移动路线','列出任务节点、地点和已有资源，区分必须保持的成果顺序与可调整的执行顺序。','节点与路线草图');
            add('重排执行顺序，试一个最小版本',material+'把可在同一地点完成的工作放一起，记录减少的移动和仍有的限制。','最小版本与实际节约');break;
        case 'M022':
            add('收集几次真实耗时','围绕具体选择，记录多次普通与繁忙时段的路程或任务耗时，标注条件。不能实际体验时注明数据来源。','多次耗时样本');
            add('按可接受的迟到频率留余量','排序已有耗时，比较中间值与较慢情况，试排一次有缓冲的日程。小样本不足以保证长期准时，继续补充观察。','缓冲日程与样本限制');break;
        case 'M009':
            add('记录询单到达与固定开销','记录实际询单出现的时间和数量，分清询问与成交，列出没有客户时仍需承担的费用。','询单记录与固定支出');
            add('试算一段没有新客的时期','按连续一段时间零订单推演可承担开销和退出条件；样本不足时不估算可靠获客概率。'+material,'无新客情境下的预算与备用安排');break;
        case 'M033':
            add('A · 自由体验一次','自己决定主题和完成方式。'+material+'记录投入感、疲惫程度（各 1—5 分）和实际耗时。','自由体验样本与评分');
            add('B · 按真实要求交付一次','邀请一位愿意参与的同学提出同规模要求，包含一次沟通和修改；没有参与者则用书面模拟要求，并注明尚未验证真实客户。'+material+'使用相同工具、相近时长和同一评分表。','受约束样本、评分与具体回应');
            add('换个顺序复试，再做配对比较','先做 B 再做 A，尽量保持任务规模一致。比较耗时、投入感与修改意愿；把顺序效应、难度差异和样本不足写入限制。','两轮比较表与愿意接受的条件');break;
        case 'M092':
            add('做一个最小样本，记录过程感受',material+'记录最想继续和最想停下的时刻。','一个初始样本与卡点');
            add('只改一个小动作，再试两轮','每轮只修改一个能看见差异的动作，保留前后样本和耗时。记录是否还愿意做下一轮，不把短期熟练当作喜欢。','三轮样本、变化与继续意愿');break;
        case 'M059':case 'M042':
            add('做一个可展示样本并核算成本',material+'列出耗时、直接成本和可交付数量，写明试报价与支出上限。先不囤货。','一个样本与价格成本表');
            add(methodId==='M059'?'小范围验证付费意愿':'核算可承受价格并验证报价','向少量真实目标用户说明样本、价格和交付边界，询问是否愿意付费及理由。未联系到人就记零回应；不把朋友夸赞当成订单。'+(methodId==='M042'?'用（报价减单次变动成本）与固定成本估算盈亏平衡，分母不为正时先调整方案；把自己的劳动时间单独列出。':'根据预设最低有效回应数判断是否值得做下一批。'),'价格反馈、拒绝理由及成本判断');break;
        case 'FACT02':case 'FACT06':
            add('保留原稿，选择可承受的公开范围',material+'先向一位自愿参与者展示；公开到平台由自己决定。写下最担心的评价。','原稿与公开前感受');
            add('记录具体评价，再修改一处','记录谁在什么情境提出了什么意见，把事实、建议和笼统否定分开。'+(methodId==='FACT02'?'对比旧作与修改稿，找出已经进步的部分。':'按不同对象和合作方式分组，不用一次反馈概括所有创作或商业合作。')+'没有回应时不编造评价，记录证据不足。','具体反馈、修改稿与前后感受');break;
        case 'M048':
            add('先借一次体验，保留退出的余地',material+'先用已有资源做基线，再免费借用工具或试做目标方向的一项普通工作。不能借用时记录缺少的证据，暂缓新增投入。','基线、可退出体验与真实障碍');
            add('核对新增投入是否值得','比较体验前后的实际改善、代价和最磨人的环节。写明继续投入的证据门槛与下一次复查日期；现在不买、不转也可保留选择。','继续、暂缓或缩小投入的依据');break;
        case 'M029':
            add('了解一个普通工作日','联系一位愿意交流的从业者，询问普通一天的交付、重复劳动和沟通。区分亲历、转述与宣传；联系不到就把访谈标为待验证。','普通工作日的任务记录');
            add('体验其中最普通的一项工作',material+'加入一次期限和修改要求，比较自己想象中的职业与实际过程。','职业日常样本与预期差异');break;
        case 'M039':case 'M061':
            add('把两个选项放进同一张日程','写出 A、B 的时间、费用和不能补回的机会，预留学习休息。'+(methodId==='M061'?'在可用时间内比较 A、B 和一个小组合，不假设必须二选一。':'标出选择 A 放弃什么、选择 B 放弃什么。'),'可执行的日程与代价表');
            add('各试一小段，再重新排序',material+'用相近时长试做两个选项，记录精力和遗憾；根据现实时间约束重新排一周。','两次体验与机会取舍');break;
        case 'M047':
            add('给陌生体验留一个小时间段',material+'给熟悉和陌生尝试各留一段时间，不要求马上找到热爱。','两类尝试的时间分配');
            add('按体验调整下一轮投入','比较新鲜感、过程中的投入与再次尝试意愿，将下一轮一小段时间留给新选项。','下一轮探索安排');break;
        case 'FACT01':
            add('写出全转和不碰之间的三个方案','围绕这个选择列出旁听、合作或小项目等中间方案，记录各自时间、门槛和退出条件。','三种中间方案');
            add('试做门槛最低的中间方案',material+'记录已有能力可以迁移到哪里，以及仍缺少什么。','一次跨方向试做与迁移清单');break;
        case 'FACT09':
            add('还原一次受挫的具体过程','按时间写下任务、资源、协作和反馈，区分可观察事件与自己的解释，找一个可改变的环节。','过程记录与可改变因素');
            add('只换一个环节再试',material+'保持其他条件相近；比较调整前后的困难，记录仍不能判断的部分。','复试证据与原因假设');break;
        case 'M085':case 'M074':
            add('分别做小样，明确交付责任',material+'和愿意参与的伙伴分别完成同规模小样，约定时间、分工与退出方式。','各自的小样与合作约定');
            add('合做一次并检查新增价值','记录共同成果比单独成果增加了什么。'+(methodId==='M085'?'讨论各自贡献和可接受的分配，不由软件自动判定公平比例。':'从使用成果倒推交付链条，检查每个必要环节和备用方案。'),'合作样本、贡献与分歧');break;
    }
    tasks.push(task('用实际证据更新判断',`对照原先预期「${p.expectation}」与标准「${p.criteria}」，引用样本、耗时、笔记或真实回应，写出支持和反对证据。选择继续、调整、暂缓或停止，并说明哪些还不知道。发现不喜欢也是有效成果。`,'预期—证据—新判断','复盘',{reviewTask:true}));
    // All existing direction resources remain available without restoring the old learning syllabus.
    tasks[1].resources=resources;
    for(let i=2;i<tasks.length-1;i++)tasks[i].requires=[tasks[i-1].id];
    return {kind:d?.kind||(p.kind==='自动匹配'?Trial.infer(p):p.kind)||'实践',tasks};
}
document.addEventListener('change',e=>{
    if(e.target.name!=='choiceId'||route!=='newplan'||draftStep!==1)return;
    const id=e.target.value;
    captureDraft();
    const previous=draft.expectation;
    Object.assign(draft,choiceDefaults(id,directionCatalog[draft.directionId]),{expectation:previous});
    persistDraft();render();
});
