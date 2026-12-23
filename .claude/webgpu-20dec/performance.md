# WebGPU vs WebGL2: measured performance and what WebGPU features enable for an open-world browser game

Context for the reader: the game is a single index.html on three.js r128 (WebGLRenderer, custom GLSL shaders), with large terrain, water with reflections, many instanced trees and rocks, vehicles and helicopters, particles, optional post-processing, shadows. Research date 2026-12-20. Every number below carries the date of its source where one was available.

## 1. Engine benchmarks: three.js, Babylon.js, PlayCanvas on WebGPU vs WebGL2 (draw calls, CPU and GPU time, instancing, render bundles)

### Takeaway
In 2025 and 2026 measurements, three.js WebGPURenderer is consistently SLOWER than the classic WebGLRenderer for many separate meshes (about 3x to 4x fewer objects at 60 fps), and still slower or at best equal for instanced meshes. The cause is renderer architecture (per-object uniform buffers, per-frame object churn in Chrome's GPU process), not the WebGPU API itself. Engines that use WebGPU-only features (render bundles, compute) do see large gains in specific workloads.

### Cited Findings
- three.js issue 30560 (opened 2025-02-19, r173, M1 Pro, Chrome): 20,000 non-instanced cubes ran about 60 fps on WebGLRenderer and about 15 fps on WebGPURenderer (4x slower). [three.js issue 30560](https://github.com/mrdoob/three.js/issues/30560)
- Same issue, maintainer benchmark 2026-01-06 (macOS): Chrome about 12 fps vs 60 fps for WebGLRenderer; Firefox 28 vs 60 fps; Chrome on Android (Pixel 8a) 19 vs 57 fps. [three.js issue 30560](https://github.com/mrdoob/three.js/issues/30560)
- Same issue, 2026-09-15 (r186, M4 Max, WebGL2 fallback of WebGPURenderer): CPU render() 2.88 ms vs 2.20 ms (+31%), GL calls about 2350 vs 1300 (+80%), with 789 bufferSubData and 632 bindBuffer calls per frame that the classic renderer does not make. Root cause: one UBO per render object, bound and updated each frame. Issue still open and labeled High priority as of 2026-09-15; Object3D.static exists but its skip check is commented out in RenderObject.js. [three.js issue 30560](https://github.com/mrdoob/three.js/issues/30560)
- ICS MEDIA (three.js r176, about May 2025, Intel Iris Xe laptop, Windows 10): boxes sustained at 60 fps: separate meshes WebGL 2,562 vs WebGPU 682 (about 4x); instanced meshes WebGL 62,751 vs WebGPU 31,248 (about 2x). [ICS MEDIA](https://ics.media/en/entry/250501/)
- endel/webgpu-webgl-benchmarks (2026, three.js r187, Babylon.js 9.36, PlayCanvas 2.24.1, M1 Pro, Chrome 155 and Safari 26, about 3,400 runs, GPU timestamp queries, 1080p, 4x MSAA): "WebGPU is not automatically faster"; three.js WebGLRenderer sustains about 9.1k per-object meshes vs 2.5k for WebGPURenderer. Instanced: all engines reach 87k to 133k moving meshes on WebGPU. Compute 1M particles: about 7.2 to 7.4 ms in three.js, PlayCanvas, Babylon.js (WebGPU only, no WebGL2 comparison). Lights: three.js 31 forward lights 46 ms vs 256 clustered lights 8 ms on WebGPU. 100k-mesh world: three.js 33 ms default, 7.1 ms on a static path. Most of the scoreboard is WebGPU-only, so it does not give a full WebGL2 column. [endel benchmarks](https://github.com/endel/webgpu-webgl-benchmarks)
- uno-build fork of the same suite (2026, three.js r186, Chrome 151, Firefox 150, Safari 26.6, M1 Pro): non-instanced scene three.js WebGLRenderer 7 ms vs WebGPURenderer 29 ms; PlayCanvas and Babylon.js also faster on WebGL2 without instancing; WebGPU "wins on instanced paths". 50k instanced meshes cost 1.1 to 2.3 ms CPU in all three engines on WebGPU. three.js shadows plus post 52 ms CPU vs PlayCanvas 21 ms. Firefox could not provide GPU timing (device lost with timestamp writes). [uno-build benchmarks](https://github.com/uno-build/webgpu-webgl-benchmarks)
- three.js forum thread "The Dawn of Inadequacy" (2026-10-21 to 2026-11-04): an experienced developer reports Chrome's Dawn GPU process causes GC pauses of up to hundreds of ms from per-frame command encoders and pass encoders that cannot be reused; low-end CPUs suffer most. A linked three.js issue (33821, user report) measured 10,000 meshes on WebGPURenderer vs WebGLRenderer at about 2100 ms vs 131 ms and 1029 ms vs 28 ms in two update methods on the dev build. InstancedMesh2 author reports partial matrix buffer updates and transparency slower on WebGPU. No maintainer reply in the thread. [three.js forum](https://discourse.threejs.org/t/the-dawn-of-inadequacy/95624.md)
- Instanced vegetation case: 1,000 instanced plants showed no meaningful fps gain switching three.js to WebGPU, all paths near the 60 Hz cap (undated blog, from search snippet). [digitalgarden.si](https://digitalgarden.si/blog/threejs-webgpu-vs-webgl-instanced-plants/)
- Babylon.js Snapshot Rendering (render bundles, WebGPU only, since v5.0): Google reports the same scene submitted "more than 10x faster" (Google I/O 2023 article); the WebGL2 path ran the art gallery scene's JS submission about 500 times per second. [Chrome developer blog](https://developer.chrome.com/blog/webgpu-io2023)
- Babylon.js docs: the SR improvement "is on the JavaScript side only"; GPU time is roughly unchanged. Standard mode still updates uniform buffers; fast mode only updates the scene UBO, so mesh transforms must be pushed manually. Adding or removing meshes requires disabling and re-recording; meshes not visible at recording time never draw unless alwaysSelectAsActiveMesh is set (i.e. CPU frustum culling is effectively given up). No numeric benchmarks on the page. [Babylon.js docs](https://doc.babylonjs.com/setup/support/webGPU/webGPUOptimization/webGPUSnapshotRendering)
- Babylon forum replies: SR "does not work with dynamic shadows per se"; flicker reported on some drivers; "virtual fps" in SR is based on the JS thread, GPU work is not affected. [Babylon forum, SR with GPU particles](https://forum.babylonjs.com/t/gpuparticlesystem-with-webgpu-snapshot-rendering/39073); [Babylon forum, flicker](https://forum.babylonjs.com/t/webgpu-snapshot-rendering-mode-causes-flickering/27963)
- Chrome guidance (undated, 2025 to 2026 era docs): render bundles remove per-draw JS, IPC and validation cost, but "the GPU still runs every draw"; WebGPU likely faster for thousands of static differently styled objects, per-frame visibility in large scenes (compute culling plus indirect draws), and GPU-updated instances (particles, crowds); for many copies of one mesh with static or JS-updated data, "WebGPU isn't faster", since both APIs use one instanced draw. Core WebGPU has no multi-draw-indirect. Keep a WebGL2 fallback. [Chrome: large scene rendering](https://developer.chrome.com/docs/modern-web-guidance/guides/performance/large-scene-rendering)

### Inferences
- For our profile (draw calls already reduced by instancing trees and rocks, a modest number of vehicles), a straight swap to three.js WebGPURenderer would most likely make CPU frame time worse, not better, on the evidence through late 2026. The big three.js WebGPU wins in benchmarks come from features (clustered lights, compute) rather than from the backend swap.
- Render bundles are the one WebGPU feature that directly attacks draw-call CPU cost, but in practice they come from Babylon (SR) or hand-written WebGPU, not from three.js. They conflict with dynamic scenes (units spawning, dying, CPU culling, dynamic shadows), which our game has.
- Benchmarks are nearly all on Apple M1/M4 hardware; ranking may differ on Windows/NVIDIA and Android Mali/Adreno (the endel page says so explicitly).

### Gaps
- No public 2025 to 2026 benchmark with a full WebGL2 vs WebGPU column for shadows, post-processing, or large terrain in three.js.
- No measured Babylon SR fps numbers in a production open-world game; only the vendor 10x submission claim (2023).
- PlayCanvas own WebGL2 vs WebGPU numbers for typical mesh scenes were not found beyond "WebGL2 faster without instancing" (uno-build).

## 2. Compute shader use cases with measured results (culling and indirect draw, particles, FFT ocean, terrain, picking, visibility)

### Takeaway
Compute shaders give the largest measured WebGPU wins, but mostly in workloads WebGL2 cannot do efficiently at all (GPU sorting, GPU culling, GPU particle simulation). Measured results for game-relevant cases (vegetation culling, ocean FFT) are scarce and mostly qualitative.

### Cited Findings
- PlayCanvas SuperSplat (2026-06-03), compute culling, projection and GPU radix sort replacing a CPU worker sort: M4 Max 35M splats WebGL2 13.3 fps vs WebGPU 75.8 fps (5.7x); 10M splats 48.1 vs 124.1 fps (2.6x); 1M to 3M splats about equal (1x to 1.1x). iPhone 13 Pro Max: 1M splats 38.1 vs 77.6 fps (2x), 4M 20.4 vs 42.4 fps (2.1x). [PlayCanvas blog](https://blog.playcanvas.com/new-in-supersplat-webgpu-and-streaming-bring-huge-performance-wins)
- Grass in three.js WebGPU (forum, 2026-12-15): moving per-blade work (height lookup, wind, bend, LOD, frustum check) from per-vertex to a compute pass gave about 10% faster GPU time on an M1 Mac at 4K, cutting per-vertex math about 80%. Compute horizon culling helps only on hilly terrain, none on flat ground. Full occlusion culling was tried and dropped as not worth the complexity. No WebGL comparison. [three.js forum grass](https://discourse.threejs.org/t/high-performance-grass-rendering-in-three-js-webgpu/94175.md)
- False Earth (Codrops, 2026-04-21): browser world scaling vegetation with compute and indirect draws; summary reports only about 20% of instances reaching the vertex shader at a 75 degree FOV (a visibility ratio, not an fps result). [engineered.at summary](https://engineered.at/articles/false-earth-from-webgl-limits-to-a-webgpu-driven-world)
- GPU particles: 1M compute particles at about 7 ms GPU in three.js, PlayCanvas and Babylon.js on WebGPU (2026, M1 Pro). [endel benchmarks](https://github.com/endel/webgpu-webgl-benchmarks)
- Google I/O 2023 article: metaballs marching cubes went from about 8 fps in JS to a smooth 60 fps as a compute shader; Babylon.js FFT ocean simulated entirely on GPU at 60 fps "with headroom" (no numbers); TensorFlow.js diffusion model 3x faster than its WebGL port. [Chrome developer blog](https://developer.chrome.com/blog/webgpu-io2023)
- web-ocean: Tessendorf FFT, six cascades of 256x256 in WebGPU, reference code, no benchmark. [web-ocean README](https://raw.githubusercontent.com/noniv/web-ocean/main/README.md)
- GPU picking: three.js pick among 10k meshes 0.69 ms, but pick on a 1M-triangle mesh 48 ms vs PlayCanvas 1.9 ms (2026, WebGPU). [endel benchmarks](https://github.com/endel/webgpu-webgl-benchmarks)
- Chrome guidance: GPU frustum culling compute pass (workgroup 64, six planes per object) writing an atomic instance count consumed by drawIndexedIndirect, so JS does not loop over objects; no multi-draw-indirect in core WebGPU. [Chrome: large scene rendering](https://developer.chrome.com/docs/modern-web-guidance/guides/performance/large-scene-rendering)

### Inferences
- The pattern from SuperSplat holds generally: compute wins grow with N and are near zero at small N. For our scale (thousands, not millions, of trees and rocks; dozens of units), the expected gain from GPU culling is modest unless vegetation density is raised substantially.
- The most game-relevant compute features for us would be: GPU particle smoke and explosions at much higher counts, an FFT ocean with cascades, and GPU line-of-sight or visibility maps over the heightfield (fits the stealth design where the enemy only knows what it has seen). None of these has a published browser benchmark versus a WebGL2 fragment-shader equivalent; WebGL2 can do much of this with render-to-texture ping-pong, so the comparison should be against that, not against CPU.
- Terrain generation and erosion on GPU would speed up island generation (load time) rather than frame time.

### Gaps
- No measured browser fps/ms for GPU-culled vegetation vs CPU-culled instancing.
- No measured WebGPU FFT ocean vs WebGL2 ping-pong FFT ocean.
- No published browser WebGPU line-of-sight or visibility-map benchmark found.
- No found measurement of terrain erosion in WebGPU vs WebGL2.

## 3. Babylon.js and PlayCanvas experience moving to WebGPU in production

### Takeaway
Both engines ship WebGPU as a production-capable backend, but their own real wins come from WebGPU-only paths (Babylon SR/render bundles, PlayCanvas compute splat renderer). Neither shows a general "switch backend, get faster" result; non-instanced scenes run faster on their WebGL2 paths in 2026 tests.

### Cited Findings
- PlayCanvas compute shaders are WebGPU only, added in engine v1.70; WebGPU was labeled Beta in that post. [PlayCanvas blog](https://blog.playcanvas.com/build-webgpu-apps-today-with-playcanvas/); [PlayCanvas compute docs](https://developer.playcanvas.com/user-manual/graphics/shaders/compute-shaders/)
- PlayCanvas engine 2.19.0 (2026) ships a compute-based WebGPU splat renderer with the gains listed in section 2. [PlayCanvas blog](https://blog.playcanvas.com/new-in-supersplat-webgpu-and-streaming-bring-huge-performance-wins)
- Babylon SR limits in production: no mesh add/remove without re-recording, manual transform updates in fast mode, glow layer and skybox need helper calls, dynamic shadows problematic, driver flicker reports. [Babylon.js docs](https://doc.babylonjs.com/setup/support/webGPU/webGPUOptimization/webGPUSnapshotRendering); [Babylon forum](https://forum.babylonjs.com/t/webgpu-snapshot-rendering-mode-causes-flickering/27963)
- Babylon.js on Safari WebGPU: per-object cost 4x to 6x higher than Chrome (541 vs 2.3k meshes), 31-light Sponza 198 ms (2026). [endel benchmarks](https://github.com/endel/webgpu-webgl-benchmarks)
- PlayCanvas lazy pipeline creation during rendering causes hitches; proposed async compile flag per material. [PlayCanvas issue 6085](https://github.com/playcanvas/engine/issues/6085)
- Pipeline creation (createRenderPipeline) blocks; MDN recommends createRenderPipelineAsync to avoid stalling. [MDN](https://developer.mozilla.org/docs/Web/API/GPUDevice/createRenderPipelineAsync)

### Inferences
- A game with dynamic units, explosions and spawning is the worst case for snapshot rendering; it suits static architectural scenes better.
- Shader/pipeline warm-up becomes a design concern on WebGPU (first appearance of an effect can hitch), similar to WebGL but with different tooling.

### Gaps
- No Babylon.js or PlayCanvas blog post found with production telemetry (fps distributions across real users) comparing backends.

## 4. Mobile results (Android Chrome, iOS Safari): battery, thermals, whether gains hold

### Takeaway
Mobile evidence is thin. The one maintainer measurement on Android (Pixel 8a, 2026-01-06) shows three.js WebGPURenderer far slower than WebGLRenderer for many meshes; the one strong mobile WebGPU win (iPhone, 2x) is a compute-heavy splat workload. No reliable measured battery or thermal comparison exists.

### Cited Findings
- Pixel 8a, Chrome Android, 20k non-instanced cubes: three.js WebGPURenderer 19 fps vs WebGLRenderer 57 fps (2026-01-06). [three.js issue 30560](https://github.com/mrdoob/three.js/issues/30560)
- iPhone 13 Pro Max (2026-06-03): compute splat renderer 2x to 2.1x faster on WebGPU than WebGL2 at 1M to 4M splats. [PlayCanvas blog](https://blog.playcanvas.com/new-in-supersplat-webgpu-and-streaming-bring-huge-performance-wins)
- Android WebGPU shipped in Chrome on 2024-01-23 (per forum timeline); WebGPU is supported in Chrome, Edge, Firefox and Safari (web.dev, 2025-11-25; Safari 26). [three.js forum](https://discourse.threejs.org/t/the-dawn-of-inadequacy/95624.md); [web.dev](https://web.dev/blog/webgpu-supported-major-browsers)
- Battery claims found (e.g. "2 hours on WebGL might last 3 on WebGPU", "up to 40% less CPU") are blog estimates without test setups; not reliable. [threejsroadmap](https://threejsroadmap.com/blog/webgl-vs-webgpu-explained)
- A Swedish student thesis (DiVA, 2D particle systems, WebGL vs WebGPU, including resource use) exists; its summary suggests similar performance on PC and better on mobile for WebGPU, but I could not extract its numbers (compressed PDF). [DiVA thesis](https://www.diva-portal.org/smash/get/diva2:1945245/FULLTEXT02)
- Firefox: a bug report of WebGPU performance degrading from 60 to about 5 fps over time since 2026-02 (title only seen in search). [Mozilla bug 2029256](https://bugzilla.mozilla.org/show_bug.cgi?id=2029256)

### Inferences
- The renderer overhead problem is worse, not better, on low-end CPUs (Dawn GC pauses hit low-end CPUs hardest per the forum), so mobile is where a three.js WebGPU switch is riskiest today.
- Lower CPU overhead could in principle save power on mobile, but only with an engine path that actually lowers CPU work, which three.js WebGPURenderer currently does not for mesh-heavy scenes.

### Gaps
- No measured battery drain or thermal throttling comparison for WebGPU vs WebGL in a 3D game on Android or iOS.
- No iOS Safari three.js WebGPURenderer vs WebGLRenderer numbers found.

## 5. Is the benefit mostly for CPU-bound scenes? Evidence that a GPU-bound scene gets faster

### Takeaway
Yes: WebGPU's backend-level advantages (render bundles, less validation, less state churn) are CPU-side, and Babylon states its SR gain is "JavaScript side only". A GPU-bound scene does not get faster just by changing API; it gets faster only when compute enables a cheaper algorithm (GPU sort, culling that skips vertex work, clustered lighting, per-instance precomputation).

### Cited Findings
- Babylon docs: SR performance improvement "is on the JavaScript side only"; GPU performance roughly the same. [Babylon.js docs](https://doc.babylonjs.com/setup/support/webGPU/webGPUOptimization/webGPUSnapshotRendering)
- Chrome: with bundles "the GPU still runs every draw"; for many copies of one mesh WebGPU is not faster. [Chrome: large scene rendering](https://developer.chrome.com/docs/modern-web-guidance/guides/performance/large-scene-rendering)
- GPU-side wins found are algorithmic: grass compute precompute about 10% GPU time at 4K (2026-12-15) [three.js forum grass](https://discourse.threejs.org/t/high-performance-grass-rendering-in-three-js-webgpu/94175.md); splat compute sort and cull 1x at 1M rising to 5.7x at 35M (2026-06-03) [PlayCanvas blog](https://blog.playcanvas.com/new-in-supersplat-webgpu-and-streaming-bring-huge-performance-wins); three.js clustered lighting 256 lights 8 ms vs 31 forward lights 46 ms on WebGPU (2026) [endel benchmarks](https://github.com/endel/webgpu-webgl-benchmarks).
- The Dawn GPU-process overhead appears in profilers labeled as "GPU" time, so some apparent GPU cost on WebGPU is actually process overhead. [three.js forum](https://discourse.threejs.org/t/the-dawn-of-inadequacy/95624.md)

### Inferences
- For our game, the GPU-heavy items (water reflections, shadows, bloom, fill rate) would not get faster from WebGPU per se. Post-processing (bloom, tone mapping) is fragment work and identical in cost on either API unless rewritten as compute (e.g. compute-based downsampling), for which no browser measurement was found.
- The first step before any WebGPU decision is profiling whether our frames are CPU-bound (draw calls, JS game logic, bots) or GPU-bound (fill rate, reflections, shadows) on target devices. If CPU time is dominated by game logic rather than draw submission, WebGPU cannot help it.
- Adopting three.js WebGPURenderer would require moving from r128 to a current three.js (r170s or later) and porting custom GLSL ShaderMaterials to TSL/node materials; this migration cost is not offset by a measured speedup for our kind of scene as of late 2026 (inference from section 1; migration specifics not verified in this research).

### Gaps
- No controlled benchmark of an identical GPU-bound scene (same shaders, same resolution) on WebGPU vs WebGL2 showing GPU time difference.
- Whether three.js WebGPURenderer supports legacy GLSL ShaderMaterial was not verified in this pass.
