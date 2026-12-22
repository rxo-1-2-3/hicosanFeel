# hicosanFeel

宜しく
レイアウトとデザイン

---

## 株式会社Feel コーポレートサイト

HTML と CSS（演出用に少しの JavaScript）だけでできた静的サイトです。`index.html` をブラウザで開くと見られます。

- ページ（17枚）
  - トップ `index.html`
  - 会社を知る `company.html` → 代表あいさつ `company-message.html` / 企業理念 `company-philosophy.html` / 会社情報 `company-profile.html`
  - 事業を知る `business.html` → 有価証券の保有および管理 `business-assets.html` / 文化・教育関連事業の運営 `business-culture.html` / 各種コンサルティング業務 `business-consult.html` / 事業に対する姿勢 `business-stance.html`
  - アクセス `access.html` → 所在地・地図 `access-map.html` / 最寄り駅 `access-station.html`
  - お問い合わせ `contact.html` → お電話・メール `contact-tel-mail.html` / 個人情報保護方針 `privacy.html`
  - 404 `404.html`
  - 親ページは子ページへの案内、子ページの下には同じ項目の他のページへのボタン
- レイアウト: excellent ブランチの採用サイトを「見せ方の見本」にしたオリジナル（コード・文章・画像・計測タグ・フォントは使っていない）
  - 角丸の枠で区切ったパネル、浮いた丸いヘッダー、全画面サイトマップ（Menu）
  - 大きな見出しを1字ずつ下から出す、英字のイタリックのサブタイトル、(1)(2)(3) の番号付きリスト
  - 「すべて読む」で開くあいさつ文、横に流れる文字、指した事業で絵が切り替わる枠、次のページへの案内、大きなお問い合わせ枠
  - 文字が上に入れ替わるボタン、マウスに付いてくる円
- 配色は2パターン
  - 紺と金（ルート直下の各ページ）
  - 名刺イメージ版（`natural/` 以下の各ページ）: 生成り地、こげ茶の明朝、金の縦線、斜めに切った葉とボケの写真。`css/theme-natural.css` を `style.css` の後に読み込むだけで切り替わる。写真は `images/photo-leaf.jpg`, `images/photo-bokeh.jpg`
  - 名刺イメージ版・静止版（`natural-static/` 以下の各ページ）: 名刺イメージ版と同じ見た目で、動き（ローディング、写真の拡大、カーソル演出、流れる文字、表示効果、文字アニメ）をすべて止めた版。`<html data-static>` を付けたページは `js/site.js`・`js/motion.js` が動きを出さず、`css/style.css` 末尾の規則でアニメーションと遷移を止める。
- 演出（`css/motion.css`, `js/motion.js`）
  - ローディング: ロゴの下の進み具合バーの上を小鳥が歩き、途中で2回立ち止まってつつき、足跡を残す。Loading... と ％ 表示
  - 背景: 紺と金の光がゆらぐアニメーションSVG（`images/hero-motion-1.svg`）
  - カーソル: マウスを動かすと小鳥の足跡が付く
  - スマホでは足跡とマウスの円を出さない。「動きを減らす」設定ではローディング・足跡・流れる文字を止め、背景も止まった絵にする
- 鳥の設定は `js/motion.js` の `var bird = { type: 'sparrow', size: 56, dur: 2.2, name: 32, pattern: 'pause' }`
  - type: sparrow（小鳥）/ owl（フクロウ）/ eagle（ワシ・タカ）/ crane（ツル）/ swallow（ツバメ）
  - size（px）、dur（歩く秒数）、name（ロゴの文字px）、pattern: walk / choko / pause / hop
- 背景の動き 6種（`images/hero-motion-1〜6.svg`: 光のゆらぎ、光の粒、光の帯、波紋、星空と流れ星、夜明け）、カーソル 6種（足跡、金の粒、羽根、波紋、金の線、星）。既定は `js/motion.js` の `cfg`（hero: '1', cursor: 'foot'）
- `<html data-demo>` にすると、右下に「演出の調整」ボタンが出て、案の切り替えと鳥の調整ができる（確認用）
- 共通の動きは `js/site.js`

### 仮置き・確認待ち
- 代表者名は伏字、郵便番号 190-0021
- 休業日に「年末年始」を追加、最寄り駅（西国立・立川）は徒歩分数なし
- 「金融商品の勧誘・販売や投資助言は行っていない」「有価証券の保有は自己資金」の記載
- 設立日・資本金は未記載
- 「反社会的勢力とは一切の関係を持たない」の記載（事業に対する姿勢）
