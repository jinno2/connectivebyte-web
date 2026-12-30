# GoalDev Log

永続的決定と完了記録を追記する。各エントリに日付と検証を必ず付ける
（原則: contracts `llm-wiki-discipline` の log-is-append-with-correction）。

## 2026-09-26 — llm-wiki スキャフォールド

contracts の llm-wiki-discipline 原則に基づき `docs/llm-wiki/` を新設した。

- **Verification**: 原則 `registry/principles/llm-wiki-discipline.yaml`（contracts リポ commit 3ab5768）。

## 2026-09-26 — 親の確定（jinno確定）

relations.md の親草案を確定版へ訂正した（親: tas_launchops）。

**Verification**: contracts registry `registry/organization/repositories/connectivebyte-web.yaml` の spec.parent と一致することを確認（contracts commit ecbc226、validate/lint 0 errors 済み）。

## 2026-10-12 — relations.md に機械可読 Evidence を追加

親関係（tas_launchops）の証跡を memo 契約の Evidence 行（sha256）に整形し、
contracts 現行 HEAD で再検証した。関係の主張自体に変更はない。

**Verification**: contracts `registry/organization/repositories/connectivebyte-web.yaml`（HEAD 01134ce）の spec.parent = tas_launchops を実ファイルで再確認し、sha256 を Evidence 行へ記録。

## 2026-10-22 — 計画と実行マイルストーン整備

既存の ORDER.md を長期計画の正本として補強し、MS-001〜MS-004 のIDを維持した実行用台帳を追加。README・憲法・wikiから正本と実行状態へリンクし、REPO_METADATA.json を原本のGit blobへ同期した。

- **Verification**: `npm test` 174 pass / 0 fail。計画構造検証は実施。

## 2026-11-02 — 自動merge腐敗の診断と修復 (PR #39 red CI / merge 32bd82e)

inbox `auto_merge_blocked`「PR #39: CI checks failed and stale-base refresh is impossible」を原因調査した。

- **PR #39 red CI の根因**: sweep の `refresh_branch_onto_base` 機械mergeが master 側の .py 変更（`scripts/t0007-outreach/crm.py` 新規・`outreach.py` 変更）を PR 枝へ持ち込み、`ARTIFACTS.md` の「現行 pipeline_version」行を再実測同期しなかった（台帳自身がmerge時同期を定める）。記録 `e4d8a9a21222` ≠ 実測 `7c6f75bde905` で `test/artifacts-ledger.test.js` が失敗し、`outreach-publish` の公開guardが隔離publish treeで全 `npm test`（台帳guard込み）を走らせるため `publish-article` testも連鎖失敗。「refresh impossible」は正当挙動 — 枝は既に base tip 81b6e3e を含み再refreshはno-op。PR枝の治癒には枝へのpushが必要で本runの権限外。
- **merge 32bd82e (codex/fix-r1-r3 × master) の腐敗**: codex側hunkがmarkdown fence付きで貼り込まれ `app.js`/`share.js` の実文を文字列化、`test/share.test.js`（本文二重化）・`test/app-behavior.test.js`・`test/x-discover-post.test.js` が構文破壊、`LOOP.md`/`PURPOSE.md` が文書複製（幻のrepo名 connectivebyte-web-r1-r3）、`ORDER.md`/`docs/MILESTONES.md`/`REPO_METADATA.json` が旧側誤解決。HEADで `npm test` 4件失敗（136 tests）。
- **修復**: 差分10 fileをすべて origin/master (81b6e3e) の正本へ復元。masterがcodex側変更（test追加・source fix）の検証済み厳密上位集合であることをgrep確認済み（master CI green）。
- **教訓**: .py を変える機械mergeは台帳「現行」行の再実測を挟まないと `artifacts-ledger` guardで確実に検出される。自動merge成果物はfence/重複パターンで検査できる。
- **Verification**: 修復後 `npm test` 全合格（本commit時点の実行結果はrun報告参照）。PR #39 側は未修復（権限外）— 台帳「現行」を `7c6f75bde905` へ同期し重複block除去、またはPR再上陸が必要。

## 2026-12-23 — 長期計画と短期計画を分離

