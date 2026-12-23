# Codebase inventory: rendering in Uppdrag Arkipelag (index.html) and what a WebGPU move would touch

Sources are files in the repo D:/Dev/beachhead (branch claude/granskning-19dec, 20 Dec 2026), its git log and its GitHub issues. Line numbers refer to index.html (13 880 lines, long minified-style lines) unless another file is named. Links are local file links; line numbers are approximate where a construct spans lines.

## 1. How three.js is loaded, and which APIs changed after r128

### Takeaway
The game loads three.js r128 as a classic global script from cdnjs and uses only WebGLRenderer. It avoids most of the post-r128 API breaks (no outputEncoding, no Geometry, no EffectComposer), but it is tightly coupled to r128 internals: it rewrites ShaderChunk and ShaderLib strings, uses WebGLMultisampleRenderTarget, and depends on r128's per-vertex Lambert lighting.

### Cited Findings
- three.js is loaded with `<script src="https://cdnjs.cloudflare.com/ajax/libs/three.js/r128/three.min.js">` (global `THREE`, no ES modules, no import map). [index.html:518](file:///D:/Dev/beachhead/index.html)
- Counts of APIs that changed after r128: `outputEncoding` 0, `sRGBEncoding` 0, `physicallyCorrectLights` 0, `THREE.Geometry` 0, `EffectComposer` 0, `BufferGeometryUtils` 0, `toneMapping` 0 (grep over index.html). So color management is the r128 default (linear output, no sRGB encoding), and tone mapping is done in the game's own post shader. [index.html](file:///D:/Dev/beachhead/index.html)
- `THREE.WebGLMultisampleRenderTarget` (removed from three.js after r137) is used for the post buffer when `renderer.capabilities.isWebGL2` is true. [index.html:11148-11151](file:///D:/Dev/beachhead/index.html)
- WebGL1 fallbacks exist in shaders: the water shader branches on `#if __VERSION__>=300||defined(GL_OES_standard_derivatives)` for `fwidth`. [index.html:10577-10581](file:///D:/Dev/beachhead/index.html)
- `lampLight()` rewrites `THREE.ShaderLib.lambert` vertex and fragment strings and `THREE.ShaderChunk.lights_lambert_vertex` at startup so spot and point lights are not multiplied by the sun's shadow mask; it checks the chunk text and warns "three.js shader chunks differ" if they do not match. The comment states: "in three.js r128 the Lambert material sums every light per vertex". [index.html:7864-7882](file:///D:/Dev/beachhead/index.html)
- `init3D` patches `THREE.ShaderChunk.shadowmap_pars_fragment` to fade shadows over the outer 15 % of the shadow box. [index.html:9917-9918](file:///D:/Dev/beachhead/index.html)
- Material usage counts (`new THREE.X`): MeshLambertMaterial 40 (plus a cached `mat(color)` helper that makes Lambert materials, used about 175 times), MeshBasicMaterial 32, MeshPhongMaterial 4 (water, terrain colour map, road), SpriteMaterial 4, LineBasicMaterial 2, PointsMaterial 2, MeshStandardMaterial 0. [index.html:7843](file:///D:/Dev/beachhead/index.html)
- Geometry is all BufferGeometry; `new THREE.Mesh(` appears 61 times, `new THREE.Sprite` 4, `new THREE.Points` 2, `CanvasTexture` 17, `DataTexture` 2.
- One local clipping plane is used (the unit being "printed" on Birka's gantry), with `renderer.localClippingEnabled=true` on every renderer. [index.html:9739-9740](file:///D:/Dev/beachhead/index.html), [index.html:9909](file:///D:/Dev/beachhead/index.html)
- WebGL context loss and restore are handled (`webglcontextlost` pauses the game; `webglcontextrestored` runs buildStatic again). [index.html:9910-9911](file:///D:/Dev/beachhead/index.html)

### Inferences
- Any three.js upgrade (even staying on WebGLRenderer) breaks `lampLight`, the shadow edge patch and every `onBeforeCompile` string replacement that targets r128 chunk names (`#include <lights_phong_fragment>`, `<envmap_fragment>`, `<fog_fragment>` etc.), since the chunks were renamed and restructured over later releases. WebGPURenderer has no ShaderChunk system at all, so these become TSL node rewrites rather than string patches.
- Because r128's Lambert is per-vertex (Gouraud) and later releases made MeshLambertMaterial per-fragment, the 215-odd Lambert uses would change look (smoother, different shading on low-poly models) and cost (more fragment work) after any upgrade. The lamp-versus-shadow behaviour that lampLight builds would have to be rebuilt in the new lighting model.
- Color management defaults changed after r128 (r152 turned on sRGB output and color management by default), so the whole tuned palette (sky table SKY, fog colours, vertex colours) would shift unless the new renderer is configured to match.

### Gaps
- I did not verify which exact later three.js release introduced each change (per-fragment Lambert, color management default, removal of WebGLMultisampleRenderTarget); that belongs to the web research track.

## 2. Custom shaders: every ShaderMaterial and onBeforeCompile

### Takeaway
There are 6 ShaderMaterial sites (no RawShaderMaterial) and 12 onBeforeCompile sites, plus two global chunk patches. The heavy ones are the water (about 115 source lines, about 12.6 k characters of mixed JS and GLSL), the season/ground shader family (about 73 lines, 8.8 k characters, plus ROAD_GLSL 27 lines), sky (19 lines) and post-processing (17 lines). Everything totals roughly 300 source lines of dense GLSL; all of it would need porting to TSL for WebGPURenderer.

### Cited Findings
Sizes are source lines in index.html and characters (lines are long, so characters are the better measure). Counts by grep: `ShaderMaterial` 6, `RawShaderMaterial` 0, `onBeforeCompile` 12 lines.

ShaderMaterial (full custom shaders):
- Foam rings round islets: ShaderMaterial, transparent, animated foam alpha by time and distance; 6 lines, about 840 chars. [index.html:9157-9162](file:///D:/Dev/beachhead/index.html)
- Lighthouse light cone (beam): ShaderMaterial with vertex colours, custom blending (OneMinusDstColor, One: "screen"), view-angle falloff with `pow(max(vF,0.0),1.6)`; comment records the NaN black-dash bug with the float post buffer. 7 lines, about 1.1 k chars. [index.html:9500-9514](file:///D:/Dev/beachhead/index.html)
- Sky dome: ShaderMaterial on a 2000 m BackSide sphere; horizon/zenith gradient, sun disc and glow, moon disc with phase lighting, hashed stars without sine (issue 69). 19 lines, about 2.3 k chars. [index.html:10328-10351](file:///D:/Dev/beachhead/index.html)
- Clouds: ShaderMaterial with its own scattering light and its own fog, supports `USE_INSTANCING`; drawn as 4 InstancedMesh of up to 40 instances each. 11 lines, about 900 chars. [index.html:10367-10394](file:///D:/Dev/beachhead/index.html)
- Post-processing: one ShaderMaterial factory `M()` used for 4 passes (bright pass `pre`, downsample `dn`, tent upsample `upm`, composite `comp` with knee and ACES tone curves, grade and vignette). 17 lines, about 2.5 k chars. [index.html:11131-11147](file:///D:/Dev/beachhead/index.html)
- (The sixth grep hit is `bakeOK`, which only tests `isShaderMaterial`.) [index.html:7896](file:///D:/Dev/beachhead/index.html)

onBeforeCompile (string patches of built-in Lambert/Phong shaders):
- `mdWet`: stones under water take a green algae tint by world height. 2 lines, about 640 chars. [index.html:2354-2355](file:///D:/Dev/beachhead/index.html)
- `fadeMat`: dithered thinning of tree crowns and trunks near the followed unit (Bayer-like pattern on `gl_FragCoord`, behind flag FADE, off by default). 7 lines, about 1.2 k chars. [index.html:7844-7854](file:///D:/Dev/beachhead/index.html)
- `thinFog` and two inline copies: replace `fog_fragment` so fog depth is halved (backdrop islands, surround ground, conifers). 1 line each. [index.html:9314](file:///D:/Dev/beachhead/index.html), [index.html:10018](file:///D:/Dev/beachhead/index.html), [index.html:10024-10025](file:///D:/Dev/beachhead/index.html)
- Reeds: vertex wind sway in an instanced Lambert material, sharing the water's time and wind uniforms. About 11 lines, 1.9 k chars. [index.html:9409-9415](file:///D:/Dev/beachhead/index.html)
- Road: gravel road band, wheel tracks, stones, ragged edge, snow (ROAD_GLSL, 27 lines, about 2.4 k chars) patched into a Phong material. [index.html:10173-10179](file:///D:/Dev/beachhead/index.html), [index.html:10417-10443](file:///D:/Dev/beachhead/index.html)
- `seasonShader` / `seasonMat`: one shader family with variants `ground`, `road`, `islet`, `snowtop`, `conifer`, `reed`, `birch` (each its own program cache key): ground detail (tone steps, lichens after a Källskär photo, bladderwrack, weed), snow by slope and noise, grass browning, broadleaf autumn colours per species, underwater darkening; uses `dFdx/dFdy` for face normals in `snowtop`. 73 lines, about 8.8 k chars. [index.html:10444-10520](file:///D:/Dev/beachhead/index.html)
- Water `mkWaterMat`: patched MeshPhongMaterial (transparent, shininess 220): seven analytic wave gradients with per-wave anti-aliasing by pixel footprint (`fwidth`), Toksvig specular widening, wind patches from noise, depth map texture (`uDepth`) for shallow colour and shore foam, Fresnel to horizon colour, sea ice with snow lighting, Birka's open channel as a 24-point polyline uniform array loop. About 115 lines, 12.6 k chars, 138 statements. [index.html:10529-10646](file:///D:/Dev/beachhead/index.html)

Global chunk patches (no material of their own):
- `lampLight` patches ShaderLib.lambert and lights_lambert_vertex (14 lines). [index.html:7869-7882](file:///D:/Dev/beachhead/index.html)
- Shadow edge fade in shadowmap_pars_fragment (2 lines). [index.html:9917-9918](file:///D:/Dev/beachhead/index.html)

Shared GLSL helpers: `NOISE_GLSL` (sHash, sNoise without sine, for low-precision phone GPUs, issue 69) and the water's `wHash`/`wNoise`. [index.html:10444-10448](file:///D:/Dev/beachhead/index.html), [index.html:10542-10546](file:///D:/Dev/beachhead/index.html)

Measured region sizes (lines, characters, semicolons): mdWet 2/641/11; fadeMat 7/1198/23; lampLight 14/1801/29; foam 6/844/17; thinFog 1/284/6; reeds 11/1880/39; beam 7/1107/11; shadowEdge 2/322/5; road patch 2/522/11; sky 19/2308/30; clouds 11/902/18; ROAD_GLSL 27/2369/34; season family 73/8837/129; water 115/12585/138; post 17/2511/40 (awk over the line ranges above; ranges include some JS around the GLSL).

### Inferences
- The five full ShaderMaterials (foam, beam, sky, clouds, post) are self-contained and straightforward to port to TSL or to keep as GLSL via a compatibility path; the hard part is the onBeforeCompile family, because they inject code at specific points of three's built-in Lambert/Phong pipeline (color_fragment, normal_fragment_maps, lights_phong_fragment, lights_fragment_end, envmap_fragment). In TSL these map to node inputs on node materials (colorNode, normalNode, and custom lighting models), which is a redesign, not a find-and-replace.
- The water shader modifies `material.specularShininess` and `reflectedLight.directSpecular` inside Phong's lighting; reproducing that in WebGPURenderer requires a custom lighting model node, the single largest porting item.
- The mobile precision workaround (hash without sine) is a GLSL/GPU precision issue that would carry over to WGSL on low-precision hardware only where f16 is used; WebGPU computes in f32 by default.

### Gaps
- I did not count actual linked GLSL lines after three's include expansion; the memory note says the game links about 296 programs in total (all variants), see section 4.

## 3. Post-processing ("Efterbehandling")

### Takeaway
Post-processing is the game's own small pipeline, not EffectComposer: the scene is drawn to a half-float render target (4x MSAA via WebGLMultisampleRenderTarget on WebGL2), then a 6-level bloom down/up chain and a composite pass with knee or ACES tone curve, grade and vignette. It is off by default and toggled in Settings.

### Cited Findings
- `EFTER` holds the settings: tone curve (`knee` or `aces`), bloom, grade, exposure, threshold 1.2, strength 0.6, lamp HDR factor 1.5; from `?efter=` or localStorage `bh.efter` (button gives `knee,bloom`). [index.html:11118-11126](file:///D:/Dev/beachhead/index.html)
- Comment (Swedish, issue 87, 28 Oct): the scene is drawn to a float buffer "with antialiasing where WebGL2 exists" so light above white survives, and a last step applies bloom, tone curve and colour to the whole picture, including the game's own shaders. [index.html:11118-11121](file:///D:/Dev/beachhead/index.html)
- Render targets: `HalfFloatType`, RGBA, linear filtering; main target with depth, `EPP.N=6` downsample targets and 5 upsample targets at halving sizes. [index.html:11149-11152](file:///D:/Dev/beachhead/index.html)
- `drawMain` renders the scene to the target, disables shadow auto-update for the quad passes, and sets `renderer.info.autoReset=false` so the benchmark counts pass draw calls too (commit 4704cf5). [index.html:11154-11160](file:///D:/Dev/beachhead/index.html)
- Bloom is cut while dynamic resolution holds the resolution down (`EFTER.cut`, issue 88). [index.html:2325](file:///D:/Dev/beachhead/index.html)
- Toggle: `setEfter` and button `bEfter` in Settings, saved in localStorage. [index.html:11805-11810](file:///D:/Dev/beachhead/index.html)
- Night lights are pushed above white (`hdrK()`) only while bloom is on. [index.html:11127-11129](file:///D:/Dev/beachhead/index.html)
- CLAUDE.md "Fällor": a negative varying through `pow` gave NaN black dots only in the float post buffer (lighthouse cone, 15 Nov). [CLAUDE.md](file:///D:/Dev/beachhead/CLAUDE.md)

### Inferences
- This pipeline maps naturally onto three's WebGPU PostProcessing with TSL (pass(), bloom node, tone mapping nodes). The existing passes are small, so a port is moderate work; the payoff would be built-in MSAA plus HDR without the WebGL2-only multisample target.

### Gaps
- No measured GPU cost of post-processing is recorded in the repo, other than the benchmark's ability to compare runs with it on and off (commit 57b209b).

## 4. Instancing, culling, shadows, draw calls, and performance history

### Takeaway
Performance work so far has been mostly about CPU-side draw call and object counts (merging static geometry, tree tiles) and adaptive quality (dynamic resolution, adaptive live feeds, shadow quality setting). The benchmark measured that fights were CPU bound by three.js object traversal; draw calls went from 1 556 to 771 after merging. These are exactly the costs WebGPU's lower per-draw overhead targets, but the remaining hotspots listed in issue 180 are partly game logic.

### Cited Findings
Instancing and merging:
- `InstancedMesh(` appears at 13 construction sites (20 grep hits): walls, trees (birch trunk, bands, crowns; other broadleaf trunk and crowns; spruce; pine trunk and crowns), reeds, stones and scenery, clouds. [index.html:10181-10223](file:///D:/Dev/beachhead/index.html), [index.html:9378-9452](file:///D:/Dev/beachhead/index.html), [index.html:10390](file:///D:/Dev/beachhead/index.html)
- `bake()` merges every fixed part of a model into one geometry per material, with vertex colours so a piece costs one draw call for all its paint (decided 14 and 24 Oct). [index.html:7884-7900](file:///D:/Dev/beachhead/index.html)
- `statBake` (25 Oct): "the benchmark's fights were bound by the CPU, and most of it was three.js walking 2,800 objects once a view"; scenery merged per group and loose pieces per 250 m square. [index.html:10276-10295](file:///D:/Dev/beachhead/index.html)
- Commit cf5297a: "2 052 till 1 035 synliga meshar, 1 556 till 771 ritanrop, samma trianglar". [git log](file:///D:/Dev/beachhead/.git)
- Commit 0f260d7: the small view, live feeds and second camera no longer walk the scene matrices again (four traversals per frame down to one); `renderAgain` renders with `scene.autoUpdate=false`. [index.html:11111](file:///D:/Dev/beachhead/index.html)
- No `THREE.LOD` is used (0 hits).

Tree culling (trädgallring):
- Trees are built per 500 m tile as InstancedMeshes with `frustumCulled=false`; the comment says the whole forest was about 640 000 triangles drawn every frame, in the shadow map too, and in each live view. [index.html:10186-10187](file:///D:/Dev/beachhead/index.html), [index.html:10221-10223](file:///D:/Dev/beachhead/index.html)
- `treeCull(cam,main,lim)` hides tiles outside the frustum or beyond fog far + 40 m, and turns off castShadow for tiles more than 300 m from the shadow box centre; called before every view (main, PiP, feeds, CAM2, stills, film). [index.html:2360-2365](file:///D:/Dev/beachhead/index.html)
- Draw distance setting SIKT (long, medium, short: fog at 100/75/55 %). [index.html:2333-2335](file:///D:/Dev/beachhead/index.html), [index.html:2358](file:///D:/Dev/beachhead/index.html)

Shadows and lights:
- One shadow-casting DirectionalLight (sun or moon), PCFSoftShadowMap, map 2048 by default over a 300 m box that follows the view; photo mode uses 8192 over 1.6 km. [index.html:9913](file:///D:/Dev/beachhead/index.html), [index.html:9923](file:///D:/Dev/beachhead/index.html)
- Shadow quality setting SHAD: off, 1024, 2048, 4096 (issue 100, 30 Oct); off drops the shadow pass. [index.html:2356-2357](file:///D:/Dev/beachhead/index.html), [index.html:11811-11816](file:///D:/Dev/beachhead/index.html)
- Lights in the scene: 1 hemisphere, 1 directional, 6 spot (headlights), 2 lighthouse spots, 8 point lights. [index.html:9921-9927](file:///D:/Dev/beachhead/index.html)
- Commit 6868514: spots and point lights are switched off as groups when unused "so the shaders count fewer lights; all four variants are compiled at start". `castShadow` 24 hits, `receiveShadow` 15.

Shader compilation at startup:
- `lightsWarm` compiles the 4 light variants for the main renderer and the feed renderers; `shaderPre` captures three's shader sources via a Proxy WebGL2 context that skips compile and link, then compiles them in parallel on a hidden WebGL2 context with `KHR_parallel_shader_compile`, polling COMPLETION_STATUS. [index.html:10770-10794](file:///D:/Dev/beachhead/index.html)
- Memory note prestanda-25okt: "GPU-cachen rymmer inte alla 296 program"; background compilation per frame was tried and rejected because "enskilda markshaders 100-500 ms". [memory prestanda-25okt.md](file:///C:/Users/mt-sh/.claude/projects/D--Dev-beachhead/memory/prestanda-25okt.md)
- The benchmark logs "new programs" per long frame (`renderer.info.programs`). [index.html:13753-13754](file:///D:/Dev/beachhead/index.html)

Draw calls and the benchmark:
- In-game benchmark (`?bench`, button under Settings): 3 seeds (1234, 2024, 4711) x day/dusk/night over the island, chart view, a staged fight with blasts at night, and real fights of 4, 10 and 20 units per side, plus the first island again; 2.5 s warm-up, 8 s run each, fixed cameras, fixed random seed, dynamic resolution off, locked baseline in localStorage. [index.html:13700-13713](file:///D:/Dev/beachhead/index.html)
- It records per scenario: frame time median, p95, worst; CPU time split into simulation, chart, 3D (with live feeds), audio and HUD; GPU time p25, median, p95 from `EXT_disjoint_timer_query_webgl2`; object count; live feed level; draw calls (`renderer.info.render.calls`); triangles; plus long frames over 40 ms with new program counts; and the GPU name from `WEBGL_debug_renderer_info`. [index.html:13746-13786](file:///D:/Dev/beachhead/index.html), [index.html:13508-13520](file:///D:/Dev/beachhead/index.html)
- F3 stats panel shows draw calls, triangles, geometries, textures and programs. [index.html:13496](file:///D:/Dev/beachhead/index.html)

Adaptive quality:
- DYNRES (13 Oct, off by default since 24 Oct): lowers pixel ratio down to 0.5 when frames exceed 18.2 ms; comment: "The cost is almost all pixels (an Intel GPU at 1440p ran 40 ms a frame with 12 ms of CPU)"; a step that does not shorten frames by 7 % is undone as CPU bound. [index.html:2312-2332](file:///D:/Dev/beachhead/index.html)
- `resBase()` caps device pixel ratio at 1.5. [index.html:2323](file:///D:/Dev/beachhead/index.html)
- FEEDQ: live feeds adapt across five levels from 1400 m every frame down to 350 m at 6 Hz. [index.html:11965-11968](file:///D:/Dev/beachhead/index.html)

Performance history (memory and git):
- Memory prestanda-25okt: after Magnus' benchmark on a GTX 1070 at 2560x1440 that fell to 20 to 30 fps in fights, the work (benchmark fights, adaptive feeds, renderAgain, statBake, road in shader, path search limit) gave "60 fps överallt"; Magnus wants no loss of fidelity on his RTX 4080 (155 Hz). [memory prestanda-25okt.md](file:///C:/Users/mt-sh/.claude/projects/D--Dev-beachhead/memory/prestanda-25okt.md)
- Commit bfb3dfe: simulation frames of 200 to 300 ms in large fights came from path search (astar) and were capped. [git log](file:///D:/Dev/beachhead/.git)
- Commit 60294ee "Prestanda: dynamisk upplösning, träd i rutor och siktavstånd". [git log](file:///D:/Dev/beachhead/.git)

Known open hotspots (GitHub issues):
- Issue 180 (open, unmeasured candidates from the 10 Nov review): up to five scene renders and two shadow passes per frame (main, PiP unthrottled, two feeds, CAM2 with its own shadow pass, cam2 PiP); particles as one Sprite with its own SpriteMaterial each, cap 900; wake rings each their own Mesh and material, up to 320 + 160 draw calls; trees up to 17 draw calls per tile (about 425) with frustumCulled off; BJÖRN's tracks rewrite all vertices and recompute normals every frame; the sea chart background re-baked every frame during pan and zoom; plus many simulation-side items. [issue 180](https://github.com/MagnusTjerneld/beachhead/issues/180)
- Issue 313 (open): the cost of the sea and ground detail shaders on weak computers is not measured; Magnus is to measure on the Intel computer. [issue 313](https://github.com/MagnusTjerneld/beachhead/issues/313)
- Issue 100 (closed): the benchmark was stopped by running out of memory once. [issue 100](https://github.com/MagnusTjerneld/beachhead/issues/100)
- Issue 173 (open): GPU memory grows; geometries, materials and textures are never freed. [issue 173](https://github.com/MagnusTjerneld/beachhead/issues/173)
- Issue 268 (open): shader bugs, pow of a negative number in the road shader and smoothstep with edges in the wrong order. [issue 268](https://github.com/MagnusTjerneld/beachhead/issues/268)

### Inferences
- The two measured performance regimes are: GPU/pixel bound on integrated GPUs at high resolution (DYNRES comment), and CPU bound in fights from object traversal, draw calls and simulation (statBake comment, benchmark). WebGPU could help the draw call and state change part of the second regime; it would not help the simulation share, and the pixel regime depends mostly on the heavy water and ground fragment shaders, which a port would only change if they are also simplified.
- Several issue 180 items (per-particle Sprite materials, per-ring wake meshes, unculled tree tiles) are fixable on WebGL with instancing and would reduce draw calls regardless of a WebGPU move, so a fair comparison should fix them first or measure against them.
- Startup shader compilation (296 programs, 100 to 500 ms per ground shader, custom parallel compile hack) is a large WebGL-specific complexity. WebGPURenderer compiles WGSL pipelines with its own async path; the hack would be deleted, but pipeline compile cost would need re-measuring.

### Gaps
- No recorded absolute draw call count for a typical frame after 25 Oct beyond the 771 figure; the benchmark CSV results are kept in the browser's localStorage and in chat, not in the repo.
- No recorded GPU timing breakdown per pass (shadow, water, ground).

## 5. Other GPU uses: extra renderers, 2D canvas chart, render-to-texture, readback, video, photo and film modes

### Takeaway
The game runs up to four WebGL contexts that all draw the same scene (main, two live feeds, KAMERA 2), plus temporary hidden contexts for shader precompilation. Each context holds its own copy of buffers and programs. Readback is via `toDataURL`, `drawImage` of the WebGL canvas and `VideoFrame` from a 2D canvas; there is no `readPixels`.

### Cited Findings
- Main renderer: `new THREE.WebGLRenderer({canvas:glC,antialias:true})`, PCFSoftShadowMap. [index.html:9908-9913](file:///D:/Dev/beachhead/index.html)
- Two live feed renderers: `antialias:false, powerPreference:'low-power'`, pixel ratio 1, no shadows. [index.html:11972-11980](file:///D:/Dev/beachhead/index.html)
- KAMERA 2 renderer (wide layout): own context, antialias, shadows on, PCFSoftShadowMap, drawn every frame at main resolution. [index.html:11994-12004](file:///D:/Dev/beachhead/index.html)
- Hidden contexts for shader precompile (Proxy WebGL2 context plus a WebGL2 context with KHR_parallel_shader_compile), released with WEBGL_lose_context. [index.html:10776-10794](file:///D:/Dev/beachhead/index.html)
- Picture-in-picture (downward GETING camera) is drawn on the main renderer with scissor and viewport. [index.html:11094-11100](file:///D:/Dev/beachhead/index.html)
- Render targets: only the post-processing chain (2 `WebGLRenderTarget` hits plus the multisample target); no other render-to-texture. [index.html:11149-11152](file:///D:/Dev/beachhead/index.html)
- Sea chart and HUD are 2D canvases (`mapC`, `hudC` with `getContext('2d')`); chart layers are cached on offscreen canvases. [index.html:7418](file:///D:/Dev/beachhead/index.html), [index.html:7525](file:///D:/Dev/beachhead/index.html)
- Many textures are generated on 2D canvases and uploaded as CanvasTexture (halo, ring, foam, wake, blob, plank, labels, hall texture, film grain); 17 CanvasTexture hits. [index.html:9191-9278](file:///D:/Dev/beachhead/index.html)
- Water depth map uploaded as a DataTexture (`uDepth`) by `setWaterDepth`. [index.html:10647](file:///D:/Dev/beachhead/index.html)
- Video export (Spara video, trailer): renders each frame, `drawImage(R3.renderer.domElement)` into a 2D canvas, wraps it in `new VideoFrame(cv)` and encodes with WebCodecs `VideoEncoder` and mp4-muxer 5.2.2 from jsdelivr; 1080p60 or 1440p60, H.264 with VP9/AV1 fallbacks. [index.html:13040-13112](file:///D:/Dev/beachhead/index.html), [index.html:13058](file:///D:/Dev/beachhead/index.html)
- Stills (`__BHstill`): render one frame through drawMain and return `renderer.domElement.toDataURL(...)` in the same task. [index.html:13837](file:///D:/Dev/beachhead/index.html)
- Recording checkpoints (`recShot`): re-render main and PiP, then `drawImage` the WebGL canvas, HUD and chart into a 2D canvas. [index.html:13576-13582](file:///D:/Dev/beachhead/index.html)
- Photo mode (`&photo`): fog 2.8 times further, 8192 shadow map over 1.6 km, no labels. [index.html:2336-2337](file:///D:/Dev/beachhead/index.html), [index.html:9923](file:///D:/Dev/beachhead/index.html)
- Film mode (`?trailer`, FILM_SHOTS): `filmWarm` compiles and renders every shot once before playback; `filmFrame` runs sync3D, camera, sky, light, treeCull and drawMain. [index.html:12995](file:///D:/Dev/beachhead/index.html), [index.html:13117](file:///D:/Dev/beachhead/index.html)

### Inferences
- The four-context design is a strong WebGPU candidate: one GPUDevice can render to several canvases with shared buffers and pipelines, which would remove duplicate geometry uploads and duplicate shader compiles per context. In three.js terms this needs care, because WebGPURenderer is also one renderer per canvas; sharing would need a single renderer drawing to multiple canvas contexts or to textures, which should be checked in the web research.
- Readback paths (`toDataURL`, `drawImage` of the GL canvas, `VideoFrame` from canvas) work with a WebGPU canvas too, but they rely on the frame still being present; WebGPU canvases are not preserved after presentation, so each path must read in the same task as the render, which the current code already does.

### Gaps
- I did not check whether `preserveDrawingBuffer` is relied on anywhere implicitly (it is not set; reads happen right after the render).

## 6. Test and tooling side

### Takeaway
The fast test suite (run.js and g2.js) never creates a WebGLRenderer; the game script returns before its 3D part when there is no DOM. Some tests run the model-building code with node's three r128 package (geometry only). All image tools use Playwright Chromium: swiftshader in the cloud, the real GPU on the Windows desktop.

### Cited Findings
- `tests/mk.py` extracts the last `<script>` of index.html into `tests/g2.js`, adding a seeded Math.random when BH_SEED is set. [tests/mk.py](file:///D:/Dev/beachhead/tests/mk.py)
- `tests/lib.js`: the game script stops at `if(!hasDOM)return;` headless; `models(THREE,...)` cuts out the 3D model code and runs it with a passed THREE, with a stub canvas. [tests/lib.js:20-40](file:///D:/Dev/beachhead/tests/lib.js)
- Tests using `models()` (three r128 from tests/node_modules, geometry and materials, no renderer): t99, t107, t120, t127, t150, t182, t183, t198, t202. t99 checks parts, size, triangles, draw calls, loose parts and NaN of every unit and enemy model (commit 49baa5b). [tests](file:///D:/Dev/beachhead/tests)
- No test file other than the generated g2.js contains `WebGLRenderer`.
- Rendering tools use Playwright `chromium.launch`: stills.js, poster.js, arstider.js, trailer.js, trailerkoll.js, filmrender.js, plus proto tools (avskiljare, efter, fiendefordon, gadda01, gaddabild, gaddaspel, kamoflage, varg). [tests/stills.js:28-33](file:///D:/Dev/beachhead/tests/stills.js)
- Flags: in the cloud `--use-gl=swiftshader --enable-unsafe-swiftshader --ignore-gpu-blocklist` with `/opt/pw-browsers/chromium`; on a desktop the graphics card, "swiftshader loses the WebGL context there". [tests/stills.js:28-30](file:///D:/Dev/beachhead/tests/stills.js), [tests/arstider.js:22-24](file:///D:/Dev/beachhead/tests/arstider.js)
- filmrender.js tries channels `msedge`, `chrome`, then bundled Chromium with `--ignore-gpu-blocklist --enable-gpu`. [tests/filmrender.js:15](file:///D:/Dev/beachhead/tests/filmrender.js)
- stills.js routes requests for `three.min.js` to the local r128 file and aborts all other network requests. [tests/stills.js:11-16](file:///D:/Dev/beachhead/tests/stills.js), [tests/stills.js:33](file:///D:/Dev/beachhead/tests/stills.js)
- CLAUDE.md: CI (`.github/workflows/pages.yml`) runs all of run.js before GitHub Pages deploy; no render tool runs in CI. [CLAUDE.md](file:///D:/Dev/beachhead/CLAUDE.md)

### Inferences
- A WebGPU port would not affect run.js except the model tests that load node's three r128; those would need the new three version, which ships as ES modules (a change to how lib.js loads it).
- The render tools would need a WebGPU-capable headless setup. Swiftshader is a WebGL path; whether cloud Chromium offers WebGPU on a software adapter (SwiftShader Vulkan) is a web research question. A WebGL2 fallback in WebGPURenderer would keep the tools working in the meantime.
- The `stills.js` request routing only knows `three.min.js`; a module build with several files and possibly a CDN import map would need new routing.

### Gaps
- I did not run any tool to confirm current behaviour.

## 7. Mobile-specific paths and quality settings

### Takeaway
There is no separate mobile renderer or quality preset. Mobile handling is limited to a device pixel ratio cap, sine-free hash functions for low-precision GPUs, and the general settings (dynamic resolution, shadow quality, draw distance, post-processing toggle, live feeds). Mobile controls are an open issue.

### Cited Findings
- `resBase()` caps pixel ratio at 1.5. [index.html:2323](file:///D:/Dev/beachhead/index.html)
- Hash without sine in sky, noise, sea and road because sine of large numbers gave squares on phone GPUs (issue 69, Android, 24 and 25 Oct). [index.html:10334](file:///D:/Dev/beachhead/index.html), [index.html:10444-10446](file:///D:/Dev/beachhead/index.html), [index.html:10542-10544](file:///D:/Dev/beachhead/index.html)
- Settings that act as quality levers: DYNRES (bh.dynres2), SHAD (bh.skugg), SIKT (bh.sikt), EFTER (bh.efter), live feeds (bh.feeds2), FADE trial. [index.html:2322](file:///D:/Dev/beachhead/index.html), [index.html:2357-2358](file:///D:/Dev/beachhead/index.html), [index.html:11971](file:///D:/Dev/beachhead/index.html)
- No `precision` qualifiers, `mediump`, user agent or `pointer: coarse` checks in the rendering code (grep).
- Issue 101 (open, decided): controls on mobile and touch screens. Issue 296 (open): under 1 100 px width the side panel and Settings cannot be reached. [issue 101](https://github.com/MagnusTjerneld/beachhead/issues/101), [issue 296](https://github.com/MagnusTjerneld/beachhead/issues/296)

### Inferences
- Mobile WebGPU support is browser and OS dependent; a WebGL2 fallback would remain necessary for phones, so the mobile path argues for WebGPURenderer with automatic WebGL2 backend rather than a WebGPU-only build.

### Gaps
- No measured mobile frame times are in the repo; issue 313 says even the Intel laptop measurement of sea and ground shaders is not done.
