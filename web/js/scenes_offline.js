// ENGAWA v0.3 — Hybrid Offline Mini-Drama Library & Dynamic Beat-Chaining Engine
// Unpolished everyday-movie naturalism: hesitations, digressions, silences, clumsy mending.
// Zero forbidden jargon. Strictly mentions topic.word ONLY in Turn 0.

import { EVENT_IDS, SEASON_NAMES, WEATHER_NAMES } from './riverbed.js';

export const MINI_DRAMAS = [
  // --- Value-Axis Friction / Rift Dramas (12: 2 per axis) ---
  {
    id: 'pace_01',
    intent: 'friction',
    axisKey: 'pace',
    eventId: EVENT_IDS.mild_disagree,
    tensionDelta: 0.24,
    unresolvedTopic: '明日の段取り',
    note: '{A}と{B}で、予定の決め方について少し噛み合わなかった',
    beats: [
      ['a', '明日の買い物、今のうちに順番決めとかない？', { pauseBefore: 0.4, pace: 'normal', pose: 'sit', emotion: 'calm' }],
      ['b', 'えー、行ってからそのときの気分でいいじゃん', { pauseBefore: 0.5, pace: 'quick', pose: 'idle', emotion: 'smile' }],
      ['a', 'そうやってこの前、買い忘れたのに', { pauseBefore: 0.7, pace: 'quick', pose: 'sit', emotion: 'uneasy' }],
      ['b', '……まあ、困るわけじゃないし', { pauseBefore: 1.0, pace: 'slow', pose: 'lookup', emotion: 'uneasy' }],
      ['s', '……', { pauseBefore: 4.0, pace: 'slow', whisper: true }],
      ['m', 'あ、お湯わいてたかな……見てくる', { pauseBefore: 0.9, pace: 'slow', pose: 'idle', emotion: 'calm', whisper: true }],
      ['a', '……いいよ、べつに。勝手に決めて', { pauseBefore: 1.3, pace: 'slow', pose: 'sit', emotion: 'uneasy' }],
    ],
  },
  {
    id: 'pace_02',
    intent: 'friction',
    axisKey: 'pace',
    eventId: EVENT_IDS.mild_disagree,
    tensionDelta: 0.22,
    unresolvedTopic: '干した物の順番',
    note: '片付けの手順で{A}が少しだけむっとして黙った',
    beats: [
      ['a', 'たたむ順番、端からそろえた方があとで楽だよ', { pauseBefore: 0.5, pace: 'normal', pose: 'sit', emotion: 'calm' }],
      ['b', 'んー、乾いてたら同じでしょ。そこ置いといて', { pauseBefore: 0.6, pace: 'quick', pose: 'sit', emotion: 'calm' }],
      ['a', '同じじゃないって。前も山になってたし', { pauseBefore: 0.5, pace: 'quick', pose: 'sit', emotion: 'uneasy' }],
      ['s', '……', { pauseBefore: 3.8, pace: 'slow', whisper: true }],
      ['b', '細かいなあ……ちょっと波のほう行く', { pauseBefore: 1.2, pace: 'slow', pose: 'idle', emotion: 'uneasy' }],
      ['m', '風、少し強くなってきたね……', { pauseBefore: 1.4, pace: 'slow', pose: 'lookup', emotion: 'calm', whisper: true }],
    ],
  },
  {
    id: 'things_01',
    intent: 'friction',
    axisKey: 'things',
    eventId: EVENT_IDS.mild_disagree,
    tensionDelta: 0.25,
    unresolvedTopic: '欠けた急須',
    note: '古い道具を直すか替えるかで、{A}と{B}の空気が少し硬くなった',
    beats: [
      ['b', 'この急須、ふちが欠けてるから新しいの買えばいいのに', { pauseBefore: 0.5, pace: 'normal', pose: 'sip', emotion: 'curious' }],
      ['a', 'まだちゃんと注げるよ。直して使えばいい', { pauseBefore: 0.6, pace: 'quick', pose: 'sit', emotion: 'uneasy' }],
      ['b', 'でも危ないでしょ。町に行けばいいのあるって', { pauseBefore: 0.5, pace: 'normal', pose: 'sit', emotion: 'uneasy' }],
      ['a', '……そういうことじゃないんだけどな', { pauseBefore: 1.2, pace: 'slow', pose: 'lookup', emotion: 'uneasy' }],
      ['s', '……', { pauseBefore: 4.3, pace: 'slow', whisper: true }],
      ['m', '……お茶、今日はまだ熱いね', { pauseBefore: 1.1, pace: 'slow', pose: 'sip', emotion: 'calm', whisper: true }],
    ],
  },
  {
    id: 'things_02',
    intent: 'friction',
    axisKey: 'things',
    eventId: EVENT_IDS.mild_disagree,
    tensionDelta: 0.21,
    unresolvedTopic: '町の新しい道具',
    note: '{B}が話した新しい買い物のことで、{A}が黙り込んだ',
    beats: [
      ['b', '最近みんな使ってるっていう新しいやつ、試してみたい', { pauseBefore: 0.4, pace: 'quick', pose: 'idle', emotion: 'curious' }],
      ['a', 'すぐはやりに飛びついて、前のも棚の奥じゃん', { pauseBefore: 0.8, pace: 'normal', pose: 'sit', emotion: 'uneasy' }],
      ['b', 'あれはちょっと合わなかっただけだってば', { pauseBefore: 0.5, pace: 'quick', pose: 'sit', emotion: 'uneasy' }],
      ['s', '……', { pauseBefore: 3.9, pace: 'slow', whisper: true }],
      ['a', '……ま、好きにすればいいけど', { pauseBefore: 1.3, pace: 'slow', pose: 'sit', emotion: 'uneasy' }],
      ['m', 'あ、かもめが3わ飛んでる', { pauseBefore: 1.5, pace: 'slow', pose: 'lookup', emotion: 'calm', whisper: true }],
    ],
  },
  {
    id: 'rhythm_01',
    intent: 'friction',
    axisKey: 'rhythm',
    eventId: EVENT_IDS.mild_disagree,
    tensionDelta: 0.24,
    unresolvedTopic: '夜のあかりと早起き',
    note: '寝る時間と起きる時間のずれで、少しとげのある言い方になった',
    beats: [
      ['a', 'きのうも遅くまで起きてたでしょ。足音ひびいてたよ', { pauseBefore: 0.5, pace: 'normal', pose: 'sit', emotion: 'uneasy' }],
      ['b', 'こっちは朝じゅう、戸をあける音で起こされてるよ', { pauseBefore: 0.5, pace: 'quick', pose: 'sit', emotion: 'uneasy' }],
      ['a', 'あさなんだから、あけてふつうでしょ', { pauseBefore: 0.6, pace: 'quick', pose: 'sit', emotion: 'uneasy' }],
      ['s', '……', { pauseBefore: 4.5, pace: 'slow', whisper: true }],
      ['m', '……どっちも、眠りが浅い日あるよね', { pauseBefore: 1.2, pace: 'slow', pose: 'lookup', emotion: 'calm', whisper: true }],
      ['b', '……うん。まあ、今日はもういい', { pauseBefore: 1.2, pace: 'slow', pose: 'idle', emotion: 'uneasy' }],
    ],
  },
  {
    id: 'rhythm_02',
    intent: 'friction',
    axisKey: 'rhythm',
    eventId: EVENT_IDS.mild_disagree,
    tensionDelta: 0.20,
    unresolvedTopic: '朝いちばんの静けさ',
    note: '早起きの自慢っぽく聞こえたのか、{B}が目をそらした',
    beats: [
      ['a', '朝いちばんに出ないと、いいかぜ逃すよ', { pauseBefore: 0.4, pace: 'normal', pose: 'lookup', emotion: 'warm' }],
      ['b', '……はいはい。えらいですね', { pauseBefore: 0.8, pace: 'slow', pose: 'sit', emotion: 'uneasy' }],
      ['a', 'なんでそんな言い方すんの', { pauseBefore: 0.5, pace: 'quick', pose: 'sit', emotion: 'uneasy' }],
      ['s', '……', { pauseBefore: 3.8, pace: 'slow', whisper: true }],
      ['b', 'いや、眠いだけ。ごめん、ちょっと黙る', { pauseBefore: 1.1, pace: 'slow', pose: 'sit', emotion: 'shy' }],
      ['m', 'ん、波のかえり、ちょっと遅くなった？', { pauseBefore: 1.4, pace: 'slow', pose: 'lookup', emotion: 'calm', whisper: true }],
    ],
  },
  {
    id: 'taste_01',
    intent: 'friction',
    axisKey: 'taste',
    eventId: EVENT_IDS.mild_disagree,
    tensionDelta: 0.22,
    unresolvedTopic: 'おやつの甘さ',
    note: '食べ物の好みでちぐはぐになり、少し静かな間が空いた',
    beats: [
      ['b', 'たまには町みたいな甘いおかし、食べたいな', { pauseBefore: 0.4, pace: 'normal', pose: 'sit', emotion: 'curious' }],
      ['a', 'ああいうの、あますぎて途中で飽きるよ', { pauseBefore: 0.6, pace: 'quick', pose: 'sit', emotion: 'uneasy' }],
      ['b', '別に全部食べろって言ってないよ。いつも素朴すぎるって話', { pauseBefore: 0.5, pace: 'quick', pose: 'sit', emotion: 'uneasy' }],
      ['s', '……', { pauseBefore: 4.1, pace: 'slow', whisper: true }],
      ['m', '……お茶うけ、塩気のも甘いのも両方あるといいんだけどね', { pauseBefore: 1.1, pace: 'slow', pose: 'sip', emotion: 'calm', whisper: true }],
      ['a', '……べつに、あったら食べるけど', { pauseBefore: 1.2, pace: 'slow', pose: 'sit', emotion: 'shy' }],
    ],
  },
  {
    id: 'taste_02',
    intent: 'friction',
    axisKey: 'taste',
    eventId: EVENT_IDS.mild_disagree,
    tensionDelta: 0.20,
    unresolvedTopic: 'みそしるの味',
    note: 'いつもの味の濃さで、{A}と{B}が小さくすれ違った',
    beats: [
      ['a', 'きのうの汁、そのままでも十分おいしかったのにな', { pauseBefore: 0.5, pace: 'normal', pose: 'sit', emotion: 'calm' }],
      ['b', 'いや、ちょっと薄かったよ。だし足してもいいじゃん', { pauseBefore: 0.5, pace: 'quick', pose: 'sit', emotion: 'uneasy' }],
      ['a', '足したら全部おなじ味になっちゃう', { pauseBefore: 0.7, pace: 'normal', pose: 'sit', emotion: 'uneasy' }],
      ['s', '……', { pauseBefore: 3.9, pace: 'slow', whisper: true }],
      ['m', 'あー……次は各自でかけるやつにしよう', { pauseBefore: 1.0, pace: 'slow', pose: 'sit', emotion: 'calm' }],
    ],
  },
  {
    id: 'talk_01',
    intent: 'friction',
    axisKey: 'talk',
    eventId: EVENT_IDS.mild_disagree,
    tensionDelta: 0.28,
    unresolvedTopic: 'はっきり言いすぎた話',
    note: '{A}のひとことが少し強くて、{B}が口を閉じた',
    beats: [
      ['a', 'さっきの言い方、結局どっちにしたいのか分かんないよ', { pauseBefore: 0.5, pace: 'quick', pose: 'sit', emotion: 'uneasy' }],
      ['b', '……そんなふうに詰めないでよ', { pauseBefore: 0.9, pace: 'slow', pose: 'sit', emotion: 'uneasy' }],
      ['a', '詰めてない、ふつうに聞いただけでしょ', { pauseBefore: 0.5, pace: 'quick', pose: 'sit', emotion: 'uneasy' }],
      ['s', '……', { pauseBefore: 4.6, pace: 'slow', whisper: true }],
      ['b', '……ちょっと、むこうで座ってくる', { pauseBefore: 1.3, pace: 'slow', pose: 'idle', emotion: 'uneasy' }],
      ['m', '……あー、今のはちょっと強かったかもね', { pauseBefore: 1.2, pace: 'slow', pose: 'lookup', emotion: 'calm', whisper: true }],
    ],
  },
  {
    id: 'talk_02',
    intent: 'friction',
    axisKey: 'talk',
    eventId: EVENT_IDS.mild_disagree,
    tensionDelta: 0.23,
    unresolvedTopic: '濁した返事',
    note: '{B}の曖昧な返事に{A}がもどかしそうにしていた',
    beats: [
      ['a', 'いいの、いやなの。どっちでもいいが一番こまる', { pauseBefore: 0.5, pace: 'normal', pose: 'sit', emotion: 'uneasy' }],
      ['b', '……だって、はっきり言ったら角が立つかなって', { pauseBefore: 0.8, pace: 'slow', pose: 'sit', emotion: 'shy' }],
      ['a', '言われない方がずっとモヤモヤするよ', { pauseBefore: 0.6, pace: 'quick', pose: 'sit', emotion: 'uneasy' }],
      ['s', '……', { pauseBefore: 4.0, pace: 'slow', whisper: true }],
      ['m', '……まあ、すぐ答えなくてもいい話だったしね', { pauseBefore: 1.2, pace: 'slow', pose: 'sip', emotion: 'calm', whisper: true }],
    ],
  },
  {
    id: 'horizon_01',
    intent: 'friction',
    axisKey: 'horizon',
    eventId: EVENT_IDS.mild_disagree,
    tensionDelta: 0.26,
    unresolvedTopic: '海の向こうの町',
    note: '遠くへ行きたい{B}と、ここにいたい{A}で少し寂しい沈黙があった',
    beats: [
      ['b', 'いちどでいいから、海のむこうの知らない町、歩いてみたいな', { pauseBefore: 0.6, pace: 'normal', pose: 'lookup', emotion: 'curious' }],
      ['a', '……ここ、もう飽きちゃったってこと？', { pauseBefore: 0.9, pace: 'slow', pose: 'sit', emotion: 'uneasy' }],
      ['b', 'そういうんじゃないよ。なんでいつもそう取るかな', { pauseBefore: 0.5, pace: 'quick', pose: 'sit', emotion: 'uneasy' }],
      ['s', '……', { pauseBefore: 4.4, pace: 'slow', whisper: true }],
      ['m', '水平線って、見てるとちょっと遠くなる日あるよね', { pauseBefore: 1.3, pace: 'slow', pose: 'lookup', emotion: 'calm', whisper: true }],
      ['a', '……ん。べつに、引きとめたいわけじゃないけど', { pauseBefore: 1.2, pace: 'slow', pose: 'sit', emotion: 'shy' }],
    ],
  },
  {
    id: 'horizon_02',
    intent: 'friction',
    axisKey: 'horizon',
    eventId: EVENT_IDS.mild_disagree,
    tensionDelta: 0.22,
    unresolvedTopic: 'このままの毎日',
    note: '旅の話を流されて、{B}が少しだけむず痒そうにしていた',
    beats: [
      ['a', 'けっきょく、毎日おなじ海見てるのがいちばん落ちつくよ', { pauseBefore: 0.5, pace: 'normal', pose: 'sit', emotion: 'calm' }],
      ['b', 'たまにはちがう景色も見たいって思わないの', { pauseBefore: 0.6, pace: 'normal', pose: 'idle', emotion: 'curious' }],
      ['a', 'あんまり。行ったら行ったで疲れるだけだし', { pauseBefore: 0.7, pace: 'normal', pose: 'sit', emotion: 'calm' }],
      ['s', '……', { pauseBefore: 3.8, pace: 'slow', whisper: true }],
      ['b', '……なんか、話ひろがらないな', { pauseBefore: 1.1, pace: 'slow', pose: 'lookup', emotion: 'uneasy' }],
      ['m', 'ふふ……まあ、どっちも本音だもんね', { pauseBefore: 1.2, pace: 'slow', pose: 'sit', emotion: 'warm', whisper: true }],
    ],
  },

  // --- Clumsy Mending Dramas (6) ---
  {
    id: 'mend_01',
    intent: 'mending',
    eventId: EVENT_IDS.warm_agreement,
    tensionDelta: -0.32,
    note: 'さっきまでの気まずさに、{A}がぎこちなく歩み寄った',
    beats: [
      ['m', '……さっきの湯呑み、そっちに置いてあるのまだ温かいかも', { pauseBefore: 0.8, pace: 'slow', pose: 'sip', emotion: 'calm' }],
      ['s', '……', { pauseBefore: 3.2, pace: 'slow', whisper: true }],
      ['a', 'あー……さっきは、ちょっと言い方つよかった', { pauseBefore: 1.1, pace: 'slow', pose: 'sit', emotion: 'shy' }],
      ['b', 'ううん。こっちも、すぐ黙っちゃったし', { pauseBefore: 0.7, pace: 'normal', pose: 'sit', emotion: 'shy' }],
      ['a', 'べつに、きらいになったわけじゃないから', { pauseBefore: 0.8, pace: 'quick', pose: 'lookup', emotion: 'shy' }],
      ['b', '……知ってるよ。ありがとう', { pauseBefore: 1.1, pace: 'slow', pose: 'sit', emotion: 'warm' }],
    ],
  },
  {
    id: 'mend_02',
    intent: 'mending',
    eventId: EVENT_IDS.laughter,
    tensionDelta: -0.34,
    note: '些細な言い間違いで、張り詰めていた空気がふっと緩んだ',
    beats: [
      ['b', '……なあ。これ、こっち向きで合ってたっけ', { pauseBefore: 0.9, pace: 'slow', pose: 'idle', emotion: 'shy' }],
      ['a', '逆。さっきからずっと逆だよ', { pauseBefore: 0.5, pace: 'quick', pose: 'sit', emotion: 'curious' }],
      ['s', '……', { pauseBefore: 2.2, pace: 'slow', whisper: true }],
      ['b', 'あ……ほんとだ。なんか急にまぬけだな', { pauseBefore: 0.7, pace: 'normal', pose: 'idle', emotion: 'smile' }],
      ['a', '……ふっ、そうだよ。ずっと言おうか迷ってた', { pauseBefore: 0.7, pace: 'normal', pose: 'sit', emotion: 'smile' }],
      ['m', 'あはは、やっといつもの顔になった', { pauseBefore: 0.6, pace: 'quick', pose: 'sit', emotion: 'warm' }],
    ],
  },
  {
    id: 'mend_03',
    intent: 'mending',
    eventId: EVENT_IDS.tea_shared,
    tensionDelta: -0.30,
    note: 'お菓子の包みを開けたら、いつの間にか普通の会話に戻っていた',
    beats: [
      ['m', 'これ、戸棚のおくに一つだけ残ってた。半分こにする？', { pauseBefore: 0.6, pace: 'normal', pose: 'sit', emotion: 'warm' }],
      ['a', '……{B}の方、大きいのあげてよ', { pauseBefore: 0.8, pace: 'slow', pose: 'sit', emotion: 'shy' }],
      ['b', 'え、いいよ。そっち食べて', { pauseBefore: 0.5, pace: 'quick', pose: 'sit', emotion: 'shy' }],
      ['a', 'いや、いいから。……ごめんね、きのう', { pauseBefore: 0.9, pace: 'slow', pose: 'sit', emotion: 'shy' }],
      ['b', '……ん。こっちこそ。半分でちょうどいいや', { pauseBefore: 0.8, pace: 'slow', pose: 'sip', emotion: 'warm' }],
    ],
  },
  {
    id: 'mend_04',
    intent: 'mending',
    eventId: EVENT_IDS.quiet_silence,
    tensionDelta: -0.26,
    note: '言葉を減らしたまま、同じ方角の海を眺めて少し和らいだ',
    beats: [
      ['a', '……ここ、座ってもいい？', { pauseBefore: 1.0, pace: 'slow', pose: 'idle', emotion: 'shy' }],
      ['b', 'うん。べつに、ぼくの場所じゃないし', { pauseBefore: 0.7, pace: 'normal', pose: 'sit', emotion: 'calm' }],
      ['s', '……', { pauseBefore: 3.4, pace: 'slow', whisper: true }],
      ['a', 'さっきの、まだちょっと気にしてる？', { pauseBefore: 0.9, pace: 'slow', pose: 'lookup', emotion: 'shy' }],
      ['b', 'もういいよ。言いなおすの、むずかしいだけだし', { pauseBefore: 0.8, pace: 'slow', pose: 'lookup', emotion: 'calm' }],
      ['m', '……おだやかな波だねえ', { pauseBefore: 1.2, pace: 'slow', pose: 'sit', emotion: 'warm', whisper: true }],
    ],
  },
  {
    id: 'mend_05',
    intent: 'mending',
    eventId: EVENT_IDS.rain_shelter,
    tensionDelta: -0.28,
    note: '履物の向きをそろえたついでに、ぎこちなさがひとつほどけた',
    beats: [
      ['b', 'あ、履物かたっぽ、裏むいてたよ', { pauseBefore: 0.6, pace: 'normal', pose: 'idle', emotion: 'calm' }],
      ['a', '……あー、ほんとだ。直してくれたの', { pauseBefore: 0.7, pace: 'normal', pose: 'idle', emotion: 'shy' }],
      ['b', 'ついでのついで。……さっきは、ちょっとむっとしすぎた', { pauseBefore: 0.8, pace: 'slow', pose: 'sit', emotion: 'shy' }],
      ['a', 'ううん、こっちも引けなかっただけ', { pauseBefore: 0.7, pace: 'normal', pose: 'sit', emotion: 'shy' }],
      ['m', 'ん、よしよし。お茶、もう一杯いれようかな', { pauseBefore: 0.8, pace: 'normal', pose: 'sip', emotion: 'warm' }],
    ],
  },
  {
    id: 'mend_06',
    intent: 'mending',
    eventId: EVENT_IDS.warm_agreement,
    tensionDelta: -0.28,
    note: '小さな貸し借りのやり取りで、少しだけ肩の力が抜けた',
    beats: [
      ['a', 'ほら、これ。むこうに忘れてたよ', { pauseBefore: 0.6, pace: 'normal', pose: 'idle', emotion: 'shy' }],
      ['b', 'あ……探してたんだ。ありがとう', { pauseBefore: 0.6, pace: 'normal', pose: 'sit', emotion: 'warm' }],
      ['s', '……', { pauseBefore: 2.5, pace: 'slow', whisper: true }],
      ['a', 'まえの話、べつに全部反対ってわけじゃなかったんだ', { pauseBefore: 1.0, pace: 'slow', pose: 'sit', emotion: 'shy' }],
      ['b', 'ん……分かった。そう言ってもらえると、なんか助かる', { pauseBefore: 0.9, pace: 'slow', pose: 'lookup', emotion: 'warm' }],
    ],
  },

  // --- Everyday / Seasonal Slice Dramas (10) ---
  {
    id: 'slice_01',
    intent: 'slice',
    eventId: EVENT_IDS.sea_breeze,
    beats: [
      ['a', 'あー、きょう洗濯もの、干しっぱなしだった気がする', { pauseBefore: 0.4, pace: 'quick', pose: 'idle', emotion: 'curious' }],
      ['b', 'さっき裏みたけど、何もなかったよ', { pauseBefore: 0.6, pace: 'normal', pose: 'sit', emotion: 'calm' }],
      ['a', 'え、じゃあ誰が取りこんだんだろ', { pauseBefore: 0.5, pace: 'quick', pose: 'idle', emotion: 'curious' }],
      ['m', '……あ、きのうの夜に私がしまった気がする。たぶん', { pauseBefore: 1.1, pace: 'slow', pose: 'sip', emotion: 'calm' }],
      ['a', 'たぶんって……。まあ、ぬれてないならいいや', { pauseBefore: 0.7, pace: 'normal', pose: 'sit', emotion: 'smile' }],
    ],
  },
  {
    id: 'slice_02',
    intent: 'slice',
    eventId: EVENT_IDS.laughter,
    beats: [
      ['b', 'さっきから、靴下の片方だけどこ行ったんだろう', { pauseBefore: 0.5, pace: 'normal', pose: 'idle', emotion: 'curious' }],
      ['m', '……今それ、はいてる左右ちがくない？', { pauseBefore: 1.0, pace: 'slow', pose: 'sit', emotion: 'calm' }],
      ['s', '……', { pauseBefore: 1.9, pace: 'slow', whisper: true }],
      ['b', 'うそ。……ほんとだ。濃いほうと薄いほうだ', { pauseBefore: 0.5, pace: 'quick', pose: 'sit', emotion: 'smile' }],
      ['a', 'ま、誰も足もとまで見ないよ、ここでは', { pauseBefore: 0.6, pace: 'normal', pose: 'lookup', emotion: 'smile' }],
    ],
  },
  {
    id: 'slice_03',
    intent: 'slice',
    eventId: EVENT_IDS.quiet_silence,
    season: 1,
    beats: [
      ['a', 'はるになると、なんかずっと眠くない？', { pauseBefore: 0.5, pace: 'normal', pose: 'sit', emotion: 'calm' }],
      ['b', 'いや、{A}は冬も眠そうだったよ', { pauseBefore: 0.4, pace: 'quick', pose: 'sit', emotion: 'smile' }],
      ['a', 'あれは寒かったから。今回はぽかぽかしてるから', { pauseBefore: 0.5, pace: 'quick', pose: 'sit', emotion: 'shy' }],
      ['s', '……', { pauseBefore: 2.6, pace: 'slow', whisper: true }],
      ['m', '……まあ、どっちにしても気持ちいいならいいんじゃない', { pauseBefore: 0.9, pace: 'slow', pose: 'lookup', emotion: 'warm' }],
    ],
  },
  {
    id: 'slice_04',
    intent: 'slice',
    eventId: EVENT_IDS.sea_breeze,
    season: 2,
    beats: [
      ['a', 'あついねえ……氷、まだ残ってたっけ', { pauseBefore: 0.6, pace: 'slow', pose: 'sit', emotion: 'calm' }],
      ['b', 'さっき{M}が最後のひとつ音たててた気がする', { pauseBefore: 0.5, pace: 'quick', pose: 'sit', emotion: 'smile' }],
      ['m', '……えっ、ばれちゃった？ ちょっとだけだよ', { pauseBefore: 0.7, pace: 'quick', pose: 'sip', emotion: 'shy' }],
      ['a', 'いいよ、べつに。冷たいお水でも飲もうかな', { pauseBefore: 0.8, pace: 'slow', pose: 'idle', emotion: 'calm' }],
    ],
  },
  {
    id: 'slice_05',
    intent: 'slice',
    eventId: EVENT_IDS.sunset_watch,
    season: 3,
    beats: [
      ['a', 'この頃、夕方になるのがほんと早いね', { pauseBefore: 0.6, pace: 'normal', pose: 'lookup', emotion: 'calm' }],
      ['b', 'さっき昼だと思ってたのに、もうこの色だ', { pauseBefore: 0.5, pace: 'normal', pose: 'lookup', emotion: 'warm' }],
      ['s', '……', { pauseBefore: 3.1, pace: 'slow', whisper: true }],
      ['a', '……夜ごはん、何にしようかまだ考えてないや', { pauseBefore: 0.8, pace: 'slow', pose: 'sit', emotion: 'calm' }],
      ['m', 'おなかすいたら、そのとき決めよう', { pauseBefore: 0.7, pace: 'normal', pose: 'sit', emotion: 'warm' }],
    ],
  },
  {
    id: 'slice_06',
    intent: 'slice',
    eventId: EVENT_IDS.night_fire,
    season: 4,
    beats: [
      ['a', 'うわ、つめたい……手先だけぜんぜん温まらない', { pauseBefore: 0.5, pace: 'quick', pose: 'sit', emotion: 'uneasy' }],
      ['b', 'ずっとそと座ってたからでしょ。中はいればいいのに', { pauseBefore: 0.5, pace: 'normal', pose: 'sit', emotion: 'calm' }],
      ['a', 'でも、この空の色すきなんだもん', { pauseBefore: 0.7, pace: 'normal', pose: 'lookup', emotion: 'warm' }],
      ['m', '……まあ、あと五分だけね', { pauseBefore: 0.9, pace: 'slow', pose: 'sip', emotion: 'warm', whisper: true }],
    ],
  },
  {
    id: 'slice_07',
    intent: 'slice',
    eventId: EVENT_IDS.quiet_silence,
    phase: 'dusk',
    beats: [
      ['m', 'あ、あそこの雲、さっきまでお魚のかたちだったのに', { pauseBefore: 0.6, pace: 'normal', pose: 'lookup', emotion: 'curious' }],
      ['a', 'え、どれ？ もうくずれちゃった？', { pauseBefore: 0.4, pace: 'quick', pose: 'lookup', emotion: 'curious' }],
      ['b', 'おさかなっていうか、ちょっとやかんっぽくない？', { pauseBefore: 0.6, pace: 'normal', pose: 'lookup', emotion: 'smile' }],
      ['m', '……言われたらそう見えてきた。くやしい', { pauseBefore: 0.8, pace: 'normal', pose: 'sit', emotion: 'smile' }],
    ],
  },
  {
    id: 'slice_08',
    intent: 'slice',
    eventId: EVENT_IDS.night_fire,
    phase: 'night',
    beats: [
      ['a', 'ひがぱちって鳴るの、なんかずっと見ちゃう', { pauseBefore: 0.8, pace: 'slow', pose: 'sit', emotion: 'warm' }],
      ['b', 'さっきからまばたき、へってない？', { pauseBefore: 0.6, pace: 'normal', pose: 'sit', emotion: 'smile' }],
      ['s', '……', { pauseBefore: 3.4, pace: 'slow', whisper: true }],
      ['m', '……ねえ、もう眠くない？ ぼくだけかな', { pauseBefore: 1.0, pace: 'slow', pose: 'sit', emotion: 'calm', whisper: true }],
      ['a', 'んー、もうちょっとだけ、ここにいる', { pauseBefore: 1.0, pace: 'slow', pose: 'sit', emotion: 'warm', whisper: true }],
    ],
  },
  {
    id: 'slice_09',
    intent: 'slice',
    eventId: EVENT_IDS.gentle_tease,
    beats: [
      ['b', 'あ、{A}。さっき何か言いかけたでしょ', { pauseBefore: 0.5, pace: 'normal', pose: 'idle', emotion: 'curious' }],
      ['a', 'え、なに……あー、わすれた', { pauseBefore: 0.8, pace: 'slow', pose: 'sit', emotion: 'shy' }],
      ['b', '早っ。今の三びょうくらいだよ', { pauseBefore: 0.4, pace: 'quick', pose: 'sit', emotion: 'smile' }],
      ['a', 'なんだっけ、ほら……まあ、大事じゃないやつ', { pauseBefore: 0.9, pace: 'slow', pose: 'lookup', emotion: 'calm' }],
      ['m', 'そういうの、あとで急に思い出すんだよねえ', { pauseBefore: 0.8, pace: 'normal', pose: 'sit', emotion: 'warm' }],
    ],
  },
  {
    id: 'slice_10',
    intent: 'slice',
    eventId: EVENT_IDS.sea_breeze,
    beats: [
      ['a', 'きょうの波のおと、きのうよりすこし低い気がする', { pauseBefore: 0.7, pace: 'slow', pose: 'lookup', emotion: 'calm' }],
      ['b', 'えー、ぜんぜん変わらないって', { pauseBefore: 0.5, pace: 'quick', pose: 'sit', emotion: 'curious' }],
      ['s', '……', { pauseBefore: 3.5, pace: 'slow', whisper: true }],
      ['m', '……あー、でも今はいつもより近いね', { pauseBefore: 1.0, pace: 'slow', pose: 'lookup', emotion: 'calm', whisper: true }],
      ['b', 'そう言われると……たしかに、そんな気もしてきた', { pauseBefore: 0.8, pace: 'normal', pose: 'sit', emotion: 'warm' }],
    ],
  },

  // --- Offerings & Diurnal Variants (8) ---
  {
    id: 'tea_calm_01',
    intent: 'offering_tea',
    eventId: EVENT_IDS.tea_shared,
    beats: [
      ['a', 'あ、おちゃ置いてある。湯気、まだまっすぐ上がってる', { pauseBefore: 0.4, pace: 'normal', pose: 'sip', emotion: 'warm' }],
      ['b', 'ほんとだ。ちょうどのど乾いてたとこ', { pauseBefore: 0.5, pace: 'quick', pose: 'sip', emotion: 'smile' }],
      ['m', '……ふー、あつっ。でもおいしい', { pauseBefore: 0.8, pace: 'slow', pose: 'sip', emotion: 'warm' }],
      ['a', 'ゆっくり飲もうよ、こぼさないように', { pauseBefore: 0.9, pace: 'normal', pose: 'sit', emotion: 'calm' }],
    ],
  },
  {
    id: 'tea_thaw_01',
    intent: 'offering_tea',
    riftOnly: true,
    eventId: EVENT_IDS.tea_shared,
    tensionDelta: -0.22,
    note: '温かいお茶を囲んで、少し気まずかった空気がほどけ始めた',
    beats: [
      ['m', 'あ、お茶が置いてあるよ。……みんな、いちど座らない？', { pauseBefore: 0.6, pace: 'normal', pose: 'sip', emotion: 'calm' }],
      ['s', '……', { pauseBefore: 2.8, pace: 'slow', whisper: true }],
      ['a', '……うん。いただく', { pauseBefore: 0.9, pace: 'slow', pose: 'sip', emotion: 'shy' }],
      ['b', 'あ……それ、そっちの湯呑み、ふち熱いよ', { pauseBefore: 0.7, pace: 'normal', pose: 'sit', emotion: 'shy' }],
      ['a', 'ん、ありがと。……さっきは、ちょっとごめんね', { pauseBefore: 0.9, pace: 'slow', pose: 'sip', emotion: 'shy' }],
    ],
  },
  {
    id: 'chime_01',
    intent: 'offering_chime',
    eventId: EVENT_IDS.wind_chime,
    beats: [
      ['a', '……あ、いま鳴ったね', { pauseBefore: 0.7, pace: 'slow', pose: 'lookup', emotion: 'calm', whisper: true }],
      ['s', '……', { pauseBefore: 2.4, pace: 'slow', whisper: true }],
      ['b', 'うみの風、ちょっとだけ強くなったかな', { pauseBefore: 0.8, pace: 'normal', pose: 'lookup', emotion: 'warm' }],
      ['m', 'もういっかい鳴らないか、つい待っちゃうんだよね', { pauseBefore: 0.9, pace: 'slow', pose: 'lookup', emotion: 'calm' }],
    ],
  },
  {
    id: 'rain_calm_01',
    intent: 'offering_weather',
    weather: 2,
    eventId: EVENT_IDS.rain_shelter,
    beats: [
      ['a', 'あっ、ぽつって来た。みんな軒下はいって', { pauseBefore: 0.3, pace: 'quick', pose: 'idle', emotion: 'curious' }],
      ['b', 'わ、まにあったー。さっきまであんなに晴れてたのに', { pauseBefore: 0.5, pace: 'quick', pose: 'sit', emotion: 'smile' }],
      ['m', '……この、屋根に当たる音、嫌いじゃない', { pauseBefore: 1.0, pace: 'slow', pose: 'lookup', emotion: 'calm' }],
      ['a', 'すこし濡れちゃったかな。でも涼しくて気持ちいい', { pauseBefore: 0.8, pace: 'normal', pose: 'sit', emotion: 'warm' }],
    ],
  },
  {
    id: 'rain_thaw_01',
    intent: 'offering_weather',
    weather: 2,
    riftOnly: true,
    eventId: EVENT_IDS.rain_shelter,
    tensionDelta: -0.20,
    note: '通り雨で並んで座っていたら、少し話しやすい空気に戻った',
    beats: [
      ['a', '……あ、雨だ。ほら、そっち濡れるよ', { pauseBefore: 0.5, pace: 'quick', pose: 'sit', emotion: 'shy' }],
      ['b', 'え……あ、うん。少し寄るね', { pauseBefore: 0.7, pace: 'normal', pose: 'sit', emotion: 'shy' }],
      ['s', '……', { pauseBefore: 3.1, pace: 'slow', whisper: true }],
      ['m', 'みんな軒下にそろうと、なんだか狭いけど落ちつくね', { pauseBefore: 1.0, pace: 'slow', pose: 'lookup', emotion: 'calm', whisper: true }],
      ['b', '……たしかに。雨の匂い、ちょっと好きかも', { pauseBefore: 0.9, pace: 'slow', pose: 'lookup', emotion: 'warm' }],
    ],
  },
  {
    id: 'dusk_weather_01',
    intent: 'offering_weather',
    weather: 3,
    eventId: EVENT_IDS.sunset_watch,
    beats: [
      ['a', '……風がぴたって止んだ', { pauseBefore: 0.8, pace: 'slow', pose: 'lookup', emotion: 'calm', whisper: true }],
      ['s', '……', { pauseBefore: 2.8, pace: 'slow', whisper: true }],
      ['b', '海のおもて、かがみみたいに空をうつしてるね', { pauseBefore: 0.9, pace: 'slow', pose: 'lookup', emotion: 'warm' }],
      ['m', 'こういうときは、あんまりしゃべらなくてもいいよね', { pauseBefore: 1.1, pace: 'slow', pose: 'sit', emotion: 'calm', whisper: true }],
    ],
  },
  {
    id: 'goodnight_01',
    intent: 'goodnight',
    eventId: EVENT_IDS.quiet_silence,
    beats: [
      ['a', '……ん、もうだいぶ遅いね。おふとん敷こうか', { pauseBefore: 0.7, pace: 'slow', pose: 'idle', emotion: 'calm' }],
      ['b', 'あー、ふぁ……きょうはよく歩いた気がする', { pauseBefore: 0.8, pace: 'slow', pose: 'idle', emotion: 'calm' }],
      ['m', 'あんどんのあかり、すこし落としておくね', { pauseBefore: 0.9, pace: 'slow', pose: 'idle', emotion: 'warm', whisper: true }],
      ['a', 'おやすみ。またあした', { pauseBefore: 0.9, pace: 'slow', pose: 'idle', emotion: 'warm', whisper: true }],
    ],
  },
  {
    id: 'morning_wake_01',
    intent: 'morning_wake',
    eventId: EVENT_IDS.morning_sun,
    beats: [
      ['a', 'おはよう……ん、今朝の風ちょっとひんやりする', { pauseBefore: 0.6, pace: 'slow', pose: 'idle', emotion: 'warm' }],
      ['b', 'おはよう。よく眠れた？', { pauseBefore: 0.6, pace: 'normal', pose: 'lookup', emotion: 'smile' }],
      ['m', '……まだ頭半分くらい、ゆめのなかかも', { pauseBefore: 0.8, pace: 'slow', pose: 'idle', emotion: 'calm' }],
      ['a', 'ふふ、じゃあゆっくり目をさまそうか', { pauseBefore: 0.7, pace: 'normal', pose: 'sit', emotion: 'warm' }],
    ],
  },

  // --- Dedicated Rift Mini-Dramas (3: sitting apart, gentle 3rd-person mediator easing) ---
  {
    id: 'rift_01',
    intent: 'rift',
    eventId: EVENT_IDS.quiet_silence,
    tensionDelta: -0.04,
    note: '{A}と{B}はすこし離れて座り、{M}が静かにあいだをとりもった',
    beats: [
      ['s', '……', { pauseBefore: 3.6, pace: 'slow', whisper: true }],
      ['m', '……あのさ、お茶のおかわり、まだ少し残ってるよ', { pauseBefore: 1.0, pace: 'slow', pose: 'sip', emotion: 'calm', whisper: true }],
      ['a', '……あ、今はいい。ありがと', { pauseBefore: 0.9, pace: 'slow', pose: 'sit', emotion: 'uneasy', whisper: true }],
      ['b', '……こっちも、あとでいいや', { pauseBefore: 1.0, pace: 'slow', pose: 'lookup', emotion: 'uneasy', whisper: true }],
      ['m', 'ん、分かった。急がなくていいからね', { pauseBefore: 1.1, pace: 'slow', pose: 'lookup', emotion: 'warm', whisper: true }],
    ],
  },
  {
    id: 'rift_02',
    intent: 'rift',
    eventId: EVENT_IDS.quiet_silence,
    tensionDelta: -0.04,
    note: 'ぎこちない静けさのなか、{M}が海の色に話をそらしてくれた',
    beats: [
      ['a', '……', { pauseBefore: 1.2, pace: 'slow', pose: 'lookup', emotion: 'uneasy', whisper: true }],
      ['s', '……', { pauseBefore: 3.9, pace: 'slow', whisper: true }],
      ['m', 'あ……むこうの水平線、今日ずいぶんくっきり見えるね', { pauseBefore: 0.9, pace: 'slow', pose: 'lookup', emotion: 'calm', whisper: true }],
      ['b', '……そうだね。さっきよりはっきりしてる', { pauseBefore: 1.1, pace: 'slow', pose: 'lookup', emotion: 'calm', whisper: true }],
      ['a', '……ん', { pauseBefore: 1.2, pace: 'slow', pose: 'sit', emotion: 'shy', whisper: true }],
    ],
  },
  {
    id: 'rift_03',
    intent: 'rift',
    eventId: EVENT_IDS.quiet_silence,
    tensionDelta: -0.04,
    note: '言葉少なな縁側で、{M}の小さなひとりごとが空気をやわらげた',
    beats: [
      ['s', '……', { pauseBefore: 3.4, pace: 'slow', whisper: true }],
      ['m', '……さっきから、風鈴より波の音ばっかり聞こえるね', { pauseBefore: 1.0, pace: 'slow', pose: 'lookup', emotion: 'calm', whisper: true }],
      ['b', '……あー、ほんとだ。なんか静かだな', { pauseBefore: 1.0, pace: 'slow', pose: 'sit', emotion: 'calm', whisper: true }],
      ['m', 'たまにはこういう時間があってもいいのかも', { pauseBefore: 1.1, pace: 'slow', pose: 'sit', emotion: 'warm', whisper: true }],
      ['a', '……まあ、そうだね', { pauseBefore: 1.0, pace: 'slow', pose: 'sit', emotion: 'shy', whisper: true }],
    ],
  },
];

