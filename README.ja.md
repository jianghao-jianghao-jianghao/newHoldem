<p align="center">
  <a href="#プロモーション映像">
    <img src="docs/media/banner-poster.jpg" alt="Velvet Hold'em" width="100%" />
  </a>
</p>

<div align="center">

<p>
  <a href="README.md">简体中文</a> &nbsp;|&nbsp; <a href="README.en.md">English</a> &nbsp;|&nbsp; <strong>日本語</strong> &nbsp;|&nbsp; <a href="README.zh-TW.md">繁體中文</a>
</p>

<h3>プライベートなポーカークラブの落ち着いた質感を、ブラウザーに</h3>

<p>
  <a href="#プロモーション映像">プロモーション映像</a> &nbsp;&nbsp;·&nbsp;&nbsp;
  <a href="#ゲームの流れ">ゲームの流れ</a> &nbsp;&nbsp;·&nbsp;&nbsp;
  <a href="#主な特徴">主な特徴</a> &nbsp;&nbsp;·&nbsp;&nbsp;
  <a href="#戦略と学習の考え方">戦略と学習</a> &nbsp;&nbsp;·&nbsp;&nbsp;
  <a href="#クイックスタート">クイックスタート</a> &nbsp;&nbsp;·&nbsp;&nbsp;
  <a href="#コンプライアンス">コンプライアンス</a>
</p>

<p>
  <img src="https://img.shields.io/badge/3D_Salon-WebGL_%2B_2D_Fallback-D4A853?style=flat-square&labelColor=0B0E10" alt="3D Salon" />
  <img src="https://img.shields.io/badge/Poker_AI-GTO_%2B_Safe_Exploit-1E6B4B?style=flat-square&labelColor=0B0E10" alt="GTO + Safe Exploit" />
  <img src="https://img.shields.io/badge/Runtime-CPU_Only_(No_GPU)-2A332E?style=flat-square&labelColor=0B0E10" alt="CPU Only" />
  <img src="https://img.shields.io/badge/Docker-One_Click_Deploy-2496ED?style=flat-square&labelColor=0B0E10" alt="Docker Ready" />
  <img src="https://img.shields.io/badge/License-PolyForm_Noncommercial_1.0.0-2A332E?style=flat-square&labelColor=0B0E10" alt="PolyForm Noncommercial 1.0.0" />
</p>

<br />

<p>
  友人や家族との対戦やポーカーのスキル向上を目的とした、リアルタイム 3D マルチプレイヤーのノーリミット・テキサスホールデム。<br />
  派手なポップアップも、曖昧に簡略化されたルールもありません。「<strong>すぐに着席、長時間でも目に優しく、プレイ後には学びがある</strong>」を軸に、細部まで磨き上げています。
</p>

</div>

<br />

## プロモーション映像

<p align="center">
  <img src="docs/media/promo.webp" alt="Velvet Hold'em 約1分間の実機プロモーション映像（Three.js 3D 描画と実際の対戦）" width="100%" />
  <br />
  <sub>
    65 秒の実機プロモーション映像（フルカラーのアニメーション WebP） · ジャズ BGM とチップの効果音を含む 1080p 版はこちら：
    <a href="https://github.com/jianghao-jianghao-jianghao/newHoldem/raw/main/docs/media/promo.mp4"><strong>オリジナル映像のダウンロード / 再生（MP4）</strong></a>
  </sub>
</p>

<br />

