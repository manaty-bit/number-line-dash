# NUMBER WALK（旧 数直線ダッシュ）

MANATY LAB

中学1年「正の数・負の数」の加法・減法を、数直線上で位置と移動を確かめながら学ぶ教材です。画面と賞状は日本語・英語に対応します。

## 遊び方

- 導入（ステージ0）は 4 + 3 から。学習者が4の目盛りに点を置き、向きを選び、3目盛りだけ動かして、到着位置と式を照合します。正負4通りの加法、0、正と負を引く例の順に進みます。誤操作は置き直し・戻しでやり直せます。
- ステージ1は加法、2は減法、3は加減の混合、4は複合問題です。複数の移動があるときは、強調された項の到着点を順に確定します。0を加える・引くときは、その位置で決定します。
- 出発点はタップ・クリックで置けます。置いた点を指でつかんで動かすか、矢印ボタンで1目盛ずつ動かします。マウスの場合は目盛りのクリックでも動かせます。タッチが途中でキャンセルされたときはつかむ前に戻ります。数直線にフォーカスすると左右キーで1目盛ずつ移動できます。
- 学習ステージを10問完了すると銀賞状、すべての問で各移動を最初の判定で正解すると金賞状です。誤答した問も訂正してから進めます。全学習ステージで銀以上を取得すると、記録画面から卒業証明書を発行できます。
- 60秒チャレンジは式全体の終点を答えます。誤答で−5秒、3連続正解目から正解ごとに＋1秒です。正解数の自己ベストを端末に記録します。

## 授業で使う

「足す数の符号」と「引く数の符号」を見比べ、同じ数を足すときと引くときの移動の向きを説明します。例として、2＋(−3) と 2−(−3) を数直線で比較し、最後に紙で 2−(−3)＝2＋(+3)＝5 と書きます。導入ではステージ0を使い、続けてステージ1・2を各自のペースで進めます。操作を止める前に、出発点・方向・距離を言葉で説明してもらうと、終点だけでは見えない理解を確認できます。

## データと賞状

- 賞状の名前は任意です。ニックネームや無記名でも保存できます。名前は賞状の編集中にだけ画面内で保持され、入力内容の外部送信はありません。
- 端末のブラウザに、無記名の賞状履歴、練習の完了、ステージの最高成績・挑戦回数、チャレンジの自己ベストを保存します。共有端末では「この端末の記録を消去」を使ってください。保存済みPNGは端末のファイル管理で削除できます。
- 端末時刻と提出番号は提出物を見分けるための情報です。画像や端末時刻は変更できるため、真正性や不正防止は保証できません。

## Phase 4-Dの検証と再開

#2でSIMPLE／FUN、#3で出発点の選択と原点固定、#4でNUMBER WALKに改名してモバイルの数直線を拡大、#5で非零から始める案内をコンパクトにしました。今回の候補はその操作を引き継ぎ、向きの判断と距離の実行を分けています。

- `node tests/math.cjs` は操作とは独立に固定例と6,000の生成問題の各位置を検証。
- `python3 -m http.server 8771` で配信し、別のターミナルで `node tests/browser.cjs`。Playwright Chromiumが必要。375×667、390×844、844×390、768×1024、820×900、1024×768、1366×768、1920×1080の8画面でローカル検証済み。実機タッチと端末の保存画面は未検証。
- 既存の賞状やストレージを壊さないため、今回は共通演習・認定エンジンへ直接移行しません。導入は練習として再挑戦可。通常ステージの賞状は従来の移動判定を使い、達成画面では初回正解と移動の再挑戦正解を区別します。60秒チャレンジの得点・加減秒も現行どおりです。
- 将来の共通集計では、初期位置確認や途中の移動は同じ問題IDのイベントにし、全工程の初回自力正解だけをコンボに反映。ヒント閲覧ではコンボ維持、誤答でリセット、再挑戦による正解を別記録します。競技のタイマー・旧記録は別系統で維持し、旧賞状の条件・データは移行前後で照合します。
- 将来の認定案。指定された課題群について、初期位置・方向・距離の操作と、数直線なしの計算を別観点で評価。銀は必要な両観点をヒント・再挑戦可で達成し、金は指定した代表例（符号、原点越え、0、減法）を両観点で初回自力達成。課題数は単元・学級により設定。いずれも条件承認後に共通モジュール化を検討します。
- この作業の基点は `54362b3`。変更は専用ブランチ `phase4/number-walk-learning` のDraftレビュー対象で、公開は別途承認後です。ポータルの掲載順位・公開区分には影響しません。

## バージョン履歴

- 4.1.0。段階ごとの移動と訂正、0の問題、銀・金・卒業証明書、無記名の記録と削除を追加。
- v4 ステージ0を追加。
- v3 学校課題提出版。日英切替、ステージ賞状とPNG保存、60秒チャレンジを追加。

## 利用条件・著作権（日本語）

© 2026 MANATY LAB. All rights reserved.

本教材は、個人学習、家庭学習、学校・学習塾等での授業（有料の授業・講座を含む）に無料でご利用いただけます。

公開URLの共有、Google Classroom等へのリンク掲載、授業での画面投影、学習成果としての賞状の保存・提出、SNS・YouTube・ブログ等での教材紹介は自由に行えます。

第三者素材等を除き、著作権はMANATY LABの権利者に帰属します。第三者素材の個別の権利条件を尊重し、本条件は法令やGitHub利用規約に基づく権利を妨げません。

権利者の許可なく、ソースコードや改変版を再配布すること、教材そのものを販売すること、有料コンテンツとして再配信することは禁止します。

## Terms of use and copyright (English)

© 2026 MANATY LAB. All rights reserved.

This learning resource is free to use for individual study, home learning, and instruction at schools, tutoring centers, and similar educational settings, including paid lessons and courses.

You may share the public URL, post links in Google Classroom or similar services, project the resource during lessons, save or submit certificates as evidence of learning, and introduce the resource on social media, YouTube, blogs, and similar platforms.

Except for third-party materials and similar content, copyright belongs to the rights holder of MANATY LAB. Individual rights and conditions for third-party materials must be respected. These terms do not restrict rights granted by applicable law or the GitHub Terms of Service.

Without permission from the rights holder, redistribution of the source code or modified versions, sale of the resource itself, and redistribution as paid content are prohibited.

[共通利用条件 / Common terms](https://manaty-bit.github.io/math-app-portal/terms.html)

## Phase 5-A-6 候補

通常学習ステージは、出発点から最後の到着点までをPractice V1の1問として集計。出発点の誤決定と誤った到着点の確定は同じ問題内の誤答。ドラッグ、途中の正しい到着、取消、未選択は提出にしない。ヒントは考え方のみ。既存の賞状と競技は公開時点の条件を使用し、出発点の誤りや新しいヒントを追加の賞状条件にしない。

検証済み。固定例と生成6,000件、Chromium 8画面、タッチ取消、賞状PNGと旧履歴、60秒競技、Practice V1のヒント・再挑戦・2種類の正答率。再開コマンドは既存の `tests/math.cjs` と `tests/browser.cjs`。実機は未確認。
