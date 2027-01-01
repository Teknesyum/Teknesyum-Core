# Changelog

## v0.100.0

- Session names carry the project and the job, never a file path or address; Codex titles are applied over its flattened preview; worker tasks are named by round and job; a finished task that comes back says so; work is shared by weekly limit

## v0.99.2

- Claude plays a soft sound when its turn ends, except while a background job is still running or in headless runs; mute it with events.done.muted

## v0.99.1

- Core no longer sends desktop notifications: when a background job ends, Claude wakes and reports in the chat. In Antigravity, asking for the --- session name now brings its format, and phrases such as 'core'a rapor sun' bring the log command.

## v0.99.0

- Remove the progress bar, its percentages and time estimates: `progress.js`, the statusline bar and the band bar are gone; a hand-written bar is still sent back. A long background job in Claude now notifies after five minutes, every ten minutes, and once more when it finishes, fails or stops. `is.js bekle` waits for worker reports in the background without tokens and wakes Claude when they are in, so the owner need not write "done".

## v0.98.2

- Read Claude's limit again before every handout, print the limit table for a single agent too, and start Codex sessions without the status summary line

## v0.98.1

- A greeting no longer becomes the session name: the session is called `--- Sohbet` until the first real request gives the topic.

## v0.98.0

- Bind the project skeletons to Teknesyum-UI 0.41.0: its generated theme files, a theme picker in every window, no theme reader of their own. Keep the managing agent on the three-agent road: is.js shows the limits before work goes out, warns when the chosen agent has too little left, announces finished reports at session start, and points to itself when a prompt for another agent is written by hand. A line that is only a path or an address no longer counts as a job, and a refused delete says when the path came through a variable.

## v0.97.0

- Start a new project that builds and opens with scaffold.js iskelet: web, Rust, WPF or Avalonia, texts in locales, colours and fonts in theme, locked dependencies. Keep the Codex edition where it is unless a release note says --codex, so its hooks are not asked for trust again after every release.

## v0.96.2

- Codex worker sessions take their task's name even when Codex ends each prompt line with a backslash, and in Antigravity the name replaces the title the app wrote itself.

## v0.96.1

- Antigravity conversations get their Core name from the hook, or from one short command the desktop agent runs. Approval files are accepted by their decision, and the limit table says when Codex is not running Core's hooks.

## v0.96.0

- Session names now work per app: each app has its own T0 seat, worker sessions are named after their task, and the Codex edition applies the name through its official app-server call. The Antigravity edition reads the prompt more reliably and no longer repeats prompt work within a turn. The limit table shows how long each agent takes per task size.

## v0.95.0

- Three-agent work: is.js opens job folders, checks and hands out worker tasks, and accepts them only when the worker stayed inside its files. bus.js limit shows the remaining 5-hour and weekly limits of Claude, Codex and Antigravity and learns what a task costs. Worker prompts skip the closing format and ledger reminders. Fixed: state sync could hide an update when one machine's clock was behind.

## v0.94.2

- A manager session named with a word after T0 keeps its seat, so a second session is no longer named T0

## v0.94.1

- Updating the Antigravity and Codex editions works while the host holds their folder open

## v0.94.0

- Claude, Antigravity and Codex editions carry one version and are updated together by release.js publish; the Codex adapter lives in the repository; every session leaves a report in .claude/bus/reports, bus.js status shows who did what; touch records are locked, one warning no longer hides the next, and a live agent's handoff is not overwritten

## v0.93.1

- The progress bar draws only the session's own job list, so a second session in the same folder no longer shows another session's work. Job lists under long paths no longer share one progress record. On Linux and macOS a wipe under $env:TEMP asks first, as on Windows.

## v0.93.0

- Agent bus: one line when another agent (Antigravity, Codex, another session) wrote the file you are about to edit; zero tokens alone. New-project note names the owner's default stack (Rust first, spring motion scaffold). Antigravity plugin is teknesyum-core-ag with the Core version.

## v0.92.2

- Denylist: a whole-tree git checkout/restore that drops uncommitted work is denied until the owner says yes; one path or --staged passes

## v0.92.1

- Session title follows the work: a --- <Topic> title moves to the new topic after two substantial prompts in a row share no word with it

## v0.92.0

- Antigravity adapter: setup.js --host antigravity writes a native plugin (hooks.json and rules block) under ~/.gemini/config/plugins; denylist, counting, job and evidence gates run through host.js

## v0.91.0

