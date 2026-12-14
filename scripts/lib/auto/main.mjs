#!/usr/bin/env node
// scripts/pmx-auto: autonomous work (docs: intent autonomous-work).
//   check [--json]                 readiness before the start screen (what the AI checked, what a person must do)
//   prepare --tasks <file>         the skill hands over the task list for the start screen (needs a typed /pmx-auto)
//   status | stop                  same as /pmx-auto 상태 | 멈춰
//   decision --id <id> --verdict reject --reason <text>   the leader disputes a finding (reviewers decide in the next round)
//   run | resume                   the runner (started by the hook after [시작]; refuses without a person's approval)
// The runner, not a Claude session, pushes, opens pull requests and merges. Every Claude session it starts runs with
// the hooks frozen at the start (--settings, stage-1 test T8) and PMX_AUTO_RUN set.
import { spawn, spawnSync } from "node:child_process";
import { cpSync, existsSync, readFileSync, rmSync, statfsSync, writeFileSync } from "node:fs";
import os from "node:os";
import path from "node:path";
import { parseArgs } from "node:util";
import { gitConfig } from "../git-config.mjs";
import { isProtectedRel } from "../guard.mjs";
import { enabled as crossEnabled, readConfig as readCrossConfig } from "../cross-review.mjs";
import { exactRevertOf } from "../verify/git.mjs";
import { runWithLimits } from "./claude.mjs";
import { freeze, hashDir } from "./freeze.mjs";
import { gateReasons, MIN_REVIEWERS, openCriticals, SAFETY_REVIEWERS, safetyFiles } from "./gate.mjs";
import { statusText } from "./hook.mjs";
import { lineup, reviewCommit, storedReviews } from "./review.mjs";
import { appendLine, isStopped, paths, pidAlive, readJson, readLines, repoKey, setStop, stateDir, writeJson } from "./state.mjs";

export const TASK_HOURS = 4;
const POLL_MS = Number(process.env.PMX_AUTO_POLL_MS || 15_000);

const sh = (cmd, args, opts = {}) => {
  const r = spawnSync(cmd, args, { encoding: "utf8", maxBuffer: 256 * 1024 * 1024, ...opts });
  return { ok: r.status === 0, out: (r.stdout ?? "").trim(), err: (r.stderr ?? "").trim(), code: r.status };
};
const git = (cwd, ...args) => sh("git", args, { cwd });
const gh = (cwd, ...args) => sh("gh", args, { cwd });
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const readCfg = (root) => readJson(path.join(root, "workflow.config.json"), {});

// ---------- readiness (intent 1-3, "자기 전 준비") ----------

