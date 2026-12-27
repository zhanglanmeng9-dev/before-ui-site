// Stable IDs are referenced by directions and saved user tasks.
const directionCatalog = {
  "mobile": {
    "id": "mobile",
    "name": "手机摄影",
    "category": "创作与梦想",
    "kind": "创作",
    "tags": [
      "摄影",
      "拍照",
      "手机",
      "手机摄影"
    ],
    "audience": "想用随身手机观察校园的人",
    "equipment": "带相机的手机",
    "storyIds": [
      "story-04"
    ],
    "methodIds": [
      "M033"
    ],
    "taskIds": [
      "composition",
      "reference",
      "mobileshoot",
      "crop",
      "album",
      "reflect"
    ],
    "validation": [
      "publish",
      "evaluate",
      "booking",
      "collaborate"
    ],
    "difficulty": "入门",
    "cost": 0,
    "description": "手机摄影的第一轮练习，适合想用随身手机观察校园的人。"
  },
  "portrait": {
    "id": "portrait",
    "name": "人像摄影",
    "category": "创作与梦想",
    "kind": "创作",
    "tags": [
      "摄影",
      "拍照",
      "手机",
      "人像摄影"
    ],
    "audience": "喜欢与人交流的人",
    "equipment": "带相机的手机",
    "storyIds": [
      "story-04",
      "story-74"
    ],
    "methodIds": [
      "M009",
      "M033"
    ],
    "taskIds": [
      "composition",
      "reference",
      "portraitshoot",
      "crop",
      "album",
      "reflect"
    ],
    "validation": [
      "publish",
      "evaluate",
      "booking",
      "collaborate"
    ],
    "difficulty": "入门",
    "cost": 0,
    "description": "人像摄影的第一轮练习，适合喜欢与人交流的人。"
  },
  "campus": {
    "id": "campus",
    "name": "校园纪实摄影",
    "category": "创作与梦想",
    "kind": "创作",
    "tags": [
      "摄影",
      "拍照",
      "手机",
      "校园纪实摄影"
    ],
    "audience": "喜欢记录日常的人",
    "equipment": "带相机的手机",
    "storyIds": [
      "story-04"
    ],
    "methodIds": [
      "M033"
    ],
    "taskIds": [
      "composition",
      "reference",
      "campusshoot",
      "crop",
      "album",
      "reflect"
    ],
    "validation": [
      "publish",
      "evaluate",
      "booking",
      "collaborate"
    ],
    "difficulty": "入门",
    "cost": 0,
    "description": "校园纪实摄影的第一轮练习，适合喜欢记录日常的人。"
  },
  "product": {
    "id": "product",
    "name": "产品摄影",
    "category": "创作与梦想",
    "kind": "创作",
    "tags": [
      "摄影",
      "拍照",
      "手机",
      "产品摄影"
    ],
    "audience": "喜欢布置静物的人",
    "equipment": "带相机的手机",
    "storyIds": [
      "story-04"
    ],
    "methodIds": [
      "M033"
    ],
    "taskIds": [
      "composition",
      "reference",
      "productshoot",
      "crop",
      "album",
      "reflect"
    ],
    "validation": [
      "publish",
      "evaluate",
      "booking",
      "collaborate"
    ],
    "difficulty": "入门",
    "cost": 0,
    "description": "产品摄影的第一轮练习，适合喜欢布置静物的人。"
  },
  "booking": {
    "id": "booking",
    "name": "商业约拍",
    "category": "商业实践",
    "kind": "创作",
    "tags": [
      "摄影",
      "拍照",
      "手机",
      "商业约拍"
    ],
    "audience": "想体验客户沟通的人",
    "equipment": "带相机的手机、愿意参与的同伴",
    "storyIds": [
      "story-04",
      "story-74"
    ],
    "methodIds": [
      "M009",
      "M033"
    ],
    "taskIds": [
      "composition",
      "reference",
      "bookingshoot",
      "crop",
      "album",
      "reflect"
    ],
    "validation": [
      "publish",
      "evaluate",
      "booking",
      "collaborate"
    ],
    "difficulty": "有基础更容易上手",
    "cost": 0,
    "description": "商业约拍的第一轮练习，适合想体验客户沟通的人。"
  },
  "retouch": {
    "id": "retouch",
    "name": "摄影后期",
    "category": "创作与梦想",
    "kind": "创作",
    "tags": [
      "摄影",
      "拍照",
      "手机",
      "摄影后期"
    ],
    "audience": "喜欢比较色彩细节的人",
    "equipment": "带相机的手机",
    "storyIds": [],
    "methodIds": [
      "M033",
      "M092"
    ],
    "taskIds": [
      "composition",
      "reference",
      "retouchshoot",
      "crop",
      "album",
      "reflect"
    ],
    "validation": [
      "publish",
      "evaluate",
      "booking",
      "collaborate"
    ],
    "difficulty": "入门",
    "cost": 0,
    "description": "摄影后期的第一轮练习，适合喜欢比较色彩细节的人。"
  },
  "photoblog": {
    "id": "photoblog",
    "name": "摄影自媒体",
    "category": "创作与梦想",
    "kind": "创作",
    "tags": [
      "摄影",
      "拍照",
      "手机",
      "摄影自媒体"
    ],
    "audience": "喜欢讲故事和编辑图文的人",
    "equipment": "带相机的手机",
    "storyIds": [],
    "methodIds": [
      "FACT03"
    ],
    "taskIds": [
      "composition",
      "reference",
      "photoblogshoot",
      "crop",
      "album",
      "reflect"
    ],
    "validation": [
      "channel",
      "publish",
      "evaluate",
      "booking",
      "collaborate"
    ],
    "difficulty": "有基础更容易上手",
    "cost": 0,
    "description": "摄影自媒体的第一轮练习，适合喜欢讲故事和编辑图文的人。"
  },
  "illustration": {
    "id": "illustration",
    "name": "原创插画与约稿",
    "category": "创作与梦想",
    "kind": "创作",
    "tags": [
      "设计",
      "插画",
      "绘画",
      "画画",
      "约稿",
      "接单"
    ],
    "audience": "想用画面回应具体需求的人",
    "equipment": "纸笔或已有绘图设备",
    "storyIds": [
      "story-35",
      "story-51",
      "story-52"
    ],
    "methodIds": [
      "FACT02",
      "M042",
      "FACT06"
    ],
    "taskIds": [
      "illustration0",
      "illustration1",
      "illustration2",
      "reflect"
    ],
    "validation": [
      "showArt",
      "commission",
      "evaluate",
      "collaborate"
    ],
    "difficulty": "入门",
    "cost": 0,
    "description": "原创插画与约稿的第一轮练习，适合想用画面回应具体需求的人。"
  },
  "web": {
    "id": "web",
    "name": "网页编程初体验",
    "category": "学业选择",
    "kind": "学习",
    "tags": [
      "编程",
      "程序",
      "代码",
      "网页",
      "JavaScript"
    ],
    "audience": "想亲手试试编程的人",
    "equipment": "有浏览器的电脑",
    "storyIds": [
      "story-19"
    ],
    "methodIds": [
      "FACT01",
      "M058",
      "M092"
    ],
    "taskIds": [
      "web0",
      "web1",
      "web2",
      "reflect"
    ],
    "validation": [
      "evaluate",
      "collaborate"
    ],
    "difficulty": "入门",
    "cost": 0,
    "description": "网页编程初体验的第一轮练习，适合想亲手试试编程的人。"
  },
  "craft": {
    "id": "craft",
    "name": "原创文创试售",
    "category": "商业实践",
    "kind": "销售",
    "tags": [
      "文创",
      "设计",
      "出售"
    ],
    "audience": "喜欢做实物设计的人",
    "equipment": "纸笔或设计工具",
    "storyIds": [
      "story-34"
    ],
    "methodIds": [
      "M059"
    ],
    "taskIds": [
      "craft0",
      "craft1",
      "craft2",
      "reflect"
    ],
    "validation": [
      "sell",
      "evaluate",
      "collaborate"
    ],
    "difficulty": "入门",
    "cost": 0,
    "description": "原创文创试售的第一轮练习，适合喜欢做实物设计的人。"
  },
  "digital": {
    "id": "digital",
    "name": "数字产品制作",
    "category": "商业实践",
    "kind": "销售",
    "tags": [
      "设计",
      "数字产品",
      "模板"
    ],
    "audience": "喜欢整理资料的人",
    "equipment": "浏览器",
    "storyIds": [],
    "methodIds": [
      "M059"
    ],
    "taskIds": [
      "digital0",
      "digital1",
      "digital2",
      "reflect"
    ],
    "validation": [
      "sell",
      "evaluate",
      "collaborate"
    ],
    "difficulty": "有基础更容易上手",
    "cost": 0,
    "description": "数字产品制作的第一轮练习，适合喜欢整理资料的人。"
  },
  "stall": {
    "id": "stall",
    "name": "校园摆摊体验",
    "category": "商业实践",
    "kind": "销售",
    "tags": [
      "摆摊",
      "市集",
      "创业"
    ],
    "audience": "想了解线下经营的人",
    "equipment": "笔记本",
    "storyIds": [
      "story-34"
    ],
    "methodIds": [
      "M059",
      "M085"
    ],
    "taskIds": [
      "stall0",
      "stall1",
      "stall2",
      "reflect"
    ],
    "validation": [
      "sell",
      "evaluate",
      "collaborate"
    ],
    "difficulty": "入门",
    "cost": 0,
    "description": "校园摆摊体验的第一轮练习，适合想了解线下经营的人。"
  },
  "account": {
    "id": "account",
    "name": "个人创作账号",
    "category": "创作与梦想",
    "kind": "实践",
    "tags": [
      "账号",
      "自媒体",
      "内容"
    ],
    "audience": "喜欢表达观点的人",
    "equipment": "手机",
    "storyIds": [
      "story-46"
    ],
    "methodIds": [
      "FACT03"
    ],
    "taskIds": [
      "account0",
      "account1",
      "account2",
      "reflect"
    ],
    "validation": [
      "channel",
      "evaluate",
      "collaborate"
    ],
    "difficulty": "有基础更容易上手",
    "cost": 0,
    "description": "个人创作账号的第一轮练习，适合喜欢表达观点的人。"
  },
  "self": {
    "id": "self",
    "name": "一周兴趣观察",
    "category": "自我探索",
    "kind": "实践",
    "tags": [
      "兴趣",
      "自我",
      "时间"
    ],
    "audience": "暂时不确定兴趣的人",
    "equipment": "备忘录",
    "storyIds": [
      "story-05"
    ],
    "methodIds": [
      "M047"
    ],
    "taskIds": [
      "self0",
      "self1",
      "self2",
      "reflect"
    ],
    "validation": [
      "evaluate",
      "collaborate"
    ],
    "difficulty": "入门",
    "cost": 0,
    "description": "一周兴趣观察的第一轮练习，适合暂时不确定兴趣的人。"
  },
  "job": {
    "id": "job",
    "name": "岗位工作预体验",
    "category": "职业探索",
    "kind": "实践",
    "tags": [
      "实习",
      "求职",
      "职业"
    ],
    "audience": "准备选实习的人",
    "equipment": "浏览器",
    "storyIds": [
      "story-07",
      "story-23",
      "story-26",
      "story-56"
    ],
    "methodIds": [
      "M016",
      "FACT09",
      "M029"
    ],
    "taskIds": [
      "job0",
      "job1",
      "job2",
      "reflect"
    ],
    "validation": [
      "evaluate",
      "collaborate"
    ],
    "difficulty": "入门",
    "cost": 0,
    "description": "岗位工作预体验的第一轮练习，适合准备选实习的人。"
  },
  "choice": {
    "id": "choice",
    "name": "比较两个机会",
    "category": "机会与取舍",
    "kind": "实践",
    "tags": [
      "选择",
      "机会",
      "决策"
    ],
    "audience": "在两个机会之间犹豫的人",
    "equipment": "备忘录",
    "storyIds": [
      "story-56",
      "story-57"
    ],
    "methodIds": [
      "M039",
      "M061"
    ],
    "taskIds": [
      "choice0",
      "choice1",
      "choice2",
      "reflect"
    ],
    "validation": [
      "evaluate",
      "collaborate"
    ],
    "difficulty": "入门",
    "cost": 0,
    "description": "比较两个机会的第一轮练习，适合在两个机会之间犹豫的人。"
  },
  "city": {
    "id": "city",
    "name": "校园周边步行观察",
    "category": "城市与生活",
    "kind": "实践",
    "tags": [
      "城市",
      "生活",
      "出行"
    ],
    "audience": "想探索生活环境的人",
    "equipment": "手机地图",
    "storyIds": [
      "story-68"
    ],
    "methodIds": [
      "M022"
    ],
    "taskIds": [
      "city0",
      "city1",
      "city2",
      "reflect"
    ],
    "validation": [
      "evaluate",
      "collaborate"
    ],
    "difficulty": "入门",
    "cost": 0,
    "description": "校园周边步行观察的第一轮练习，适合想探索生活环境的人。"
  },
  "room": {
    "id": "room",
    "name": "室友共同生活约定",
    "category": "独立与关系",
    "kind": "实践",
    "tags": [
      "关系",
      "社交",
      "室友"
    ],
    "audience": "想改善共同生活的人",
    "equipment": "纸笔",
    "storyIds": [],
    "methodIds": [],
    "taskIds": [
      "room0",
      "room1",
      "room2",
      "reflect"
    ],
    "validation": [
      "evaluate",
      "collaborate"
    ],
    "difficulty": "入门",
    "cost": 0,
    "description": "室友共同生活约定的第一轮练习，适合想改善共同生活的人。"
  },
  "restart": {
    "id": "restart",
    "name": "重新尝试一门课",
    "category": "失败与重新开始",
    "kind": "实践",
    "tags": [
      "放弃",
      "重新开始",
      "学习"
    ],
    "audience": "想重新判断学习兴趣的人",
    "equipment": "手机或电脑",
    "storyIds": [
      "story-94"
    ],
    "methodIds": [
      "M092",
      "M048",
      "M089"
    ],
    "taskIds": [
      "restart0",
      "restart1",
      "restart2",
      "reflect"
    ],
    "validation": [
      "evaluate",
      "collaborate"
    ],
    "difficulty": "入门",
    "cost": 0,
    "description": "重新尝试一门课的第一轮练习，适合想重新判断学习兴趣的人。"
  }
};
