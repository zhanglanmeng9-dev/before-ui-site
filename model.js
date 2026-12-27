(function (root) {
    const key = 'before.v1';
    const today = () => {
        const d = new Date();
        return [d.getFullYear(),String(d.getMonth()+1).padStart(2,'0'),String(d.getDate()).padStart(2,'0')].join('-');
    };
    const seed = () => ({ version: 1, name: '探索者', joined: today(), session: false, favorites: [], records: [], visits: [], plans: [] });
    const progress = plan => plan.tasks.length ? Math.round(plan.tasks.filter(task => task.done).length / plan.tasks.length * 100) : 0;
    const validatePlan = plan => !plan.title.trim() ? '请输入计划名称' : !plan.start || !plan.end ? '请选择开始与结束日期' : plan.start > plan.end ? '结束日期不能早于开始日期' : !plan.tasks.length || plan.tasks.some(task => !task.title.trim()) ? '请至少填写一个完整步骤' : '';
    const escape = value => String(value).replace(/[&<>"']/g, token => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[token]));
    const api = { key, seed, progress, validatePlan, escape, today };
    if (typeof module !== 'undefined') module.exports = api;
    root.BeforeModel = api;
})(typeof window === 'undefined' ? globalThis : window);
