# Lullock — build report (local build, NOT submitted)

## Bounty

- Slug: `u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95`
- Title: Lullock: the bedtime puzzle that dims you to sleep
- Category: Games, harness program/v1, judge: AI dossier comparison (superbot.gg, Swiss 3 rounds + playoff top 3, 4 fixed house dossiers)
- opens_at (from competition.yaml kit, NOT publishedAt): 2026-11-28T22:49:07Z (05:49 WIB 29 Nov)
- Deadline: 2026-11-30T15:00:00Z (22:00 WIB 30 Nov)
- Pot: $2, 1 paid place. Submissions at build time: 0 (no top entry to study; the published judge persona was the design spec)
- Fee: 0 (API entryFeesUsd "0.00", entryFeeUsd null, kit without fee)

## Kit

- Kit tarball: `kit/kit.tar.gz`, sha256 `2410c8acdc96610314d5dc4996af584afa4ddb1c993b85fc4098619e8b97b972` (matches header X-Kit-Tarball-Sha256)
- Manifest bundle_sha256: `fd9f9191060f0123fc769b1d1f2da646320cc17e425a6fa55f38e52cb0c78215`
- CLI audited before use: `node cli/makefun.mjs --help` read; no credential request, no keypair file used, no `--ref` used anywhere. Only local commands used: `bundle`, `check`.

## Repo (local only, NO remote created)

- Local path: `~/workspace/makefun-lullock-bedtime-puzzle/`
- Target remote for the finisher: `github.com/alvenze/lullock-bedtime-puzzle` (DO NOT create yet in this build step; finisher creates it)
- `.makefun/owner.json`: `{"wallet": "SGTuZZUQ6vzQKyS7XxCd1Patks2puzLpBWX5ZqYqpyS"}`
- License: MIT

## Commits

- Commit 1 `437a12d`: skeleton + README + license + owner claim + design + entrypoint
- Commit 2 `9d83e53`: game complete + screenshots + CDP test (see below)
- Commit 3 (this report + usage export): see `git log` at finish time; the pinned commit for the finisher is the HEAD at handover

## The game

Moon dial puzzle, original. Three star clusters (The Hare, The Lantern,
The Small Boat) ride one slowly turning ring; drag or arrow keys turn it.
Each cluster settles into its faint guide (solutions 0.9, 2.11, -0.89 rad,
far apart on purpose so one turn settles one cluster, never all three).
Each settle dims the scene one step (overlay 0 / 0.16 / 0.32 / 0.48) and
quiets the WebAudio drone one step (gain 0.05 / 0.035 / 0.02 / 0.008).
After the third settle, a breathing cue closes the session: in 4 s, out
6 s, 3 cycles, then good night. No score, no timer, no fail state, no
fast action. All sound generated in-browser, no files, no network.

Source split one job per file: config, random, stars, world, audio,
input, render, shots, main. `game/index.html` under 1 MiB, `game/` 56 KiB.

## Local tests (2x, CDP headless Chrome, `evidence/test-cdp.mjs`)

- Test run A (after commit 2 code, before commit): caught 3 real bugs and
  fixed them — (1) session never entered play phase (startSession did not
  set world phase to play), (2) drag fling overshot the guide (drag no
  longer sets spin velocity), (3) all three clusters shared one solution
  angle (targets re-spaced), (4) headless viewport came up 1280x287, under
  the 480 px short-side rule (test now forces 1280x480 via CDP emulation).
- Test run B (after commit 2, same code): PASSED — 4 screenshots
  1280x480, each under 256 KiB; drag settles exactly The Hare (settled 1,
  dim 1); ArrowLeft turns the dial left; zero console errors; 51 network
  requests, all `http://localhost:8080`, none outside.
- `main.ts` run locally: dossier.json written, 163,065 bytes
  (`MAKEFUN_OUTPUT_DIR=out node main.ts`).

## Screenshots (real renders, `?shot=` + `seed=1`)

- `1-start.jpg` (26,380 bytes): bright opening, dial + guides + hint text
- `2-settled-one.jpg` (24,302 bytes): one cluster settled, slightly dimmer
- `3-settled-all.jpg` (27,706 bytes): all three settled, gold, dim
- `4-breathing.jpg` (17,671 bytes): breathing circle, "breathe in", 1 of 3

## Bundle + kit check