- A minute line drives the bar: its own n/m ratio with the label verbatim below, no job count and no extrapolated time; a label saying ~m dk counts as a minute line

## v0.90.0

- Progress bar: minute lines (n/m dk) show the script's estimate, the start resets when open lines change and old extrapolations are dropped; progress.js updates a line whose estimate changed in place; the bar is drawn only for jobs over 5 minutes, stops at 99% while open and says when an estimate is passed or a background job still runs. Commands that background a job with &, nohup or Start-Job are denied toward run_in_background.

## v0.89.0

- Final replies end with the jobs bar (the desktop app draws no statusline), the old-bar gate says Core draws it; Stop blocks ask for the fix only; link checks also try the session's starting folder. Haiku delegation examined, not built (bench §17-19).

## v0.88.0

- Progress: first jobs.md edit says where the bar is drawn, hand-written progress percents are sent back; .claude/t0 counts only in !Tmp; dv mark and DEVIR.md receipt make the handoff protocol standard

## v0.87.0

- A shared folder can give the ledger and handoff to one session: .claude/t0 names the owner, the other sessions neither see nor write them

## v0.86.0

- Progress bar has 50 cells with a deterministic one-percent wobble, reads a second session's jobs file, and moves during background jobs through scripts/progress.js and the toast; a new project's first prompt suggests research first

## v0.85.1

- A closed issue is no longer named from a stale cache: gh issue close/create drops it, and a list older than six hours is not shown

## v0.85.0

- Open GitHub issues join the open-log line before each request; a running background job keeps its jobs list, and ledger lines no longer repeat per (n/m) count

## v0.84.0

- The Stop gate sends back replies that name files, folders or the ledger without a link, request lists without --- between items, and no longer asks a second closing for work already summarised

## v0.83.1

- A project folder with no git repo now names its sessions after itself instead of Sohbet

## v0.83.0

- Every edit of .claude/jobs.md puts the progress bar on the band, since the desktop app does not draw the statusline

## v0.82.0

- Background shell jobs report their status: a band line when they start, a desktop toast every ten minutes (bekleAra) with age and last output, and one prompt line while they run

## v0.81.2

- loop.js denies a foreground wait that sleeps with a timeout over three minutes; the model writes the owner one line and reruns it with run_in_background. A MurphyEngine session had left a question unanswered for 52 minutes through five ten-minute polls.

## v0.81.1

- release.js publish now updates the plugin on this machine; a stale 0.79.0 install had kept the T0 naming from running. --no-install skips it.

## v0.81.0

- SessionEnd copies .claude/acik.md, .claude/handoff.md and logs/openlogs/ to teknesyum-private/<project>/durum/ and pushes it; SessionStart brings back what another machine left, keeping local edits and writing the other copy as .onceki.

## v0.80.0

- The first session of a project is titled --- <Project> T0, the project is spelled as its README title, and start_session / set_session_title get the naming rule

## v0.79.0

- yasak.js no longer blocks powering the machine off or restarting it; killing every process stays blocked

## v0.78.0

- gozcu.js: a pass-through proxy that logs request shape, prefix hash, usage and timing, never content; bench can route through BENCH_BASE_URL

## v0.77.0

- In a repo with 400 or more production files and graphify configured, the session opening says once that graphify may be used for multi-step structural questions

## v0.76.0

- PDF, Word, PowerPoint and Excel reads go through markitdown when it is installed; a release is cut only after a betterleaks scan

## v0.75.2

- The session title is put back once when the app's auto-title overwrites it.

## v0.75.1

- Links into a sibling folder are sent back too: the file pane opens only the working directory.

## v0.75.0

- A reply linking a missing file or one outside the session folders is sent back, and SendUserFile is denied for such a file.

## v0.74.1

- A session whose first prompt opens with pasted content now gets its title.

## v0.74.0

- A fresh session is titled `--- <Project> <Topic>` by the hook's sessionTitle field; nothing enters the context.

## v0.73.0

- A fresh session is asked once to rename itself to `--- <Project> <Role>`; "titles": false turns it off.

## v0.72.1

- The Queued banner stays quiet for a single mid-turn message; it shows from two.

## v0.72.0

- A reply that draws its own progress bar gets a Stop note; unticked agent lines older than a day leave the ledger.

## v0.71.1

- A resumed session no longer shows the start banner twice; an unseen older one is replaced.

## v0.71.0

- At the 16th agent within 15 minutes the agent hook shows an Agent Load banner and tells the model to offer side sessions, since a session runs at most 20 agents at once.