<table>
  <tr>
    <td width="25%" valign="top">
      <strong>落ち着いた 3D クラブの質感</strong><br />
      <sub>落ち着いた緑のフェルト、ウォールナットの縁、立体的なチップの山と2つの視点。モバイル端末や 3D 非対応環境では自動で 2D に切り替わります。</sub>
    </td>
    <td width="25%" valign="top">
      <strong>厳密なルールと適応型の練習用ボット</strong><br />
      <sub>WSOP / TDA の複数サイドポットとショートオールインのルールに対応。ボットは GTO を基準に、卓上の観測データに応じて対抗戦略を動的に調整します。</sub>
    </td>
    <td width="25%" valign="top">
      <strong>ハンドレビューとプレイスタイル分析</strong><br />
      <sub>13×13 の戦略マトリクス、ストリート別 EV 損失評価、相手のリークに対するエクスプロイトのシミュレーション、6 軸のレーダーチャートでプレイしながら学べます。</sub>
    </td>
    <td width="25%" valign="top">
      <strong>手軽に開始 · CPU のみで稼働</strong><br />
      <sub>ゲストはログイン不要で卓を作成。メール認証コードで成績や実績を端末間で同期できます。通常の PC や小規模サーバーで手軽に起動でき、GPU は不要です。</sub>
    </td>
  </tr>
</table>

<p align="center">
  <img src="docs/media/hero-table.jpg" alt="Velvet Hold'em 3D ベルベットテーブルのメイン画面" width="100%" />
  <br />
  <sub>デスクトップ向け 3D フェルトテーブル · モバイルや低スペック環境では自動で 2D に切り替え</sub>
</p>

<p align="center"><img src="docs/media/divider.svg" alt="" width="76%" /></p>

## ゲームの流れ

ロビーからの着席、視点切り替え、オールインからショーダウン、チャットやハンドレビューまで、6 本の実機 GIF で一連の流れを紹介します。

<table>
  <tr>
    <td width="33.3%" align="center" valign="top">
      <img src="docs/media/flow-join.gif" alt="ロビーから着席" width="100%" /><br />
      <strong>01 · ロビーから着席</strong><br />
      <sub>3D ロビーで稼働中の卓を探し、ログイン不要ですぐに参加</sub>
    </td>
    <td width="33.3%" align="center" valign="top">
      <img src="docs/media/flow-camera.gif" alt="2つの視点を切り替え" width="100%" /><br />
      <strong>02 · 視点の切り替え</strong><br />
      <sub>定番の45°視点と90°の真上からの俯瞰を滑らかに切り替え</sub>
    </td>
    <td width="33.3%" align="center" valign="top">
      <img src="docs/media/flow-allin.gif" alt="オールインとポット獲得エフェクト" width="100%" /><br />
      <strong>03 · オールインの演出</strong><br />
      <sub>光の刃、衝撃波、飛び散るチップや実績解除の演出</sub>
    </td>
  </tr>
  <tr>
    <td width="33.3%" align="center" valign="top">
      <img src="docs/media/flow-showdown.gif" alt="オールイン後のショーダウン" width="100%" /><br />
      <strong>04 · ショーダウンとサイドポット</strong><br />
      <sub>全員がオールインすると自動で残りのカードを配り、複数のサイドポットを精算</sub>
    </td>
    <td width="33.3%" align="center" valign="top">
      <img src="docs/media/flow-chat.gif" alt="テーブルチャット" width="100%" /><br />
      <strong>05 · サロンチャット</strong><br />
      <sub>絵文字と定型文を一体化。AI ボットも自然に応答</sub>
    </td>
    <td width="33.3%" align="center" valign="top">
      <img src="docs/media/flow-analytics.gif" alt="対戦記録とハンドレビュー" width="100%" /><br />
      <strong>06 · 対戦記録とレビュー</strong><br />
      <sub>戦略マトリクス、リークのシミュレーション、ハンドリプレイ</sub>
    </td>
  </tr>
</table>

<p align="center"><img src="docs/media/divider.svg" alt="" width="76%" /></p>

## 主な特徴