function _scPick(arr, rng) {
  return arr[Math.floor(rng() * arr.length)];
}

function _scResolveRoles(world, preferredPair = null) {
  const rel = world.relation || { riftPair: [0, 1], mediatorIdx: 2 };
  const pair = Array.isArray(preferredPair) && preferredPair.length === 2
    ? preferredPair
    : (Array.isArray(rel.riftPair) && rel.riftPair.length === 2 ? rel.riftPair : [0, 1]);
  const a = world.residents[pair[0]] ? pair[0] : 0;
  const b = world.residents[pair[1]] ? pair[1] : 1;
  const m = [0, 1, 2].find((k) => k !== a && k !== b) ?? 2;
  return { a, b, m };
}

function _scFillText(template, world, roles) {
  return String(template || '')
    .replaceAll('{A}', world.residents[roles.a]?.name || '')
    .replaceAll('{B}', world.residents[roles.b]?.name || '')
    .replaceAll('{M}', world.residents[roles.m]?.name || '');
}

function _scMakeTurnFromBeat(roleKey, rawText, opts, world, roles) {
  const o = opts || {};
  if (roleKey === 's') {
    return {
      speakerIdx: -1,
      text: '……',
      pauseBefore: typeof o.pauseBefore === 'number' ? o.pauseBefore : 3.8,
      pace: 'slow',
      poseHint: 'sit',
      emotion: 'calm',
      whisper: true,
    };
  }
  const idx = roleKey === 'a' ? roles.a : roleKey === 'b' ? roles.b : roles.m;
  return {
    speakerIdx: idx,
    text: _scFillText(rawText, world, roles),
    pauseBefore: typeof o.pauseBefore === 'number' ? o.pauseBefore : 0.6,
    pace: o.pace || 'normal',
    poseHint: o.pose || 'sit',
    emotion: o.emotion || 'calm',
    whisper: Boolean(o.whisper),
  };
}