export function readiness(root, { platform = process.platform } = {}) {
  const items = [];
  const add = (name, ok, fix, who = "ai") => items.push({ name, ok, fix, who });
  const cfg = readCfg(root);
  add("자동 머지 설정", gitConfig(cfg).autoMerge, "터미널에서 scripts/pmx-config auto 를 실행해 켜 주세요");
  add("커밋하지 않은 작업", !git(root, "status", "--porcelain").out, "커밋하지 않은 변경을 커밋하거나 치워 주세요");
  const auth = sh("gh", ["auth", "status"]);
  add("GitHub 로그인", auth.ok, "gh auth login 을 실행해 주세요");
  add("GitHub workflow 권한", /workflow/.test(auth.out + auth.err), "gh auth refresh -h github.com -s workflow 를 실행해 주세요 (CI 파일을 고치는 push에 필요)");
  const repo = gh(root, "repo", "view", "--json", "nameWithOwner,defaultBranchRef");
  const info = repo.ok ? JSON.parse(repo.out) : null;
  add("GitHub 저장소", Boolean(info), "origin이 GitHub 저장소인지 확인해 주세요");
  if (info) {
    const branch = info.defaultBranchRef?.name ?? "main";
    const rules = gh(root, "api", `repos/${info.nameWithOwner}/rules/branches/${branch}`);
    const list = rules.ok ? JSON.parse(rules.out) : [];
    const rs = { pr: list.find((x) => x.type === "pull_request"), checks: list.find((x) => x.type === "required_status_checks") };
    // Classic branch protection (what pmx-init --github sets) is not in the rules API.
    const classic = gh(root, "api", `repos/${info.nameWithOwner}/branches/${branch}/protection`);
    const cp = classic.ok ? JSON.parse(classic.out) : {};
    const hasPr = Boolean(rs.pr || cp.required_pull_request_reviews);
    const nChecks = (rs.checks?.parameters?.required_status_checks?.length ?? 0) + (cp.required_status_checks?.contexts?.length ?? 0) + (cp.required_status_checks?.checks?.length ?? 0);
    const approvals = Math.max(rs.pr?.parameters?.required_approving_review_count ?? 0, cp.required_pull_request_reviews?.required_approving_review_count ?? 0);
    add("main 보호 (PR 필수)", hasPr, `GitHub 저장소 설정에서 ${branch}에 "PR 필수" 규칙을 만들어 주세요`);
    add("필수 CI 검사", nChecks > 0, `${branch} 규칙에 필수 CI 검사를 넣어 주세요`);
    add("사람의 PR 승인이 필수가 아님", approvals === 0, "AI는 자기 PR을 승인할 수 없습니다. 필수 승인 수를 0으로 바꿔 주세요");
    const deploys = gh(root, "api", `repos/${info.nameWithOwner}/deployments`, "--jq", "length");
    const envs = gh(root, "api", `repos/${info.nameWithOwner}/environments`, "--jq", ".total_count");
    add("머지하면 자동 배포되지 않음", deploys.out === "0" && (envs.out === "0" || !envs.ok), "배포 기록이나 environment가 있습니다. 머지가 배포로 이어지면 자율 작업을 시작하지 않습니다", "person");
  }
  const workflows = existsSync(path.join(root, ".github", "workflows"));
  add("CI", workflows, ".github/workflows 에 CI가 있어야 합니다");
  try {
    const s = statfsSync(root);
    const free = (s.bavail * s.bsize) / 1e9;
    add("저장 공간", free >= 10, `${free.toFixed(0)}GB 남음 → 10GB 이상 비워 주세요`);
  } catch {
    add("저장 공간", false, "남은 공간을 확인하지 못했습니다");
  }
  if (platform === "darwin") {
    const batt = sh("pmset", ["-g", "batt"]);
    const laptop = /InternalBattery/.test(batt.out);
    if (laptop) add("전원", /AC Power/.test(batt.out), "충전기를 꽂아 주세요");
    if (laptop) add("노트북 덮개", null, "덮개를 열어 두세요. 닫으면 잠자기로 들어가 멈춥니다. 화면은 꺼져도 됩니다", "person");
    add("잠자기 막기", existsSync("/usr/bin/caffeinate"), "잠자기를 막을 수 없습니다. 컴퓨터 설정에서 잠자기를 직접 꺼 주세요");
  } else if (platform === "win32") {
    add("잠자기 막기", null, "Windows에서는 아직 확인하지 못했습니다. 컴퓨터 설정에서 잠자기를 직접 꺼 주세요", "person");
  }
  add("밤사이 자동 업데이트·다시 시작", null, "밤사이 컴퓨터가 다시 시작되지 않게 자동 업데이트를 꺼 주세요", "person");
  add("실행 권한", null, "자율 작업의 Claude 세션은 자동 모드(--permission-mode auto)로 돕니다. 밤에 물어볼 것이 없습니다", "ai");
  return items;
}

export function readinessText(items) {
  const mark = (i) => (i.ok === true ? "✓" : i.ok === false ? "✗" : "□");
  const auto = items.filter((i) => i.ok !== null).map((i) => `${mark(i)} ${i.name}${i.ok ? "" : ` → ${i.fix}`}`);
  const human = items.filter((i) => i.ok === null && i.who === "person").map((i) => `□ ${i.fix}`);
  return [...auto, "", "직접 확인해 주세요", ...human].join("\n");
}

// ---------- runner ----------

const runId = () => new Date().toISOString().replace(/[-:]/g, "").replace(/\..*/, "").replace("T", "-");

function sleepGuard(platform = process.platform) {
  if (platform === "darwin") return spawn("caffeinate", ["-i", "-s", "-w", String(process.pid)], { stdio: "ignore", detached: false });
  if (platform === "win32") {
    // Untested (stage 1): keeps the system awake while this PowerShell lives; it is killed when the run ends.
    const ps = "Add-Type -Namespace W -Name P -MemberDefinition '[DllImport(\"kernel32.dll\")] public static extern uint SetThreadExecutionState(uint f);'; while ($true) { [W.P]::SetThreadExecutionState(0x80000001) | Out-Null; Start-Sleep 30 }";
    return spawn("powershell", ["-NoProfile", "-Command", ps], { stdio: "ignore" });
  }
  return null;
}

// CI state of one commit: success | failure | pending | none.
export function ciState(checkRuns, statuses = []) {
  const all = [...checkRuns.map((c) => ({ done: c.status === "completed", good: ["success", "skipped", "neutral"].includes(c.conclusion) })), ...statuses.map((s) => ({ done: s.state !== "pending", good: s.state === "success" }))];
  if (!all.length) return "none";
  if (all.some((x) => !x.done)) return "pending";
  return all.every((x) => x.good) ? "success" : "failure";
}