<table>
  <tr>
    <td width="58%" align="center" valign="middle">
      <img src="docs/media/allin-burst.jpg" alt="ALL-IN 時の光の刃と飛び散るチップ" width="100%" />
    </td>
    <td width="42%" valign="middle">
      <h4>落ち着いたテーブルの質感 × 迫力のある映像と物理効果音</h4>
      <p>彩度を抑えたエメラルドグリーンのフェルト、ウォールナットの縁、真鍮の装飾。視認性の高いオリジナルの双頭 <code>J / Q / K</code> 絵札と <code>D / SB / BB</code> マーカーは長時間のプレイでも見やすい設計です。</p>
      <p>オールインやポット獲得時には、アバターの上に動く光の刃、二重の衝撃波、立体的なチップの噴水が出現します。ベットごとにチップの額面に応じた衝突音をリアルタイムで合成し、<kbd>M</kbd> キーで効果音と軽やかなジャズ BGM をミュートできます。</p>
    </td>
  </tr>
  <tr>
    <td width="42%" valign="middle">
      <h4>厳密なポーカールール × 学習用レビューワークベンチ</h4>
      <p>2～10 人卓、複数人のオールインによる段階別サイドポット、コールされなかった超過ベットの返却、ハンド途中の離席時のデッドマネー保持、ショートオールインによるレイズ再開制限（Rule 47）、ハンド間のチップ追加やリバイに対応しています。</p>
      <p>プレイ後はレビューワークベンチで各ストリートの判断と期待値損益を確認し、<strong>13×13 のハンド戦略マトリクス</strong> で均衡頻度を比較し、<strong>Node-Lock</strong> で相手のさまざまなリークへの調整をシミュレーションできます。感覚的な判断を検証可能な直感へと育てます。</p>
    </td>
    <td width="58%" align="center" valign="middle">
      <img src="docs/media/showdown.jpg" alt="ショーダウンとランク別の動的な光輪" width="100%" />
    </td>
  </tr>
  <tr>
    <td width="58%" align="center" valign="middle">
      <img src="docs/media/profile-achievements.jpg" alt="30 種類の実績バッジの一覧" width="100%" />
    </td>
    <td width="42%" valign="middle">
      <h4>30 種類の実績バッジ × プレイスタイルレーダー × ゲスト参加</h4>
      <p>ログインなしでプライベートルームの作成やボットとの練習ができます。端末間で成績を保存したいときは、右上から<strong>メール認証コード</strong>でログインするとプロフィールが同期され、ゲスト時に解除した実績も自動的に統合されます。</p>
      <p>プロフィールには実際のハンドから集計した<strong>6 軸のプレイスタイルレーダー</strong>（参加率、プリフロップの積極性、ポストフロップの攻撃性、継続的なプレッシャー、ショーダウン勝率、判断の規律）と改善提案を表示。実績ギャラリーにはポーカーならではの <strong>30 種類</strong> のバッジや遊び心があり、アバターの縁の光輪はブロンズからダイヤモンドまでのランクに応じて変化します。</p>
    </td>
  </tr>
</table>

<br />

<p align="center">
  <img src="docs/media/analytics-panels.jpg" alt="対戦記録とレビューパネル" width="100%" />
  <br />
  <sub>対戦記録とレビュー · 卓内ランキング · チップの推移 · ストリート別ポット · 6 軸レーダーと対戦相手の観察 · 13×13 戦略マトリクスとエクスプロイトのシミュレーション</sub>
</p>

<table>
  <tr>
    <td width="50%" align="center">
      <img src="docs/media/topdown.jpg" alt="真上からの俯瞰視点" width="100%" /><br />
      <sub>真上からの俯瞰 · 立体的なチップの山とブラインドマーカー</sub>
    </td>
    <td width="50%" align="center">
      <img src="docs/media/card-showcase.png" alt="オリジナルの絵札ギャラリー" width="100%" /><br />
      <sub>オリジナルの双頭絵札と内蔵のハンドランキング早見表</sub>
    </td>
  </tr>
  <tr>
    <td width="50%" align="center">
      <img src="docs/media/chat.jpg" alt="テーブルチャット" width="100%" /><br />
      <sub>シンプルなサロンチャット · 絵文字と定型文を一体化</sub>
    </td>
    <td width="50%" align="center">
      <img src="docs/media/lobby.jpg" alt="3D ポーカーロビー" width="100%" /><br />
      <sub>3D ポーカーロビー · カスタムブラインドとルームコードによる招待</sub>
    </td>
  </tr>