export function composeHandcraftedDrama(world, intent, recentDramaIds = []) {
  const recentSet = new Set(recentDramaIds || []);
  const ph = world.getTimePhase();
  const rel = world.relation || { stage: 'calm', tension: 0.1, riftPair: [0, 1] };
  const roles = _scResolveRoles(world);
  const clashAxis = world.residents[roles.a]?.valueAxisKey || '';

  let pool = MINI_DRAMAS.filter((d) => d.intent === intent);
  let picked = null;
  if (intent === 'friction') {
    const axisMatch = pool.filter((d) => d.axisKey === clashAxis);
    const freshAxis = axisMatch.filter((d) => !recentSet.has(d.id));
    const freshAny = pool.filter((d) => !recentSet.has(d.id));
    if (freshAxis.length > 0) pool = freshAxis;
    else if (freshAny.length > 0) pool = freshAny;
    else if (axisMatch.length > 0) pool = axisMatch;
  } else if (intent === 'offering_weather') {
    const wMatch = pool.filter((d) => d.weather === world.weather);
    if (wMatch.length > 0) {
      const thaw = wMatch.filter((d) => d.riftOnly);
      pool = (rel.tension >= 0.25 && thaw.length > 0) ? thaw : wMatch.filter((d) => !d.riftOnly);
    } else {
      return null;
    }
  } else if (intent === 'offering_tea') {
    const thaw = pool.filter((d) => d.riftOnly);
    pool = (rel.tension >= 0.25 && thaw.length > 0) ? thaw : pool.filter((d) => !d.riftOnly);
  } else if (intent === 'slice') {
    const envMatch = pool.filter((d) => {
      if (d.season && d.season !== world.season) return false;
      if (d.phase === 'night' && ph.night < 0.5) return false;
      if (d.phase === 'dusk' && ph.twilight < 0.4) return false;
      return true;
    });
    if (envMatch.length > 0) pool = envMatch;
  }

  if (pool.length === 0) return null;
  const fresh = pool.filter((d) => !recentSet.has(d.id));
  picked = _scPick(fresh.length > 0 ? fresh : pool, world.rng);

  // For pole-specific clash dramas, ensure 'a' maps to pole a and 'b' maps to pole b
  let effectiveRoles = roles;
  if (picked.axisKey && world.residents[roles.a]?.valuePole === 'b' && world.residents[roles.b]?.valuePole === 'a') {
    effectiveRoles = { a: roles.b, b: roles.a, m: roles.m };
  }

  const turns = picked.beats.map(([rk, txt, opt]) => _scMakeTurnFromBeat(rk, txt, opt, world, effectiveRoles));
  const note = picked.note ? _scFillText(picked.note, world, effectiveRoles) : '';

  return {
    source: 'offline-drama',
    dramaId: picked.id,
    topic: picked.unresolvedTopic || intent,
    eventId: picked.eventId ?? EVENT_IDS.warm_agreement,
    turns,
    relationUpdate: {
      tensionDelta: Number(picked.tensionDelta || 0),
      note,
      pair: [effectiveRoles.a, effectiveRoles.b],
      unresolvedThread: picked.unresolvedTopic ? {
        topic: picked.unresolvedTopic,
        angle: `さっきの「${picked.unresolvedTopic}」の話`,
        speakerIdx: effectiveRoles.a,
        tag: picked.axisKey || 'daily',
      } : null,
    },
  };
}

