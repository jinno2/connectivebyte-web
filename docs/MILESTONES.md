# 実行用マイルストーン

長期の目的と到達段階は[全体計画](GOAL_LONG_TERM.md)、短期の順序と Plan ID は[ORDER.md](../ORDER.md)が正本。本書は MS-001〜MS-004 の実行状態、Work ID、受入条件の台帳。受入手順と判定は[評価](../EVAL.md)を参照する。

## 計画ノード

| Plan ID | 計画ノード | Work ID |
| --- | --- | --- |
| PLAN-CBW-MS-001 | [MS-001 基本体験の安定](../ORDER.md#plan-cbw-ms-001) | WP-CBW-001 |
| PLAN-CBW-MS-002 | [MS-002 内容と導線の整合](../ORDER.md#plan-cbw-ms-002) | WP-CBW-002 |
| PLAN-CBW-MS-003 | [MS-003 同意を尊重した改善](../ORDER.md#plan-cbw-ms-003) | WP-CBW-003 |
| PLAN-CBW-MS-004 | [MS-004 継続的な品質改善](../ORDER.md#plan-cbw-ms-004) | WP-CBW-004 |
| PLAN-CBW-MS-005 | [MS-005 最新受入版の公開確認](../ORDER.md#plan-cbw-ms-005) | WP-CBW-010 |

許可済み事業参照IDは指定されていないため、各段階は既存のリポ目的に接続し、事業IDや事業定義を推測しない。後続段階の具体的な実行Workは依存が満たされた時点で追加する。

## MS-001: 基本体験の安定

Plan ID: PLAN-CBW-MS-001

Outcome: 主要な選択から案内先までを、キーボードと狭い画面で確認でき、処理失敗を成功と誤認させない。
Acceptance: [評価の手順](../EVAL.md#ms-001-基本体験の安定)に沿い、狭い画面でキーボードによる関心選択から購読フォームまでの操作と、模擬した登録失敗時の表示を記録し、`node --test test/app-behavior.test.js test/server.test.js` が合格する。
Evidence: 2026-12-29 21:21 JST、対象commit `167059907739694cab53268ca900ff0e067bfeb1` をREADME手順で起動（`node server.js`、`127.0.0.1:4173`）。新規HeadlessChrome 160セッション（Playwright駆動）、375 CSS px（実測 innerWidth=375）。Tab×8で「B Bridge 継続的に情報とつながりたい」へ到達しEnter → 結果欄 `#route-result` へフォーカス移動、案内は「継続して受け取る／更新を受け取る → `#newsletter`」。Tab×1で「更新を受け取る」へ到達しEnter → URL hash `#newsletter` へ移動。以降Tab×1で `#email` へ到達しキーボード入力、Tab×2＋Spaceで同意チェック、Shift+Tabで「登録する」へ到達。ローカル `/api/subscribe` のみ遮断（遮断1件・他への影響なし）し、予約済み `.invalid` ドメインのダミーアドレスと明示同意で送信 → 「登録できませんでした。通信状況を確認して、もう一度お試しください。」を表示。成功文言は出ず `newsletter_registered` も未保存。`node --test test/app-behavior.test.js test/server.test.js` は終了コード0（48件合格）。判定: 合格（[評価手順](../EVAL.md#ms-001-基本体験の安定)）。
Status: accepted
Dependency: なし。

Plan Ref: PLAN-CBW-MS-001

### Work WP-CBW-001
Status: done
Task: 対象commitをローカルで起動し、375 CSS pxの新しいブラウザーセッションで [MS-001 の評価手順](../EVAL.md#ms-001-基本体験の安定)を一回実施する。Tab/Enterによる関心選択から購読フォームへの移動と、ローカル `/api/subscribe` の遮断時に出る失敗表示を確認し、指定された2つのNodeテストを実行する。製品コードは変更しない。
Acceptance: 対象commit・確認日・ブラウザー・実幅、キーボード操作と到達先、遮断したローカルリクエストと表示を個人情報なしで記録し、期待値に一致することと `node --test test/app-behavior.test.js test/server.test.js` の終了コード0を確認する。差異または環境不足は具体的な観測と解除条件を記録してwaitingとし、合格扱いにしない。
Result: 2026-12-29 実施・合格。観測記録は [MS-001 Evidence](#ms-001-基本体験の安定) 参照。

## MS-002: 内容と導線の整合

Plan ID: PLAN-CBW-MS-002

Outcome: 公開内容が読者に約束することと次の行動が一致し、内部リンクと提供範囲を誤解させない。
Acceptance: 公開対象の各ページと導線の確認記録を残し、`node --test test/site-files.test.js` が合格する。
Evidence: 2026-12-29、対象commit `77ff583ce3ce85132e6a05336ab2a34bddccc67a`。確認方法: [deploy workflow](../.github/workflows/deploy_pages.yml) の `Prepare publish tree` と同一手順で配信木 `_site/`（トップページ資産 + `content/`）を構築し、配信木の実物を照合対象とした。`PUBLICATION_ROOT=_site node --test test/publish-tree.test.js test/publication-guard.test.js` は4件合格（JS依存閉包・公開ガード含む）。記録（個人情報なし）:
1. LP `_site/index.html`: title/og:title「ConnectiveByte | つながりから、次の可能性へ」、og:description「関心を自己選択し、次の一歩を見つけるConnectiveByte診断LP。」。`logic.js` ROUTES の飛び先 (`comparison`/`frontier` 等) は LP 実DOMに存在し（site-files 試験「診断5択の飛び先」で機械検査）、関心選択 → 結果欄 →「更新を受け取る」→ `#newsletter` の導線は [MS-001 Evidence](#ms-001-基本体験の安定) のキーボード操作記録と一致。提供約束（自己選択の診断LP）と矛盾なし。
2. 内部リンク5本（相対 href）: ①`content/02-entry-read/`（「関連記事を読む」）→ 着地title「上がってくる床は、乗れば足場になる」・description と本文（床の上昇・床を足場にする論述）一致。②`content/17-org-pdf/`（「原稿ページを開く」）→ 原稿ページ（記入式診断様式の原稿 + PDF + 実施支援申込）で LP カードの案内文と一致。③〜⑤`content/18-blog/` 3記事（「検証レポートを読む」）→ 各 h1・description が実測日付・計測値つき検証レポートで案内と一致（quetab / OzBrain / サブスク利用枠）。
3. sitemap 掲載の index許可ページ（LP・上記3記事・`content/20-patent-judgment-challenge/`）: いずれも `index,follow`。特許判定チャレンジは `#rubric`（採点ルーブリック全公開: 満点100・6カテゴリ配点・機械照合方法）と `#limits`（限界の明示: n=1・約61点ベースライン・意味上の支持は判定しない・発見可能性）を本文に備え、「参加費無料・採点基準は全公開・正解は非公開・スコアは本人へメール返送」の約束と提供物が一致。実際の採点返送は本番側の所管証拠対象であり本受入では判定しない。
4. noindex の承認資産配信ページ（`metadata.json` を持つ6頁: `01-canonical`・`01-tracker-page`・`02-entry-read`・`02-history`・`15-diagnostic-lp`・`17-org-pdf`）: すべて `noindex` で、sitemap.xml の掲載5 URL にこれらは含まれず、noindex 運用と一致（site-files 試験「sitemap.xml はインデックス許可ページのみを掲載する」も機械検査）。
5. 提供範囲 `content/17-org-pdf/organization-guide.pdf`: pdfinfo で Pages=2・A4 (594.96×841.92 pts) であり「A4・2ページ」の案内と一致。pdftotext の本文は部門別・AI活用診断の記入式様式で、LP カード・原稿ページの案内文と同一内容。LP の `PDFをダウンロード` ボタン (`data-action="download-org"`) は app.js で `content/17-org-pdf/organization-guide.pdf` に配線（site-files 試験「17-org-pdf 完成PDF artifact」で機械検査）。LP・原稿ページとも価格・課金を案内しておらず無料提供と矛盾なし。`metadata.json` は承認済み (`publish_mode: manual_confirm`・approval_id記載)。
`node --test test/site-files.test.js` は終了コード0（26件合格）。`npm test` 全体も188件合格。判定: 合格（[評価手順](../EVAL.md#ms-002-内容と導線の整合)）。
Status: accepted
Dependency: MS-001 の基本体験確認 — 2026-12-29 受入済み（作業範囲は Work WP-CBW-002 として定義済み）。

Plan Ref: PLAN-CBW-MS-002

### Work WP-CBW-002

Status: done

Task: 公開対象を配信物（[deploy workflow](../.github/workflows/deploy_pages.yml) の `Prepare publish tree` が作る `_site/` = トップページ資産 + `content/`）を基準に、[MS-002 の評価手順](../EVAL.md#ms-002-内容と導線の整合)に沿い、次の各ページの案内文・着地先・提供範囲を一つずつ照合して記録する。製品コードは変更しない。

1. LP [index.html](../index.html): 関心選択から購読欄 `#newsletter` への導線、og/title の公開文字列、トップページとしての提供約束。
2. LP からの内部リンク（相対 `href` 5本）: `content/02-entry-read/`、`content/17-org-pdf/`、`content/18-blog/quetab-ai-game-builder/`、`content/18-blog/ozbrain-ja-knowledge/`、`content/18-blog/subscription-cap-flip-scan/`。各着地画面の案内文と実際の提供内容の一致。
3. [sitemap.xml](../sitemap.xml) 掲載の index許可ページ: LP・上記3記事・`content/20-patent-judgment-challenge/`。特許判定チャレンジは[採点ルーブリック](../content/20-patent-judgment-challenge/index.html#rubric)と[限界の明示](../content/20-patent-judgment-challenge/index.html#limits)を含めて約束と実際が一致すること。
4. noindex の承認資産配信ページ（`content/01-17系` の `metadata.json` を持つ配信ページ）: sitemap 非掲載と noindex 運用が一致していること。
5. 提供範囲: `content/17-org-pdf/` から配信する `organization-guide.pdf`（無料提供の案内と配信物の一致、[公開規約](../AGENTS.md)に照らした公開確認）。

Acceptance: 対象commit・確認方法・確認した各ページの案内文・着地先・約束と根拠を個人情報なしで記録し、`node --test test/site-files.test.js` が終了コード0で合格すること。リンク切れや説明の不一致は不合格として差分と再確認結果を記録し、提供範囲を裏付けられない項目は未確認として残す（[評価](../EVAL.md#ms-002-内容と導線の整合)の判定区分に従う）。
Result: 2026-12-29 実施・合格。照合記録は [MS-002 Evidence](#ms-002-内容と導線の整合) 参照。

## MS-003: 同意を尊重した改善

Plan ID: PLAN-CBW-MS-003

Outcome: 購読・解除と匿名の利用状況を分け、同意なしの取得や属性推定をせずに結果を説明できる。
Acceptance: 同意・拒否・撤回の各状態を確認し、`node --test test/events.test.js test/server.test.js test/app-behavior.test.js` が合格する。実際の購読・解除・配信は所管の証拠で個別に判定する。
Evidence: 2026-12-29 22:14 JST、対象commit `645a2116c22e8d530cb21204f114fcc53052e832`。README手順で起動（`node server.js`、`127.0.0.1:4173`）。Headless Chromium 160（Playwright駆動）・375 CSS px・新規セッション2本で [評価手順](../EVAL.md#ms-003-同意を尊重した改善) の4状態を再現した記録（個人情報なし。ダミーアドレスは予約済み `.invalid` ドメイン。生観測ログは run-local の `output/20261229-131009-317614/proof.json`）:
1. 同意前: consent未保存（null）・events保存なし・同意パネル `#consent-panel` 表示（checkbox未チェック）。関心選択（B Bridge）を行っても `/api/events` は未送信（識別子を送らない読み出し専用の GET `/api/stats` のみ）。
2. 同意後: `#analytics-consent` をチェックし「選択を保存」→ consent = `{analytics:true, email:false, decided:true}`・パネル非表示・`anonymous_id` はこの時点で初めて生成。`landing_viewed` 1件（anonymous_id・source_id・campaign_id・asset_id・segment・channel・cta_id=`consent_accepted`・occurred_at。utmは空・PIIなし）を同一オリジン POST `/api/events` へ送信（202）し、送信済み分は端末のeventsから除去。
3. 「必須のみ」による拒否（別の新規セッション）: 「必須のみ」→ consent = `{analytics:false, email:false, decided:true}`・events保存なし・`/api/events` 未送信・`anonymous_id` 未生成。
4. 撤回後: 同意済みセッションで「プライバシー設定」からパネル再表示（checkboxは現行同意を反映）し「必須のみ」→ consent = `{analytics:false, email:false, decided:true}`・events保存は破棄（0件）・以降の `/api/events` 送信なし。`anonymous_id` は端末に残るが以後送信されない（ローカルのみの乱数ID）。
5. メール経路の分離: 拒否済みセッションで `#email-consent` を明示チェックし、`.invalid` ダミーアドレスで登録 → 同一オリジン POST `/api/subscribe` のみ（本文 `{email, consent:true}`。analytics未同意のため `anonymous_id` を含まない）。`/api/events` は当セッションで一度も送信されず、events保存は0件のまま。ローカルserverの202受付と「登録を受け付けました…確認メール」表示を観測した（実際の購読確定・確認メール・配信は所管証拠対象のため本受入では判定しない）。
`node --test test/events.test.js test/server.test.js test/app-behavior.test.js` は終了コード0（58件合格）。判定: 合格（[評価手順](../EVAL.md#ms-003-同意を尊重した改善)）。同意拒否・撤回後の同意必須イベント送信なし、およびメールと匿名イベントの分離を観測で確認。
Status: accepted
Dependency: MS-001 の基本体験確認 — 2026-12-29 受入済み。WP-CBW-003 は実行可能。

Plan Ref: PLAN-CBW-MS-003

### Work WP-CBW-003

Status: done

Task: `npm run serve` で対象commitをローカル起動し、新しいブラウザーセッションでLPの同意状態を一回ずつ確認する。[MS-003 の評価手順](../EVAL.md#ms-003-同意を尊重した改善)に沿って、同意前、匿名解析への同意後、「必須のみ」による拒否、同意後にプライバシー設定から拒否した撤回後を確認する。各状態の `consent` と `events` の保存値、同意UIの表示、発生した同一オリジン `/api/events` の送信有無とイベント項目を記録する。ニュースレターは `#email-consent` の明示選択と同一オリジン `/api/subscribe` の経路が匿名イベントと分離されることを `.invalid` のダミー値で確認し、アドレスや個人情報を記録しない。実際の購読確定・配信、本番API、記事ページの `article_viewed` は対象外とする。対象挙動に差があれば、再現したMS-003範囲の最小修正と同条件の再確認を行う。

Acceptance: 対象commit・確認日・ブラウザー・表示幅を記し、4つの同意状態それぞれについて保存・表示・送信の結果と期待値を個人情報なしで [MS-003 Evidence](#ms-003-同意を尊重した改善) に記録する。メール経路と匿名イベントの分離も観測で確認する。`node --test test/events.test.js test/server.test.js test/app-behavior.test.js` が終了コード0で合格すること。実測できない項目や差異は未確認または不合格として解除条件とともに記録し、合格扱いにしない。
Result: 2026-12-29 実施・合格。観測記録は [MS-003 Evidence](#ms-003-同意を尊重した改善) 参照。対象挙動に差異なし（製品コード無変更）。

## MS-004: 継続的な品質改善

Plan ID: PLAN-CBW-MS-004

Outcome: 一度に一つの改善仮説を、同じ操作条件の前後記録で評価し、次の判断に使える。
Acceptance: 変更前後の操作条件・観察結果・制約を記録し、関連する `node --test test/logic.test.js test/app-behavior.test.js` が合格する。読者成果や効率向上は独立した証拠なしに主張しない。
Evidence: 2026-12-29、変更前 `fbe0c29d2bf86df5d1c7de12f52ad46c224a3d40`、変更後 `c8be185084577c288c873d34fefbef5bae2c7cce`。Playwrightの新規ブラウザーコンテキスト、Chromium 159.0.8154.58、375×812 CSS pxで、ページ先頭からTabで各CTAへ移動しEnterを押した。変更前はヘッダーCTA（3 Tab）・ヒーローCTA（4 Tab）とも、Enter後のフォーカスはBODYで可視フォーカス表示なし、hashは `#diagnostic`。続くTab 1回で最初の選択肢Eへ移り、2px solidのフォーカス枠が見えた。変更後は両CTAともEnter直後に同じ選択肢Eへ移り、`:focus-visible` と2px solid枠が確認でき、追加Tabは0回。判定: 仮説どおり両CTAで選択肢到達までのTabを1回減らした。`node --test test/logic.test.js test/app-behavior.test.js` は終了コード0（44件合格）、`npm test` は終了コード0（189件合格）。変更前アプリは記録したcommitの `app.js` をローカル配信して比較。外部送信・本番API操作なし。読者成果は測定していない。
Status: accepted
Dependency: MS-001〜MS-003 の受入証拠 — いずれも2026-12-29受入済み。WP-CBW-004〜WP-CBW-006とMS-004も2026-12-29受入済み。

Plan Ref: PLAN-CBW-MS-004

### Work WP-CBW-004

Status: done

Task: LP のキーボード導線の一角「CTA起動から関心5択への到達」を、[MS-004 の評価手順](../EVAL.md#ms-004-継続的な品質改善)に沿って同条件で比較した。変更前の両CTAはEnter後にBODYへフォーカスが移り、最初の関心選択肢へTabを1回要した。`app.js` で既定の `#diagnostic` アンカー移動後に最初の `button[data-interest]` へフォーカスする変更を加え、`test/app-behavior.test.js` に両CTAの試験を追加した。製品文言・計測・同意仕様は変更していない。

Acceptance: 変更前後の対象commit・確認日・ブラウザー・表示幅・同一の操作条件・Tab回数・到達先・フォーカス表示・制約を個人情報なしで [MS-004 Evidence](#ms-004-継続的な品質改善) に記録した。`node --test test/logic.test.js test/app-behavior.test.js` は終了コード0（44件合格）。期待したフォーカス移動を両CTAで比較記録と試験が満たしたため受入。読者成果や効率向上は独立した観測なしに主張しない。
Result: 2026-12-29受入済み。変更後の操作でCTA起動から最初の関心選択肢までのTabを1回削減。公開ガードを含む `npm test` は189件合格。

Evidence (WP-CBW-005): 2026-12-29、変更前 `f806ee6a650ba6c6beba7a71279ac750c4739808`、変更後は同一checkoutの `app.js` 変更後。Playwrightの新規ブラウザーコンテキスト、Headless Chromium 160.0.8195.19、375×812 CSS pxで、README手順のローカルサーバー（`node server.js`、`127.0.0.1:4173`）に対し同一操作（Tab×8で関心Bへ、Enterで選択、Tab×1で結果CTA「更新を受け取る」、Enter）を比較した。変更前はEnter後のフォーカスはBODYで可視フォーカス表示なし、hashは `#newsletter`、続くTab 1回で `#email` へ到達した。変更後はEnter直後に `#email` へフォーカスが移り、`:focus-visible` が真、追加Tabは0回（スクロールは `scroll-behavior: smooth` で滑らかに着地）。判定: 仮説どおり結果CTAから登録入力欄までのTabを1回減らした。`node --test test/logic.test.js test/app-behavior.test.js` は終了コード0（45件合格）、`npm test` は終了コード0（190件合格）。外部送信・本番API操作なし。読者成果は測定していない。

### Work WP-CBW-005

Status: done

Task: MS-004の次反復として、LPのキーボード導線の一角「関心選択B後の結果CTA起動から購読入力への到達」を、[MS-004 の評価手順](../EVAL.md#ms-004-継続的な品質改善)に沿って同条件で比較した。変更前の結果CTA「更新を受け取る」（`#result-link`、`href=#newsletter`）はEnter後にフォーカスがBODYへ落ち、`#email` までTabを1回要した。`app.js` で `#newsletter` 行きの結果CTA起動後に `#email` へフォーカスする最小変更を加え、`test/app-behavior.test.js` に結果CTA起動時のフォーカス移動（`#newsletter` 以外の遷移先では動かないことを含む）の試験を追加した。製品文言・計測・同意仕様は変更していない。

Acceptance: 変更前後の対象commit・確認日・ブラウザー・表示幅・同一の操作条件・Tab回数・到達先・フォーカス表示・制約を個人情報なしで [MS-004 Evidence (WP-CBW-005)](#ms-004-継続的な品質改善) に記録した。`node --test test/logic.test.js test/app-behavior.test.js` は終了コード0（45件合格）。期待したフォーカス移動を比較記録と試験が満たしたため受入。読者成果や効率向上は独立した観測なしに主張しない。
Result: 2026-12-29受入済み。変更後の操作で結果CTA起動から購読メール欄までのTabを1回削減。公開ガードを含む `npm test` は190件合格。次回候補: `#comparison` など他の遷移先でも同様の着地フォーカスを検討する（`openComparisonWorkflow` のフォーカスがアンカー移動でBODYへ戻る観測あり）。

Evidence (WP-CBW-006): 2026-12-29、変更前 `a9b5b37cdb78269121c76ab076c8f7cf9ab6fc06`、変更後は同一checkoutの `app.js`・`index.html` 変更後。Playwrightの新規ブラウザーコンテキスト、Headless Chromium 160.0.8195.19（chrome-headless-shell）、375×812 CSS pxで、README手順のローカルサーバー（`node server.js`、`127.0.0.1:4173`）に対し同一操作（Tabで関心Dへ、Enterで選択、Tab×1で結果CTA「フロンティア記事を読む」、Enter）を比較した。変更前はEnter後のフォーカスはBODYで可視フォーカス表示なし、hashは `#frontier`、続くTab 1回でカード内の最初のリンクへ到達した。変更後はEnter直後に `#frontier` セクション（`tabindex="-1"` のARTICLE）へフォーカスが移り、`:focus-visible` が真、追加Tabは0回。関心E（`#comparison` 行き）も比較: 変更後はEnter後にworkflowが開き `#comparison-theme` 入力欄へフォーカス（WP-CBW-005 Result で観測していたアンカー移動によるBODYへのフォーカス逸脱を解消）。判定: 仮説どおり残る結果CTA遷移先の着地フォーカスを確保した。`node --test test/logic.test.js test/app-behavior.test.js` は終了コード0（46件合格）、`npm test` は終了コード0（191件合格）。外部送信・本番API操作なし。読者成果は測定していない。

### Work WP-CBW-006

Status: done

Task: MS-004の次反復として、LPのキーボード導線の残る一角「結果CTA起動後の着地フォーカス」を、[MS-004 の評価手順](../EVAL.md#ms-004-継続的な品質改善)に沿って同条件で比較した。変更前の結果CTAは `#newsletter`（WP-CBW-005で対応済み）と `#comparison`（workflow内ボタン経由のみ）を除く全遷移先（`#frontier`/`#organization`/`#purpose`/`#resources`）でEnter後にフォーカスがBODYへ落ち、`#comparison` アンカー経由もアンカー移動でフォーカスがBODYへ戻る観測があった。`index.html` で着地セクション4箇所に `tabindex="-1"` を追加し、`app.js` で `#result-link` 起動時に遷移先セクションへ、`#comparison` アンカー経由ではアンカー移動後に `#comparison-theme` へフォーカスを置き直す最小変更を加え、`test/app-behavior.test.js` に着地セクションのフォーカス試験を追加した。製品文言・計測・同意仕様は変更していない。

Acceptance: 変更前後の対象commit・確認日・ブラウザー・表示幅・同一の操作条件・到達先・フォーカス表示・制約を個人情報なしで [MS-004 Evidence (WP-CBW-006)](#ms-004-継続的な品質改善) に記録した。`node --test test/logic.test.js test/app-behavior.test.js` は終了コード0（46件合格）。期待したフォーカス移動を比較記録と試験が満たしたため受入。読者成果や効率向上は独立した観測なしに主張しない。
Result: 2026-12-29受入済み。変更後の操作で残る結果CTA遷移先（4セクション）の着地フォーカスと `#comparison` アンカー経由の入力欄フォーカスを確保。公開ガードを含む `npm test` は191件合格。次回候補: ヘッダーナビ (`#purpose`/`#vision`) など結果CTA以外のアンカー導線の着地フォーカス。

Evidence (WP-CBW-007): 2026-12-29、変更前 `814da7b3c7228ced7d7cc40544c9c18ea1575d9d`、変更後は同一checkoutの `app.js`・`index.html` 変更後。Playwrightの新規ブラウザーコンテキスト、Headless Chromium 160.0.8195.19（chrome-headless-shell）、768×812 CSS px（ヘッダーナビの `#purpose`/`#vision` は600px未満で `display:none` のため768pxで観測）で、README手順のローカルサーバー（`node server.js`、`127.0.0.1:4173`）に対し同一操作（Tab×3でナビ「Purpose」/Tab×4でナビ「Vision」へ、Enter）を比較した。変更前はナビ「Purpose」のEnter後に `#purpose` セクション（WP-CBW-006の `tabindex="-1"` により）へフォーカスした一方、ナビ「Vision」はEnter後のフォーカスがBODYで可視フォーカス表示なし、hashは `#vision`。変更後は両ナビともEnter直後に着地セクション（`tabindex="-1"` のSECTION）へフォーカスが移り、`:focus-visible` が真。判定: 仮説どおりヘッダーナビ全アンカーの着地フォーカスを確保した。`node --test test/logic.test.js test/app-behavior.test.js` は終了コード0（47件合格）、`npm test` は終了コード0（192件合格）。観測記録（個人情報なし）は run-local の `output/20261229-142638-659343/proof.json`。外部送信・本番API操作なし。読者成果は測定していない。

### Work WP-CBW-007

Status: done

Task: MS-004の次反復として、[WP-CBW-006 Result](#work-wp-cbw-006) が次回候補に挙げた「ヘッダーナビ (`#purpose`/`#vision`) の着地フォーカス」を、[MS-004 の評価手順](../EVAL.md#ms-004-継続的な品質改善)に沿って同条件で比較した。変更前はナビ「Vision」のEnter後にフォーカスがBODYへ落ち（`#vision` は `tabindex="-1"` 未設定）、ナビ「Purpose」はWP-CBW-006の `tabindex` により着地していた。`index.html` で `#vision` セクションに `tabindex="-1"` を追加し、`app.js` でヘッダーナビのアンカー（ナビCTA `#diagnostic` を除く）起動後に着地セクションへフォーカスする最小変更を加え、`test/app-behavior.test.js` にヘッダーナビの着地フォーカス試験を追加した。製品文言・計測・同意仕様は変更していない。

Acceptance: 変更前後の対象commit・確認日・ブラウザー・表示幅・同一の操作条件・到達先・フォーカス表示・制約を個人情報なしで [MS-004 Evidence (WP-CBW-007)](#ms-004-継続的な品質改善) に記録した。`node --test test/logic.test.js test/app-behavior.test.js` は終了コード0（47件合格）。期待したフォーカス移動を比較記録と試験が満たしたため受入。読者成果や効率向上は独立した観測なしに主張しない。
Result: 2026-12-29受入済み。ヘッダーナビ両アンカー（`#purpose`/`#vision`）の着地フォーカスを確保。公開ガードを含む `npm test` は192件合格。制約: 600px未満の表示幅ではヘッダーの `#purpose`/`#vision` リンク自体がCSSで非表示（設計どおり）のため、狭い画面のキーボード利用者は結果CTA等の他経路で各セクションへ到達する。次回候補: ブランドリンク (`#top`) やフッターのアンカー導線、および600px未満でナビリンクが非表示になる狭い画面のセクション到達導線の検討。

Evidence (WP-CBW-008): 2026-12-29、変更前 `5cffb624f64d78c533bf4dccd8aca4f204fd3eb1`、変更後は同一checkoutの `app.js`・`index.html` 変更後。Playwrightの新規ブラウザーコンテキスト、Headless Chromium（chrome-headless-shell）、768×812 CSS pxで、README手順のローカルサーバー（`node server.js`、`127.0.0.1:4173`）に対し同一操作を比較した。ヘッダーブランドリンクはキーボード（Tab×2でブランドリンク、Enter）、フッターブランドリンクは `element.focus()` 後 Enter で起動した。変更前は両リンクともEnter後のフォーカスはBODYで可視フォーカス表示なし、hashは `#top`。変更後は両リンクともEnter直後に着地heroセクション（`tabindex="-1"` の `SECTION#top`）へフォーカスが移り、`:focus-visible` が真。判定: 仮説どおりヘッダー・フッター両ブランドリンクの着地フォーカスを確保した。`node --test test/logic.test.js test/app-behavior.test.js` は終了コード0（48件合格）、`npm test` は終了コード0（193件合格）。観測記録（個人情報なし）は run-local の `output/20261229-144319-470176/proof.json`。外部送信・本番API操作なし。読者成果は測定していない。

### Work WP-CBW-008

Status: done

Task: MS-004の次反復として、[WP-CBW-007 Result](#work-wp-cbw-007) が次回候補に挙げた「ブランドリンク (`#top`) の着地フォーカス」を、[MS-004 の評価手順](../EVAL.md#ms-004-継続的な品質改善)に沿って同条件で比較した。変更前はヘッダー・フッター両ブランドリンクのEnter後にフォーカスがBODYへ落ちた（`#top` のheroセクションは `tabindex="-1"` 未設定で、`app.js` にも着地処理なし）。`index.html` で `#top` heroセクションに `tabindex="-1"` を追加し、`app.js` でブランドリンク起動後に着地セクションへフォーカスする最小変更を加え、`test/app-behavior.test.js` にブランドリンクの着地フォーカス試験を追加した。製品文言・計測・同意仕様は変更していない。

Acceptance: 変更前後の対象commit・確認日・ブラウザー・表示幅・同一の操作条件・到達先・フォーカス表示・制約を個人情報なしで [MS-004 Evidence (WP-CBW-008)](#ms-004-継続的な品質改善) に記録した。`node --test test/logic.test.js test/app-behavior.test.js` は終了コード0（48件合格）。期待したフォーカス移動を比較記録と試験が満たしたため受入。読者成果や効率向上は独立した観測なしに主張しない。
Result: 2026-12-29受入済み。ヘッダー・フッター両ブランドリンクの着地フォーカスを確保。公開ガードを含む `npm test` は193件合格。次回候補: 600px未満でヘッダーナビ `#purpose`/`#vision` リンクが非表示になる狭い画面のセクション到達導線の検討（WP-CBW-007 Result の残課題）。

### Work WP-CBW-009

Status: done

Task: MS-004の次反復として、WP-CBW-007/008のResultが示した600px未満の残課題「ヘッダーナビの `#purpose`/`#vision` リンクが非表示になり、狭い画面のキーボード経路から外れる」を進める。候補を比較した結果、Purpose/Visionを直接表示すると既存の5択CTAと合わせて狭いヘッダーを圧迫するため、必要な二つのsection linkと既存CTAを一つのネイティブ開閉ナビにまとめる案を選んだ。待つ場合や受入済みのデスクトップ着地フォーカスを再確認する場合より、目的に沿うモバイル経路を直接増やせる。三つのリンクを一度に収める局所変更で、依存追加は不要。

Acceptance: [MS-004の評価手順](../EVAL.md#ms-004-継続的な品質改善)に沿い、変更前後を同じ375×812 CSS px、同じローカル起動条件で比較する。変更後にキーボードで開閉ナビへ到達して開き、PurposeとVisionの両リンクをキーボードで起動したとき、対応するsectionへ可視フォーカス付きで着地することを観測する。個人情報なしの観測をEvidenceへ記録し、`node --test test/logic.test.js test/app-behavior.test.js` と公開ガードを含む `npm test` が合格すること。全条件を観測できない場合はwaitingのままとする。

Evidence (WP-CBW-009): 2026-12-29、変更前 `d8ecf47452abf2b35876db165f63c3545c425850` と変更後 `cddadbfee6d76f3b17fbbc2461ec9a234ae8d8f3` をGoogle Chrome 159.0.8154.112、新規Playwright browser context、同じローカル `node server.js` 条件、375×812 CSS pxで比較した。変更前はネイティブ開閉ナビがなく、ヘッダーナビ `#purpose`/`#vision` はcomputed display `none`。変更後はTab×3でsummaryへ到達し、キーボードEnterおよびSpaceの各操作でdetailsが開いた。Enterで開いた状態からTab×1のPurposeリンクをEnterで起動すると `#purpose` section、Tab×2のVisionリンクをEnterで起動すると `#vision` sectionへ着地し、両方で`:focus-visible`が真だった。全観測で実幅375×812、document scrollWidth 375px、横overflowなし。関連Node試験 `node --test test/logic.test.js test/app-behavior.test.js` は48件合格、公開ガードを含む `npm test` は193件合格。観測値はrun-local `output/20261229-152541-581036/proof.json` に保存し、JSONとして再読込できることを確認した。外部送信や本番API操作は行っていない。

Result: 2026-12-29受入済み。600px未満の表示でPurpose/Visionへキーボード到達するネイティブ開閉ナビをブラウザー観測と指定試験で確認した。追加の読者成果は測定していない。

## MS-005: 最新受入版の公開確認

Plan ID: PLAN-CBW-MS-005

Outcome: 最新の受入済みサイト版が公開され、公開画面と主要な導線が対象版どおり使える。
Acceptance: 既存Deploy Pages workflowが対象main commitで成功したことを記録する。公開URL・確認日時・対象commitを示し、公開ページがWP-CBW-009のモバイルナビを含むことを照合する。375 CSS pxでキーボードからナビを開き、PurposeとVisionへの移動・可視フォーカス、横overflowがないことを確認する。公開対象のリンクを照合し、`npm test` とworkflowの配信物検査が対象commitで合格していることを記録する。観測が揃うまでは受入にしない。
Status: accepted
Dependency: 解消済み。2026-12-30、`github-pages` 環境の既存ポリシーに `main` を追加し、従来の `master` 許可は維持した。既存Deploy Pages workflowのrun 52748538569が現行main `f77f5d21590fe400726ccf06f8921f596164f958` で成功した。公開後の検証は本WorkのResultを参照。

Plan Ref: PLAN-CBW-MS-005

### Work WP-CBW-010

Status: done

Task: 現行mainを既存Deploy Pages workflowで公開し、WP-CBW-009で受入済みのネイティブ開閉ナビを `https://lab.connectivebyte.com/` で確認する。公開URL・対象commit・日時・HTTP応答と版の照合、375 CSS pxでのキーボード開閉とPurpose/Visionへの `#purpose` / `#vision` 着地・可視フォーカス、横overflowなし、公開対象リンクの確認を記録する。登録/解除/配信などの本番操作は行わない。

Acceptance: workflow実行が対象commitで成功し、公開版がそのcommitに含まれる受入済みモバイルナビを配信することを確認する。ブラウザーと表示幅、キーボード操作、`#purpose` / `#vision` の着地、フォーカス表示、横overflow、公開対象リンクを個人情報なしで記録し、`npm test` と配信物検査の結果を対象commitに結び付ける。依存中はwaitingを維持し、ローカル受入を公開受入として扱わない。

Prior attempts (historical): 2026-12-30T00:41:39Zに現行main `a6392b7ad5bec7beb9640c251d8d83d0483b34f1` で既存Deploy Pages workflowを試行した（[run 52647982352](https://github.com/jinno2/connectivebyte-web/actions/runs/52647982352)）。deploy jobはstep開始前に失敗し、同日確認した `github-pages` policy は `master` のみを許可していたため、runner不足ではなく環境保護ルールが前提を妨げることを再確認した（MS-005 Dependency 参照）。前の対象commit `4ffa21a65e79d1537e8067ebbf0f98e384e20e7b` の公開前検査はローカルで合格した: `npm test` は193件合格、workflowと同じ手順で構築した配信木 `_site/` に対する `PUBLICATION_ROOT=_site node --test test/publish-tree.test.js test/publication-guard.test.js` は4件合格。これは公開受入の代替ではない。環境のポリシーへ `main` が追加された後にWP-CBW-010を再開した。
2026-12-30T04:10Z、現行mainの対象commit `3934107565d952c59c1966dcb36bda46b3790a04` で `npm test` を実行し、終了コード0・194件合格（fail 0、skip/cancel/todo 0、25 test files、JUnit/TAP件数一致）を確認した。この結果は対象commitの公開前test根拠を補うが、配信物検査・workflow成功・公開版ブラウザー確認の代替ではない。MS-005は環境ポリシーが `main` を許可するまでwaitingを維持し、解除後に既存workflowの`workflow_dispatch`で現行mainを対象に再開する（`workflow_dispatch` での実行は未実施）。
2026-12-30T09:15Z、対象checkoutの現行main commit `c6f5068bb3a5bd6294bcdc92bf1e686b8a2dda0d` でDeploy Pages workflowの公開前検査を再実行した。`npm test` は終了コード0・194件合格（fail/skip/cancel/todo 0、25 test files、JUnit/TAP一致）。workflowの `Prepare publish tree` と同じファイルを `_site/` にコピーし、`PUBLICATION_ROOT=_site node --test test/publish-tree.test.js` は1件、`PUBLICATION_ROOT=_site node --test test/publication-guard.test.js` は3件、計4件すべて合格。これはローカルの公開前検査であり、workflow/deploy成功や公開版確認を示さない。`github-pages` 環境ポリシーの `main` 許可は未解消のため、MS-005とWP-CBW-010はwaitingを維持する。ポリシー変更後に既存workflowの `workflow_dispatch` で再開する。
2026-12-30T10:12Z、待機ループの計画修正（読み取り確認のみ、deploy・設定変更・`workflow_dispatch` は未実施）。未達成果はMS-005の公開版同期・公開後確認だけで、受入証拠は本WorkのAcceptance（対象commitでのworkflow成功、公開URL・確認日時・対象commit、375 CSS pxのキーボード操作、公開対象リンク、`npm test` と配信物検査の対象commitへの紐付け）である。実行可能な次の1手は、GitHub環境の所管者が `github-pages` 環境のデプロイブランチポリシーへ `main` を追加する設定変更を行い、その後に既存Deploy Pages workflowを `workflow_dispatch` で現行mainに対して実行すること。実依存はこのGitHub環境設定だけで、本repoのファイル変更では解除できない（MS-005 Dependency の2026-12-30T10:12Z再確認を参照）。公開前検査（`npm test` 194件合格・配信木4件合格）は現行mainで記録済みであり、MS-005の受入証拠を代替しない。公開前検査を再実行して本Resultへ追記する作業は次の作業ではなく、waitingの維持と公開受入の主張も変えない。
Result: 2026-12-30T12:23Z、main `f77f5d21590fe400726ccf06f8921f596164f958` を対象に既存Deploy Pages workflowを `workflow_dispatch` で実行（[run 52748538569](https://github.com/jinno2/connectivebyte-web/actions/runs/52748538569)）。run conclusionはsuccess、deploy jobは43秒。`npm test` は194件合格・fail 0、JavaScript dependency closure は1件合格・fail 0、publish tree inspection は3件合格・fail 0。2026-12-30T12:22:59Z以降に公開URLを Chromium 159.0.8154.58・375×812 CSS pxで確認し、HTTP 200、`Last-Modified: Wed, 30 Dec 2026 12:20:00 GMT`、配信された `index.html` のSHA-256 `62d328be0036b1eff4e8add24d9256469d16aadbbb7e113304fb40642c185b7d` が対象commitのファイルと一致した。キーボードでナビを開き、PurposeはTab×1、VisionはTab×2で選択。各リンクは対応する `#purpose` / `#vision` へ移動し、対象sectionに可視フォーカス、ナビは閉じ、document幅375pxで横overflowなし。同一originで確認した6パス `/`, `/content/02-entry-read/index.html`, `/content/18-blog/ozbrain-ja-knowledge/index.html`, `/content/18-blog/quetab-ai-game-builder/index.html`, `/content/18-blog/subscription-cap-flip-scan/index.html`, `/content/17-org-pdf/index.html` はすべてHTTP 200。GitHub Actionsは一部actionがNode.js 20を指定しNode.js 24で実行中との非blocking warningを出したが、workflowは成功。これによりWP-CBW-010とMS-005を受入済みとする。