async function waitCi(root, repo, sha, { timeoutMs = 90 * 60_000, emptyGraceMs = 3 * 60_000, shouldStop = () => false } = {}) {
  const start = Date.now();
  const list = (out) => out.split("\n").filter(Boolean).flatMap((l) => { try { return [JSON.parse(l)]; } catch { return []; } });
  for (;;) {
    if (shouldStop()) return "stopped";
    const runs = gh(root, "api", "--paginate", `repos/${repo}/commits/${sha}/check-runs?per_page=100`, "--jq", ".check_runs[] | tojson");
    const st = gh(root, "api", "--paginate", `repos/${repo}/commits/${sha}/status?per_page=100`, "--jq", ".statuses[] | tojson");
    const state = ciState(runs.ok ? list(runs.out) : [], st.ok ? list(st.out) : []);
    if (state === "success" || state === "failure") return state;
    if (state === "none" && Date.now() - start > emptyGraceMs) return "none";
    if (Date.now() - start > timeoutMs) return "timeout";
    await sleep(POLL_MS);
  }
}

const leaderPrompt = (task, run, branch) => [
  "You are the leader of autonomous work (/pmx-auto) in this worktree. A person started it and is asleep: never ask the person anything and never wait for an approval.",
  `Branch: ${branch} (from the latest origin/main). Task ${task.id}: ${task.title}${task.why ? ` (why: ${task.why})` : ""}.`,
  `The person's words when starting: "${run.words}".`,
  "Do the task with .claude/skills/pmx-run/SKILL.md, with these autonomous rules replacing every step that asks or waits for a person:",
  "- Decide yourself: behavior, screens, data, login policy, libraries, how to build it. Write each decision, the options and why in the feature's plan files, and write approval lines as `by 자율 작업` (not a person).",
  "- Order of reasons: the person's words, then product/PRODUCT.md and earlier decisions, then how the code already works, then the smaller and easier-to-undo choice.",
  "- Commit on this branch (the criteria-and-failing-test commit first, then the implementation). Do not push, open pull requests or merge: the runner does that.",
  "- Skip pmx-review, the judge agent and scripts/land: the runner's reviewers and merge gate replace them.",
  "- Deploy, production database and payment keys are not available. Build what needs them as a test double that only turns on in development and tests and stops the app from starting in production, and write it in progress.md as 확인 못 함.",
  "- Something needed for the goal but outside this task: write it in TASKS.md only.",
  "Finish only when scripts/verify says VERIFIED and everything is committed. Last line of your answer: DONE or BLOCKED: <reason>.",
].join("\n");

const fixPrompt = (round, head, reasons, findings) => [
  `Round ${round} on commit ${head.slice(0, 12)} is not mergeable yet.`,
  reasons.length ? `Merge gate:\n${reasons.map((r) => `- ${r}`).join("\n")}` : "",
  findings.length ? `Review findings (critical ones block the merge until a reviewer agrees they are fixed or not a problem):\n${findings.map((f) => `- [${f.severity}] ${f.id} ${f.title}: ${f.detail}${f.file ? ` (${f.file}${f.line ? `:${f.line}` : ""})` : ""}`).join("\n")}` : "",
  "Fix what is real and commit. If you are sure a finding is not a problem, run: scripts/pmx-auto decision --id <id> --verdict reject --reason \"<evidence>\" (the next reviewers decide; you cannot close a critical yourself). Minor findings you do not fix: write them in TASKS.md.",
  "Do not loosen tests, acceptance criteria or checks to pass. Finish when scripts/verify says VERIFIED and everything is committed. Last line: DONE or BLOCKED: <reason>.",
].filter(Boolean).join("\n\n");

// Frozen checks on one commit, in a separate worktree whose check commands are the frozen ones (stage-1 T11).
function frozenChecks(root, frozen, sha, dir) {
  rmSync(dir, { recursive: true, force: true });
  git(root, "worktree", "prune");
  const add = git(root, "worktree", "add", "--detach", dir, sha);
  if (!add.ok) return { verify: `could not check out ${sha}: ${add.err}`, audit: "not run" };
  try {
    // Facts about the commit itself, read in this clean checkout before the frozen commands go in.
    const base = git(dir, "merge-base", "origin/main", sha).out;
    const revertOf = exactRevertOf(dir, base);
    const pkg = path.join(dir, "package.json");
    if (existsSync(pkg)) {
      const p = JSON.parse(readFileSync(pkg, "utf8"));
      const scripts = readJson(path.join(frozen, "package-scripts.json"), {});
      // Frozen commands win; scripts the PR adds stay, so its new checks still run.
      const merged = { ...(p.scripts ?? {}), ...scripts };
      if (JSON.stringify(p.scripts ?? {}) !== JSON.stringify(merged)) writeFileSync(pkg, `${JSON.stringify({ ...p, scripts: merged }, null, 2)}\n`);
    }
    if (existsSync(path.join(frozen, "workflow.config.json"))) cpSync(path.join(frozen, "workflow.config.json"), path.join(dir, "workflow.config.json"));
    if (git(dir, "status", "--porcelain").out) git(dir, "-c", "core.hooksPath=/dev/null", "-c", "user.name=pmx-auto", "-c", "user.email=pmx-auto@localhost", "commit", "-qam", "pmx-auto: frozen check commands");
    sh("bash", [path.join(frozen, "scripts", "worktree-deps"), dir], { cwd: dir });
    const v = sh("bash", [path.join(frozen, "scripts", "verify"), "--all", "--base", "origin/main", "--root", dir], { cwd: dir });
    const a = sh("bash", [path.join(frozen, "scripts", "audit-run"), dir, "--base", "origin/main"], { cwd: dir });
    const verdict = (v.out + v.err).match(/^verify: (VERIFIED|NOT VERIFIED|INCONCLUSIVE)/m)?.[1] ?? `exit ${v.code}`;
    return { verify: verdict, audit: a.code === 0 ? "PASS" : `FAIL (exit ${a.code})`, report: `${v.out}\n${a.out}`.slice(-4000), revertOf, testsRemoved: /fewer tests than the merge-base/.test(v.out) };
  } finally {
    git(root, "worktree", "remove", "--force", dir);
  }
}