const _SC_NEWS_REACTIONS = {
  creature: [
    ['b', 'え、それってこのあたりでも見かけるやつ？', { pauseBefore: 0.5, pace: 'quick', pose: 'lookup', emotion: 'curious' }],
    ['m', '……さあね。むかし庭のすみで似たの見かけた気はする', { pauseBefore: 0.9, pace: 'slow', pose: 'sit', emotion: 'calm' }],
    ['a', 'あー、思い出した。きのうの夕方も声がしてた気がする', { pauseBefore: 0.7, pace: 'normal', pose: 'lookup', emotion: 'warm' }],
  ],
  food: [
    ['b', 'いいなあ……聞いてたら急にそれ食べたくなってきた', { pauseBefore: 0.4, pace: 'quick', pose: 'sit', emotion: 'curious' }],
    ['a', 'あ、でも台所の棚、今日はなにも入ってなかったっけ', { pauseBefore: 0.7, pace: 'normal', pose: 'sit', emotion: 'calm' }],
    ['m', '……みそしるならすぐ作れるよ', { pauseBefore: 0.9, pace: 'slow', pose: 'sip', emotion: 'warm' }],
    ['b', 'いや、話が急に現実にもどってきたな', { pauseBefore: 0.5, pace: 'quick', pose: 'sit', emotion: 'smile' }],
  ],
  living: [
    ['b', 'そういうの、ちゃんと手入れしてる人えらいよね', { pauseBefore: 0.5, pace: 'normal', pose: 'sit', emotion: 'calm' }],
    ['a', 'うわ、耳がいたい。うちのはまだ押し入れのおくだ', { pauseBefore: 0.6, pace: 'quick', pose: 'sit', emotion: 'shy' }],
    ['m', 'まあ、使う気になったときに出せばいいんじゃない', { pauseBefore: 0.8, pace: 'slow', pose: 'idle', emotion: 'warm' }],
  ],
  art: [
    ['b', 'いいなあ、たまにはそういう空気も浴びに行きたいな', { pauseBefore: 0.6, pace: 'normal', pose: 'lookup', emotion: 'curious' }],
    ['m', '……ぼく、前いったとき途中で眠くなっちゃったんだよな', { pauseBefore: 1.0, pace: 'slow', pose: 'sit', emotion: 'shy' }],
    ['a', 'あはは、ほんと正直だなあ', { pauseBefore: 0.5, pace: 'quick', pose: 'sit', emotion: 'smile' }],
  ],
  science: [
    ['b', 'へえー……なんだか話がおっきくてピンとこないね', { pauseBefore: 0.6, pace: 'normal', pose: 'lookup', emotion: 'curious' }],
    ['m', '空のこととか遠くのこと、聞くとちょっとだけ眠くなる', { pauseBefore: 0.9, pace: 'slow', pose: 'lookup', emotion: 'calm' }],
    ['a', '……あ、でも今夜おそく晴れたら少し見てみるかも', { pauseBefore: 0.8, pace: 'slow', pose: 'lookup', emotion: 'warm' }],
  ],
  sky: [
    ['b', 'あ、たしかにさっきの風、ちょっと変わってた気がする', { pauseBefore: 0.5, pace: 'normal', pose: 'lookup', emotion: 'calm' }],
    ['s', '……', { pauseBefore: 2.3, pace: 'slow', whisper: true }],
    ['m', 'むこうの空、うっすら色がちがうね', { pauseBefore: 0.9, pace: 'slow', pose: 'lookup', emotion: 'calm', whisper: true }],
  ],
  town: [
    ['b', 'いいなあ、にぎやかなところ。たまには歩きたいな', { pauseBefore: 0.5, pace: 'quick', pose: 'idle', emotion: 'curious' }],
    ['a', '人おおいと疲れちゃうから、話だけ聞いてるのがちょうどいい', { pauseBefore: 0.7, pace: 'normal', pose: 'sit', emotion: 'calm' }],
    ['m', '……あ、でも駅前のにおいはちょっと好きだよ', { pauseBefore: 0.9, pace: 'slow', pose: 'lookup', emotion: 'warm' }],
  ],
  daily: [
    ['b', 'ふうん。なんだろそれ、ちょっと気になる響きだね', { pauseBefore: 0.5, pace: 'normal', pose: 'idle', emotion: 'curious' }],
    ['a', 'さあ、それ以上は聞こえなかった。風で途切れちゃって', { pauseBefore: 0.7, pace: 'normal', pose: 'sit', emotion: 'calm' }],
    ['m', '……いいんじゃない、分からないまま置いとくのも', { pauseBefore: 1.0, pace: 'slow', pose: 'sip', emotion: 'calm' }],
  ],
};