</table>

<details>
<summary>その他の実機スクリーンショット（ポット獲得・実績通知、クラブバッジとアバター設定）</summary>

<br />

<table>
  <tr>
    <td width="50%" align="center">
      <img src="docs/media/win-achievement.jpg" alt="ポット獲得の精算と実績解除通知" width="100%" /><br />
      <sub>ポット獲得時のフローティングテキストと右上の実績解除通知</sub>
    </td>
    <td width="50%" align="center">
      <img src="docs/media/profile-avatar.jpg" alt="アバター設定とクラブバッジ" width="100%" /><br />
      <sub>7 種類のクラブバッジとカスタムアバターのアップロード</sub>
    </td>
  </tr>
</table>

</details>

<p align="center"><img src="docs/media/divider.svg" alt="" width="76%" /></p>

## 戦略と学習の考え方

公開されているポーカープロジェクトの多くは、ランダムに行動する簡易ボットにとどまるか、オフラインソルバーと GPU に大きく依存します。Velvet Hold'em は、**均衡を基準にした判断、動的なエクスプロイト、レビューによる学習サイクル、軽量な実行環境** をひとつの卓に集約する設計です。

- **GTO の均衡を基準にする**：練習用ボットは 6-max / ヘッズアップのポジションを意識し、ショートスタックでのプッシュ／フォールド、レンジ／ナッツの優位性、ブロッカーの選択、幾何学的ベットサイズを考慮して、機械的なコールや無計画なオールインを避けます。
- **少ないサンプルでは慎重に、蓄積された証拠に応じて適応**：不完全情報ゲームの **Restricted Nash Response（制約付きナッシュ応答）** とベイズ事前分布による縮小推定を参考に、卓に加わった直後は相手の罠を避けるため均衡に近い戦略を採用します。観測ハンドが増えるにつれ、フォールド過多、コーリングステーション、過剰なブラフ、高頻度のコンティニュエーションベットなどの傾向を識別し、滑らかに対抗戦略へと移行します。
- **プレイするたびにフィードバック**：対戦中にハンドの証拠を自動的に蓄積し、プレイ後は 13×13 戦略ヒートマップ、EV 損失評価、6 軸のプレイスタイルレーダーで課題を可視化します。必要に応じて外部の大規模言語モデルによる中国語のコーチングコメントやテーブルでの会話を利用でき、API キーなしでもコア機能をオフラインで利用できます。
- **CPU を優先した軽量設計**：コアとなるゲーム理論の計算、レビュー用の求解処理、データの永続化は標準的な CPU 上でミリ秒単位で完了します。一般的な PC や小規模なクラウドサーバーでも動作し、GPU を前提としません。

<p align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="docs/media/architecture-dark.svg" />
    <source media="(prefers-color-scheme: light)" srcset="docs/media/architecture-light.svg" />
    <img src="docs/media/architecture-dark.svg" alt="Velvet Hold'em システムアーキテクチャ図" width="100%" />
  </picture>
  <br />
  <sub>
    開発者や AI エージェント向けの英語のアーキテクチャ文書、モジュール解説、開発規約は
    <a href="docs/ARCHITECTURE.md"><strong>Architecture Guide</strong></a> と
    <a href="docs/DEVELOPER_GUIDE.md"><strong>Developer Handbook</strong></a> を参照してください。
  </sub>
</p>

<p align="center"><img src="docs/media/divider.svg" alt="" width="76%" /></p>

## AI レビュー用のハンド履歴エクスポート

PC 版の「セッションレビュー」で、右上の「セッション JSON をエクスポート」または各ハンドの詳細にある「このハンドを JSON 出力」を選びます。ルームには直近 50 ハンドが保存されます。出力できるのは、自分が参加して終了し、レビュー一覧に残っているハンドです。

