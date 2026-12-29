# connectivebyte-web — 目標

## 正本への参照

- 長期計画: [GOAL_LONG_TERM.md](GOAL_LONG_TERM.md)
- 短期計画: [ORDER.md](../ORDER.md)
- 評価手順: [EVAL.md](../EVAL.md)
- 状態台帳: [docs/MILESTONES.md](MILESTONES.md)

## Active Goal

- **MS-002 内容と導線の整合（WP-CBW-002 実行）** — Plan ID: `PLAN-CBW-MS-002`。依存する MS-001 の基本体験確認は 2026-12-29 に受入済み（[MS-001](MILESTONES.md#ms-001-基本体験の安定)）。作業範囲は [WP-CBW-002](MILESTONES.md#work-wp-cbw-002) として定義済み。
  - 成果: 公開対象の各ページ（LP・内部リンク5本・sitemap 掲載ページ・noindex 配信ページ・PDF 提供範囲）の案内文・着地先・提供範囲の照合記録を残す。
  - 完了条件: [WP-CBW-002 の Acceptance](MILESTONES.md#work-wp-cbw-002)（[評価手順](../EVAL.md#ms-002-内容と導線の整合)に沿う記録と `node --test test/site-files.test.js` 合格）を満たし、MS-002 を受入する。

## Next Action

[WP-CBW-002](MILESTONES.md#work-wp-cbw-002) を実行する: 対象commit を README 手順で確認し、配信木 `_site/` 基準の各ページ照合記録を作成した上で `node --test test/site-files.test.js` を実行し、MS-002 の受入判定を [MILESTONES.md](MILESTONES.md) へ記録する。MS-003 の確認対象と記録範囲の定義も並行して可能。
