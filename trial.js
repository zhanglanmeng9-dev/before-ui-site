// Pure plan rules, migration and arithmetic. No DOM or browser storage.
(function(root) {
    const kinds = ['实践','学习','创作','销售'];
    const statuses = ['待开始','进行中','已暂停','已完成','已终止'];
    const id = () => globalThis.crypto?.randomUUID?.() || Date.now().toString(36)+'-'+Math.random().toString(36).slice(2);
    const dateAfter = (start, days) => {
        const d = new Date(start+'T00:00:00Z');
        d.setUTCDate(d.getUTCDate()+days);
        return d.toISOString().slice(0,10);
    };
    const task = (title, props={}) => ({id:id(),title,done:false,...props});
    const active = p => !p.archived && !statuses.slice(3).includes(p.status);
    function normalizePlan(p) {
        p.tasks.forEach(t=>{t.id ||= id()});
        p.kind = kinds.includes(p.kind) ? p.kind : infer(p);
        if (!statuses.includes(p.status)) {
            const complete = p.tasks.length && p.tasks.every(t=>t.done);
            p.status = complete ? '已完成' : p.archived ? '已终止' : p.tasks.some(t=>t.done) ? '进行中' : '待开始';
        }
        p.archived = !!p.archived || ['已完成','已终止'].includes(p.status);
        if (p.archived && !['已完成','已终止'].includes(p.status)) p.status='已终止';
        p.methodIds = Array.isArray(p.methodIds) ? p.methodIds : [];
        p.history = Array.isArray(p.history) ? p.history : [];
        return p;
    }
    function normalize(s) {
        for (const k of ['plans','records','favorites','visits','savedStories','savedMethods']) {
            if (!Array.isArray(s[k])) s[k]=[];
        }
        for (const k of ['methods','choices','storyResponses','dismissedStories','formDrafts']) s[k] ||= {};
        s.plans.forEach(normalizePlan);
        for(const p of s.plans) {
            if(p.tasks.some(t=>t.done)||s.records.some(r=>r.planId===p.id&&r.type==='feedback')) practice(s,p);
        }
        ensurePrimary(s);
        return s;
    }
    function ensurePrimary(s) {
        if (!s.plans.some(p=>p.id===s.primary && active(p))) s.primary=s.plans.find(active)?.id || null;
    }
    function practice(s,p) {
        for(const key of p.methodIds) s.methods[key]='已实践';
    }
    function infer(p){
        const q = [p.title,p.goal,p.problem].join(' ');
        if(/卖|销售|文创|收款|定价|接单|生意|创业|购买|摆摊|电商/.test(q)) return '销售';
        if(/创作|媒体|作品|剪辑|视频|口播|穿搭|摄影|插画|写作|设计/.test(q)) return '创作';
        if(/学习|备考|课程|考研|留学|复习|入门|编程/.test(q)) return '学习';
        return '实践';
    }
    const saleSteps = ['确定想出售的原创作品','了解目标消费者','制作商品展示图','确定初步售价','发布购买意向调查','收集真实市场反馈','根据反馈决定是否制作样品','完成实践复盘'];
    const steps = {
        销售:saleSteps,
        创作:['选一个熟悉的校园主题和目标读者','制作一版最小作品','请目标读者试读或试看','根据一条具体意见修改作品','完成实践复盘'],
        学习:['挑一个能当场检验的小知识点','试做一道题或一个练习','不看资料重做，记录卡点','完成实践复盘'],
        实践:['选一个可当天体验的场景','安排一次小范围试做','记下实际体验和预期的差别','完成实践复盘']
    };
    const checks = {
        销售:['发布一张标明价格的效果图','记录客户咨询和拒绝原因','尝试一次小额销售并核对实际收支'],
        创作:['发布作品并记录平台数据','收集三条外部评价','询问是否有人愿意约稿'],
        学习:['请同学独立检查练习结果','请同伴复述一次学到的内容'],
        实践:['邀请体验者评价','联系一位从业者了解合作机会']
    };
    function generate(d, methods=[]) {
        const kind = d.kind==='自动匹配'||!d.kind ? infer(d) : d.kind;
        const base = d.baseKind===kind && d.baseSteps?.length ? d.baseSteps : steps[kind];
        const list = base.map(title=>task(title));
        if (base===saleSteps) {
            list[2].requires=[list[0].id];
            list[4].requires=[list[2].id,list[3].id];
            list[5].requires=[list[4].id];
            list[6].requires=[list[5].id];
        } else if(base===steps.创作) list[2].requires=[list[1].id];
        const before=[], after=[];
        if (d.level==='初次尝试') before.push({销售:'参考两款同类商品，记下标价与人群',创作:'拆解一个喜欢的作品，选一处模仿练习',学习:'找一份入门示例走一遍',实践:'向有经验的同学了解一次体验流程'}[kind]);
        if (d.level==='已有经验') before.push('复查上一次的结果，选一个变量做对照');
        const minutes=Number(d.minutes);
        if(minutes>0 && minutes<=30) before.push(`设 ${minutes} 分钟计时，只做第一版，超时记下卡点`);
        if(minutes>=90) after.push('在第二组对象或不同场景中复试，比较两次结果');
        if (d.budget!=='' && d.budget!=null) {
            if(+d.budget===0) before.push('列出可免费借用的工具，只用现有资源试做');
            else if(+d.budget<50) before.push(`先询价，超过 ${d.budget} 元就改用免费模拟`);
            else before.push(`比较两份报价，给首轮设置 ${Math.floor(+d.budget/2)} 元支出上限，保留一半预算`);
        }
        if(d.resources) before.push((/群|社团|朋友|同学|导师/.test(d.resources)?'邀请一位联系人参与试做，优先从这里找':'检查可用性并做一次小样，优先使用')+' · '+d.resources);
        if(d.goal && !d.baseSteps?.length) list[0].guide = d.goal;
        if(d.problem) {
            const action=/价格|定价|付费|买|钱/.test(d.problem)?'分别展示两个价位，记录愿意支付的理由':
                /时间|坚持|精力/.test(d.problem)?'对照两次实际耗时与可投入时间':'请一位相关同学给出具体例子';
            after.push(action+' · '+d.problem);
        }
        for(const m of methods) {
            if(d.methodIds?.includes(m.id)) {
                const target=kind==='销售' && (m.id==='bias'?list[1]:m.id==='pilot'?list[4]:null);
                if(target) target.guide=m.exercise;
                else before.push(m.exercise);
            }
        }
        const last=list.findIndex(t=>t.title==='完成实践复盘');
        if(last>=0) list[last].reviewTask=true;
        list.splice(last>=0?last:list.length,0,...after.map(t=>task(t)));
        return {kind,tasks:[...before.map(t=>task(t)),...list]};
    }
    // Numeric metrics share one definition across input, records, export and rollups.
    const metrics = {
        minutes:['实际投入时间','分钟'],cost:['实际投入金额','元'],views:['浏览量','次'],likes:['点赞量','次'],
        saves:['收藏量','次'],followers:['新增关注人数','人'],intent:['购买意向人数','人'],inquiries:['咨询人数','人'],sales:['成交数量','件'],
        income:['实际收入','元'],partners:['合作机会','次']
    };
    const textFields = {evaluation:'外部评价',url:'作品链接',feeling:'个人感受'};
    const defaults = {
        学习:['minutes','cost'],实践:['minutes','cost','partners'],
        创作:['minutes','cost','views','likes','saves','followers','inquiries','partners','income'],
        销售:Object.keys(metrics)
    };
    function summary(records,planId) {
        const result={};
        // Newest first in storage. A snapshot replaces only its populated fields.
        for(const r of records.slice().reverse()){
            if(r.planId!==planId || !['feedback','daily'].includes(r.type)) continue;
            for(const k of Object.keys(metrics)){
                const v=r.values?.[k];
                if(!Number.isFinite(v)) continue;
                const scale=metrics[k][1]==='元'?100:1;
                const old=(r.basis?.[k]||r.mode)==='total'?0:result[k]||0;
                result[k]=old+Math.round(v*scale);
            }
        }
        if(result.income!==undefined && result.cost!==undefined) result.net=(result.income-result.cost)/100;
        for(const k of ['income','cost']) if(k in result) result[k]/=100;
        return result;
    }
    const api={kinds,statuses,id,dateAfter,task,active,normalizePlan,normalize,ensurePrimary,practice,infer,checks,generate,metrics,textFields,defaults,summary};
    root.BeforeTrial=api;
    if(typeof module!=='undefined') module.exports=api;
})(typeof window==='undefined'?globalThis:window);
