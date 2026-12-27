// Recommendation uses editorial tags rather than story text, which contains incidental subjects.
(function(root){
    const domains={
        photography:['摄影','拍照','约拍','人像','扫街','修图'],
        illustration:['插画','绘画','画画','约稿','商业插画','宠物肖像'],
        games:['游戏开发','独立游戏','游戏设计','游戏制作','unity','游戏行业','游戏'],
        coding:['编程','代码','程序','javascript','网页','计算机','创意编程'],
        media:['自媒体','短视频运营','个人创作账号','内容创作','运营账号','涨粉'],
        craft:['文创','冰箱贴','校园市集','摆摊','原创产品','周边设计','数字产品'],
        career:['实习','见习','求职','就业','职业','岗位','行业'],
        major:['转专业','跨专业','跨考','考研','专业选择','跨学科'],
        film:['电影','影视','短片','视频制作','摄像','剪辑','拟音'],
        city:['租房','通勤','搬家','城市生活','异地生活'],
        theatre:['剧场','舞台','灯光','字幕','策展','美术馆'],
        startup:['创业','合作分工','收入分配','朋友合作'],
        self:['兴趣探索','没有热爱','不知道方向','自我探索'],
        learning:['从零试学','重新学习','试学','学新东西']
    };
    // Matches used to rank exact subdirections. Entries are ordered by relevance.
    const focus=[
        {terms:['潜水摄影','水下摄影','水下剪辑'],ids:['57'],domain:'photography'},
        {terms:['摄影接单','商业摄影','商业约拍','人像约拍','约拍','接单摄影','摄影师'],ids:['74','04'],domain:'photography'},
        {terms:['产品摄影','菜单拍摄','静物摄影'],ids:['04'],domain:'photography'},
        {terms:['人像摄影'],ids:['74','04'],domain:'photography'},
        {terms:['手机摄影','校园纪实摄影','纪实摄影','扫街','摄影入门'],ids:['04'],domain:'photography'},
        {terms:['插画接单','插画约稿','商业插画','约稿','绘画接单'],ids:['35','52','51'],domain:'illustration'},
        {terms:['游戏开发','独立游戏','游戏设计','游戏制作','unity','游戏行业'],ids:['45'],domain:'games'},
        {terms:['编程','代码','程序','javascript','网页开发','网页编程','创意编程'],ids:['19'],domain:'coding'},
        {terms:['文创设计','原创文创','校园文创','冰箱贴','文创试售'],ids:['34'],domain:'craft'},
        {terms:['自媒体','个人创作账号','短视频运营'],ids:['46'],domain:'media'},
        {terms:['实习','见习','求职','岗位体验','职业探索'],ids:['26','56','23','07'],domain:'career'},
        {terms:['转专业','跨专业考研','跨专业','跨考'],ids:['01','13','19'],domain:'major'},
        {terms:['插画','绘画','画画'],ids:['51','35','52'],domain:'illustration'},
        {terms:['摄影','拍照'],ids:['04','74'],domain:'photography'}
    ];
    const directionFocus={
        mobile:['04'],portrait:['74','04'],campus:['04'],product:['04'],booking:['74','04'],retouch:[],photoblog:['46'],
        illustration:['51','35','52'],web:['19'],craft:['34'],digital:[],stall:['34'],
        account:['46'],self:['05'],job:['26','23','07','56'],choice:['56','57'],city:['68'],room:[],restart:['94']
    };
    const directionDomains={
        mobile:['photography'],portrait:['photography'],campus:['photography'],product:['photography'],booking:['photography'],
        retouch:['photography'],photoblog:['photography','media'],illustration:['illustration'],web:['coding'],craft:['craft'],
        digital:['craft'],stall:['craft','startup'],account:['media'],self:['self'],job:['career'],choice:[],city:['city'],room:[],restart:['learning','major']
    };
    const problemRules=[
        {terms:['没热爱','没有热爱','不知道方向','兴趣不明确'],ids:['05'],reason:'兴趣还不明确时，如何分配试做时间'},
        {terms:['职业适配','是否适合','行业适配','想象与现实','不喜欢工作'],ids:['07','26'],reason:'区分想象与实际工作过程'},
        {terms:['成本控制','固定开销','租金','盈亏','定价','报价','预算风险'],ids:['35','74'],reason:'估计成本、接单数量和支出风险'},
        {terms:['购买意向','市场需求','卖不出去','需求验证','样本偏差'],ids:['34'],reason:'用小批量和购买意向检验真实需求'},
        {terms:['客户需求','交付风险','交期','交付'],ids:['38','52'],reason:'确认委托流程与合作条件'},
        {terms:['负面评价','被否定','反馈不好'],ids:['51'],reason:'把眼前的反馈和长期进步分开判断'},
        {terms:['两个方向','时间冲突','撞期','机会成本','难取舍'],ids:['56','57'],reason:'比较有限时间内的机会与取舍'},
        {terms:['学习卡点','学不会','排错','反复修改','从零'],ids:['94','45'],reason:'通过小步迭代或排错了解实践过程'},
        {terms:['技能迁移','已有技能','从头来'],ids:['13','19'],reason:'利用已有能力试探新方向'}
    ];
    const includes=(str,term)=>str.toLowerCase().includes(term.toLowerCase());
    function contextFor(text=''){
        const hits=focus.flatMap(f=>f.terms.filter(t=>includes(text,t)).map(t=>({f,t}))).sort((a,b)=>b.t.length-a.t.length);
        const specific=hits[0]?.f;
        const interests=Object.keys(domains).filter(k=>domains[k].some(t=>includes(text,t)));
        // A specific subject such as 游戏开发 must not be diluted by generic words like 职业.
        const subjects=interests.filter(k=>!['career','self','learning'].includes(k));
        return {focus:specific,interests:subjects.length?subjects:interests};
    }
    function recommend(stories,context={}){
        const text=[context.query,context.goal].filter(Boolean).join(' ');
        const current=contextFor(text);
        const fallback=contextFor(context.interest||'');
        const selected=context.directionId;
        const allowed=directionDomains[selected]||[];
        const sameField=!current.interests.length||current.interests.some(k=>allowed.includes(k));
        // If the user changes their goal to another recognizable field, follow the new goal.
        const useDirection=selected&&sameField;
        const field=current.interests.length?current.interests:useDirection?allowed:fallback.interests;
        const exact=(useDirection&&(!current.focus||['摄影','插画','编程'].includes(text.trim()))?directionFocus[selected]:current.focus?.ids)||(useDirection?directionFocus[selected]:fallback.focus?.ids)||[];
        const specificTerms=current.focus?.terms||fallback.focus?.terms||[];
        const exactReason=specificTerms.find(t=>includes(text||context.interest||'',t))||context.directionName||'当前兴趣';
        const problems=problemRules.filter(rule=>rule.terms.some(t=>includes([text,context.problem].join(' '),t)));
        const methods=new Set(context.methodIds||[]);
        return stories.map(story=>{
            const no=story.number;
            if(exact.includes(no))return {story,tier:1,rank:exact.indexOf(no),reason:'直接关联 · '+(story.recommendationSummary||exactReason)};
            if(useDirection&&story.directionIds.includes(selected))return {story,tier:1,rank:exact.length,reason:'直接关联 · '+(story.recommendationSummary||context.directionName||'所选方向')};
            if(text&&story.tags.directions.some(t=>includes(text,t)))return {story,tier:1,rank:exact.length+1,reason:'直接关联 · '+(story.recommendationSummary||story.tags.directions.find(t=>includes(text,t)))};
            if(field.some(k=>(story.tags.interestKeys||[]).includes(k)))return {story,tier:2,rank:0,reason:'兴趣领域相关 · '+(story.recommendationSummary||story.tags.fields[0])};
            const problem=problems.find(p=>p.ids.includes(no));
            if(problem)return {story,tier:3,rank:0,reason:'延伸阅读 · '+problem.reason};
            if((!selected||sameField)&&story.methodIds.some(id=>methods.has(id)))return {story,tier:4,rank:0,reason:'延伸阅读 · 可借用「'+story.tags.methods[1]+'」解决类似问题'};
            return null;
        }).filter(Boolean).sort((a,b)=>a.tier-b.tier||a.rank-b.rank||a.story.number.localeCompare(b.story.number));
    }
    function relatedDirection(story,d){
        if(!story)return 0;
        if(story.directionIds.includes(d.id))return 2;
        if((story.tags.interestKeys||[]).some(k=>(directionDomains[d.id]||[]).includes(k)))return 1;
        return 0;
    }
    const api={recommend,relatedDirection,contextFor,directionFocus,directionDomains};
    root.BeforeStoryRecommendation=api;
    if(typeof module!=='undefined')module.exports=api;
})(typeof window==='undefined'?globalThis:window);
