// Stable IDs are referenced by directions and saved user tasks.
const taskCatalog = {
  "reflect": {
    "title": "回看作品或实践笔记",
    "guide": "对照最初目标，写下喜欢与想调整的一个细节。",
    "minutes": 8,
    "result": "个人复盘",
    "resources": [],
    "stage": "复盘"
  },
  "composition": {
    "title": "练习两种构图",
    "guide": "打开相机网格，用居中和三分法分别拍同一物件。",
    "minutes": 8,
    "result": "两张构图对照照片",
    "resources": [
      "composition"
    ],
    "stage": "准备"
  },
  "reference": {
    "title": "挑选参考作品",
    "guide": "从参考图库找三张同题材作品，写下最想尝试的取景方式。",
    "minutes": 7,
    "result": "一份参考清单",
    "resources": [
      "photos"
    ],
    "stage": "准备"
  },
  "crop": {
    "title": "挑三张照片做轻量后期",
    "guide": "使用手机相册裁切、调亮，或用在线编辑器。保留原图比较变化。",
    "minutes": 12,
    "result": "三张调整后的照片",
    "resources": [
      "edit",
      "editLearn",
      "video"
    ],
    "stage": "实践"
  },
  "album": {
    "title": "整理第一组作品",
    "guide": "按主题排序，给每张图写一句说明，保存在自己的相册。",
    "minutes": 8,
    "result": "一组有说明的个人作品",
    "resources": [
      "photos"
    ],
    "stage": "整理"
  },
  "mobileshoot": {
    "title": "试做一次手机摄影",
    "guide": "开网格，沿校园走一段，分别拍远景、中景和特写。",
    "minutes": 20,
    "result": "本次拍摄或后期的小样",
    "resources": [
      "composition",
      "photos"
    ],
    "stage": "实践"
  },
  "portraitshoot": {
    "title": "试做一次人像摄影",
    "guide": "征得同伴同意，在窗边分别拍半身和特写，比较人与背景的位置。",
    "minutes": 20,
    "result": "本次拍摄或后期的小样",
    "resources": [
      "composition",
      "photos"
    ],
    "stage": "实践"
  },
  "campusshoot": {
    "title": "试做一次校园纪实摄影",
    "guide": "沿同一路线拍开始、变化、结束三个瞬间，记录各自的地点。",
    "minutes": 20,
    "result": "本次拍摄或后期的小样",
    "resources": [
      "composition",
      "photos"
    ],
    "stage": "实践"
  },
  "productshoot": {
    "title": "试做一次产品摄影",
    "guide": "用一张白纸作背景，改变一件文具的摆放和侧光，拍三张商品图。",
    "minutes": 20,
    "result": "本次拍摄或后期的小样",
    "resources": [
      "composition",
      "photos"
    ],
    "stage": "实践"
  },
  "bookingshoot": {
    "title": "试做一次商业约拍",
    "guide": "与愿意参与的同学模拟一次约拍，约定风格和交付张数后试拍。",
    "minutes": 20,
    "result": "本次拍摄或后期的小样",
    "resources": [
      "composition",
      "photos"
    ],
    "stage": "实践"
  },
  "retouchshoot": {
    "title": "试做一次摄影后期",
    "guide": "选一张自己的原片，分别调整曝光、白平衡和裁切，保存三个版本。",
    "minutes": 20,
    "result": "本次拍摄或后期的小样",
    "resources": [
      "edit"
    ],
    "stage": "实践"
  },
  "photoblogshoot": {
    "title": "试做一次摄影自媒体",
    "guide": "选校园的一处角落，为同一主题拍摄一组连贯图片并编排图文草稿。",
    "minutes": 20,
    "result": "本次拍摄或后期的小样",
    "resources": [
      "composition",
      "photos"
    ],
    "stage": "实践"
  },
  "illustration0": {
    "title": "写一份插画小需求",
    "guide": "给一个校园社团设计招新头像，列出用途、尺寸和两种主色。",
    "minutes": 8,
    "result": "三行创作简报",
    "resources": [
      "commission"
    ],
    "stage": "准备"
  },
  "illustration1": {
    "title": "完成一张插画小样",
    "guide": "先画三个轮廓，选一个完成线稿和双色稿。用纸笔也可以。",
    "minutes": 30,
    "result": "原创小样",
    "resources": [
      "krita"
    ],
    "stage": "实践"
  },
  "illustration2": {
    "title": "制作作品展示页",
    "guide": "拍照或导出小样，注明题目、用途和可修改范围。",
    "minutes": 10,
    "result": "作品展示页",
    "resources": [
      "editLearn",
      "edit",
      "artstation"
    ],
    "stage": "整理"
  },
  "web0": {
    "title": "认识网页中的元素",
    "guide": "读 MDN 入门单元，找到标题、段落、按钮各自的标签。",
    "minutes": 10,
    "result": "三个元素的笔记",
    "resources": [
      "mdn"
    ],
    "stage": "准备"
  },
  "web1": {
    "title": "让按钮改变一句话",
    "guide": "打开 CodePen，在 HTML 栏写 <button onclick=\"this.textContent='你好！'\">点我</button>，点击预览，再换成自己的文字。",
    "minutes": 15,
    "result": "一个能响应点击的按钮",
    "resources": [
      "pen",
      "mdn"
    ],
    "stage": "实践"
  },
  "web2": {
    "title": "比较两次修改",
    "guide": "改按钮文字和颜色，记录哪种修改影响内容、哪种影响外观。",
    "minutes": 8,
    "result": "运行截图与观察",
    "resources": [
      "pen"
    ],
    "stage": "整理"
  },
  "craft0": {
    "title": "画一款原创图案",
    "guide": "写明这次最希望核实的一个问题，参考资料后再开始。",
    "minutes": 8,
    "result": "个人问题清单",
    "resources": [
      "edit"
    ],
    "stage": "准备"
  },
  "craft1": {
    "title": "把图案合成到商品图，写下一个试探价格",
    "guide": "把图案合成到商品图，写下一个试探价格。留下一份可回看的记录。",
    "minutes": 20,
    "result": "带标价的商品草图",
    "resources": [
      "edit"
    ],
    "stage": "实践"
  },
  "craft2": {
    "title": "对照最初设想",
    "guide": "从本次成果中选一个具体细节，写下意外之处和仍想了解的问题。",
    "minutes": 6,
    "result": "对照笔记",
    "resources": [
      "edit"
    ],
    "stage": "整理"
  },
  "digital0": {
    "title": "找一个反复遇到的排版问题",
    "guide": "写明这次最希望核实的一个问题，参考资料后再开始。",
    "minutes": 8,
    "result": "个人问题清单",
    "resources": [
      "edit"
    ],
    "stage": "准备"
  },
  "digital1": {
    "title": "做一份可重复填写的日程模板，自己填一次",
    "guide": "做一份可重复填写的日程模板，自己填一次。留下一份可回看的记录。",
    "minutes": 20,
    "result": "一页可用模板",
    "resources": [
      "edit"
    ],
    "stage": "实践"
  },
  "digital2": {
    "title": "对照最初设想",
    "guide": "从本次成果中选一个具体细节，写下意外之处和仍想了解的问题。",
    "minutes": 6,
    "result": "对照笔记",
    "resources": [
      "edit"
    ],
    "stage": "整理"
  },
  "stall0": {
    "title": "观察校园市集的一种摊位",
    "guide": "写明这次最希望核实的一个问题，参考资料后再开始。",
    "minutes": 8,
    "result": "个人问题清单",
    "resources": [
      "market"
    ],
    "stage": "准备"
  },
  "stall1": {
    "title": "画一张陈列图，比较两个售价下的成本和可接受库存",
    "guide": "画一张陈列图，比较两个售价下的成本和可接受库存。留下一份可回看的记录。",
    "minutes": 20,
    "result": "一份摆摊草案",
    "resources": [
      "market"
    ],
    "stage": "实践"
  },
  "stall2": {
    "title": "对照最初设想",
    "guide": "从本次成果中选一个具体细节，写下意外之处和仍想了解的问题。",
    "minutes": 6,
    "result": "对照笔记",
    "resources": [
      "market"
    ],
    "stage": "整理"
  },
  "account0": {
    "title": "选一个你愿意连写三次的主题",
    "guide": "写明这次最希望核实的一个问题，参考资料后再开始。",
    "minutes": 8,
    "result": "个人问题清单",
    "resources": [
      "bili"
    ],
    "stage": "准备"
  },
  "account1": {
    "title": "制作一期原创图文草稿，写好标题和开头",
    "guide": "制作一期原创图文草稿，写好标题和开头。留下一份可回看的记录。",
    "minutes": 20,
    "result": "首期内容草稿",
    "resources": [
      "photos"
    ],
    "stage": "实践"
  },
  "account2": {
    "title": "对照最初设想",
    "guide": "从本次成果中选一个具体细节，写下意外之处和仍想了解的问题。",
    "minutes": 6,
    "result": "对照笔记",
    "resources": [
      "photos"
    ],
    "stage": "整理"
  },
  "self0": {
    "title": "回忆最近主动做过的三件事",
    "guide": "写明这次最希望核实的一个问题，参考资料后再开始。",
    "minutes": 8,
    "result": "个人问题清单",
    "resources": [
      "mooc"
    ],
    "stage": "准备"
  },
  "self1": {
    "title": "任选其一再体验十分钟，标记专注和分心的时刻",
    "guide": "任选其一再体验十分钟，标记专注和分心的时刻。留下一份可回看的记录。",
    "minutes": 20,
    "result": "一份兴趣观察笔记",
    "resources": [
      "mooc"
    ],
    "stage": "实践"
  },
  "self2": {
    "title": "对照最初设想",
    "guide": "从本次成果中选一个具体细节，写下意外之处和仍想了解的问题。",
    "minutes": 6,
    "result": "对照笔记",
    "resources": [
      "mooc"
    ],
    "stage": "整理"
  },
  "job0": {
    "title": "查一个感兴趣岗位的日常任务",
    "guide": "写明这次最希望核实的一个问题，参考资料后再开始。",
    "minutes": 8,
    "result": "个人问题清单",
    "resources": [
      "career"
    ],
    "stage": "准备"
  },
  "job1": {
    "title": "挑一项任务，模拟写一页交付物",
    "guide": "挑一项任务，模拟写一页交付物。留下一份可回看的记录。",
    "minutes": 20,
    "result": "岗位体验单",
    "resources": [
      "career"
    ],
    "stage": "实践"
  },
  "job2": {
    "title": "对照最初设想",
    "guide": "从本次成果中选一个具体细节，写下意外之处和仍想了解的问题。",
    "minutes": 6,
    "result": "对照笔记",
    "resources": [
      "career"
    ],
    "stage": "整理"
  },
  "choice0": {
    "title": "列出两种选择各需付出的时间",
    "guide": "写明这次最希望核实的一个问题，参考资料后再开始。",
    "minutes": 8,
    "result": "个人问题清单",
    "resources": [
      "career"
    ],
    "stage": "准备"
  },
  "choice1": {
    "title": "找一条会改变选择的关键信息并核实",
    "guide": "找一条会改变选择的关键信息并核实。留下一份可回看的记录。",
    "minutes": 20,
    "result": "选择对照表",
    "resources": [
      "career"
    ],
    "stage": "实践"
  },
  "choice2": {
    "title": "对照最初设想",
    "guide": "从本次成果中选一个具体细节，写下意外之处和仍想了解的问题。",
    "minutes": 6,
    "result": "对照笔记",
    "resources": [
      "career"
    ],
    "stage": "整理"
  },
  "city0": {
    "title": "选一条能往返的短路线",
    "guide": "写明这次最希望核实的一个问题，参考资料后再开始。",
    "minutes": 8,
    "result": "个人问题清单",
    "resources": [
      "map"
    ],
    "stage": "准备"
  },
  "city1": {
    "title": "步行记录三个停留点的环境和人流",
    "guide": "步行记录三个停留点的环境和人流。留下一份可回看的记录。",
    "minutes": 20,
    "result": "生活观察地图",
    "resources": [
      "map"
    ],
    "stage": "实践"
  },
  "city2": {
    "title": "对照最初设想",
    "guide": "从本次成果中选一个具体细节，写下意外之处和仍想了解的问题。",
    "minutes": 6,
    "result": "对照笔记",
    "resources": [
      "map"
    ],
    "stage": "整理"
  },
  "room0": {
    "title": "列出一件希望协商的小事",
    "guide": "写明这次最希望核实的一个问题，参考资料后再开始。",
    "minutes": 8,
    "result": "个人问题清单",
    "resources": [
      "form"
    ],
    "stage": "准备"
  },
  "room1": {
    "title": "和愿意参与的室友交流，记录双方都能接受的一周试行办法",
    "guide": "和愿意参与的室友交流，记录双方都能接受的一周试行办法。留下一份可回看的记录。",
    "minutes": 20,
    "result": "试行约定",
    "resources": [
      "form"
    ],
    "stage": "实践"
  },
  "room2": {
    "title": "对照最初设想",
    "guide": "从本次成果中选一个具体细节，写下意外之处和仍想了解的问题。",
    "minutes": 6,
    "result": "对照笔记",
    "resources": [
      "form"
    ],
    "stage": "整理"
  },
  "restart0": {
    "title": "找出以前卡住的一个知识点",
    "guide": "写明这次最希望核实的一个问题，参考资料后再开始。",
    "minutes": 8,
    "result": "个人问题清单",
    "resources": [
      "mooc"
    ],
    "stage": "准备"
  },
  "restart1": {
    "title": "换一门课试听相关片段，只做一道练习",
    "guide": "换一门课试听相关片段，只做一道练习。留下一份可回看的记录。",
    "minutes": 20,
    "result": "一次新的试学记录",
    "resources": [
      "mooc"
    ],
    "stage": "实践"
  },
  "restart2": {
    "title": "对照最初设想",
    "guide": "从本次成果中选一个具体细节，写下意外之处和仍想了解的问题。",
    "minutes": 6,
    "result": "对照笔记",
    "resources": [
      "mooc"
    ],
    "stage": "整理"
  }
};