## v0.70.3

- The progress bar has twenty cells, one per 5%.

## v0.70.2

- The later.md link appears only under the closing message; the progress bar uses ten even ▰▱ cells.

## v0.70.1

- The map skips trash and tmp; a large trash no longer runs it out of memory.

## v0.70.0

- The statusline draws a progress bar from .claude/jobs.md: about 1% steps, (n/m) sub-steps, measured time left

## v0.69.0

- A song-words prompt asks for the source first; a copyright refusal naming no year is sent back once for the facts (olgu: false turns it off)

## v0.68.0

- The clean-eye mark is now cc (was yy); its banner reminds that /compact breaks a refusal chain

## v0.67.3

- A second refusal in a row brings a chain note: yy, /compact or a new session breaks it

## v0.67.2

- Clean eye is always run; the miss log looks eight replies back; every mid-work question goes to the Haiku reader, which hands back what is beyond it

## v0.67.1

- A Haiku Is Reading band shows when the reader agent is called

## v0.67.0

- yy clean eye: a fresh agent judges a declined request; a refusal in the last reply asks for a fresh judgement; missed refusal wordings are logged to Core

## v0.66.0

- mod.js detects a provider-appended copyright/do-not-reproduce reminder in recent transcript entries and flags it as noise that does not change the owner's task (Noise Filtered band); zero cost when absent, and it is flagged never obeyed

## v0.65.2

- A log that mentions scaffold.js, scan.js or setup.js is no longer sent to the UI repo: both repos have those scripts

## v0.65.1

- A new repository is stopped only when the user did not ask for it: a yes, or a request to open one in the last three prompts, lets it run

## v0.65.0

- base.js init/check sets up and checks the .teknesyum folder Base installs from; gh release create/upload is stopped in an installable repo until the check passes. Opening a new repository (gh repo create/fork) is asked first.

## v0.64.0

- "base'e raporla" writes a log into Teknesyum-Base; every report recipe now says it is a local file, not a GitHub issue; a sentence that only quotes the phrase is no longer taken as a report

## v0.63.1

- The shelf link is always the last line and never doubled; a prompt that names a shelved heading gets a one-line reminder to delete it

## v0.63.0

- A shelf for jobs put off on purpose: docs/later.md, its link under every reply and a statusline count, both drawn on the display side

## v0.62.1

- Two sessions in one folder no longer share .claude/jobs.md: the second writes .claude/jobs-<session>.md and each is checked only against its own list

## v0.62.0

- A code question sent while Claude works now goes to a read-only Haiku reader in the background; its answer comes back marked as unchecked, and Claude keeps working. Off with araya: false.

## v0.61.1

- The closing gate no longer asks for a summary on a short turn woken by a background notice.

## v0.61.0

- A turn of five or more tool calls closes with a pre-summary, a summary, advice and the owner's asks; the summary headings show as banners.

## v0.60.0

- A haiku subagent is denied unless the owner's last message names haiku.

## v0.59.0

- Hold a reply that hands the owner a delete command

## v0.58.0

- Let a wipe inside the system temp through after an owner yes; the temp root stays shut

## v0.57.0

- Ask for a source when a rule file gains a ban

## v0.56.0

- Clean trash and tmp by themselves; queue messages sent mid-turn, ss skips the queue

## v0.55.0

- Measure trash and old tmp across every project and delete them for good on --sil

## v0.54.0

- Name the open logs at the top of every prompt so they are read and archived before the request

## v0.53.0

- On a background event after an unanswered ask, tell the model not to repeat Senden istediklerim

## v0.52.0

- Show the trash offer as a zero-token banner after the reply instead of at session start

## v0.51.0

- Send a ui'a raporla prompt to the teknesyum-ui repo's logs

## v0.50.0

- Put a routed teknesyum-ui log into that repo's ledger and tick it on archive

## v0.49.0

- Route teknesyum-ui logs to the ui repo's own openlogs folder

## v0.48.0

- Tie the evidence hash to code files only, and ask for the job list at the prompt when it is missing

## v0.47.0

- `uc` hands its instruction to the teknesyum-ui plugin: when that plugin ships `scripts/uc.js`, its text goes into the turn; the old text stays as the fallback

## v0.46.0

- An owner yes lets the model run a history rewrite or a repo, release or branch delete itself instead of handing over the command

## v0.45.0

- Messages sent while a turn is running count as jobs: the job gate reads them from the transcript and holds the turn until each one is listed