ブラウザ内でファイルを作成し、ニックネームとアカウント ID を座席番号に置き換えます。**自分のホールカードや収支、相手が公開したカードも含まれるため、共有前にご確認ください。**

JSON を AI に渡す際は、次のように依頼できます。

> 各判断の時点で私が知り得た情報だけを使い、ストリートごとに選択肢を比較してください。その後のボード、相手のショーダウン、最終結果は考慮しないでください。特に見直すべき判断を 3 つ選び、相手のレンジをどう想定したか説明してください。

### ローカル分析と任意の AI アドバイス

- **レビューの採点**　ボットとレビューは同じローカルソルバーを使います。対応するヘッズアップの局面では CFR+ で各アクションの EV を、マルチウェイではサンプリングでエクイティを推定します。計算対象外のベットサイズは正確度の集計から除きます。
- **対局中の AI アドバイス**　初期設定では無効です。[設定例](.env.example)に従い、サーバーでモデルと `AI_BOT_ENHANCEMENT=true` を設定して再起動します。ボットのホールカード、公開されたアクション、対戦相手の集計データをモデルに送信する場合があり、**利用料が発生することがあります**。タイムアウト時や提案が検証を通らなかった場合は、ローカル戦略を使います。
- **ローカルシミュレーション**　依存パッケージのインストール後に `npm run test:simulation` を実行します。既定では 3 種類のテーブルで各 1,000 ハンドをプレイし、外部モデルは呼び出しません。

[JSON の項目、ソルバーの仕組み、ボットの対戦テスト手順を見る](docs/hand-review/README.ja.md)

<p align="center"><img src="docs/media/divider.svg" alt="" width="76%" /></p>

## クイックスタート

<table>
  <tr>
    <td width="50%" valign="top">
      <strong>Docker Compose（推奨 · CPU のみ）</strong><br />
      <sub>ビルド、起動、ローカルデータの永続化をまとめて実行</sub>
      <pre lang="bash">git clone https://github.com/jianghao-jianghao-jianghao/newHoldem.git
cd newHoldem
cp .env.example .env
docker compose up -d --build</pre>
    </td>
    <td width="50%" valign="top">
      <strong>ローカルで直接実行（Node.js &gt;= 22.5）</strong><br />
      <sub>設定不要でマルチプレイヤー、練習用ボット、レビュー機能を起動</sub>
      <pre lang="bash">git clone https://github.com/jianghao-jianghao-jianghao/newHoldem.git
cd newHoldem
npm install
npm run dev</pre>
    </td>
  </tr>
</table>

起動後、ブラウザーで `http://localhost:3000` を開くと、すぐに着席したりプライベートルームを作成したりできます。

<br />

**ショートカットとジェスチャー**（チャット入力中やモーダル表示中は自動的に無効化）：

<p>
  <kbd>F</kbd> フォールド &nbsp;·&nbsp;
  <kbd>C</kbd> / <kbd>Space</kbd> チェックまたはコール &nbsp;·&nbsp;
  <kbd>R</kbd> ベット / レイズ &nbsp;·&nbsp;
  <kbd>N</kbd> / <kbd>Enter</kbd> 次のハンド &nbsp;·&nbsp;
  <kbd>T</kbd> チャット &nbsp;·&nbsp;
  <kbd>M</kbd> 効果音と BGM のミュート &nbsp;·&nbsp;
  <kbd>Esc</kbd> パネルを閉じる &nbsp;·&nbsp;
  <strong>アバターをクリック</strong> プロフィールと実績を確認 &nbsp;·&nbsp;
  <strong>相手をダブルクリック</strong> 軽い合図を送る
</p>

<details>
<summary>オプション設定（メール送信 / AI コーチ / 公開サーバーのリバースプロキシ）</summary>

<br />

初期状態では API キーを入力しなくても対戦、ルーム作成、レビューを利用できます。実際のメール認証や LLM コーチを有効にする場合は `.env.example` を `.env` にコピーし、必要な項目を設定してください。

