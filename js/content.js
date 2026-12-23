/*
 * 成语开演啦 · 内容数据
 * 第一版：3 幕、9 个高频成语、每个成语 3 个生活化情境。
 * 说明：成语释义为儿童友好改写；先让 5–8 岁孩子“听懂、会用”，不追求词典式完备。
 */
(function (root, factory) {
  if (typeof module !== 'undefined' && module.exports) {
    module.exports = factory();
  } else {
    root.CYK = root.CYK || {};
    root.CYK.Content = factory();
  }
}(typeof globalThis !== 'undefined' ? globalThis : this, function () {
  'use strict';

  var ACTS = [
    {
      id: 'weather',
      index: 1,
      name: '心情小天气',
      short: '心情',
      color: '#E5654E',
      dark: '#B84632',
      soft: '#FBE3D9',
      pale: '#FFF1EA'
    },
    {
      id: 'focus',
      index: 2,
      name: '专心小舞台',
      short: '专心',
      color: '#2F9288',
      dark: '#1F665F',
      soft: '#D8EEE9',
      pale: '#ECF8F5'
    },
    {
      id: 'action',
      index: 3,
      name: '行动小锦囊',
      short: '行动',
      color: '#D79B2E',
      dark: '#8D6114',
      soft: '#FBEBCB',
      pale: '#FFF7E4'
    }
  ];

  var IDIOMS = [
    {
      id: 'xing',
      word: '兴高采烈',
      pinyin: 'xìng gāo cǎi liè',
      act: 0,
      meaning: '兴致很高，开心得藏不住。',
      cue: '看神态：小旗挥起来，笑声藏不住。',
      prompt: '说一件让你兴高采烈的事，再加一个动作，让大人猜猜你有多开心。',
      teach: {
        illustration: 'xing_teach',
        chip: '第一幕 · 春游出发',
        sceneTitle: '小旗挥起来',
        narration: '春游出发啦！小满和小安举着小旗，兴高采烈地走在队伍里。'
      },
      quiz: {
        illustration: 'xing_quiz',
        chip: '换一幕 · 动物园门口',
        sceneTitle: '动物园门口',
        narration: '听说马上要见到长颈鹿，兄妹俩兴高采烈地拍起手来。',
        options: ['xing', 'chui', 'shou'],
        feedback: {
          xing: {
            title: '选对啦！',
            body: '“兴高采烈”就是兴致很高、非常开心。兄妹俩开心得拍起手来，正好用上它。'
          },
          chui: {
            title: '再想一想',
            body: '“垂头丧气”是遇到不开心的事，低着头、没精神。兄妹俩正开心地拍手呢，可不是垂头丧气。哪句表示兴致很高？'
          },
          shou: {
            title: '再想一想',
            body: '“手忙脚乱”是事情一多就慌张。兄妹俩是开心得拍手，不是慌张得不知怎么办。哪句藏不住开心？'
          }
        }
      },
      review: {
        illustration: 'xing_review',
        chip: '新故事 · 接力赛',
        sceneTitle: '第一名！',
        narration: '接力赛拿了第一名，大家兴高采烈地抱在一起。',
        options: ['xing', 'chui', 'qi'],
        feedback: {
          xing: {
            title: '选对啦！',
            body: '“兴高采烈”写出了大家兴致高、特别开心的样子，和抱在一起欢呼的画面正合适。'
          },
          chui: {
            title: '再想一想',
            body: '“垂头丧气”是低着头、提不起精神。拿了第一名，大家可开心啦！'
          },
          qi: {
            title: '再想一想',
            body: '“七上八下”是心里紧张、安定不下来。大家已经赢了，正在开心庆祝，不是在担心。'
          }
        }
      }
    },
    {
      id: 'qi',
      word: '七上八下',
      pinyin: 'qī shàng bā xià',
      act: 0,
      meaning: '心里紧张、慌乱，安定不下来。',
      cue: '想想心里像有十五只小桶打水，七上八下。',
      prompt: '你什么时候心里也七上八下？告诉大人，后来是怎么勇敢起来的？',
      teach: {
        illustration: 'qi_teach',
        chip: '第一幕 · 第一次上台',
        sceneTitle: '心里打起小鼓',
        narration: '第一次上台讲故事，小满心里七上八下，手心都出汗了。'
      },
      quiz: {
        illustration: 'qi_quiz',
        chip: '换一幕 · 明天要登台',
        sceneTitle: '翻来覆去睡不着',
        narration: '明天要第一次登台表演，小安心里七上八下，翻来覆去睡不着。',
        options: ['qi', 'xiong', 'xing'],
        feedback: {
          qi: {
            title: '选对啦！',
            body: '“七上八下”就是心里紧张、安定不下来。小安紧张得睡不着，正合适。'
          },
          xiong: {
            title: '再想一想',
            body: '“胸有成竹”是做之前想好了办法，心里很有把握。小安现在很紧张，可不是有把握哦。'
          },
          xing: {
            title: '再想一想',
            body: '“兴高采烈”是兴致很高、很开心。小安紧张得睡不着，并不是开心得藏不住。'
          }
        }
      },
      review: {
        illustration: 'qi_review',
        chip: '新故事 · 第一次游泳',
        sceneTitle: '池边的小紧张',
        narration: '第一次学游泳，站在池边，小满心里七上八下。',
        options: ['qi', 'xiong', 'xing'],
        feedback: {
          qi: {
            title: '选对啦！',
            body: '“七上八下”写出了小满第一次站在池边，心里紧张、安定不下来。'
          },
          xiong: {
            title: '再想一想',
            body: '“胸有成竹”是已经想好办法、很有把握。小满第一次站在池边，心里正紧张呢。'
          },
          xing: {
            title: '再想一想',
            body: '“兴高采烈”是兴致高、很开心。第一次下水前，小满心里直打鼓，不是只顾着开心。'
          }
        }
      }
    },
    {
      id: 'chui',
      word: '垂头丧气',
      pinyin: 'chuí tóu sàng qì',
      act: 0,
      meaning: '遇到挫折或不开心，低着头，提不起精神。',
      cue: '看动作：脑袋垂下来，肩膀也没力气。',
      prompt: '难过的时候，除了垂头丧气，还可以怎么做？说一句给自己打气的话。',
      teach: {
        illustration: 'chui_teach',
        chip: '第一幕 · 风筝挂树上了',
        sceneTitle: '风筝飞不回来',
        narration: '风筝挂在了高高的树上，小满垂头丧气地往家走。'
      },
      quiz: {
        illustration: 'chui_quiz',
        chip: '换一幕 · 足球场边',
        sceneTitle: '比赛输了以后',
        narration: '足球比赛输了，小安垂头丧气地坐在场边。',
        options: ['chui', 'xing', 'shou'],
        feedback: {
          chui: {
            title: '选对啦！',
            body: '“垂头丧气”是遇到不开心的事，低着头、没精神。小安输了球，正坐在场边提不起劲。'
          },
          xing: {
            title: '再想一想',
            body: '“兴高采烈”是兴致很高、很开心。输了比赛，小安可开心不起来。'
          },
          shou: {
            title: '再想一想',
            body: '“手忙脚乱”是又急又慌、手脚都乱了。小安现在是难过地坐着，不是忙不过来。'
          }
        }
      },
      review: {
        illustration: 'chui_review',
        chip: '新故事 · 积木倒了',
        sceneTitle: '倒了，再搭一次',
        narration: '搭好的积木城堡倒了，小满垂头丧气，后来决定再搭一次。',
        options: ['chui', 'xing', 'xiong'],
        feedback: {
          chui: {
            title: '选对啦！',
            body: '“垂头丧气”写出了积木倒了以后，小满低着头、没精神的样子。后来她愿意再试，真勇敢！'
          },
          xing: {
            title: '再想一想',
            body: '“兴高采烈”是很开心。积木城堡刚刚倒了，小满一时开心不起来。'
          },
          xiong: {
            title: '再想一想',
            body: '“胸有成竹”是心里很有把握。积木刚倒，小满正失落呢，还夸不上胸有成竹。'
          }
        }
      }
    },
    {
      id: 'yi',
      word: '一心一意',
      pinyin: 'yī xīn yī yì',
      act: 1,
      meaning: '把心思全放在一件事上，不分心。',
      cue: '看眼神：眼睛盯着手里的活儿，别人叫也不分心。',
      prompt: '选一件想一心一意做完的小事，做给大人看，请他们五分钟不打扰你。',
      teach: {
        illustration: 'yi_teach',
        chip: '第一幕 · 画一朵向日葵',
        sceneTitle: '小猫也打扰不了',
        narration: '小满一心一意地画向日葵，小猫蹭过来，她也没分心。'
      },
      quiz: {
        illustration: 'yi_quiz',
        chip: '换一幕 · 琴声不停',
        sceneTitle: '窗外的小鸟',
        narration: '小安一心一意地练琴，连窗外的小鸟也没让他分心。',
        options: ['yi', 'san', 'shou'],
        feedback: {
          yi: {
            title: '选对啦！',
            body: '“一心一意”是把心思全放在一件事上，不分心。小安练琴时连小鸟都不理会，正是一心一意。'
          },
          san: {
            title: '再想一想',
            body: '“三心二意”是一会儿想这个、一会儿想那个，不专心。小安可没有东张西望哦。'
          },
          shou: {
            title: '再想一想',
            body: '“手忙脚乱”是又急又慌、没有条理。小安弹得很专注，一点也不慌乱。'
          }
        }
      },
      review: {
        illustration: 'yi_review',
        chip: '新故事 · 爷爷的钟表',
        sceneTitle: '齿轮里的小世界',
        narration: '爷爷一心一意地修钟表，戴着放大镜，一点儿也不着急。',
        options: ['yi', 'san', 'po'],
        feedback: {
          yi: {
            title: '选对啦！',
            body: '“一心一意”写出了爷爷把心思都放在修钟表上，专注又不分心。'
          },
          san: {
            title: '再想一想',
            body: '“三心二意”是不专心，一会儿想这个、一会儿想那个。爷爷戴着放大镜，全部心思都在齿轮上。'
          },
          po: {
            title: '再想一想',
            body: '“迫不及待”是急得等不及了。爷爷不慌不忙、稳稳当当，可不是这个意思。'
          }
        }
      }
    },
    {
      id: 'san',
      word: '三心二意',
      pinyin: 'sān xīn èr yì',
      act: 1,
      meaning: '一会儿想这个，一会儿想那个，不专心。',
      cue: '看变化：一会儿追蜻蜓，一会儿扑蝴蝶，心思跑走了。',
      prompt: '演一演“三心二意”和“一心一意”的样子，让大人猜猜是哪一句。',
      teach: {
        illustration: 'san_teach',
        chip: '第一幕 · 小猫钓鱼',
        sceneTitle: '鱼儿不为谁停留',
        narration: '小猫一会儿追蜻蜓，一会儿扑蝴蝶，三心二意，一条鱼也没钓到。'
      },
      quiz: {
        illustration: 'san_quiz',
        chip: '换一幕 · 写作业的时候',
        sceneTitle: '橡皮和窗外的云',
        narration: '写作业时，小安一会儿玩橡皮，一会儿看窗外的云，三心二意，作业写了很久。',
        options: ['san', 'yi', 'shou'],
        feedback: {
          san: {
            title: '选对啦！',
            body: '“三心二意”是一会儿想这个、一会儿想那个，不专心。小安的注意力被橡皮和云朵带跑了。'
          },
          yi: {
            title: '再想一想',
            body: '“一心一意”是把心思放在一件事上。小安一会儿玩橡皮、一会儿看窗外，可不算专心哦。'
          },
          shou: {
            title: '再想一想',
            body: '“手忙脚乱”是慌张、没有条理。小安是一会儿做这个、一会儿做那个，心思不集中，并不是忙得手脚都乱了。'
          }
        }
      },
      review: {
        illustration: 'san_review',
        chip: '新故事 · 听故事的时候',
        sceneTitle: '故事讲到哪儿啦？',
        narration: '小满一边听故事，一边找贴纸，三心二意，连故事讲到哪儿都没听清。',
        options: ['san', 'yi', 'jin'],
        feedback: {
          san: {
            title: '选对啦！',
            body: '“三心二意”写出了小满一边听、一边找贴纸，心思被分走了。'
          },
          yi: {
            title: '再想一想',
            body: '“一心一意”是把心思都放在一件事上。小满的耳朵在听故事，眼睛和手却在找贴纸，心思分开了。'
          },
          jin: {
            title: '再想一想',
            body: '“津津有味”是很有兴趣、很投入。小满连故事讲到哪儿都没听清，这颗心可没全放在故事上。'
          }
        }
      }
    },
    {
      id: 'jin',
      word: '津津有味',
      pinyin: 'jīn jīn yǒu wèi',
      act: 1,
      meaning: '很有兴趣、很有滋味地做一件事。',
      cue: '看表情：眼睛亮亮的，嘴角翘起来，越做越起劲。',
      prompt: '你做什么事会“津津有味”？说给大人听，或者做给他们看。',
      teach: {
        illustration: 'jin_teach',
        chip: '第一幕 · 恐龙绘本',
        sceneTitle: '一页接一页',
        narration: '小满捧起恐龙绘本，读得津津有味，连饭香都没闻到。'
      },
      quiz: {
        illustration: 'jin_quiz',
        chip: '换一幕 · 奶奶的南瓜面',
        sceneTitle: '香味飘满屋',
        narration: '奶奶做的南瓜面真香，小安吃得津津有味，连汤都喝光了。',
        options: ['jin', 'san', 'chui'],
        feedback: {
          jin: {
            title: '选对啦！',
            body: '“津津有味”是很有兴趣、很有滋味。小安觉得南瓜面特别香，吃得有滋有味。'
          },
          san: {
            title: '再想一想',
            body: '“三心二意”是一会儿想这个、一会儿想那个。小安正专心享受南瓜面呢，心思可没跑开。'
          },
          chui: {
            title: '再想一想',
            body: '“垂头丧气”是低着头、没精神。小安吃得眯起了眼，开心又有滋味，可不是没精神。'
          }
        }
      },
      review: {
        illustration: 'jin_review',
        chip: '新故事 · 爷爷听戏',
        sceneTitle: '轻轻打拍子',
        narration: '爷爷听戏听得津津有味，手指还跟着轻轻打拍子。',
        options: ['jin', 'chui', 'po'],
        feedback: {
          jin: {
            title: '选对啦！',
            body: '“津津有味”写出了爷爷很有兴趣、很投入，连手指都跟着打起了拍子。'
          },
          chui: {
            title: '再想一想',
            body: '“垂头丧气”是遇到不开心的事，低着头、没精神。爷爷闭着眼是在品味，嘴角还带着笑呢。'
          },
          po: {
            title: '再想一想',
            body: '“迫不及待”是急得等不及了。爷爷不慌不忙，正慢慢享受，不是这个意思。'
          }
        }
      }
    },
    {
      id: 'po',
      word: '迫不及待',
      pinyin: 'pò bù jí dài',
      act: 2,
      meaning: '急得一刻也等不了。',
      cue: '看动作：身子往前探，眼睛盯着，恨不得马上就开始。',
      prompt: '什么好消息会让你迫不及待？先演给大人看，再告诉他们为什么。',
      teach: {
        illustration: 'po_teach',
        chip: '第一幕 · 生日蛋糕',
        sceneTitle: '蜡烛还没吹呢',
        narration: '生日蛋糕刚端上桌，小满就迫不及待地想尝一口。'
      },
      quiz: {
        illustration: 'po_quiz',
        chip: '换一幕 · 新书到啦',
        sceneTitle: '包装纸飞起来',
        narration: '新绘本刚送到，小安迫不及待地翻开第一页。',
        options: ['po', 'jin', 'chui'],
        feedback: {
          po: {
            title: '选对啦！',
            body: '“迫不及待”是急得一刻也等不了。新书刚到手，小安就赶紧翻开，正合适。'
          },
          jin: {
            title: '再想一想',
            body: '“津津有味”是很有兴趣、很有滋味地做一件事。小安是急得等不及，想马上翻开新书，不是形容读得入迷。'
          },
          chui: {
            title: '再想一想',
            body: '“垂头丧气”是低着头、没精神。小安收到新书开心还来不及，怎么会垂头丧气呢？'
          }
        }
      },
      review: {
        illustration: 'po_review',
        chip: '新故事 · 下雪啦',
        sceneTitle: '快去看雪',
        narration: '下雪了！孩子们迫不及待地跑出去，想快点儿堆个雪人。',
        options: ['po', 'chui', 'xiong'],
        feedback: {
          po: {
            title: '选对啦！',
            body: '“迫不及待”写出了孩子们急得等不了，想马上跑出去堆雪人。'
          },
          chui: {
            title: '再想一想',
            body: '“垂头丧气”是遇到不开心的事，低着头、没精神。孩子们看见雪，开心得恨不能马上冲出去。'
          },
          xiong: {
            title: '再想一想',
            body: '“胸有成竹”是做之前已经想好办法、很有把握。这里写的是孩子们等不及要出去玩的心情。'
          }
        }
      }
    },
    {
      id: 'shou',
      word: '手忙脚乱',
      pinyin: 'shǒu máng jiǎo luàn',
      act: 2,
      meaning: '做事慌张，没有条理。',
      cue: '看动作：手在找这个，脚在找那个，越急越乱。',
      prompt: '和大人演一演早上出门前的忙乱，再一起想一个不慌张的好办法。',
      teach: {
        illustration: 'shou_teach',
        chip: '第一幕 · 早上要迟到',
        sceneTitle: '袜子去哪儿了？',
        narration: '早上快迟到了，小满一边找袜子一边找书包，手忙脚乱。'
      },
      quiz: {
        illustration: 'shou_quiz',
        chip: '换一幕 · 手工课上',
        sceneTitle: '胶水打翻了',
        narration: '做手工时胶水打翻了，彩纸又滑到地上，小安急得手忙脚乱。',
        options: ['shou', 'yi', 'san'],
        feedback: {
          shou: {
            title: '选对啦！',
            body: '“手忙脚乱”是事情一多就慌张，手脚都乱了。小安又要擦胶水，又要捡彩纸，正手忙脚乱。'
          },
          yi: {
            title: '再想一想',
            body: '“一心一意”是把心思都放在一件事上，不分心。小安同时遇上好几件急事，手脚都乱了，可不是稳稳当当的。'
          },
          san: {
            title: '再想一想',
            body: '“三心二意”是不专心，一会儿想这个、一会儿想那个。小安是急得忙不过来，不是不愿意专心。'
          }
        }
      },
      review: {
        illustration: 'shou_review',
        chip: '新故事 · 厨房里的妈妈',
        sceneTitle: '三个地方一起喊',
        narration: '妈妈一边炒菜，一边接电话，还要关火，一时间手忙脚乱，小满赶快来帮忙。',
        options: ['shou', 'xing', 'yi'],
        feedback: {
          shou: {
            title: '选对啦！',
            body: '“手忙脚乱”写出了妈妈同时顾着好几件事，一时又急又乱。小满来帮忙，真贴心。'
          },
          xing: {
            title: '再想一想',
            body: '“兴高采烈”是兴致高、很开心。妈妈同时顾着炒菜、电话和炉火，是忙乱，不是开心得藏不住。'
          },
          yi: {
            title: '再想一想',
            body: '“一心一意”是把心思全放在一件事上。妈妈要同时顾三件事，忙得手脚都乱了，可不算一心一意。'
          }
        }
      }
    },
    {
      id: 'xiong',
      word: '胸有成竹',
      pinyin: 'xiōng yǒu chéng zhú',
      act: 2,
      meaning: '做事之前已经想好办法，很有把握。',
      cue: '看准备：先想好步骤，再稳稳出手，心里就不慌。',
      prompt: '明天有什么事要做？说说你的小计划，让自己更胸有成竹。',
      teach: {
        illustration: 'xiong_teach',
        chip: '第一幕 · 拼图比赛',
        sceneTitle: '先看，再拼',
        narration: '拼图比赛前，小满已经想好了步骤，胸有成竹地走上台。'
      },
      quiz: {
        illustration: 'xiong_quiz',
        chip: '换一幕 · 讲故事比赛',
        sceneTitle: '练了一遍又一遍',
        narration: '讲故事比赛前，小安把稿子练了一遍又一遍，胸有成竹地站上讲台。',
        options: ['xiong', 'qi', 'shou'],
        feedback: {
          xiong: {
            title: '选对啦！',
            body: '“胸有成竹”是做事之前已经想好办法、很有把握。小安练得熟熟的，所以一点儿也不慌。'
          },
          qi: {
            title: '再想一想',
            body: '“七上八下”是心里紧张、安定不下来。小安已经练了好多遍，心里有把握，和七上八下正相反。'
          },
          shou: {
            title: '再想一想',
            body: '“手忙脚乱”是又急又慌、没有条理。小安准备得很充分，稳稳地走上台，不是忙乱。'
          }
        }
      },
      review: {
        illustration: 'xiong_review',
        chip: '新故事 · 搭帐篷',
        sceneTitle: '先数一数零件',
        narration: '搭帐篷前，爸爸看了看说明书，又数好零件，胸有成竹地开始搭。',
        options: ['xiong', 'qi', 'shou'],
        feedback: {
          xiong: {
            title: '选对啦！',
            body: '“胸有成竹”写出了爸爸先看说明书、数好零件，想清楚了再动手，心里很有把握。'
          },
          qi: {
            title: '再想一想',
            body: '“七上八下”是紧张、慌乱。爸爸已经想好了步骤，稳稳当当，才不紧张呢。'
          },
          shou: {
            title: '再想一想',
            body: '“手忙脚乱”是做事慌张、没有条理。爸爸先看说明书再数零件，一步一步来，正相反。'
          }
        }
      }
    }
  ];

  return {
    ACTS: ACTS,
    IDIOMS: IDIOMS
  };
}));
