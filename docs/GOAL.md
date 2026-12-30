# connectivebyte-web — 目標

## 正本への参照

- 長期計画: [GOAL_LONG_TERM.md](GOAL_LONG_TERM.md)
- 短期計画: [ORDER.md](../ORDER.md)
- 評価手順: [EVAL.md](../EVAL.md)
- 状態台帳: [docs/MILESTONES.md](MILESTONES.md)

## Active Goal

- none。MS-001〜MS-004のローカル受入項目とWP-CBW-009は受入済み。MS-005の公開版同期・公開後確認は、2026-12-30の最新Deploy Pages試行でも現行mainが `github-pages` 環境のデプロイブランチポリシー（`master` のみ許可）に拒否されたためwaiting（runnerは稼働中）。詳細は[MS-005](MILESTONES.md#ms-005-最新受入版の公開確認)を参照。

## Next Action

未達成果は [MS-005](MILESTONES.md#ms-005-最新受入版の公開確認) の公開版同期・公開後確認だけで、その受入証拠は [WP-CBW-010](MILESTONES.md#work-wp-cbw-010) のAcceptance（対象commitでのworkflow成功、公開URL・確認日時・対象commit、375 CSS pxのキーボード操作、公開対象リンク、`npm test` と配信物検査の対象commitへの紐付け）である。

実行可能な次の1手は、GitHub環境の所管者が `github-pages` 環境のデプロイブランチポリシーへ `main` を追加する設定変更を行い、その後に既存Deploy Pages workflowを `workflow_dispatch` で現行mainに対して実行すること。実依存はこのGitHub環境設定だけで、本repoのファイル変更では解除できない（2026-12-30確認: ポリシーは `master` のみ許可、originに `master` ブランチは存在せず、Pagesのsource branchは `master` のまま、自律実行トークンにadmin/maintain/push権限はない。詳細はMS-005 Dependency）。公開サイトはHTTP 200を返すが2026-12-05の版のままで、2026-12-30の現行mainに対するdeploy試行もstep開始前に環境保護ルールで拒否された。runnerは同じラベルのCIが2026-12-29T18:35Zにrunner `jinno-desktop` で成功しているため稼働中。

公開前検査（`npm test` と配信木検査）は現行mainで記録済みで、MS-005の受入証拠を代替しない。公開前検査を再実行して記録を追記する作業は次の作業ではない。公開版・リンク・375 CSS pxのキーボード操作を記録するまでMS-005を受入済みにしない。実際の登録・解除・配信や読者成果は所管の証拠が揃うまで未確認とする。