const _SC_SOLO_LINES = [
  ['……あー、このかぜ、ちょうどいいな', '……べつに、何も考えてないけど'],
  ['……むこうの船、さっきからずっとおなじ場所だ', 'とまってるのかな……'],
  ['……お茶、もうちょっと濃くてもよかったかも', '……まあ、いっか'],
  ['……おふとん干したいような、このままでもいいような'],
  ['……今日はなんだか、人の声がとおく聞こえる'],
];

const _SC_DUO_STARTERS = [
  {
    eventId: EVENT_IDS.gentle_tease,
    beats: [
      ['a', 'ねえ、さっきからずーっと海見てない？', { pauseBefore: 0.4, pace: 'quick', pose: 'idle', emotion: 'curious' }],
      ['b', 'べつに。ぼーっとしてただけだよ', { pauseBefore: 0.6, pace: 'normal', pose: 'lookup', emotion: 'shy' }],
      ['a', 'なにかいいこと思いだしてたんでしょ', { pauseBefore: 0.5, pace: 'quick', pose: 'sit', emotion: 'smile' }],
      ['b', 'ちがうって。晩ごはんのこと考えてただけ', { pauseBefore: 0.7, pace: 'normal', pose: 'sit', emotion: 'smile' }],
      ['m', '……あ、だったらお汁にわかめ入れてほしい', { pauseBefore: 1.1, pace: 'slow', pose: 'idle', emotion: 'warm' }],
    ],
  },
  {
    eventId: EVENT_IDS.warm_agreement,
    beats: [
      ['a', 'あのさ、まえに話したの、なんだっけ', { pauseBefore: 0.5, pace: 'normal', pose: 'sit', emotion: 'curious' }],
      ['b', 'え、どれ？ いつも急にそこだけ聞くよね', { pauseBefore: 0.4, pace: 'quick', pose: 'sit', emotion: 'smile' }],
      ['a', 'ほら、むこうの道の角にあったやつ……', { pauseBefore: 0.7, pace: 'slow', pose: 'lookup', emotion: 'curious' }],
      ['b', 'あー、あれか。いや、わたしにも出てこないや', { pauseBefore: 0.7, pace: 'normal', pose: 'sit', emotion: 'smile' }],
      ['m', '……そのへんにある赤いポストのことじゃない？', { pauseBefore: 1.0, pace: 'slow', pose: 'sip', emotion: 'calm' }],
    ],
  },
  {
    eventId: EVENT_IDS.sea_breeze,
    beats: [
      ['a', '今日、ちょっとだけ湿っぽくない？', { pauseBefore: 0.5, pace: 'normal', pose: 'idle', emotion: 'calm' }],
      ['b', 'そう？ さっきよりはサラッとしてる気がするけど', { pauseBefore: 0.5, pace: 'quick', pose: 'lookup', emotion: 'curious' }],
      ['a', 'うそ、かみのけくるってなってきたもん', { pauseBefore: 0.5, pace: 'quick', pose: 'sit', emotion: 'uneasy' }],
      ['b', 'ああ、それは確かに……雨まえのにおいだね', { pauseBefore: 0.8, pace: 'slow', pose: 'lookup', emotion: 'calm' }],
      ['m', '……じゃあ、窓あんまりあけっぱなしにしないでおこ', { pauseBefore: 1.0, pace: 'slow', pose: 'sit', emotion: 'calm' }],
    ],
  },
];

