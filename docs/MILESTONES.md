# 実行用マイルストーン

長期の目的と段階の正本は[ORDER.md](../ORDER.md)。本書は既存の MS-001〜MS-004 の実行用分解と状態台帳。受入手順と判定は[評価](../EVAL.md)を参照する。

## 計画ノード

| Plan ID | 計画ノード | Work ID |
| --- | --- | --- |
| PLAN-CBW-MS-001 | [MS-001 基本体験の安定](../ORDER.md#優先順と出口条件) | WP-CBW-001 |
| PLAN-CBW-MS-002 | MS-002 内容と導線の整合 | — |
| PLAN-CBW-MS-003 | MS-003 同意を尊重した改善 | — |
| PLAN-CBW-MS-004 | MS-004 継続的な品質改善 | — |

今回のTask Packetに事業参照IDは含まれない。各段階は既存のrepository purposeに接続し、事業IDや事業定義は推測しない。後続段階の具体的な実行Workは依存が満たされた時点で追加する。

## MS-001: 基本体験の安定

Plan ID: PLAN-CBW-MS-001

Outcome: 主要な選択から案内先までを、キーボードと狭い画面で確認でき、処理失敗を成功と誤認させない。
Acceptance: [評価の手順](../EVAL.md#ms-001-基本体験の安定)に沿い、狭い画面でキーボードによる関心選択から購読フォームまでの操作と、模擬した登録失敗時の表示を記録し、`node --test test/app-behavior.test.js test/server.test.js` が合格する。
Evidence: pending（対象版のブラウザーでの操作・失敗表示の記録）。
Status: in_progress
Dependency: なし。

### WP-CBW-001 | 375px キーボード導線と登録失敗表示の確認

Work ID: WP-CBW-001
Plan Ref: PLAN-CBW-MS-001
Status: ready
Task: 対象commitをローカルで起動し、375 CSS pxの新しいブラウザーセッションで [MS-001 の評価手順](../EVAL.md#ms-001-基本体験の安定)を一回実施する。Tab/Enterによる関心選択から購読フォームへの移動と、ローカル `/api/subscribe` の遮断時に出る失敗表示を確認し、指定された2つのNodeテストを実行する。製品コードは変更しない。
Acceptance: 対象commit・確認日・ブラウザー・実幅、キーボード操作と到達先、遮断したローカルリクエストと表示を、個人情報を含めず記録する。観測が評価手順の期待値に一致し、`node --test test/app-behavior.test.js test/server.test.js` が終了コード0なら受入。差異または環境不足は具体的な観測と解除条件を記録してwaitingとし、合格扱いにしない。
Evidence: pending（ready設定時点でブラウザー観測は未実施）。結果は既存のTAS実行記録とこのカードの簡潔な受入記録に反映する。
Dependency: なし。TASの通常dispatch・資源・pause gateが実行を許すこと。
Owner: Dotは観測と記録のみ。修正が必要な場合は現行Task Packetの範囲内で扱えないコード変更を始めず、差異を引き継ぐ。
Not needed: MS-001の評価条件が所管により置き換えられた場合、その根拠と影響範囲を記録し、上位の承認済み計画更新に従う。

## MS-002: 内容と導線の整合

Plan ID: PLAN-CBW-MS-002

Outcome: 公開内容が読者に約束することと次の行動が一致し、内部リンクと提供範囲を誤解させない。
Acceptance: 公開対象の各ページと導線の確認記録を残し、`node --test test/site-files.test.js` が合格する。
Evidence: pending
Status: planned
Dependency: MS-001 の基本体験確認。
Next: MS-001 の出口後、具体的な公開対象と対応する導線が特定できるWorkを追加する。

## MS-003: 同意を尊重した改善

Plan ID: PLAN-CBW-MS-003

Outcome: 購読・解除と匿名の利用状況を分け、同意なしの取得や属性推定をせずに結果を説明できる。
Acceptance: 同意・拒否・撤回の各状態を確認し、`node --test test/events.test.js test/server.test.js test/app-behavior.test.js` が合格する。実際の購読・解除・配信は所管の証拠で個別に判定する。
Evidence: pending
Status: planned
Dependency: MS-001 の基本体験確認。
Next: MS-001 の出口後、確認対象の同意状態と記録範囲を一つのWorkに定める。

## MS-004: 継続的な品質改善

Plan ID: PLAN-CBW-MS-004

Outcome: 一度に一つの改善仮説を、同じ操作条件の前後記録で評価し、次の判断に使える。
Acceptance: 変更前後の操作条件・観察結果・制約を記録し、関連する `node --test test/logic.test.js test/app-behavior.test.js` が合格する。読者成果や効率向上は独立した証拠なしに主張しない。
Evidence: pending
Status: planned
Dependency: MS-001〜MS-003 の受入証拠。
Next: 先行3項目の出口後、検証可能な改善仮説を一つ選び、前後比較の条件と出口を先に定める。