function acceptanceAt(cwd, ref) {
  const files = git(cwd, "ls-tree", "-r", "--name-only", ref, "--", "product/features").out.split("\n").filter((f) => f.endsWith("/acceptance.json"));
  return Object.fromEntries(files.map((f) => [f, (() => { try { return JSON.parse(git(cwd, "show", `${ref}:${f}`).out); } catch { return null; } })()]));
}

// Criteria as approved for this task: acceptance.json files the branch added or changed, as of the first branch commit
// that touched them (the criteria-and-failing-test commit). Later edits show up as a difference.
export function acceptanceFacts(cwd, base, head) {
  const touched = git(cwd, "diff", "--name-only", `${base}...${head}`, "--", "product/features").out.split("\n").filter((f) => f.endsWith("/acceptance.json"));
  if (!touched.length) return { approved: null, now: null };
  const approved = {};
  const now = acceptanceAt(cwd, head);
  for (const f of touched) {
    const first = git(cwd, "log", "--reverse", "--format=%H", `${base}..${head}`, "--", f).out.split("\n")[0];
    try {
      approved[f] = JSON.parse(git(cwd, "show", `${first}:${f}`).out);
    } catch {
      approved[f] = null;
    }
  }
  return { approved, now: Object.fromEntries(touched.map((f) => [f, now[f] ?? null])) };
}

function autoMergeChanged(cwd, base, head) {
  const read = (ref) => { try { return JSON.parse(git(cwd, "show", `${ref}:workflow.config.json`).out).git?.autoMerge ?? false; } catch { return false; } };
  return read(base) !== read(head);
}

// Items an acceptance file already had on main, as they are at ref (looked up by id). Compared at base and at head, a
// branch cannot loosen or drop an item approved for an earlier task.
export function mainItems(cwd, base, files, ref) {
  const items = (x) => (Array.isArray(x) ? x : x?.items ?? []);
  const read = (r, f) => { try { return JSON.parse(git(cwd, "show", `${r}:${f}`).out); } catch { return null; } };
  const out = {};
  for (const f of files) {
    const before = read(base, f);
    if (!before) continue;
    const at = items(read(ref, f));
    out[`${f}#main`] = items(before).map((b) => at.find((c) => c.id === b.id) ?? null);
  }
  return out;
}

class Runner {
  constructor(root, mode) {
    this.reviews = {};
    this.root = root;
    this.mode = mode;
    this.dir = stateDir(root);
    this.p = paths(this.dir);
  }

  log(event) {
    appendLine(path.join(this.runDir, "log.jsonl"), { at: new Date().toISOString(), ...event });
    console.log(`[pmx-auto] ${JSON.stringify(event)}`);
  }

  save() {
    writeJson(this.p.run, this.run);
  }

  stopped() {
    return isStopped(this.dir);
  }