## v0.44.0

- The evidence gate asks once and only after the model writes files, counts type checks, builds and linters as proof, and a Turkish owner's reply language survives a compaction.

## v0.43.0

- Add the uc mark: a UI check that puts the private-shelf audit book, the scanner and live contrast measuring into the turn

## v0.42.0

- Name the books a turn used under the reply, hold interface work that nobody looked at, route 'core'a raporla' to log.js with hata/yontem/teklif kinds

## v0.41.0

- The statusline runs a stable copy of bridge.js under ~/.claude/teknesyum/, so pruning old plugin versions can no longer break it; doctor gains a cache check that names every repo file the installed plugin does not run yet.

## v0.40.0

- One ledger for everything put off: .claude/acik.md takes the open lines of jobs.md, an agent line per Agent call and an old sonra.md once, rides on every prompt and SessionStart while a line is open (at most 600 characters, nothing when empty), prunes [x] lines to trash/, and Stop holds a reply of 40 characters or less once while lines are open and a job list shorter than the prompt

## v0.39.0

- Cleanup from consults 032 and 033: dead code removed, shared hook helpers, the scout gate and the clarification mode retired, Bash, Agent and Stop each run one node process, agency.js wraps the library, the statusline reads test staleness from state, the test suite runs in about 16 s instead of 20 s, week-old state files are swept once a day, the plugin cache keeps two versions, library updates stay shallow and kutuphane.js slim compacts existing clones.

## v0.38.0

- mc reports per request what was asked and each ask as done, not done, awaiting decision or unclear, and puts the report on screen at no token cost; hh fires at the start of a sentence again

## v0.37.0

- fable consults hand the agent a file path and file the reply with its measure from the transcript; mc matches every past request to its closing reply and commits, prints only an index, and files open, awaiting-decision and unclear work; hh and mc no longer fire at the start of a sentence

## v0.36.1

- mc pages through every transcript newest first and the session model decides how far back to read

## v0.36.0

- The hh list is drawn on the display channel at no context cost, mc sweeps past requests into a reminder, tmp/ becomes the standard folder for temporary files

## v0.35.0

- Higher-model banner: ust.js says one line when the turn hands work to a model above the session's own, whatever the reason

## v0.34.0

- Trash offer: cop.js measures <project>/trash, and SessionStart offers the emptying command once a day when it is over 100 MB

## v0.33.2

- The ff recipe asks the model for one line before the first tool call, so the queued banner is drawn at the top of the turn instead of above the last answer. Costs 54 bytes, only on an ff turn.

## v0.33.1

- The ff banner now says the consult is happening, not that it will: Consulting Fable, The Question Goes Out, The Reply Gets Filed. banner.md records when a queued line is drawn and why nothing can be drawn the instant a prompt is sent.

## v0.33.0

- Core runs in Cursor's own agent and in Gemini CLI through core/hooks/host.js: setup.js --host cursor|gemini [--remove] wires only its own entries and keeps the rest. Cursor gets the denylist, loop bound, count, job and evidence gates as one follow-up, and handoff; Gemini also gets the banner through systemMessage and the marks. Codex and the other hosts get the rules as text in adapters/AGENTS.md. A background task notification no longer moves .claude/jobs.md to trash. release.js stamps tagged git clone lines too. Both READMEs open with a New In 0.33 section.

## v0.32.2

- The opening plan step no longer picks a done box that quotes an empty box in its text

## v0.32.1

- The job counter no longer reads a background task notification as a multi-job prompt

## v0.32.0

- The later queue becomes the job list: .claude/sonra.md is now .claude/jobs.md (- [ ] job, - [x] job, - [ ] job — reason). dur.js holds the Stop once for an open job with no reason, or for a list-shaped prompt with no list; it shares one block with the evidence gate. Off with jobs: false.

## v0.31.0

- Every job in a prompt is done in that turn; .claude/sonra.md keeps only jobs left with a reason, and the hand-back line asks for the ones whose reason has lapsed.

## v0.30.0

- Banner lines leave systemMessage: hooks queue them on disk and bant.js draws them above the reply through MessageDisplay, display only, zero tokens (DECISIONS D17). The silent MessageDisplay probe moves to trash.

## v0.29.0

- Every hook event now shows the user one 'Teknesyum Core > ...' line through systemMessage; the model never reads it. pp no longer asks the model to echo a banner.

## v0.28.0