`docs/GOAL_LONG_TERM.md` を長期計画の正本とし、`ORDER.md` を短期の優先順とPlan IDの正本に整理した。既存の4つのPlan IDと `WP-CBW-001` の受入条件は維持し、GOALのNext ActionとDotの対象Workを同じIDへ接続した。投入時の計画には事業参照IDがないため、リポ目的を維持した。

- **Verification**: 相対リンク、Plan ID/Work ID、GOAL→MILESTONES→DOTの対応、Workカードの形式とUTF-8バイト数を構造確認し、REPO_METADATA.json の両source_hashを実Git blobと照合した。
- **Unverified**: `tools/check_agents_wiring.py` は投入時commitに存在せず実行できなかった。変更したAGENTS.mdの参照先は構造確認した。

## 2026-12-29 — 公開版同期の未達をMS-005へ登録

WP-CBW-009を含む現行mainはローカル受入済みだが、公開サイトは2026-12-05の応答のままで、最新Deploy Pages試行はrunner開始前に失敗していた。MS-001〜MS-004のローカル受入条件とは分け、公開版の同期と375 CSS pxでのキーボード導線確認をMS-005/WP-CBW-010としてwaitingに登録した。状態と再開条件は[GOAL.md](../GOAL.md)と[MILESTONES.md](../MILESTONES.md)を参照。

- **Verification**: 公開URLはHTTP 200だが `Last-Modified` は2026-12-05で、現行 `index.html` にある `details.mobile-nav` は公開HTMLに含まれないことを確認。最新Deploy Pages jobはworkflow step開始前にrunnerが割り当たらず失敗。受入手順は[EVAL.md](../../EVAL.md)、既存実行経路は[Deploy Pages workflow](../../.github/workflows/deploy_pages.yml)を参照。

## 2026-12-29 — MS-005の待機原因をrunner不足から環境ブランチポリシーへ訂正

MS-005/WP-CBW-010の待機原因として記録していた「Deploy Pages runnerの利用待ち」は誤りだった。最新deploy試行はrunnerが割り当たる前に `github-pages` 環境のデプロイブランチポリシー（`master` のみ許可）で拒否されていた。状態の正本（[GOAL.md](../GOAL.md)、[MILESTONES.md](../MILESTONES.md)）を検証済みの原因と解除操作に更正した。MS-005はwaitingのまま。

- **Verification**: run 52550905154のjob（labels `self-hosted, linux, x64`、`runner_id` 0、stepsなし）のannotationは `Branch "main" is not allowed to deploy to github-pages due to environment protection rules.`。環境の `deployment_branch_policy` は `master` のみ、既定分支は `main`。同じラベルのCI run 52587068181は2026-12-29T18:35Zにrunner `jinno-desktop` で成功。対象commit `4ffa21a` で `npm test` 193件合格、配信木 `_site/` の `PUBLICATION_ROOT=_site node --test test/publish-tree.test.js test/publication-guard.test.js` 4件合格。
- **Unverified**: 公開版での確認は環境のポリシーへ `main` を追加するまで実施できない（設定変更は本repoのファイル変更では行えない）。`workflow_dispatch` での実行と Pages設定の `source.branch`（`master`）の影響は未確認。

## 2026-12-30 — MS-005/WP-CBW-010の公開確認を受入

`github-pages` 環境のdeployment branch policyに `main` を追加（既存 `master` は維持）し、Deploy Pages workflow run 52748538569を対象commit `f77f5d21590fe400726ccf06f8921f596164f958` で実行した。runと全ての検査が成功し、公開URLの配信版一致、375 CSS pxのキーボード操作、同一originリンクを確認した。MS-005とWP-CBW-010を受入済みに更新した。

- **Verification**: `npm test` 194件、publish-tree dependency closure 1件、publication guard 3件がすべてpass。Chromium 159.0.8154.58で `https://lab.connectivebyte.com/` はHTTP 200、配信HTML SHA-256は対象commitの `index.html` と一致。Purpose/Visionの両リンクで対象sectionの `:focus-visible` がtrue、横overflowなし。同一originの6パスはすべてHTTP 200。詳細readbackは [MS-005 Evidence](../MILESTONES.md#ms-005-最新受入版の公開確認) とrun-local proofに記録。