export function composeBeatChainScene(world, kind, payload = {}) {
  const rng = world.rng;
  const order = [0, 1, 2];
  for (let i = order.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [order[i], order[j]] = [order[j], order[i]];
  }
  const roles = { a: order[0], b: order[1], m: order[2] };

  if (kind === 'solo_monologue') {
    const lines = _scPick(_SC_SOLO_LINES, rng);
    const turns = lines.map((txt, i) => ({
      speakerIdx: roles.a,
      text: txt,
      pauseBefore: i === 0 ? 1.1 : 1.8,
      pace: 'slow',
      poseHint: i === 0 ? 'lookup' : 'sit',
      emotion: 'calm',
      whisper: true,
    }));
    return {
      source: 'offline-solo',
      dramaId: '',
      topic: 'ひとりごと',
      eventId: EVENT_IDS.quiet_silence,
      turns,
      relationUpdate: null,
    };
  }

  if (kind === 'news_derail' && payload.topicObj && payload.topicObj.word) {
    const tObj = payload.topicObj;
    const tag = tObj.tag || 'daily';
    const sea = SEASON_NAMES[world.season] || '春';
    // STRICT RULE: topicObj.word appears ONLY in Turn 0
    const openerText = tObj.angle
      ? tObj.angle
      : `さっきの風便りで「${tObj.word}」って言葉を聞いたよ`;
    const reactionBeats = _SC_NEWS_REACTIONS[tag] || _SC_NEWS_REACTIONS.daily;
    const turns = [
      {
        speakerIdx: roles.a,
        text: openerText,
        pauseBefore: 0.4,
        pace: 'normal',
        poseHint: 'idle',
        emotion: 'curious',
        whisper: false,
      },
      ...reactionBeats.map(([rk, txt, opt]) => _scMakeTurnFromBeat(rk, txt, opt, world, roles)),
    ];
    // Safety net: ensure Turn 1+ never accidentally contains tObj.word
    for (let i = 1; i < turns.length; i++) {
      if (turns[i].speakerIdx >= 0 && tObj.word && turns[i].text.includes(tObj.word)) {
        turns[i].text = turns[i].text.split(tObj.word).join('その話');
      }
    }
    world.pushMemory('news', `「${tObj.word}」の話をした`);
    return {
      source: 'offline-beat',
      dramaId: '',
      topic: tObj.word,
      eventId: EVENT_IDS.news_spark,
      turns,
      relationUpdate: {
        tensionDelta: 0,
        note: `${world.residents[roles.a].name}の拾った話から、${sea}の雑談へとそれた`,
        unresolvedThread: rng() < 0.25 ? {
          topic: tObj.word,
          angle: `さっき途中でそれた「${tObj.word}」の話`,
          speakerIdx: roles.a,
          tag,
        } : null,
      },
    };
  }

  if (kind === 'thread_callback' && payload.thread && payload.thread.topic) {
    const th = payload.thread;
    const opener = Number.isInteger(th.speakerIdx) ? th.speakerIdx : roles.a;
    const others = [0, 1, 2].filter((k) => k !== opener);
    const tRoles = { a: opener, b: others[0], m: others[1] };
    return {
      source: 'offline-callback',
      dramaId: '',
      topic: th.topic,
      eventId: EVENT_IDS.quiet_silence,
      turns: [
        { speakerIdx: tRoles.a, text: `あ……さっき言いかけた「${th.topic}」のことだけど`, pauseBefore: 0.7, pace: 'slow', poseHint: 'sit', emotion: 'shy', whisper: false },
        { speakerIdx: tRoles.b, text: 'ん？ まだ覚えてたんだ', pauseBefore: 0.6, pace: 'normal', poseHint: 'idle', emotion: 'curious', whisper: false },
        { speakerIdx: -1, text: '……', pauseBefore: 2.3, pace: 'slow', poseHint: 'sit', emotion: 'calm', whisper: true },
        { speakerIdx: tRoles.a, text: 'べつに結論はないんだけど、ちょっと気になって', pauseBefore: 0.8, pace: 'slow', poseHint: 'lookup', emotion: 'calm', whisper: false },
        { speakerIdx: tRoles.m, text: '……まあ、すぐ答えでない話のほうが長く残るよね', pauseBefore: 1.0, pace: 'slow', poseHint: 'sip', emotion: 'warm', whisper: true },
      ],
      relationUpdate: {
        tensionDelta: -0.06,
        note: `言い残していた「${th.topic}」の話を少しだけ拾いなおした`,
        unresolvedThread: null,
      },
    };
  }

  // Default: duo_plus_late_join
  const pack = _scPick(_SC_DUO_STARTERS, rng);
  return {
    source: 'offline-beat',
    dramaId: '',
    topic: '',
    eventId: pack.eventId,
    turns: pack.beats.map(([rk, txt, opt]) => _scMakeTurnFromBeat(rk, txt, opt, world, roles)),
    relationUpdate: null,
  };
}