- Work left for later: a non-empty .claude/sonra.md is handed back on the next prompt and moved to trash/; handoff notes it if the session ends first

## v0.27.0

- `hh` lists every mark with a line on what it does and an example of how to type it, and says out loud that a turn with no mark writes nothing into the context.

## v0.26.0

- Evidence gate is on by default and silent: no prefix to arm, only a real Stop event blocks, the same tree is never asked twice, and `evidence: false` in config.json (or TEKNESYUM_KANIT=0) switches it off. The `doubt` prefix is gone.
- Denylist on Bash and PowerShell, each denial with one line on what to do instead. Inside the working directory the deletes are free; a delete whose target resolves outside it, or is the root itself, is denied — as are disk writes, history rewrites, repo and release deletion, download-and-run pipes, `chmod 777` and machine-wide kills.
- The `??`, `++`, `pp` and `aa` marks are read at the end of the prompt as well as at the start, and `ff` joins them: it writes the fable consult recipe into the turn.

## v0.25.0

- Evidence gate: `doubt` arms it, and a turn that edited files without running anything is blocked once on Stop; `stop_hook_active` lets the second stop through, `doubt off` disarms.

## v0.24.0

- aa prefix opens the agency seats; nineteen shelves from the market scan (33 shelves, 1890 books); build order in plan section E

## v0.23.0

- Shelves stay fresh: kutuphane.js stale lists each shelf's age, fetch all --stale 7 pulls only the old ones, and SessionStart starts that once a day in the background at zero tokens.

## v0.22.0

- Private shelf: pp reads the owner's books from ~/.claude/teknesyum-private, push private commits them; ?? and ++ go through the new UserPromptSubmit hook mod.js with Turkish synonyms and whole-word find; SessionStart names the first open plan step.

## v0.21.0

- fourteen shelves ship with the library: 400 repos scanned by metadata, 33 read deep, 13 accepted (1038 books, find in about 100 ms, zero tokens on an ordinary turn); the scan, the notes and the decisions live under docs/kutuphane
- kutuphane.js: a library of shelves cloned outside the project, catalog without a model, find/show --lean capped at three books and 48 KB, raf add; agency becomes the agency shelf; ?? opens the library first and netleştir asks for the sharpened question

## v0.20.0

- agency.js show leaves a seat mark; the next Stop prints it once in the chat as a systemMessage line, "Seat: <slug> read, <n> KB". The line is rendered by the client and never enters the model context (DECISIONS D13, bench/deney/banner.karar.md).

## v0.19.0

- Test records come from the exit code, not the output text: a test command on PostToolUse passes, on PostToolUseFailure fails, and with empty output stays unknown. Each record carries a hash of HEAD plus the porcelain status; the statusline shows the last record as pass, fail, unknown or stale instead of a running count.
- The handoff gains a steer section with the last three user prompts after the first, so a resumed session keeps the steering that came later.
- advice.js ask writes a ?? question under docs/netlestirme/ with a marker; the PreToolUse gate in hooks/scout.js lets it out once on any model, and advice.js record files the answer. The relay-era open, bind and close functions are gone.
- bench/deney.js runs an experiment file: every condition n times, a second pass of n when the result contradicts its expectation, and a decision on the mean of both. The plan-cue removal experiment lives in bench/deney/cikarma.json.

## v0.18.0

- Add scout.js and its PreToolUse gate: a prior-art scout that runs only when asked, once per brief, on one sonnet subagent, with the budget enforced by the hook rather than by wording. Bench gains a K0 override and the removal-experiment driver.

## v0.17.0

- Add scan.js: seven read-only checks on the project itself, run only when asked. License surfaces, plan against the five-file threshold, handoff holes, documents against the version, test script, trash/ references, import map. Nothing written, no model, nothing into context.

## v0.16.4

- agency.js: an agency-agents seat on demand - fetch, find, show --lean, record - with nothing installed as an agent

## v0.16.3

- Statusline counts processes the session spawned through a shell that have run for more than thirty minutes and chimes once; a PreToolUse hook denies wait loops with no upper bound and says how to bound them

## v0.16.2

- README rewritten with the bench table first and a What Went Out section; stale 0.15.0 plugin cache removed so no worker seat without role files appears in the agent list; stale consultation record cleared
- Bench: every part removed in 0.16 was re-added as a variant on top of 0.16.1 and measured once (bench/varyant.js, BENCH_EKLENTI); the whole 0.15 plugin cost four to eight times the baseline, the write gate matched the baseline at n=3, nothing went back in (report section 8).

