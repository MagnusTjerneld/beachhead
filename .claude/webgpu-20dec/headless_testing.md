# Headless and CI testing of WebGPU (state as of 2026-12-20)

Context: the game's test suite runs game logic in Node (tests/lib.js builds g2.js, no rendering), and renders stills and video with headless Chromium via Puppeteer, using SwiftShader in CI (GitHub Actions ubuntu runners) and the local GPU on Windows (SwiftShader loses the WebGL context locally on Windows, per the project's own notes). The game uses Three.js r128 with WebGLRenderer.

## Node.js and Deno WebGPU options (npm `webgpu` / Dawn, Deno, three.js WebGPURenderer offscreen)

### Takeaway
The npm `webgpu` package (dawn.node) gives Node a real `navigator.gpu` with render-to-texture, readback and compute on Windows, macOS and Linux, but has no canvas or other web-platform integration, and no source shows three.js WebGPURenderer running on it. Deno's WebGPU is aimed at native windows (unstable flag) and no source confirms three.js running headless on it. For full-scene rendering, a browser remains the practical route.

### Cited Findings
- `webgpu` on npm is Dawn (Google's WebGPU implementation, used in Chrome) built as a Node addon. Usage: import `create` and `globals`, assign globals to `globalThis`, `navigator = { gpu: create([]) }`, then `requestAdapter()` / `requestDevice()` as in the browser. [webgpu README (jsDelivr)](https://cdn.jsdelivr.net/npm/webgpu/README.md)
- Platforms: Windows x64, macOS (Intel and ARM) and Linux (Ubuntu instructions); multi-platform binaries are built in GitHub Actions. [webgpu README](https://cdn.jsdelivr.net/npm/webgpu/README.md)
- `create()` options select `backend` (null, webgpu, d3d11, d3d12, metal, vulkan, opengl, opengles), `adapter` by name, and Dawn toggles. The README says software Vulkan such as lavapipe can be used. [webgpu README](https://cdn.jsdelivr.net/npm/webgpu/README.md)
- Limitations: no integration with the web platform: no HTMLVideoElement/VideoFrame import, no HTMLImageElement to texture copy, no rendering to HTMLCanvasElement. You can render to textures, read results back and run compute. The author has not investigated polyfills. [webgpu README](https://cdn.jsdelivr.net/npm/webgpu/README.md)
- The maintainer recommends Puppeteer instead for testing WebGPU in a web page. [webgpu README](https://cdn.jsdelivr.net/npm/webgpu/README.md)
- Pitfall: the object returned by `create` keeps Node alive; delete the reference to let the process exit. [webgpu README](https://cdn.jsdelivr.net/npm/webgpu/README.md)
- Alternatives also wrap Dawn: `kmamal/gpu`, and Vercel's VGPU (renders to an off-screen texture and reads pixels back). No evidence found that either drives WebGPURenderer. [kmamal/gpu](https://github.com/kmamal/gpu); [VGPU article](https://www.besthub.dev/articles/run-webgpu-shaders-in-node-js-without-a-gpu-using-vercel-s-open-source-vgpu-72837546a8d0)
- Deno: WebGPU sits behind `"unstable": ["webgpu"]`; the documented rendering path (`deno desktop`, Deno v2.9.0+, page updated 8 July 2026) uses a native OS window via `Deno.BrowserWindow.getNativeWindow()`; headless use, three.js and software adapters are not covered on the page. [Deno WebGPU rendering docs](https://docs.deno.com/runtime/desktop/webgpu/)
- three.js WebGPURenderer is imported from `three/webgpu` and falls back to a WebGL 2 backend when WebGPU is unavailable. [three.js manual: WebGPURenderer](https://threejs.org/manual/en/webgpurenderer)
- A 2024 three.js PR noted that a `webgpu_offscreen` example was not possible at the time and only added worker support. [three.js PR 27520](https://github.com/mrdoob/three.js/pull/27520)

### Inferences
- The game's existing Node tests (logic only, via g2.js) are unaffected by a renderer switch as long as rendering stays out of the logic path. WebGPU in Node adds nothing they need.
- Running WebGPURenderer on dawn.node would require shimming a canvas/context (WebGPURenderer expects a canvas and `getContext('webgpu')`) plus texture loading without HTMLImageElement. That is an unsupported, home-grown path; not worth it for stills/trailer tooling that already uses Puppeteer.
- dawn.node is plausible for narrow tests: a WGSL shader or compute kernel tested on its own with readback (for example a terrain or fog function moved to a compute shader).

### Gaps
- Current `webgpu` npm version and last publish date: npmjs.com returned 403; the README does not state a version.
- No source confirms or rules out three.js WebGPURenderer on dawn.node or Deno in 2026.
- Whether Deno has a documented headless (no window) WebGPU rendering mode in late 2026 was not found.

## Headless Chromium / Puppeteer / Playwright with WebGPU: flags, GitHub Actions ubuntu without GPU, Windows with GPU

### Takeaway
WebGPU is hidden in headless Chrome by default. On Linux it works without a GPU through SwiftShader's Vulkan path if `--enable-unsafe-webgpu` plus Vulkan flags are given and the Vulkan loader and Mesa ICD are installed. The big catch: headless screenshots of a WebGPU canvas come out black on Linux and Windows (rendering itself works), so either run headed under Xvfb (Linux) or on an interactive desktop (Windows), or read pixels back from a texture with `copyTextureToBuffer`.

### Cited Findings
- Chrome's own guide (Colab, NVIDIA T4/V100, undated) lists for headless Linux: `--no-sandbox`, `--headless=new`, `--use-angle=vulkan`, `--enable-features=Vulkan`, `--disable-vulkan-surface`, `--enable-unsafe-webgpu`; verify via `chrome://gpu` (WebGPU should read "Hardware accelerated"). With wrong drivers Chrome fell back to SwiftShader and reported "Software only, hardware acceleration unavailable". [Chrome blog: Supercharge Web AI model testing](https://developer.chrome.com/blog/supercharge-web-ai-testing)
- Chrome's GL renderer string in that fallback case is "ANGLE (Google, Vulkan 1.3.0 (SwiftShader Device (Subzero)...))", that is, SwiftShader Vulkan is the software device. [Chrome blog](https://developer.chrome.com/blog/supercharge-web-ai-testing)
- `--enable-unsafe-webgpu` enables WebGPU on Linux and disables the adapter blocklist; `--enable-unsafe-swiftshader` is the opt-in for SwiftShader now that automatic WebGL fallback to SwiftShader is deprecated (headless/GPU-less testing remains supported by opt-in). [Chromium SwiftShader docs](https://chromium.googlesource.com/chromium/src/+/798e59c5275d4131797e8ea2e96e6c6000256b58/docs/gpu/swiftshader.md)
- Chromium's WebGPU CTS runner has `--use-webgpu-adapter=[default,swiftshader,compat]`; its CI runs on Ubuntu, on Chromium's own infrastructure (not GitHub Actions). [Dawn webgpu-cts README](https://dawn.googlesource.com/dawn/+show/refs/heads/main/webgpu-cts/README.md)
- agent-browser (undated, current docs) summarises the platform matrix:
  - macOS: hardware Metal; rendering and headless screenshots both work.
  - Windows: hardware D3D; rendering works but headless screenshots of WebGPU canvases are black; use headed mode in a logged-in desktop session (SSH or a service is not enough; `schtasks /IT` can launch on the interactive desktop).
  - Linux: rendering works via SwiftShader; headless screenshots not supported upstream; run headed under Xvfb.
  - "No known flag combination fixes the capture"; rendering can be confirmed by pixel readback.
  - Linux/CI needs `libvulkan1` and `mesa-vulkan-drivers`, otherwise `requestAdapter()` returns null; containers need `xvfb` and `xauth` for screenshots; no GPU or /dev/dri required.
  - To prefer real hardware Vulkan: `--use-vulkan=native` together with `--use-webgpu-adapter=default`.
  [agent-browser: WebGPU](https://agent-browser.dev/webgpu)
- A three.js forum post (15 May 2025) reports a blank canvas with Puppeteer and the Chrome flags above, despite `chrome://gpu` showing a GPU; no answers. The three.js `test/e2e/puppeteer.js` contains commented-out WebGPU flags, suggesting unfinished experiments. [three.js forum](https://discourse.threejs.org/t/what-is-the-current-state-of-headless-rendering-with-webgpu/82600)
- Remotion (which renders three.js WebGPU canvases with headless Chrome) uses ANGLE by default from Remotion 5.0 with automatic SwiftShader fallback; in 4.0, without `--gl=angle`, "Chrome Headless Shell may render an empty canvas"; without GPU it uses `swangle`; native GPU on headless Linux uses Chrome for Testing and may need `--gl=vulkan`. [Remotion: ThreeWebGPUCanvas](https://www.remotion.dev/docs/three-webgpu-canvas)
- Aperture's Playwright e2e (undated): launches Chromium with `--enable-unsafe-webgpu`; on macOS adds `--disable-frame-rate-limit` and `--disable-gpu-vsync` to keep rAF from stalling; system Chrome channel hangs on close after WebGPU pages on macOS; "headless-display machines can show black canvases while status reports healthy frames". [Aperture BROWSER_E2E_RENDERING.md](https://raw.githubusercontent.com/felixtrz/aperture/main/docs/BROWSER_E2E_RENDERING.md)
- WebGPU requires a secure context: https, http://localhost or file://. [agent-browser](https://agent-browser.dev/webgpu)

### Inferences
- On GitHub Actions ubuntu runners: install `libvulkan1 mesa-vulkan-drivers xvfb`, launch Chromium headed under `xvfb-run` (or headless with texture readback), with `--enable-unsafe-webgpu --enable-features=Vulkan --use-angle=vulkan` (plus SwiftShader opt-in). This is a change from the current WebGL SwiftShader setup and must be verified empirically; no official GitHub Actions recipe was found.
- On the local Windows machine with an RTX 4080: WebGPU rendering on D3D12 should work, but the current tools (stills.js, poster.js, filmrender.js) that take Puppeteer screenshots in headless mode would get black frames; they would need headed mode or a readback path. The trailer renderer already uses "Spara video" in Edge on the GPU, so it may be closer to working, but it must be tested.
- The project's CI currently only runs run.js (Node logic tests), which needs no GPU at all; the WebGPU question matters for the rendering tools, not the CI gate.

### Gaps
- No first-party Puppeteer or Playwright documentation on WebGPU flags was found; no GitHub Actions specific blog post with a working workflow was found.
- Whether the black headless screenshot problem has been fixed in Chrome versions released in late 2026 is unknown; agent-browser's page is undated.
- Whether the three.js e2e suite currently screenshots WebGPU examples in CI could not be confirmed.

## Software WebGPU adapters (SwiftShader Vulkan, Lavapipe, WARP) and their speed and correctness

### Takeaway
All three work as CPU fallbacks and are used in Dawn, Chrome and Firefox CI, but they are slow (single-digit FPS on heavy scenes for SwiftShader) and have known test skips. They are fine for smoke tests and small stills, not for rendering the trailer or large islands.

### Cited Findings
- SwiftShader is a CPU rasterizer: simple scenes work, heavy scenes run at single-digit FPS; use hardware for smooth video of complex scenes. [agent-browser](https://agent-browser.dev/webgpu)
- Dawn enabled `dawn_end2end_tests` on WARP for Windows Debug testers, noting "this version of these tests is very slow, shard them aggressively", and suppressed several tests that fail on that config. [Dawn commit](https://dawn.googlesource.com/dawn/+/54b5a7cb2e6bd04bfce81216f0daec5c9cdcc22e)
- Several Dawn commits skip tests on D3D12 + WARP, for example SlantedPlaneMipmap and a readback clear test. [Dawn commit 74879450](https://dawn.googlesource.com/dawn/+/74879450c5fb7920f4995dfbf149c13c30bcd8ed); [Dawn commit 8d57426a](https://dawn.googlesource.com/dawn/+/8d57426a80290a03057ef0148ca5d810fbde5d49)
- Microsoft describes WARP as "a high speed, fully conformant software rasterizer". [Microsoft Learn: DirectX WARP](https://learn.microsoft.com/windows/win32/direct3darticles/directx-warp)
- Mozilla runs the WebGPU CTS in Linux CI on Lavapipe (CPU, no GPU needed) and needed Mesa Lavapipe 22.1.2 or later; the thread mentions an upstream wgpu issue where lavapipe stalls on some hardware profiles. [Bugzilla 1837027](https://bugzilla.mozilla.org/show_bug.cgi?id=1837027)
- Deno's own WebGPU tests rely on software renderers such as DirectX WARP and Vulkan lavapipe (as summarised by search results; not verified on the page). [Deno WebGPU docs](https://docs.deno.com/runtime/desktop/webgpu/)
- Chrome 136 (23 April 2025) added `GPUAdapter.isFallbackAdapter` but noted Chrome had not shipped fallback adapter support, so the value was always false; the index lists deprecation in Chrome 138 and removal in Chrome 140. So pages cannot reliably detect a software adapter that way. [New in WebGPU 136](https://developer.chrome.com/blog/new-in-webgpu-136)

### Inferences
- In CI, check the adapter via `adapter.info` (vendor/architecture/description) rather than `isFallbackAdapter`, to know whether a run used SwiftShader.
- Speed is comparable to the existing WebGL SwiftShader path in order of magnitude (both CPU), but no benchmark numbers comparing them were found.

### Gaps
- No benchmark numbers comparing SwiftShader Vulkan, Lavapipe and WARP for WebGPU workloads were found.
- No data on whether WARP is reachable from Chrome's WebGPU on Windows (Chrome flags for selecting WARP) was found.

## Known pitfalls: null adapter, device lost, readback for screenshots, determinism

### Takeaway
The common failure modes are silent: a null adapter makes three.js quietly fall back to WebGL2, async init produces blank early screenshots, and headless capture can be black while rendering works. Robust tests assert the backend, wait for a ready signal, and read pixels via `copyTextureToBuffer` and `mapAsync`.

### Cited Findings
- `requestAdapter()` returns null when the Vulkan loader/Mesa ICD is missing on Linux. [agent-browser](https://agent-browser.dev/webgpu)
- Chrome lists other null-adapter causes: blocklisted GPU (bypass with `enable-unsafe-webgpu`), options that match no adapter, no GPU at all (hardware or software), and on Linux the Vulkan flag may be needed. [Chrome WebGPU troubleshooting](https://developer.chrome.com/docs/web-platform/webgpu/troubleshooting-tips)
- three.js WebGPURenderer silently falls back to WebGL2 when no adapter is available; check the backend explicitly. [agent-browser](https://agent-browser.dev/webgpu); [three.js manual](https://threejs.org/manual/en/webgpurenderer)
- WebGPU apps initialise asynchronously (WebGPURenderer awaits `init()`), so screenshots taken at load can be blank; wait for an app ready signal or a couple of frames. [agent-browser](https://agent-browser.dev/webgpu)
- Avoid `drawImage` canvas snapshots for readback (can return transparent black); render to an offscreen texture and read back with `copyTextureToBuffer` + `mapAsync`. [agent-browser](https://agent-browser.dev/webgpu)
- Aperture requests `COPY_SRC` on the canvas texture and copies readback samples before presentation; tests skip only on named init failures (`adapter-unavailable`, `device-request-failed`, `context-unavailable`, `device-lost`, and so on); blank screenshot diffs can falsely pass (two blank images diff to zero). [Aperture](https://raw.githubusercontent.com/felixtrz/aperture/main/docs/BROWSER_E2E_RENDERING.md)
- three.js's own e2e screenshot tests (WebGL) were fragile in 2024: many examples failed even after regenerating screenshots on macOS and Windows, a large exception list "never worked", `setAnimationLoop()` timing shifted frames, and a maintainer proposed dropping e2e from CI. Suggested fix: replace `requestAnimationFrame` with a manually ticked one for determinism. [three.js issue 28296](https://github.com/mrdoob/three.js/issues/28296)
- Earlier (2023), three.js e2e fought text-rendering differences and fixed random values for reproducible output. [three.js PR 25450](https://github.com/mrdoob/three.js/pull/25450)
- Firefox (2024) emitted errors on many three.js WebGPU examples, for example in `GPUDevice.createQuerySet`. [Bugzilla 1916072](https://bugzilla.mozilla.org/show_bug.cgi?id=1916072)

### Inferences
- The project already drives frames on its own clock (`__BHstill`, the trailer stepping on its film clock), which matches the recommended deterministic approach; that part ports to WebGPU.
- Pixel-exact comparison across backends (SwiftShader vs D3D12 vs Metal, or WebGPU vs WebGL2) should not be expected; the project's stills are reviewed visually, not diffed, so this matters little unless golden-image tests are added.
- Device lost should be handled in tools (log and fail loudly) just as the project already handles WebGL context loss on Windows SwiftShader.

### Gaps
- No source quantifies output differences between WebGPU backends for the same three.js scene.
- No specific reports found on device-lost frequency under SwiftShader WebGPU.

## Keep tests on the WebGL2 path and test WebGPU only on GPU machines?

### Takeaway
Yes, this is a reasonable split, with one guard: because WebGPURenderer falls back to WebGL2 silently, any test that claims to exercise WebGPU must assert the active backend. The logic tests (run.js) need no change at all.

### Cited Findings
- WebGPURenderer tries WebGPU first and falls back to a WebGL 2 backend. [three.js manual](https://threejs.org/manual/en/webgpurenderer)
- Features needing native WebGPU may be missing under the WebGL2 fallback. [Remotion](https://www.remotion.dev/docs/three-webgpu-canvas)
- Headless WebGPU capture is unreliable on Linux and Windows, while macOS Metal works and Linux can render via SwiftShader under Xvfb. [agent-browser](https://agent-browser.dev/webgpu)
- The fallback can mask a broken WebGPU path in CI ("look like it passed while rendering through WebGL"). [agent-browser](https://agent-browser.dev/webgpu)

### Inferences
- Suggested setup if the game moves to WebGPURenderer:
  1. run.js and the bots stay in Node, unchanged.
  2. CI (ubuntu): keep a forced-WebGL2 smoke render (WebGPURenderer with `forceWebGL: true`, the same renderer code, TSL shaders compiled to GLSL), plus optionally one WebGPU smoke test on SwiftShader Vulkan under Xvfb that asserts the backend and reads back a few pixels.
  3. Local Windows (RTX 4080): stills, poster and trailer render through WebGPU on D3D12, headed (or via readback), since that is what players see.
- Risk with the split: TSL node materials and custom shaders compile to two different shading languages (WGSL and GLSL); a bug in one path can pass CI on the other. A single WebGPU smoke test in CI reduces this.
- Testing only on the GPU path for visual output matches how the project already works (Windows tools use the GPU because SwiftShader WebGL loses context there).

### Gaps
- No public project was found that documents exactly this split for three.js in GitHub Actions; the recommendation is inferred from the sources above.
- Behaviour of `forceWebGL` versus the old WebGLRenderer for this game's custom shaders (sHash, fog, water) is untested.