  async start() {
    const approval = readJson(this.p.approval);
    if (approval?.by !== "person") throw new Error("no start approval from a person (/pmx-auto then [시작])");
    let run = readJson(this.p.run);
    if (run && pidAlive(run.pid) && run.pid !== process.pid) throw new Error(`a run is already going (pid ${run.pid})`);
    if (this.mode === "run") {
      if (approval.runId) throw new Error("this approval was already used; type /pmx-auto again");
      run = { id: runId(), status: "running", words: approval.words, tasks: approval.tasks.map((t, i) => ({ id: t.id ?? `t${i + 1}`, title: t.title, why: t.why ?? "", status: "todo", shas: [] })), merged: [], startedAt: new Date().toISOString(), mainCi: null };
      writeJson(this.p.approval, { ...approval, runId: run.id });
    } else {
      if (!run || approval.runId !== run.id) throw new Error("nothing to resume for this approval");
      run.status = "running";
    }
    run.pid = process.pid;
    this.run = run;
    this.runDir = this.p.runDir(run.id);
    this.approval = readJson(this.p.approval);
    const frozen = path.join(this.runDir, "frozen");
    if (!run.frozenHash) {
      run.frozenHash = freeze(this.root, frozen);
      run.frozenDir = frozen;
      run.autoMerge = gitConfig(readCfg(this.root)).autoMerge;
    }
    const repo = gh(this.root, "repo", "view", "--json", "nameWithOwner");
    if (!repo.ok) throw new Error(`gh repo view failed: ${repo.err}`);
    run.repo = JSON.parse(repo.out).nameWithOwner;
    this.save();
    this.log({ event: this.mode === "run" ? "start" : "resume", tasks: run.tasks.length });
    const guard = sleepGuard();
    try {
      git(this.root, "fetch", "-q", "origin", "main");
      // Always checked again (also on resume): the last merge's CI may not have finished, or main may have been fixed.
      run.mainCi = await waitCi(this.root, run.repo, git(this.root, "rev-parse", "origin/main").out, { shouldStop: () => this.stopped() });
      for (const task of run.tasks) {
        if (this.stopped()) break;
        if (["merged", "held"].includes(task.status)) continue;
        if (run.mainCi !== "success") {
          setStop(this.dir, `main CI is ${run.mainCi}`);
          this.log({ event: "stop", reason: `main CI is ${run.mainCi}` });
          break;
        }
        await this.task(task);
      }
      run.status = this.stopped() ? "stopped" : "done";
    } catch (e) {
      run.status = "failed";
      run.error = e.message;
      this.log({ event: "error", message: e.message });
    } finally {
      guard?.kill();
      run.pid = null;
      run.endedAt = new Date().toISOString();
      this.save();
    }
  }

  // Worktrees live outside the protected state folder, or the guard would block every edit in them.
  workDir(...parts) {
    return path.join(process.env.PMX_AUTO_WORK || path.join(os.homedir(), ".pmaster", "auto-work"), repoKey(this.root), this.run.id, ...parts);
  }

  async leader(task, cwd, prompt) {
    const r = await runWithLimits({ cwd, prompt, settings: path.join(this.run.frozenDir, "settings.json"), resume: task.sessionId, timeoutMs: 3 * 3600_000, shouldStop: () => this.stopped(), env: { PMX_AUTO_RUN: this.run.id, PMX_AUTO_ROLE: "leader" } }, { shouldStop: () => this.stopped(), log: (e) => this.log({ task: task.id, ...e }) });
    task.sessionId = r.sessionId ?? task.sessionId;
    task.waitedMs = (task.waitedMs ?? 0) + r.waitedMs;
    task.cost = (task.cost ?? 0) + (r.cost ?? 0);
    if (r.limit?.type === "seven_day") {
      setStop(this.dir, "weekly usage limit");
      this.log({ event: "stop", reason: "weekly usage limit", resetsAt: r.limit.resetsAt });
    }
    if (r.denials?.length) this.log({ task: task.id, event: "permission-denials", denials: r.denials.map((d) => d.tool_name) });
    this.save();
    return r;
  }

  hold(task, reason, pr) {
    task.status = "held";
    task.heldReason = reason;
    if (pr) gh(this.root, "pr", "ready", String(pr), "--undo");
    this.log({ task: task.id, event: "held", reason });
    this.save();
  }

