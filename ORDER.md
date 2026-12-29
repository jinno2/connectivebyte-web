# connectivebyte-web — 短期計画

[全体計画](docs/GOAL_LONG_TERM.md) · [評価](EVAL.md) · [実行用マイルストーン](docs/MILESTONES.md)

この計画は既存のリポ目的に基づく。許可済みの事業参照IDは指定されていないため、事業ゴールや活動を推測・追加しない。長期の成果と保護条件は[全体計画](docs/GOAL_LONG_TERM.md)に置く。実行状態と受入条件の正本は[マイルストーン](docs/MILESTONES.md)。

## 優先順と依存

現行の受入状態に基づく順序: MS-001〜MS-004は受入済み。未達のMS-005は `github-pages` 環境のブランチポリシーが `main` を許可するまでwaitingであり、解除後にだけWP-CBW-010を再開する。状態と依存の詳細・受入条件は各Workカードを参照する。

### PLAN-CBW-MS-001

MS-001 基本体験の安定。2026-12-29受入済み。WP-CBW-001を再実行しない。受入記録は [MS-001](docs/MILESTONES.md#ms-001-基本体験の安定) を参照する。

### PLAN-CBW-MS-002

MS-002 内容と導線の整合。2026-12-29受入済み。受入記録は [MS-002](docs/MILESTONES.md#ms-002-内容と導線の整合) を参照する。

### PLAN-CBW-MS-003

MS-003 同意を尊重した改善。2026-12-29にローカル受入済み。実際の購読・解除・配信は所管の証拠が揃うまで未確認。受入範囲は [MS-003](docs/MILESTONES.md#ms-003-同意を尊重した改善) を参照する。

### PLAN-CBW-MS-004

MS-004 継続的な品質改善。WP-CBW-004〜WP-CBW-009を含め2026-12-29受入済み。受入記録は [MS-004](docs/MILESTONES.md#ms-004-継続的な品質改善) を参照する。

### PLAN-CBW-MS-005

MS-005 最新受入版の公開と公開後確認。現行計画で唯一の未達マイルストーン。`github-pages` 環境ポリシーが `main` を許可するまでwaiting。許可後は [WP-CBW-010](docs/MILESTONES.md#work-wp-cbw-010) の既存Deploy Pages workflowを現行mainで実行し、同カードの公開版・操作・リンク・試験の受入条件を確認する。設定変更はGitHub環境の所管者に依存し、このrepoのファイル変更では解除できない。

Plan ID は安定識別子として維持する。Work の状態・Acceptance・Evidence は MILESTONES、実行可能な一件は [GOAL.md](docs/GOAL.md) が指す。計画の再評価は、目的・制約、受入結果、依存、または計画範囲内の新証拠が変わった場合に限る。
