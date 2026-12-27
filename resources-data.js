// Stable IDs are referenced by directions and saved user tasks.
const resourceCatalog = {
  "composition": {
    "name": "Adobe 摄影构图基础",
    "type": "入门教程",
    "description": "用三分法、留白或引导线安排画面",
    "audience": "摄影初学者",
    "price": "免费阅读",
    "url": "https://www.adobe.com/creativecloud/photography/discover/photo-composition.html"
  },
  "photos": {
    "name": "Unsplash 摄影图库",
    "type": "作品案例 / 素材资源",
    "description": "按题材找三张参考图，观察光线和取景",
    "audience": "摄影与视觉设计初学者",
    "price": "免费浏览，含付费素材",
    "url": "https://unsplash.com/explore"
  },
  "edit": {
    "name": "Photopea 在线编辑器",
    "type": "实用工具",
    "description": "裁切照片、分层编辑并导出作品",
    "audience": "修图与设计入门",
    "price": "免费版",
    "url": "https://www.photopea.com/"
  },
  "editLearn": {
    "name": "Photopea 操作指南",
    "type": "入门教程",
    "description": "查看裁切、图层和导出示例",
    "audience": "第一次编辑图片的用户",
    "price": "免费",
    "url": "https://www.photopea.com/learn/"
  },
  "video": {
    "name": "Adobe Learn 摄影教学",
    "type": "教学视频",
    "description": "从 Lightroom 官方课程中选择基础调色演示",
    "audience": "想了解后期的人",
    "price": "免费学习，软件另计",
    "url": "https://www.adobe.com/learn/lightroom-cc"
  },
  "gallery": {
    "name": "Flickr 摄影社区",
    "type": "作品发布平台",
    "description": "浏览照片，按平台规则发布并收集评价",
    "audience": "准备展示摄影作品的人",
    "price": "含免费与付费方案",
    "url": "https://www.flickr.com/"
  },
  "krita": {
    "name": "Krita 绘画工具",
    "type": "软件官方网站",
    "description": "下载免费绘画软件，进入官方学习资料",
    "audience": "插画学习者",
    "price": "免费",
    "url": "https://krita.org/zh-cn/"
  },
  "commission": {
    "name": "米画师",
    "type": "商业尝试渠道",
    "description": "了解企划需求、画师入驻及约稿流程",
    "audience": "想了解插画委托的人",
    "price": "可浏览，交易按平台规则",
    "url": "https://www.mihuashi.com/"
  },
  "mdn": {
    "name": "MDN 学习 Web 开发",
    "type": "免费学习平台",
    "description": "从初学者单元认识 HTML 和 JavaScript",
    "audience": "编程零基础",
    "price": "免费",
    "url": "https://developer.mozilla.org/zh-CN/docs/Learn_web_development"
  },
  "pen": {
    "name": "CodePen 在线编辑器",
    "type": "实践平台",
    "description": "在浏览器中修改 HTML、CSS 和 JavaScript，观察预览",
    "audience": "网页编程初学者",
    "price": "含免费版",
    "url": "https://codepen.io/pen/"
  },
  "form": {
    "name": "问卷星",
    "type": "实用工具",
    "description": "制作简短访谈或意向登记表并查看回收结果",
    "audience": "访谈与需求调查初学者",
    "price": "含免费版",
    "url": "https://www.wjx.cn/"
  },
  "market": {
    "name": "闲鱼",
    "type": "商业尝试渠道",
    "description": "查找同类产品并了解发布与咨询入口",
    "audience": "希望测试价格或出售作品的人",
    "price": "浏览免费，交易依平台规则",
    "url": "https://www.goofish.com/"
  },
  "career": {
    "name": "O*NET 职业资料库",
    "type": "行业介绍 / 专业网站",
    "description": "按英文职业名称查看日常任务与技能",
    "audience": "对岗位缺乏了解的人",
    "price": "免费",
    "url": "https://www.onetonline.org/"
  },
  "map": {
    "name": "OpenStreetMap",
    "type": "专业网站",
    "description": "查路线、地标与步行距离，规划实地观察",
    "audience": "准备出行观察的人",
    "price": "免费",
    "url": "https://www.openstreetmap.org/"
  },
  "mooc": {
    "name": "中国大学 MOOC 课程搜索入口",
    "type": "学习平台",
    "description": "在平台按学科或主题查找课程大纲和试听单元",
    "audience": "试学专业课程的人",
    "price": "部分课程与服务收费",
    "url": "https://www.icourse163.org/"
  },
  "artstation": {
    "name": "ArtStation 作品社区",
    "type": "作品发布平台",
    "description": "观察插画师如何展示过程稿和成品，也可注册后整理自己的作品集。",
    "audience": "插画与视觉设计创作者",
    "price": "免费浏览，含付费服务",
    "url": "https://www.artstation.com/"
  },
  "bili": {
    "name": "哔哩哔哩创作中心",
    "type": "作品发布平台",
    "description": "登录后查看投稿入口和稿件数据。",
    "audience": "准备发布原创内容的人",
    "price": "基础投稿入口",
    "url": "https://member.bilibili.com/"
  }
};