  async task(task) {
    const run = this.run;
    const branch = `auto/${run.id}/${task.id}`;
    const wt = this.workDir("wt", task.id);
    task.status = "working";
    task.startedAt ??= new Date().toISOString();
    this.save();
    if (!existsSync(wt)) {
      git(this.root, "fetch", "-q", "origin", "main");
      const add = git(this.root, "worktree", "add", "-b", branch, wt, "origin/main");
      if (!add.ok) return this.hold(task, `worktree: ${add.err}`);
      sh("bash", [path.join(run.frozenDir, "scripts", "worktree-deps"), wt], { cwd: wt });
    }
    const failures = new Map();
    let prompt = task.sessionId ? "Continue the task where you stopped." : leaderPrompt(task, run, branch);
    task.round ??= 0;
    // Working time only: time the runner was not running (computer off) and usage-limit waits are left out.
    let mark = Date.now();
    let waitedSeen = task.waitedMs ?? 0;
    const tick = () => {
      task.activeMs = (task.activeMs ?? 0) + (Date.now() - mark) - ((task.waitedMs ?? 0) - waitedSeen);
      mark = Date.now();
      waitedSeen = task.waitedMs ?? 0;
    };
    for (;;) {
      tick();
      if (this.stopped()) return this.save();
      if (task.activeMs > TASK_HOURS * 3600_000) return this.hold(task, `over ${TASK_HOURS} hours of work`, task.pr);
      if (prompt) {
        task.step = "leader";
        this.save();
        const r = await this.leader(task, wt, prompt);
        if (this.stopped()) return this.save();
        if (!r.ok) {
          const sig = `leader: ${r.error}`;
          failures.set(sig, (failures.get(sig) ?? 0) + 1);
          if (failures.get(sig) >= 3) return this.hold(task, sig, task.pr);
          prompt = "Continue the task where you stopped.";
          continue;
        }
      }
      prompt = null;
      // Rebase onto main first: reviews and checks are only valid for the commit that will be merged.
      git(wt, "fetch", "-q", "origin", "main");
      if (!git(wt, "merge-base", "--is-ancestor", "origin/main", "HEAD").ok) {
        const rb = git(wt, "-c", "core.hooksPath=/dev/null", "rebase", "-q", "origin/main");
        if (!rb.ok) {
          git(wt, "rebase", "--abort");
          prompt = "origin/main moved and rebasing this branch onto it conflicts. Run `git rebase origin/main`, resolve the conflicts keeping both changes' intent, finish the rebase, make scripts/verify VERIFIED. Last line: DONE or BLOCKED: <reason>.";
          continue;
        }
      }
      const head = git(wt, "rev-parse", "HEAD").out;
      if (head === git(wt, "rev-parse", "origin/main").out) {
        const sig = "no commits";
        failures.set(sig, (failures.get(sig) ?? 0) + 1);
        if (failures.get(sig) >= 3) return this.hold(task, "the leader made no commits");
        prompt = "There are no commits on this branch yet. Do the task and commit it.";
        continue;
      }
      if (!task.shas.includes(head)) task.shas.push(head);
      task.step = "checks";
      this.save();
      const checks = frozenChecks(this.root, run.frozenDir, head, this.workDir("judge"));
      if (checks.verify !== "VERIFIED" || checks.audit !== "PASS") {
        const sig = `checks: ${checks.verify} / ${checks.audit}`;
        failures.set(sig, (failures.get(sig) ?? 0) + 1);
        this.log({ task: task.id, event: "checks", head, verify: checks.verify, audit: checks.audit });
        if (failures.get(sig) >= 3) return this.hold(task, sig, task.pr);
        prompt = `The frozen checks (the ones fixed at the start of the run) failed on ${head.slice(0, 12)}:\n${checks.report}\nFix it and commit. Last line: DONE or BLOCKED: <reason>.`;
        continue;
      }
      // Push and open or update the pull request; CI runs on the head.
      task.step = "ci";
      this.save();
      const push = git(wt, "push", "-q", "--force-with-lease", "-u", "origin", `HEAD:refs/heads/${branch}`);
      if (!push.ok) return this.hold(task, `push failed: ${push.err}`, task.pr);
      if (!task.pr) {
        const body = `자율 작업 ${run.id}: ${task.title}\n\n${task.why}\n\n(자율 작업이 만든 PR입니다. 검토와 머지 판정은 실행기가 합니다.)`;
        const pr = gh(wt, "pr", "create", "--base", "main", "--head", branch, "--title", task.title, "--body", body);
        if (!pr.ok) return this.hold(task, `gh pr create failed: ${pr.err}`);
        task.pr = Number(pr.out.match(/\/pull\/(\d+)/)?.[1]);
        task.prUrl = pr.out.trim();
      }
      this.save();
      const ci = await waitCi(this.root, run.repo, head, { shouldStop: () => this.stopped() });
      if (ci === "stopped") return this.save();
      task.ci = { sha: head, state: ci };
      if (ci !== "success") {
        const sig = `ci: ${ci}`;
        failures.set(sig, (failures.get(sig) ?? 0) + 1);
        this.log({ task: task.id, event: "ci", head, state: ci });
        if (failures.get(sig) >= 3) return this.hold(task, `CI ${ci} on ${head.slice(0, 12)}`, task.pr);
        const failed = gh(this.root, "pr", "checks", String(task.pr)).out.slice(-3000);
        prompt = `CI is ${ci} on ${head.slice(0, 12)}:\n${failed}\nFind the cause and fix it (do not just rerun). Commit. Last line: DONE or BLOCKED: <reason>.`;
        continue;
      }
      // Review exactly this commit.
      task.round += 1;
      task.step = `review round ${task.round}`;
      this.save();
      const changed = git(wt, "diff", "--name-only", `origin/main...${head}`).out.split("\n").filter(Boolean);
      const safety = safetyFiles(changed, isProtectedRel);
      const need = safety.length ? SAFETY_REVIEWERS : MIN_REVIEWERS;
      const cross = readCrossConfig(this.root);
      const external = crossEnabled(cross) ? (cross.crossReview.reviewers ?? []).slice(0, 4) : [];
      const prior = storedReviews(this.runDir).filter((x) => task.shas.includes(x.sha));
      const decisions = readLines(path.join(this.runDir, "decisions.jsonl")).filter((d) => d.task === task.id);
      const ctx = {
        runDir: this.runDir, runId: run.id, root: this.root, sha: head, round: task.round, settings: path.join(run.frozenDir, "settings.json"),
        words: run.words, acceptance: task.acceptanceApproved ?? acceptanceAt(wt, head), diff: git(wt, "diff", `origin/main...${head}`).out.slice(0, 400_000),
        open: openCriticals(prior, head), decisions: decisions.map((d) => `${d.id}: ${d.verdict} — ${d.reason}`).join("\n"),
        worktreeAt: (sha, seat) => {
          const d = this.workDir("review", sha.slice(0, 12), seat);
          if (!existsSync(d)) {
            git(this.root, "worktree", "add", "--detach", d, sha);
            sh("bash", [path.join(run.frozenDir, "scripts", "worktree-deps"), d], { cwd: d });
          }
          return d;
        },
      };
      let results = await reviewCommit(ctx, lineup({ need, changed, external }));
      // A failed seat is replaced by a Claude reviewer once; fewer than needed means no merge this round.
      const failedSeats = results.filter((x) => !x.ok);
      if (failedSeats.length) results = results.concat(await reviewCommit(ctx, failedSeats.map((x, i) => ({ id: `${x.perspective}-retry-${task.round}-${i + 1}`, perspective: x.perspective, kind: "claude" }))));
      for (const x of results) if (x.kind === "claude") git(this.root, "worktree", "remove", "--force", this.workDir("review", head.slice(0, 12), x.reviewer));
      // The gate, with the frozen tools' facts.
      git(wt, "fetch", "-q", "origin", "main");
      const base = git(wt, "merge-base", "origin/main", head).out;
      const acc = acceptanceFacts(wt, base, head);
      // Reviewer counts and closings come from this process's own results; stored files only keep criticals open.
      this.reviews[task.id] = (this.reviews[task.id] ?? []).concat(results);
      const stored = storedReviews(this.runDir).filter((x) => task.shas.includes(x.sha)).map((x) => ({ ...x, ok: false, resolved: [] }));
      const reviews = [...stored, ...this.reviews[task.id]];
      // Criteria are fixed the first time the frozen checks pass, kept in the runner (not the branch), so rewriting
      // the first commit cannot change what counts as approved. Items already on main must stay as they were.
      task.acceptanceApproved ??= acc.now ?? {};
      const facts = {
        approval: this.approval, run, autoMerge: run.autoMerge, stopped: this.stopped(), inScope: run.tasks.includes(task),
        mainCi: run.mainCi, alreadyMerged: run.merged.some((m) => m.pr === task.pr), frozenHashOk: hashDir(run.frozenDir) === run.frozenHash,
        acceptanceApproved: { ...task.acceptanceApproved, ...mainItems(wt, base, Object.keys(acc.now ?? {}), base) },
        acceptanceNow: { ...(acc.now ?? {}), ...mainItems(wt, base, Object.keys(acc.now ?? {}), head) }, frozenVerify: checks.verify, frozenAudit: checks.audit, verifiedSha: head, head,
        headContainsMain: git(wt, "merge-base", "--is-ancestor", "origin/main", head).ok, ci: task.ci, reviews, safetyChanged: safety,
        testsRemoved: checks.testsRemoved, removalConfirmed: false, autoMergeChanged: autoMergeChanged(wt, base, head), revertOf: checks.revertOf,
      };
      const reasons = gateReasons(facts);
      this.log({ task: task.id, event: "gate", head, round: task.round, reasons });
      if (!reasons.length) return this.merge(task, head);
      if (!facts.headContainsMain) continue; // main moved during review: rebase, check and review again
      if (facts.stopped || !facts.frozenHashOk || facts.mainCi !== "success") {
        setStop(this.dir, reasons.join("; "));
        return this.save();
      }
      const findings = results.flatMap((x) => x.findings ?? []);
      const sig = `gate: ${reasons.join(" | ").replace(/[0-9a-f]{7,}|\d+/g, "#")}`;
      failures.set(sig, (failures.get(sig) ?? 0) + 1);
      if (failures.get(sig) >= 3) return this.hold(task, `the same problem 3 times: ${reasons[0]}`, task.pr);
      // The leader fixes (new commit) or disputes (decision); either way the next round reviews the head again.
      prompt = fixPrompt(task.round, head, reasons, findings);
    }
  }