## v0.16.1

- New-file lines stay out of the line threshold; the handoff opens with a resume rule and carries the task; the bench keeps hook logs and finds bash

## v0.16.0 — Çıkarma Sürümü

- Sözleşme makinesi söküldü: contract.js, guard, closure, autoclose, seal, embed, schema,
  watch, cue, notice, risk, verify-runner, roller, relay skill'i, worker ajanı, tiers.json ve
  bunların testleri `trash/0.15-relay/` altında. Ölçüm: relay tetiklenince aynı iş için
  kat kat maliyet ve iki kat süre, kazanç yok (`docs/raporlar/2026-09-05-ab-sonuc.md`).
- Yeni `hooks/count.js`: Write/Edit/NotebookEdit sonrası dokunulan dosyayı ve diff satırını
  oturum durumuna yazar. Eşik (5 dosya, 150 satır ya da riskli yol) aşılınca ve
  `docs/plan.md` yoksa oturumda bir kez tek satır; altında sıfır bayt.
- Yeni `hooks/handoff.js`: bağlam %60'ı geçince ya da SessionEnd'de `.claude/handoff.md`
  makine yazar (changed_files, tests_run, plan, task = oturumun ilk istemi, transkriptten,
  2000 karakter); decisions ve next_action modele kalır ve
  yeniden üretimde korunur. SessionStart'ta varsa tek satır: "Devam: .claude/handoff.md".
- Statusline artık durum dosyasını okur: dosya sayısı ve satırlar, plan var/yok, koşulan
  testler, bağlam yüzdesi, bekleyen devir, kanca hataları.
- hooks.json altı olaya indi: SessionStart, PostToolUse, PreToolUse (prefs), Stop, SessionEnd,
  Notification. Bağlama yalnız count.js yazar; test bunu denetler.
- setup.js sözleşme dili, profil ve araştırma sorularını sormaz. doctor.js yedi kontrole indi.
  notify.js relay meşguliyetine bakmaz. lib.js relay yollarını unuttu.
- Bench koştu (`bench/rapor.md`): sıradan turda kancadan 0 bayt, K0 kuralı tur başına ~200
  token cache okuması; görev 02-05 native ile ±%3, görev 06 +%9 (dört dosya eşiği her koşuda
  tetiklendi); uyarı satırı ~450 token; resume kabulü devirle 1/5, devirsiz 0/5. Eşik 5'e
  çekilip devire task eklendikten sonra 3 tekrar: görev 06'da bu kez 150 satır eşiği konuştu,
  kabul yine ✗; resume kabulü o turda ölçülemedi, koşturucu bash'i bulamadı (rapor bölüm 6).
  Üç düzeltme daha (bölüm 7): yeni dosya satırları eşiğe girmez, devir başına "ilk bitmemiş
  parçadan sür" satırı, devam.js kanca günlüğünü saklar ve bash'i run.js gibi bulur. Sonuç:
  görev 06'da ipucu 0/3, resume kabulü core 3/3, native 0/3. Ölçüm
  betikleri `bench/taban.js`, `bench/uyari.js`, `bench/devam.js`, `bench/rapor016.js`;
  `bench/run.js` kolları core/native oldu, tiers.json bağımlılığı gitti.

## v0.15.0

- ---
- ---
- The banner drops the counts nobody acts on - the step tally, the file tally and the minutes
- elapsed - and stops shouting: only names are capitalised now, not every word. A `??` turn is
- marked on the banner while the request is being sharpened, and the file line says who is
- being consulted instead of a bare `last:`.

## v0.14.0

- ---
- ---
- Setup can open the folder that holds your projects, so a session in one of them can reach a
- sibling. It writes into that repository's own `.claude/settings.local.json`, never the global
- settings file, and only when the folder is named on the command line - with no answer it
- writes nothing and prints the command. The home directory, the filesystem root, a missing
- folder and anything under `~/.claude` are refused.

## v0.13.0

- ---
- ---
- The `??` mark opens the advisor itself instead of a role of its own. A marked turn changes
- two things only: the user's sentence becomes the first line of the input, and the return is
- a question, a fact and a route instead of a call. `clarifier.md` moved to `trash/`.

## v0.12.0

- A new role, `clarifier`. A prompt the user starts with `??` opens it before any work begins:
- the request is sharpened into an order and a prohibition, and the user's own sentence is
- never rewritten, never replaced, and wins wherever the addition disagrees with it. The role
- reads no files of its own; it is handed what the asker already gathered. It borrows the
- advisor's rung rather than adding a row of its own, so nothing runs on an unmarked turn.

