# ENGAWA — 海辺の縁側 3人テラリウム

海辺の小さな縁側と庭で、毎回ランダムに生まれる **3人** が勝手に暮らし、勝手に語り合う HD-2D 水彩テラリウムです。

- **ライブビュー**: https://engawa-terrarium.kas33.workers.dev

## 特徴

- **海辺の縁側ジオラマ（Three.js r170 × 手描き風2D水彩スプライト）**
  - 障子戸の小屋・縁側デッキ・ガラス風鈴・丸テーブルと茶器・焚き火・ベンチ・花壇・コースティクスの海・入道雲の空を小さな入り江に凝縮。
  - 昼・夕暮れ・夜・通り雨・季節が静かに巡り、夜は障子と焚き火が暖かく灯ります。
  - ドーム法線の単一平面ビルボード水彩樹木で、どの角度からも継ぎ目のない柔らかい陰影を保ちます。
- **毎回ちがう3人 & 固定小数点履歴エンジン (`web/js/riverbed.js`)**
  - 新しい縁側を迎えるたび、年齢層・性別・気質（穏やか／好奇心／寡黙／世話焼き／夢想家／飄々）・見た目が異なる3人が誕生します。
  - 各住民が有限ホライズン（$H=64$）の固定小数点履歴状態 $S_W \in \mathbb{Z}^{6 \times 4}$、身体ノイズ（眠気・温もり・気分）、三者間の非言語距離（A↔B, B↔C, C↔A）を持ち、盛り上がりや沈黙、話題の蒸し返しが自然に生まれます。
- **日々のニュース抽出ワードの定期更新 (`worker/index.js` + `web/js/topics.js`)**
  - Cloudflare Worker の Cron Trigger（毎日 2 回）で日本語 RSS（空・自然／文化・芸術／食・街並み／トップ）を取得し、事件・事故・政治などの暗い見出しを除外した穏やかな話題ワードを KV（`ENGAWA_TOPICS_KV`）へ保存します。
  - クライアントは `/api/topics` を `localStorage` にキャッシュし、オフライン時は季節の言葉パックとあわせて会話を続けます。
- **ハイブリッド会話エンジン (`web/js/conversation.js`)**
  - API キー不要のオフライン会話が常時稼働します。
  - メニュー内の AI 設定（BYOK・Gemini API）を入力すると、1シーン（3〜5発話）をまとめて生成する台本なしの掛け合いへ自動昇格します（失敗時は即座にオフライン会話へフォールバック）。
- **そっとした差し入れ（4種）**
  - お茶を置く／風鈴を鳴らす／天気を変える／一言メモを置く。
- **Web Audio 環境音 (`web/js/audio.js`)**
  - 波音・風や雨・焚き火・虫の声・海鳥・ガラス風鈴・お茶を注ぐ音を外部音声ファイルなしで合成します（初期状態はミュート）。

## 構成

- `web/index.html`, `web/css/engawa.css`: コンテンツ優先のミニマルUI（左上カレンダー＆今日の風便り、下部の字幕ストリップ、右下4つのSVG丸ボタン）
- `web/js/riverbed.js`: 固定小数点履歴エンジン・ランダム3人生成・入り江地形高さ共有・行動／時間シミュレーション
- `web/js/topics.js`: 季節ワード・RSS見出しフィルタ＆ワード抽出・`localStorage` キャッシュ同期
- `web/js/conversation.js`: 3人掛け合いディレクター・日本語語尾接続ガード・子ども向け漢字置換・BYOK連携
- `web/js/sprites2d.js`: 5フレーム手描き水彩キャラクター＆樹木／草花／炎／煙／海鳥プロシージャル生成
- `web/js/renderer3d.js`: Three.js r170（MIT, `web/vendor/three.module.min.js`）HD-2Dレンダラー
- `web/js/audio.js`: プロシージャル Web Audio 環境音
- `web/js/storage.js`: `localStorage` 自動保存・留守中の時間経過＆おかえりメモ
- `worker/index.js`: アセット配信プロキシ・`/api/health`・`/api/topics`・`/api/topics/refresh`・`/api/scene`・`scheduled()` Cron 処理
- `scripts/test_engawa.mjs`, `scripts/test_worker.mjs`, `scripts/bundle_preview.py`: 自動テストと単体プレビュー生成

## テスト・検証コマンド

```bash
node --check worker/index.js
for f in web/js/*.js web/vendor/three.module.min.js; do node --check "$f" || exit 1; done
node scripts/test_engawa.mjs
node scripts/test_worker.mjs
python3 scripts/bundle_preview.py --check
```

## ライセンス

[MIT](./LICENSE)