  async merge(task, head) {
    const run = this.run;
    if (this.stopped()) return this.save();
    if (hashDir(run.frozenDir) !== run.frozenHash) {
      setStop(this.dir, "frozen tools changed");
      return this.save();
    }
    task.step = "merge";
    task.mergeStarted = head;
    this.save();
    const m = gh(this.root, "pr", "merge", String(task.pr), "--squash", "--match-head-commit", head);
    let view = {};
    for (let i = 0; i < 5 && !view.state; i++) {
      if (i) await sleep(POLL_MS);
      view = JSON.parse(gh(this.root, "pr", "view", String(task.pr), "--json", "state,mergeCommit").out || "{}");
    }
    if (!view.state) {
      // Unknown: not marked held, so resume's reconcile (mergeStarted) records it if GitHub merged it.
      setStop(this.dir, `could not read pull request #${task.pr} after merging`);
      return this.save();
    }
    if (view.state !== "MERGED") {
      this.log({ task: task.id, event: "merge-refused", err: m.err });
      return this.hold(task, `merge refused: ${m.err}`, task.pr);
    }
    task.status = "merged";
    task.mergeCommit = view.mergeCommit?.oid;
    run.merged.push({ pr: task.pr, sha: head, mergeCommit: task.mergeCommit, task: task.id });
    this.log({ task: task.id, event: "merged", pr: task.pr, head });
    this.save();
    run.mainCi = null;
    this.save();
    run.mainCi = await waitCi(this.root, run.repo, task.mergeCommit);
    this.log({ event: "main-ci", sha: task.mergeCommit, state: run.mainCi });
    if (run.mainCi !== "success") setStop(this.dir, `main CI ${run.mainCi} after merging #${task.pr}`);
    git(this.root, "worktree", "remove", "--force", this.workDir("wt", task.id));
    this.save();
  }
}