- **実際のメール認証コード送信**：`SMTP_*`（QQ メールなど標準 SMTP に対応）または `RESEND_API_KEY` を設定します。
- **AI によるプレイスタイル分析 / コーチング / ボットチャット**：`DEEPSEEK_API_KEY` または `GEMINI_API_KEY` を設定します（いずれか一方でも両方でも可）。
- **公開 HTTPS / WSS デプロイ**：[deploy/nginx.conf.example](deploy/nginx.conf.example) を参照し、`.env` に `TRUST_PROXY=1` と十分な長さのランダムな `AUTH_SESSION_SECRET` を設定します。
- **Windows + WSL2 Docker の注意点**：`C:\Users\<ユーザー名>\.wslconfig` の `[wsl2]` に `vmIdleTimeout=-1` を追加すると、WSL2 のアイドル時の休止によるローカルポートの切断を防げます。

</details>

<p align="center"><img src="docs/media/divider.svg" alt="" width="76%" /></p>

## 謝辞

<p align="center"><sub>コードの提供、翻訳、不具合の報告、対戦 AI やハンドレビューの改善につながる実戦例の共有に感謝します。</sub></p>

<p align="center">
  <a href="https://github.com/JayHome137"><img src="https://avatars.githubusercontent.com/u/125954077?s=112&amp;v=4" width="56" height="56" alt="@JayHome137" title="@JayHome137" /></a>
  <a href="https://github.com/cwong1801"><img src="https://avatars.githubusercontent.com/u/360066855?s=112&amp;v=4" width="56" height="56" alt="@cwong1801" title="@cwong1801" /></a>
  <a href="https://github.com/reckless129"><img src="https://avatars.githubusercontent.com/u/92711907?s=112&amp;v=4" width="56" height="56" alt="@reckless129" title="@reckless129" /></a>
  <a href="https://github.com/Paul4884"><img src="https://avatars.githubusercontent.com/u/203624809?s=112&amp;v=4" width="56" height="56" alt="@Paul4884" title="@Paul4884" /></a>
  <a href="https://github.com/atxinsky"><img src="https://avatars.githubusercontent.com/u/31229843?s=112&amp;v=4" width="56" height="56" alt="@atxinsky" title="@atxinsky" /></a>
  <a href="https://github.com/Superpengdev"><img src="https://avatars.githubusercontent.com/u/365180812?s=112&amp;v=4" width="56" height="56" alt="@Superpengdev" title="@Superpengdev" /></a>
  <a href="https://github.com/snuffpic"><img src="https://avatars.githubusercontent.com/u/114716890?s=112&amp;v=4" width="56" height="56" alt="@snuffpic" title="@snuffpic" /></a>
  <a href="https://github.com/Drun1baby"><img src="https://avatars.githubusercontent.com/u/75228348?s=112&amp;v=4" width="56" height="56" alt="@Drun1baby" title="@Drun1baby" /></a>
</p>

<p align="center"><img src="docs/media/divider.svg" alt="" width="76%" /></p>

## コンプライアンス

本プロジェクトは [PolyForm Noncommercial License 1.0.0](LICENSE)（**非商用利用に限る**）のもと、ソフトウェア工学の学習、ゲーム理論の研究、友人や家族との無料の娯楽を目的として提供されています。すべてのチップとポイントは金銭的価値のない仮想の練習用数値であり、決済、入金、出金、レーキ（手数料の徴収）機能は一切含まれません。**営利目的の利用、賭博、その他の違法な利用は固く禁止**されており、違反するデプロイや利用の責任は行為者自身が負います。

条項の全文については [コンプライアンスおよび免責事項（DISCLAIMER.md）](DISCLAIMER.md) を参照してください。

<br />

<div align="center">
  <sub>Licensed under <a href="LICENSE">PolyForm Noncommercial 1.0.0</a> · <a href="DISCLAIMER.md">コンプライアンスと免責事項</a> · Velvet Hold'em</sub>
</div>