## v0.11.3

- The waiting bell now reads the name the notice carries instead of guessing from how long ago
- something moved. A permission prompt, an agent needing an answer and an MCP dialog ring; an
- idle reminder, a sign-in, a quota notice and a subagent finishing under a turn that goes on
- do not. A build that sends no name falls back to the old reading.

## v0.11.2

- The bell now belongs to the project that rang it. There is one stamp file, but the last bell
- is filed under the checkout it came from; before this, three projects shared one window and a
- run finishing close behind another was silently swallowed.

## v0.11.1

- The band names the model's family instead of the resolved id, so a seat no longer opens with
- one model and ends with another. The resolved id stays in the record and the seal; the
- shortening happens only at the moment of drawing.
- Work lines on the band are title-cased like every other heading the plugin prints.
- An open advisor consultation is on the band. A consult that answers without touching a tool
- leaves no step behind, so nothing moved while it ran; the open consultation is read from the
- consultation record itself.
- A waiting notice raised while an agent is still working no longer rings. The bell is for the
- moment the run actually stops.
- A statusline command whose script is missing is replaced rather than respected, so a wiring
- left over from an older install stops failing silently.

## v0.11.0

- The step ceiling now counts every tool, not only the writing ones. A contract that did its
- work through `Bash` used to pass its ceiling unchecked; the statusline reported the overrun
- and nothing acted on it. The only command still let through past the ceiling is the one that
- closes the contract.
- Independent git repositories sitting inside the checkout are now a boundary the guard holds.
- It notes where they are and what they had uncommitted, and refuses the next shell call if one
- of them moved. A shell call that dirties tracked files outside `owns` in the checkout itself
- is only written to `live/problems.log`, so the false-positive rate can be measured before it
- becomes a gate.
- A ceiling raised on purpose reads as `Adım 197/250 (yükseltildi)` instead of a silent overrun.

## v0.10.0

- Five ways a seal could be issued without the work behind it are now closed. A contract
- verified in the wrong worktree, an auditor from an older round or another contract, a diff
- that moved after the audit, an acceptance block with nothing executable in it, and a
- dependency that never passed - each is refused at the gate rather than noticed afterwards.
- A closure interrupted halfway now recovers. The journal under `audits/closures/` lets the
- next run finish the move without writing a second ledger row for the same contract.
- Alongside the main suite, 33 closure scenarios and a synthetic host fixture drive the real
- hooks end to end, and the earlier counterexample set no longer reproduces seven of its
- twelve holes.

## v0.9.0