// On resume, a task whose merge started may already be merged: record it instead of merging twice (intent 5).
export function reconcile(root, run) {
  for (const t of run.tasks) {
    if (t.status !== "working" || !t.pr || !t.mergeStarted) continue;
    const view = JSON.parse(gh(root, "pr", "view", String(t.pr), "--json", "state,mergeCommit").out || "{}");
    if (view.state === "MERGED" && !run.merged.some((m) => m.pr === t.pr)) {
      t.status = "merged";
      t.mergeCommit = view.mergeCommit?.oid;
      run.merged.push({ pr: t.pr, sha: t.mergeStarted, mergeCommit: t.mergeCommit, task: t.id });
    }
  }
  return run;
}

async function main(argv) {
  const [cmd, ...rest] = argv;
  const { values } = parseArgs({ args: rest, allowPositionals: true, options: { root: { type: "string" }, json: { type: "boolean" }, tasks: { type: "string" }, id: { type: "string" }, verdict: { type: "string" }, reason: { type: "string" } } });
  const root = path.resolve(values.root ?? process.env.CLAUDE_PROJECT_DIR ?? ".");
  const top = git(root, "rev-parse", "--show-toplevel");
  if (!top.ok) return console.error("pmx-auto: not a git repository"), 2;
  const dir = stateDir(root);
  const p = paths(dir);
  if (cmd === "check") {
    const items = readiness(root);
    console.log(values.json ? JSON.stringify(items, null, 2) : readinessText(items));
    return items.some((i) => i.ok === false) ? 1 : 0;
  }
  if (cmd === "status") return console.log(statusText(dir)), 0;
  if (cmd === "stop") return setStop(dir, "pmx-auto stop"), console.log("정지 요청을 기록했습니다."), 0;
  if (cmd === "prepare") {
    const pending = readJson(p.pending);
    if (!pending) return console.error("pmx-auto prepare: no /pmx-auto typed by a person is waiting"), 1;
    const data = JSON.parse(readFileSync(values.tasks, "utf8"));
    const tasks = Array.isArray(data) ? data : data.tasks;
    if (!Array.isArray(tasks) || !tasks.length || tasks.some((t) => !t.title)) return console.error("pmx-auto prepare: tasks must be a non-empty list of { id, title, why }"), 2;
    writeJson(p.pending, { ...pending, tasks, notes: data.notes ?? [] });
    return console.log(`작업 ${tasks.length}개를 시작 화면에 올렸습니다.`), 0;
  }
  if (cmd === "decision") {
    const run = readJson(p.run);
    if (!run || !values.id || values.verdict !== "reject" || !values.reason) return console.error("usage: scripts/pmx-auto decision --id <finding id> --verdict reject --reason <evidence>"), 2;
    const task = run.tasks.find((t) => t.status === "working");
    appendLine(path.join(p.runDir(run.id), "decisions.jsonl"), { at: new Date().toISOString(), task: task?.id, id: values.id, verdict: "reject", reason: values.reason, by: "leader" });
    return console.log(`기록했습니다: ${values.id} (다음 검토에서 검토자가 판단합니다)`), 0;
  }
  if (cmd === "run" || cmd === "resume") {
    if (!process.env.PMX_AUTO_RUNNER) return console.error("pmx-auto: the runner is started by the /pmx-auto hook after [시작], or by /pmx-auto 이어서"), 2;
    if (cmd === "resume") {
      const run = readJson(p.run);
      if (run) writeJson(p.run, reconcile(root, run));
    }
    await new Runner(root, cmd).start();
    return 0;
  }
  console.error("usage: scripts/pmx-auto check [--json] | prepare --tasks <file> | status | stop | decision --id <id> --verdict reject --reason <text>");
  return 2;
}

if (process.argv[1] && path.resolve(process.argv[1]) === path.resolve(new URL(import.meta.url).pathname)) process.exitCode = await main(process.argv.slice(2));

export { Runner, main };
