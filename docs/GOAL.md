# connectivebyte-web — 目標

## 正本への参照

- 長期計画: [ORDER.md](../ORDER.md)
- 評価手順: [EVAL.md](../EVAL.md)
- 状態台帳: [docs/MILESTONES.md](MILESTONES.md)

## Active Goal

- **MS-001 基本体験の安定**（Status: `in_progress`）
  - 完了条件: [MS-001 の評価手順](../EVAL.md#ms-001-基本体験の安定)に沿い、狭い画面（375 CSS px）でキーボードによる関心選択から購読フォームまでの操作と、ローカル `/api/subscribe` 遮断時の失敗表示を記録し、`node --test test/app-behavior.test.js test/server.test.js` が合格すること。
  - 期限: 未設定（停止理由 `unknown` の解消とローカル確認環境の確保後に実施）

## Next Action

1. 対象版とローカル確認環境を確保し、[MS-001 の手順](../EVAL.md#ms-001-基本体験の安定)（準備・操作・失敗確認、約30分）を実施して結果を記録する。