- Premium raises the ceiling, not the starting model. `builder` and `ui-builder` open on
- `sonnet/high` in every profile's premium column instead of `opus/medium`; the existing
- signals - a repeated failure, round 3, risk high - still reach opus.
- `scout` now covers measurement as well as prior art: benchmarks, timings, inventories, any
- question whose answer is a number rather than a change.
- The model is checked at dispatch. An `Agent` call above what the role resolves to with no
- signal behind it is refused before a token is spent; below the cell stays free. The seal
- writes the same finding to `live/problems.log` rather than refusing work already paid for.
- The `main`-branch hatch is per command again. `TEKNESYUM_GATE_OPEN=1` pinned in the
- environment is ignored - the Windows registry or an `export` in a shell profile - and the
- block says why. One machine had carried it for months with the gate quietly off.
- A promise now survives the turn it was made in. `.claude/relay/OWED.md` holds at most three
- lines of sixty characters, written by `handoff.js owe --add` and closed by `owe --done <n>
- --because "..."`. Every prompt carries the list back inside the cue string that was already
- there, so an empty ledger still costs nothing. Nothing expires - an old debt is marked
- `stale`, not dropped - closing needs a reason, and the reason lands in `HANDOFF.md`.
- A consultation is now on the record without anyone remembering to write it down. When an
- agent opens on the ceiling model or in the `advisor` role, the dispatch hook writes the
- prompt to `docs/danisma/NNN-<topic>.md` before it runs and fills the answer in from the
- agent's own transcript when it stops. Neither half passes through the model that asked, so
- neither can be trimmed to fit the conclusion. Ordinary work records nothing.
- Two signals now speak for the failure nobody hears. A plausible wrong diff is small and
- green, so no existing signal fires on it. The import map already knows the shape of the
- project: when a contract owns a file five or more others import, the first attempt is not
- the cheap one. And the planner can write `raise: opus` in the contract, taken only with a
- `why:` on the same page. Both stay under the profile ceiling.
- Neither rung reads a value that could be edited under it. The `raise:` line is sealed the
- first time the contract file is written and the ladder reads the seal, so a builder adding a
- raise to its own contract on round two raises nothing; the reason has to sit on the same line
- as the raise. The import map is checked against HEAD before it is believed, rebuilt if it is
- stale, and the fan-in signal is recorded as `unknown` rather than acted on when it cannot be.
- A seal records what the ladder decided, not only that it closed: the model that ran, the
- model that was asked for, the signals that fired, the fan-in and the file it was measured on,
- the sealed `raise:`, and whether the diff went anywhere near the identifiers the acceptance
- names. None of it changes a decision - it is there so the next question about the ladder is
- answered from a column.
- `git merge-base` is no longer read as `git merge`, so a read-only ancestry check is not held
- by the trunk gate. Every refusal the guard makes is appended to `live/refused.log` with the
- tool, the agent and the command: a gate whose false positives are not counted cannot be
- tuned. A directory in `owns` is refused where it is written rather than at the seal, when the
- whole round is already spent.
- A relay under a linked `git worktree` now resolves to the main tree's relay. Five separate
- field reports - a sealed contract read as `submitted`, work coming back `unassigned`, `live/`
- in two places, an audit record with nowhere to go - were one wrong root.
- The band tells you more about a running seat: how many files it has touched, how long it
- has been going, and its steps against the contract's step ceiling - `Adım 12/150` instead of
- a bare count. Every label in the band is Title Case now, not only the role and the cell.
- `complete` and `audit` now refuse while tracked source files outside `owns` are modified, the
- seal carries the role and the Core version that produced it, and the hollow-run patterns count
- digits: `10 passing` is no longer read as `0 passing`.

## v0.8.0

- The finish bell rings when the turn really ends, and not while the gate still holds it open.
- Numbers in a document a contract owns are checked against that document's own tables; a fourth round does not open without a second mind; the auditor is recognised by the role it was given, not the type it was spawned as; the gate stops work that reaches main, on both shells, and no longer opens for the word "push" in prose
- The round is counted from the ledger, not read from the contract body: a body that claims a round nobody opened does not seal.
- The handoff note is refreshed before a compaction, not only when the session ends.
- The gate refuses a plain-line verify, a step that collected no tests, and two verify runs at once; a round does not open without --critical; the banner's record is created by the first agent, not the first contract

## v0.7.4

- Risk is measured from the merge-base, classifies adds/edits/deletes/renames, and names the changed hunks; the close refuses on a blocked dependency, an overlapping owner, or a dirty tree; the map guards its own freshness and size

## v0.7.3

- The statusline repoints itself when the plugin updates, a verify that runs long has its process tree swept, and the Stop gate holds unassigned work

## v0.7.2

- Banner: markdown instead of ANSI, since the client renders one and prints the other

## v0.7.1

- Banner: no ANSI in the message band, and roleless rows no longer take a seat
- doctor reads the version from the plugin manifest, so an installed copy is not a failure

## v0.7.0

- a turn cannot close on an unanswered delivery, and work no longer reaches main around the gate
- records survive a crowd: merges take a lock, a stopped subagent stays stopped, an unreadable diff is not low risk
- the language link is a two-half EN/TR button; a closing contract names the files nothing references any more
- setup records the core repo; a bug log with no repo says where it landed; log close/archive finds a log whatever its prefix
- the banner reads in two lines: who is seated, and what they are on

## v0.6.0

- The banner reads as a heading and names the seat before the work

## v0.5.0

- The banner says what the agents were sent to do

## v0.4.6

- The README says who does the work before it says how, and the comparison comes last

## v0.4.5

- Simpler wording for the free ways to help

## v0.4.4

- The support section speaks to the reader

## v0.4.3

- The last section says what support does instead of repeating the license

## v0.4.2

- The README says what the three modes are and how to set one

## v0.4.1

- The banner names the seat and the cell instead of repeating the profile

## v0.4.0

- Acceptance that cannot fail is refused, contracts carry a ceiling, and precheck pins the tree

## v0.3.0

- map.js who, contract.js list, unresolved references in check, and a zero-cost update hint
- The map is sealed to the commit it was built from, and a stale map now says so

## v0.2.0

- The gate stops guessing at shell commands, and a handoff note says where the project stands
