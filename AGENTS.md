# AGENTS.md: NX Zoo

Guidance for coding agents (Codex, Claude Code and others) working on the NX Zoo
series. This repo holds the shared pieces (see README). The apps are sibling
repos: `../VidFox`, `../Comicat`, `../NiuTV`, `../SaveSquirrel`. Each app has its
own `AGENTS.md` and `docs/DEVELOPMENT.md`; read those first. This file collects
the Switch pitfalls that apply to all three borealis apps (VidFox, Comicat,
NiuTV). Most of them only show on real hardware, never in the Mac build.

## Rules for this repo

- `shared/nxzoo/` is the master copy of the update/crash module. Edit it here,
  then run `tools/sync-shared.sh` to copy it into the apps.
- Releases: `tools/release.sh <App> [--publish]`. Online update reads the GitHub
  releases, so do not delete or rename release assets by hand.
- Brand: abstract polygons, graphite + off-white + one muted accent per app; no
  cute mascots, no bright colours. Edit `tools/icons.js`, never the exports.
- The public repos contain no content sources (no site names, URLs, fixtures or
  screenshots of third-party content). VidFox and Comicat only load what the
  user configures. Keep it that way in code, tests, docs and screenshots.
- Build with the `nxzoo-build` Docker image (cargo cache volume `nxzoo-cargo`);
  the exact command is in each app's `docs/DEVELOPMENT.md`.

## Switch pitfalls (all borealis apps)

**No `thread_local`.** GCC's TLS reads TPIDR_EL0, which libnx leaves at 0, so a
`thread_local` touched on a worker thread is a Data Abort. Use a mutex-guarded
static.

**Focus safety.** `clearViews`/`removeView` free views at the end of the frame.
If focus (or a focus-stack entry under a dialog/player) still points at one, the
next `giveFocus` calls `onFocusLost` on freed memory.
- Before rebuilding a list, park focus (`ui::parkFocus(box, fallback)`) or
  remember the focused index and refocus. Do not rebuild while another activity
  is on top. Never free or hide the focused view from its own action (Comicat:
  `ui::hideFocused`).
- Use `ScrollingBehavior::CENTERED`; NATURAL parks focus on the frame, which
  draws no highlight.
- `Dropdown` calls its callback, then pops the *top* activity, so a Dialog opened
  inside the callback gets popped. Open it with `brls::delay(350, ...)` guarded
  by a weak_ptr.
- Vendored borealis carries `patches/borealis-focus-safety.patch`,
  `borealis-pop-focus.patch`, `borealis-integrity.patch` (live-view registry;
  logs `integrity: ...` when something dangles) and `borealis-idle-render.patch`.
  Re-apply them in that order after updating borealis.

**Idle rendering.** The apps call `Application::setIdleRendering(true)`: a frame
is drawn only on input, a running `Animatable`, `requestFrame()` or a
`brls::sync` task (and at least every 250 ms). A custom view that moves on its
own (video, fades, spinners) must call `brls::Application::requestFrame()` while
it moves, or it stutters at 4 fps. `src/app/power_log.cpp` (keep the three copies
identical) logs `power[...]` once a minute. All three set
`AppletFocusHandlingMode_SuspendHomeSleep` after borealis init so the console
can sleep.

**Quitting.** `src/app/exit_guard.hpp`: `exitguard::install()` after
createWindow (exit to HOME, not hbloader), then after mainLoop
`exitguard::finish(<http shutdown>(2000))` and `_Exit`. Any new network user
must go through the app's HTTP layer, which counts in-flight transfers, or quit
crashes in `socketExit`. File access off the main thread must hold an
`iogate::Op` (VidFox `kz_host_*`, NiuTV `src/core/io_gate.hpp`, Comicat
`src/host/io_gate.hpp`), because libnx unmounts the SD card on exit. Never call
`svcExitProcess` (shows 软件错误). If quitting hangs, read
`/switch/<app>/exit_hang.txt` and the `quit:` lines in `log.txt`.

**TLS.** The system SSL service gives the whole app about 8 connections, then
"SSL connect error" with an empty errbuf. VidFox and Comicat therefore build
their own curl 8.11.1 + mbedTLS 3.6 (`tools/build_curl_switch.sh` →
`library/curl-switch`, `library/mbedtls-switch`; run it before
`build_ffmpeg_switch.sh`). Anything built against our mbedTLS must put our
include path in `CPPFLAGS`, ahead of portlibs (mbedTLS 2.28), or struct layouts
mismatch and the heap gets corrupted on every https connection. NiuTV uses
system SSL; SaveSquirrel talks plain HTTP to its own server.

**Memory (VidFox playback).** Mesa's per-frame staging buffers come from the
main heap and fragment it; `src/app/heap_pool.cpp` serves large aligned blocks
from a pool. Watch the `mem[` / `gpupool:` log lines. Details in VidFox's
DEVELOPMENT.md.

**Offline first (VidFox, Comicat).** Favourites store their details offline and
downloads always play/open from the SD card, even when online. New page or
playback paths must check local data first and must not hang without network.

## Debugging a crash on hardware

- Logs: `/switch/<app>/log.txt`, previous run in `log_prev.txt`.
- Crash reports: `/atmosphere/crash_reports/*.log`. Names are not sorted by
  time; match the report's Module Id with the NRO build id
  (`xxd -s 0x40 -l 20 -p x.nro`).
- Symbolize the `<App> + 0x...` offsets against `build-switch/<App>.elf` with
  `/opt/homebrew/opt/llvm/bin/llvm-symbolizer`.