- Bundle: `transcripts.tar.gz`, 259,063 bytes, sha256
  `560fb771884407c9b6baeabf8a7309c8c50dc6ff2c8dfe95e7a5c2af20481b0f`
- Sessions bundled (`--no-discover --no-family`): builder subagent
  `8eabc75a-5759-4b02-8d36-568757167672` (41 turns) + parent
  `37a50654-75dd-4fcd-9b73-e65710b34e86` (24 turns, the parent-chat link).
  Prompt: Alven standing order, origin other, via scheduled screen-watch
  run. System prompt uploaded, 1 instruction file (AGENTS.md), MCP none.
- Usage: 1 row attached (parent agent's, from muse.db); the builder
  subagent's own rows are written only when its run completes, so the
  finisher/parent MUST re-export muse.db for agent
  `8eabc75a-5759-4b02-8d36-568757167672` and rebundle with `--muse-usage`
  before submitting, or kit check may warn on thinking_priced.
- Kit check result: run 2026-11-28T23:21:25Z on commit `4931e17`:
  **14 passed, 0 failed, 5 skipped, 5 checked at submission** — "ok: every
  check run here passes". Transcript gates all pass: reproduces 63.9%
  (804/1258 lines authored, entrypoint main.ts 8 authored lines), turns 56,
  priced (1 usage record), revised (test-cdp.mjs from 4 messages),
  in-window, wellformed, run record matches. The 5 at-submission items
  (repo public, repo owner, repo created after open, commit pushed,
  duplicate snapshot) are the finisher's job in the Box.

## Finishing (SELESAI, run induk 05:53 WIB sesudah builder selesai)

- **Usage re-export:** `evidence/muse-usage.jsonl`, 2 baris dari muse.db apa adanya, tanpa fabrikasi: 1 baris induk `37a50654-75dd-4fcd-9b73-e65710b34e86` (input 2.326.609, output 15.366) + 1 baris builder `8eabc75a-5759-4b02-8d36-568757167672` (input 6.486.290, output 48.846, message `0e0fb065-80db-4fb6-9b3b-70e66aefa7d4`, cocok persis agregat DB), model `ipnext/avocado-5.17-v2` per baris. Commit `814cb71dd79b073ab43f07f253f185396239f64b`.
- **Rebundle (perintah sama persis + `--muse-usage`):** sesi builder `--session` + sesi induk `--parent-session`, `--no-discover --no-family`, `--system-prompt ~/workspace/system/system_prompt.md`, `--prompt-file evidence/prompt.txt --prompt-origin other`, `--prompt-via "scheduled make.fun screen-watch run (cron makefun-screen-watch) delegating this bounty build to a builder subagent"`, `--harness muse --provider meta --model muse-spark-1.3 --effort default`, `--mcp none`, `--out transcripts.tar.gz`. CLI melampirkan 1 usage row builder; baris induk dilewati (sesi induk bukan sesi Muse app terbundel, sesuai pola baku).
- **Bundle v2 (SUBMIT):** `transcripts.tar.gz`, 296.991 bytes, sha256 `df7c8ff6fb3425180738e860a925315caf6ae076daccd3483c24a22f57a88a01`. Bundle v1 (sha `560fb771...`, 259.063 bytes) disimpan sebagai `evidence/bundle-v1.tar.gz`, JANGAN dipakai submit.
- **Kit check v2** (`evidence/kit-check-2.json`, commit `814cb71`): **ok=true, failed=[]**, 14 passed, 5 skipped, 5 checked at submission. `thinking_priced` PASS (usage builder terlampir). Transcript gates lolos semua: reproduces, turns, revised, in-window, run record cocok.
- **Pinned commit untuk finisher:** HEAD sesudah commit laporan ini (lihat `git log`); bundle v2 mem-pin commit `814cb71`.

## Finisher notes

- Repo has NO remote yet; finisher creates `alvenze/lullock-bedtime-puzzle`
  on GitHub, pushes, sets About (homepage bounty URL + topic makefun).
- Bundle SUBMIT adalah v2 sha `df7c8ff6...` di atas (bukan v1).
- Do NOT submit twice; verify `/api/me` before staging.
- No claim code exists yet (nothing submitted).

## Box submit (finisher run, 29 Nov 2026 ~06:30-07:00 WIB) — STOP, Phantom terkunci

- Bundle git lokal: `box-args/lullock-bedtime-puzzle/repo.bundle`, 131.277 byte,
  sha `be369c071ea3`, base64 175.036 byte. HEAD lokal `0baefbdcd3f38b46c3db93a4d678e3623458414f`.
- Box `main` sempat hibernated, di-wake, state running.
- Repo GitHub DIBUAT + PUSH OK: `https://github.com/alvenze/lullock-bedtime-puzzle`,
  remote HEAD `0baefbdcd3f3` cocok dengan HEAD lokal, bersih (0 file kotor).
  About LIVE terverifikasi di halaman repo (screenshot + API): homepage bounty URL
  + topic `makefun`, public, deskripsi terpasang.
- Bundle transkrip v2 di box: `/workspace/lullock/transcripts.tar.gz`, 296.991 byte,
  sha `df7c8ff6fb34` cocok (verifikasi sekali di box).
- `/api/me` sebelum staging: entries array 100 (API mengembalikan maks 100 baris;
  angka ENTERED terakhir yang diketahui dari laporan induk adalah 123, jadi
  verifikasi submit memakai slugCount, bukan total mentah), slugCount Lullock 0,
  `github_login` alvenze, `hidden_links` [] (link GitHub tampil, bukan tersembunyi).
- Staging CDP: form terisi ok (repo, commit `0baefbd...`, title `Lullock`,
  aria-invalid 0, file bundle ok), klik Sign (mouse CDP asli, tab dibawa ke depan),
  lalu pilih wallet "Phantom Detected" (klik mouse CDP asli). Popup Phantom MUNCUL,
  isinya layar unlock: "Enter your password / Unlock / Forgot password".
  Phantom TERKUNCI, tidak ada yang bisa dikonfirmasi. TIDAK ada klik Confirm.
- `/api/me` sesudah stop: slugCount Lullock tetap 0. TIDAK ada submit ganda,
  TIDAK ada entry baru.
- PERINGATAN PENDING: satu request tanda tangan dari klik Sign + pilih Phantom
  masih menggantung di Phantom. Bila Alven unlock, request itu BISA tereksekusi
  sendiri dan entry tersubmit. Run berikut WAJIB cek `/api/me` (slugCount) dulu
  sebelum staging ulang; bila slugCount sudah 1, JANGAN staging ulang.
- Yang Alven perlu lakukan: unlock Phantom di
  https://box.simular.ai/box/cb-099ea443992e/live (ketik password sendiri),
  lalu beri tahu NOIR untuk lanjutkan submit (atau unlock saja dan biarkan
  request menggantung tereksekusi; tetap cek `/api/me` sesudahnya).
- Claim code: TIDAK ADA (belum submitted).

## Box submit (finisher run, 29 Nov 2026 ~08:40-09:05 WIB) — DITOLAK SITUS, 1 check gagal

- /api/me sebelum: entry_count 124 (sesudah news-image-20261128 masuk), slugCount Lullock 0; tanda tangan menggantung dari run ~06:30 TIDAK tereksekusi sendiri sesudah unlock.
- Staging ulang di tab yang sama: form terverifikasi readback (repo alvenze/lullock-bedtime-puzzle, commit 0baefbdcd3f38b46c3db93a4d678e3623458414f, title Lullock, file transcripts.tar.gz terlampir, aria-invalid 0 sesudah Sign), picker "Phantom Detected" diklik, popup Phantom muncul (tidak terkunci, situs make.fun), klik Confirm sendiri.
- Hasil di halaman: "Not submitted. 1 check failed." Cek yang gagal: repo_readme, "README with make.fun badges, failed."
- Sebab (RULES.txt baris 194 kit): README di commit pinned wajib memuat TIGA badge LIVE make.fun sebagai gambar: https://make.fun/badge/u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95.svg dan .../alvenze/lullock-bedtime-puzzle/rank.svg dan .../reward.svg, link ke halaman make.fun; badge statis img.shields.io TIDAK dihitung. README commit 0baefbd hanya punya 3 badge shields.io, jadi gagal di cek situs walau kit check lokal lolos.
- /api/me sesudah: entry_count tetap 124, slugCount 0. Entry TIDAK masuk, kuota tidak terpakai ("Not submitted").
- Perbaikan yang dibutuhkan (tugas builder, bukan restage): ganti 3 badge shields.io di README dengan 3 badge live make.fun di atas, commit baru, finishing ulang (bundle + kit check di commit baru), push, lalu submit dengan commit baru. Tab bounty dibiarkan terbuka.
- Claim code: tidak ada (belum submitted).