export function composeOfflineRichScene(world, trigger = { kind: 'atmosphere' }, topicObj = null, recentDramaIds = []) {
  const kind = trigger.kind || 'atmosphere';
  const rel = world.relation || { stage: 'calm', tension: 0.1, riftPair: [0, 1] };
  const roles = _scResolveRoles(world);

  // Quiet single-line sleep mumble
  if (kind === 'sleep_mumble') {
    const idx = Math.floor(world.rng() * 3);
    const txt = trigger.hint === '風鈴'
      ? '……ん……ふうりん……かな……'
      : _scPick(['……すぅ……', '……ん……なみの、おと……', '……ふぁ……あったかい……'], world.rng);
    return {
      source: 'offline-sleep',
      dramaId: '',
      topic: trigger.hint || '寝言',
      eventId: EVENT_IDS.quiet_silence,
      turns: [{ speakerIdx: idx, text: txt, pauseBefore: 0.8, pace: 'slow', poseHint: 'sleep', emotion: 'calm', whisper: true }],
      relationUpdate: null,
    };
  }

  // Offering memo (natural & unforced)
  if (kind === 'offering_memo' && trigger.memo) {
    const memo = String(trigger.memo).trim();
    world.memoRead = true;
    return {
      source: 'offline-offering',
      dramaId: '',
      topic: memo,
      eventId: EVENT_IDS.memo_read,
      turns: [
        { speakerIdx: roles.a, text: `あ、机にメモおいてある。「${memo}」だって`, pauseBefore: 0.4, pace: 'normal', poseHint: 'sit', emotion: 'curious', whisper: false },
        { speakerIdx: roles.b, text: 'へえ、だれが置いてったんだろうね', pauseBefore: 0.6, pace: 'normal', poseHint: 'sit', emotion: 'warm', whisper: false },
        { speakerIdx: -1, text: '……', pauseBefore: 2.1, pace: 'slow', poseHint: 'sit', emotion: 'calm', whisper: true },
        { speakerIdx: roles.m, text: '……なんだろ、ちょっと嬉しいひとことかも', pauseBefore: 0.9, pace: 'slow', poseHint: 'lookup', emotion: 'smile', whisper: true },
      ],
      relationUpdate: {
        tensionDelta: -0.10,
        note: `机のメモ「${memo}」をみんなで眺めた`,
        unresolvedThread: null,
      },
    };
  }

  // Memory callback
  if (kind === 'memory_callback' && world.memories.length > 0) {
    const mem = world.memories[Math.floor(world.rng() * Math.min(4, world.memories.length))];
    return {
      source: 'offline-memory',
      dramaId: '',
      topic: mem.label,
      eventId: EVENT_IDS.quiet_silence,
      turns: [
        { speakerIdx: roles.a, text: `そういえば前に、${mem.label}ってあったよね`, pauseBefore: 0.7, pace: 'slow', poseHint: 'sit', emotion: 'calm', whisper: false },
        { speakerIdx: roles.b, text: 'んー……たしか前の、そんな日あったかも', pauseBefore: 0.8, pace: 'slow', poseHint: 'lookup', emotion: 'warm', whisper: false },
        { speakerIdx: roles.m, text: 'ここではそういう小さいことだけ、よく残る', pauseBefore: 0.9, pace: 'slow', poseHint: 'sit', emotion: 'calm', whisper: true },
      ],
      relationUpdate: null,
    };
  }

  // Direct offering / diurnal / relation-stage dramas
  if (['offering_tea', 'offering_chime', 'offering_weather', 'goodnight', 'morning_wake', 'friction', 'rift', 'mending'].includes(kind)) {
    const drama = composeHandcraftedDrama(world, kind, recentDramaIds);
    if (drama) return drama;
  }

  if (kind === 'daily_word' && topicObj && topicObj.word) {
    return composeBeatChainScene(world, 'news_derail', { topicObj });
  }

  if (kind === 'thread_callback' && trigger.thread) {
    return composeBeatChainScene(world, 'thread_callback', { thread: trigger.thread });
  }

  if (kind === 'solo_monologue') {
    return composeBeatChainScene(world, 'solo_monologue');
  }

  if (kind === 'duo_plus_late_join') {
    return composeBeatChainScene(world, 'duo_plus_late_join');
  }

  // Fallback for ordinary weather change (non-rain, non-dusk) or 'atmosphere'/'slice'
  if (kind === 'offering_weather') {
    const wx = WEATHER_NAMES[world.weather] || '晴れ';
    return {
      source: 'offline-offering',
      dramaId: '',
      topic: wx,
      eventId: EVENT_IDS.sea_breeze,
      turns: [
        { speakerIdx: roles.a, text: `あ、空が${wx}になってきた`, pauseBefore: 0.5, pace: 'normal', poseHint: 'lookup', emotion: 'curious', whisper: false },
        { speakerIdx: roles.b, text: '風の匂いもちょっと入れ替わった気がする', pauseBefore: 0.6, pace: 'normal', poseHint: 'idle', emotion: 'warm', whisper: false },
        { speakerIdx: roles.m, text: '……まあ、こういうのんびりした変わり方もいいね', pauseBefore: 0.9, pace: 'slow', poseHint: 'sit', emotion: 'calm', whisper: false },
      ],
      relationUpdate: null,
    };
  }

  if (rel.stage === 'mending') {
    const mDrama = composeHandcraftedDrama(world, 'mending', recentDramaIds);
    if (mDrama) return mDrama;
  }

  return composeHandcraftedDrama(world, 'slice', recentDramaIds) || composeBeatChainScene(world, 'duo_plus_late_join');
}
