# Three.js WebGPU path and migrating from r128 WebGLRenderer (state as of 2026-12-20)

Context for the report writer: the game is one file (index.html) that loads Three.js r128 as a global script from cdnjs, uses WebGLRenderer, many custom GLSL ShaderMaterials and onBeforeCompile patches, its own post-processing on float render targets, InstancedMesh, and a 2D canvas for the map. r128 dates from March 2021 (release date from memory, not verified in this session). Note on style: the template's long dash separators are replaced by " : " below, per the project rule against en and em dashes.

## 1. Current status of WebGPURenderer and its WebGL2 fallback

### Takeaway
The latest tagged release seen is r187 (30 Oct 2026); the migration guide already has an r187 to r188 section, so r188 is either just out or imminent. The official manual still calls WebGPURenderer "experimental", although much more mature, and says WebGLRenderer remains the recommended choice for pure WebGL 2 applications. The WebGL 2 fallback is automatic and actively fixed every release, but independent benchmarks from 2026 show it is no faster, and often slower, than the classic WebGLRenderer.

### Cited Findings
- Releases page lists r187 (30 Oct), r186 (24 Sep), r185 (01 Jul), r184 (16 Apr); the year is not printed on the page, but r183 is dated 2026-02-18 by a mirror, so these are 2026 releases : [three.js releases](https://github.com/mrdoob/three.js/releases); [SourceForge mirror r183](https://sourceforge.net/projects/three-js.mirror/files/r183)
- The migration guide already contains an "187 to 188" section (Float16BufferAttribute, iblIrradiance removal, LightProbe deprecation, removal of several old WebGL post-processing shaders) : [Migration Guide](https://github.com/mrdoob/three.js/wiki/Migration-Guide)
- Recent WebGPURenderer work: r187 compiles pipelines in parallel in compileAsync(), adds ProxyNodeMaterial and depth-only render targets; r186 adds compileComputeAsync() and DirectRenderPipeline, WebXR MSAA; r185 adds WebXR support, texture-array render targets, and surfaces uncaptured GPU errors and WGSL diagnostics : [three.js releases](https://github.com/mrdoob/three.js/releases)
- WebGL backend fixes keep landing (r187: single-layer array render targets, dispose() cache clearing, clear() with disabled color mask; r186: Min/Max blend equations, MSAA optimisation, clipping in compile(); r185: stale framebuffers after context restore) : [three.js releases](https://github.com/mrdoob/three.js/releases)
- Manual, verbatim: "The renderer itself is still in an experimental state although its maturity level has been greatly improved in the last years." and "depending on your application and scene setup, you will encounter missing features or a better performance with WebGLRenderer." : [WebGPURenderer manual](https://threejs.org/manual/pages/webgpurenderer.html)
- Manual, verbatim: "WebGLRenderer is still maintained and the recommended choice for pure WebGL 2 applications. However, keep in mind that there are no plans to add larger new features to the renderer since the project's focus is now on WebGPURenderer" : [WebGPURenderer manual](https://threejs.org/manual/pages/webgpurenderer.html)
- Fallback: "By default, the renderer tries to use a WebGPU backend if the browser supports WebGPU. If not, WebGPURenderer falls backs to a WebGL 2 backend." Option `forceWebGL: true` forces the WebGL 2 backend. Default `outputBufferType` is HalfFloatType (renders into a half float buffer, then outputs) : [WebGPURenderer docs](https://threejs.org/docs/pages/WebGPURenderer.html.md)
- WebGPU initialises asynchronously: use `setAnimationLoop()` or `await renderer.init()` before rendering : [WebGPURenderer manual](https://threejs.org/manual/pages/webgpurenderer.html)
- Benchmark (29 May 2026, r183, Chrome 148, Windows 11, RTX 4090 Laptop, 4,000 meshes, one trivial material): WebGLRenderer 4.5 ms CPU per frame and 32 ms cold first frame; WebGPURenderer on WebGPU 9.7 ms and 167 ms; WebGPURenderer with forceWebGL 10.3 ms and 344 ms. Author links it to issue #30560 (per-object UBO and bind group management, many setBindGroup/writeBuffer calls) : [forum thread 91904](https://discourse.threejs.org/t/webgpurenderer-2x-slower-cpu-and-5-10x-slower-first-frame-than-webglrenderer-on-many-mesh-scenes-r183-same-on-both-backends/91904)
- Community helper manthrax (30 May 2026) recommends WebGLRenderer unless a project needs WebGPU-only functionality : [same thread](https://discourse.threejs.org/t/webgpurenderer-2x-slower-cpu-and-5-10x-slower-first-frame-than-webglrenderer-on-many-mesh-scenes-r183-same-on-both-backends/91904)
- Jan 2026 report: WebGPU r182 slower than WebGL r170 and harder shadows; Mugen87 (21 Jan 2026) said the regressions were fixed on dev and r183 "should give a noticeable boost"; shadow difference attributed to bias (WebGPU needs different bias, about -0.0005 suggested) : [forum thread 89322](https://discourse.threejs.org/t/webgpu-significant-performance-drop-and-shadow-quality-regression-in-r182-vs-webgl-r170/89322.md)

### Inferences
- "Stable" is not a label the maintainers use for WebGPURenderer even at r187; it is production-usable for many projects but officially experimental.
- The WebGL 2 fallback is not a free equivalent of WebGLRenderer: in the one quantified 2026 benchmark it was the slowest of the three paths for many-mesh scenes. A game that has many separate meshes would want instancing or BatchedMesh before switching.

### Gaps
- No official feature matrix comparing the WebGL 2 backend with the WebGPU backend was found. Whether r184 to r187 closed the 2x CPU gap from the May 2026 benchmark is not documented in the sources read.
- Exact release date of r188 not confirmed.

## 2. Does WebGPURenderer accept GLSL ShaderMaterial, RawShaderMaterial, onBeforeCompile? What is the path?

### Takeaway
No. All three are explicitly unsupported; custom shading must be ported to node materials and TSL. Raw shader code can still be embedded via `wgslFn` (WebGPU backend) and `glslFn` (WebGL backend), but a project that must run on both backends has to maintain both versions or write the logic in TSL, which compiles to both.

### Cited Findings
- Manual, verbatim: "Custom materials based on ShaderMaterial, RawShaderMaterial and modifications of built-in materials via onBeforeCompile() are not supported in WebGPURenderer. This part of your application must be ported to node materials and TSL." : [WebGPURenderer manual](https://threejs.org/manual/pages/webgpurenderer.html)
- WebGLRenderer does not run NodeMaterial: legacy node support for WebGLRenderer was removed in r164 (WebGLNodeBuilder removed). The manual says the team is "investigating the possibility to add limited node material support to WebGLRenderer in order to make the transition to WebGPURenderer easier"; no evidence found that this shipped : [forum, r164 nodes no longer working with WebGL](https://discourse.threejs.org/t/r164-nodes-no-longer-working-with-webgl-webgl2/64909); [WebGPURenderer manual](https://threejs.org/manual/pages/webgpurenderer.html)
- A user noted that a `wgslFn` snippet does not work in WebGL fallback mode, so they would need a `glslFn` version too "and maintain both code snippets" : [forum, how to use custom shaders in WebGPU](https://discourse.threejs.org/t/how-to-use-custom-shaders-in-webgpu/53343)
- Maxime Heckel's field guide: you can use glslFn and wgslFn to write native code, but still rely on TSL to define and connect the chunks through the node system : [Field Guide to TSL and WebGPU](https://blog.maximeheckel.com/posts/field-guide-to-tsl-and-webgpu/)
- Feb 2026 thread: a ShaderMaterial-like approach is possible with NodeMaterial `vertexNode`/`fragmentNode` plus `wgslFn`; one user called it "an impractical hybrid" that still needs TSL, another said WGSL works well without much TSL. No maintainer statement about a raw WGSL/GLSL material : [forum 89833](https://discourse.threejs.org/t/will-direct-standalone-wgsl-support-be-included/89833.md)
- Porting experiences and criticism, "TSL considered harmful" (Jan 2026): Usnul reports a standard node PBR material taking over a second to compile to GLSL on a high-end desktop, TSL errors that do not point at the JS line, and verbosity; Tibi says he writes GLSL then translates to TSL as an extra step; torrent reports two years of TSL in a game engine and finds it convenient for many uniforms. sunag (maintainer, 28 Jan 2026) calls the critique superficial, says compilation is cached per node graph and WGSL support improvements are on the roadmap : [forum 89497](https://discourse.threejs.org/t/tsl-considered-harmful/89497)
- Users report difficulty porting onBeforeCompile patches and specific varyings (vMapUv) to TSL : [forum, onBeforeCompile in WebGPU](https://discourse.threejs.org/t/how-to-make-the-onbeforecompile-of-the-previous-webgl-version-compatible-in-the-webgpu-version-of-three-js/79895); [forum, port vMapUv to TSL](https://discourse.threejs.org/t/how-to-port-vmapuv-to-tsl/88730)
- Search summary of the official guidance: the design intent is to avoid writing shader code where possible so onBeforeCompile is not required (node slots such as colorNode, positionNode replace chunk patching) : [TSL wiki](https://github.com/mrdoob/three.js/wiki/Three.js-Shading-Language)

### Inferences
- For a codebase with "many" ShaderMaterials and onBeforeCompile patches, the shader port is the dominant cost of a WebGPU switch. onBeforeCompile patches on built-in materials map relatively well onto node slots (positionNode, colorNode, normalNode, outputNode) of MeshStandardNodeMaterial etc.; fully custom ShaderMaterials (water, sky, terrain) must be rewritten in TSL, or wrapped with glslFn plus wgslFn twins.
- Because TSL is JavaScript, the GLSL hash and noise helpers (e.g. a sin-free hash used for mobile precision) must be re-expressed in TSL; precision behaviour on WGSL differs from GLSL mediump, so mobile artefacts should be retested.
- No quantitative effort report (person-days per shader) was found; the evidence is qualitative.

### Gaps
- No published porting write-up with time measurements for a project of this kind.
- Whether `glslFn` is fully supported on the current WebGL backend was not confirmed in official docs during this session.

## 3. Breaking changes between r128 and current releases that matter

### Takeaway
Even staying on WebGLRenderer, the jump from r128 to r187/r188 is large: the global script build is gone (ES modules and an importmap are required), colour management and sRGB output are on by default, lighting is physical by default, WebGL 1 is gone, several shader chunks used by onBeforeCompile patches were renamed or removed, PCFSoftShadowMap is deprecated, and the old WebGL post-processing shaders are being pruned.

### Cited Findings
- Global builds removed: `build/three.js` and `build/three.min.js` removed in r161 (deprecated since r151). Use ES modules : [Migration Guide](https://github.com/mrdoob/three.js/wiki/Migration-Guide)
- WebGPU build has its own entry: `import * as THREE from 'three/webgpu'`, with an importmap mapping `three`, `three/webgpu` to three.webgpu.js and `three/tsl` to three.tsl.js : [WebGPURenderer manual](https://threejs.org/manual/pages/webgpurenderer.html)
- Colour: r152 renamed `outputEncoding` to `outputColorSpace`, `Texture.encoding` to `Texture.colorSpace`, `sRGBEncoding` to `SRGBColorSpace`; `ColorManagement.enabled` is true by default from r152 (r150 introduced `enabled`) : [Migration Guide](https://github.com/mrdoob/three.js/wiki/Migration-Guide)
- WebGLRenderer `outputColorSpace` default is `SRGBColorSpace` : [WebGLRenderer docs](https://threejs.org/docs/pages/WebGLRenderer.html)
- Lights: r147 changed default `decay` of PointLight/SpotLight to 2; r150 replaced `physicallyCorrectLights` with `useLegacyLights`; r155 made `useLegacyLights` default false and deprecated it : [Migration Guide](https://github.com/mrdoob/three.js/wiki/Migration-Guide)
- WebGL 1 deprecated r153, removed in r163 : [Migration Guide](https://github.com/mrdoob/three.js/wiki/Migration-Guide)
- InstancedMesh: r151 `frustumCulled` defaults to true; call `computeBoundingSphere()` after changing instance matrices or culling and raycasting break : [Migration Guide](https://github.com/mrdoob/three.js/wiki/Migration-Guide)
- Shadows: PCFSoftShadowMap deprecated in WebGLRenderer in r182 (PCFShadowMap is now soft), removed from WebGPURenderer in r186; WebGPU shadows changed in r183 so shadow bias may need reducing : [Migration Guide](https://github.com/mrdoob/three.js/wiki/Migration-Guide)
- Tone mapping: r155 inline tone mapping applies only when rendering to screen; when rendering to a render target for post-processing, use `OutputPass` : [Migration Guide](https://github.com/mrdoob/three.js/wiki/Migration-Guide)
- Render targets: r138 removed WebGLMultisampleRenderTarget (use `samples`), r162 removed WebGLMultipleRenderTargets (use `count`); r183 WebGLCubeRenderTarget cannot be used with WebGPURenderer (use CubeRenderTarget); r187 `setViewport()`/`setScissor()` no longer scale by pixel ratio when a render target is bound : [Migration Guide](https://github.com/mrdoob/three.js/wiki/Migration-Guide)
- onBeforeCompile and chunks: r154 `encodings_fragment` renamed `colorspace_fragment`, `output_fragment` renamed `opaque_fragment`; r157 GLSL struct `GeometricContext` removed; r164 `lightmap_fragment` removed; r170 `Material.type` is static (hacks that changed it to force uniform updates break); r185 GLSL `inverseTransformDirection()` deprecated : [Migration Guide](https://github.com/mrdoob/three.js/wiki/Migration-Guide)
- EffectComposer: default render target type HalfFloatType from r153; r188 removes GammaCorrectionShader (use OutputPass or `WebGLRenderer.setEffects()`), TAARenderPass, SSRPass, Water2/Refractor, ACESFilmicToneMappingShader and other legacy shaders : [Migration Guide](https://github.com/mrdoob/three.js/wiki/Migration-Guide)
- WebGLRenderer now has `outputBufferType` (default UnsignedByteType; HalfFloatType "for HDR rendering with tone mapping and post-processing support") and `setEffects(effects)` for post-processing after rendering : [WebGLRenderer docs](https://threejs.org/docs/pages/WebGLRenderer.html)
- r188: AmbientLight and HemisphereLight now add specular to MeshStandardMaterial; LightProbe deprecated and no longer contributes lighting; multi-bounce AO changes; `Clock` deprecated in r183 (use `Timer`) : [Migration Guide](https://github.com/mrdoob/three.js/wiki/Migration-Guide)
- Geometry class removal happened in r125, before r128, so it does not affect an r128 project (stated in the assignment; not re-verified)

### Inferences
- Colour management is the change most likely to alter the look of an r128 game silently: with ColorManagement enabled, `Color.setHex()`/CSS colours are treated as sRGB and converted to linear, so colours fed as ShaderMaterial uniforms shift; custom ShaderMaterials only get sRGB output if they include the colorspace chunk. A project can opt out (`ColorManagement.enabled = false`, `outputColorSpace = LinearSRGBColorSpace`) to keep the r128 look during the upgrade, then convert deliberately. (Based on general knowledge of three.js colour management; the specific ShaderMaterial behaviour was not confirmed in sources read this session.)
- Physical light defaults change brightness of every lit scene; light intensities would have to be retuned or the legacy behaviour emulated while it is still available. Whether `useLegacyLights` has been fully removed by r187 was not verified this session (believed removed around r165).
- For a single-file game without a bundler, moving to ES modules means a `<script type="importmap">` plus `<script type="module">`. Module scripts are deferred and scoped, so code that relies on globals (`THREE` on window, top-level functions called from inline handlers) needs explicit exports to `window` or restructuring. Headless Node tests that eval the page would also need to handle `import`.

### Gaps
- Whether cdnjs carries current three.js module builds was not checked; jsDelivr and unpkg are the usual importmap sources.
- The migration guide section older than r150 (r128 to r150) was not read in full; there may be further relevant items (e.g. r130s changes) not listed here.

## 4. Two-step migration: upgrade on WebGLRenderer first, then switch?

### Takeaway
Yes, and the sources implicitly support that order: WebGLRenderer is maintained, recommended for pure WebGL 2 apps, and gained HDR output buffers and a built-in effects hook, so step 1 (r128 to current on WebGLRenderer: modules, colour management, lights, chunk renames, shadows) is a self-contained upgrade with a working game at the end. Step 2 (WebGPURenderer) is a separate rewrite of all custom shading and the post-processing chain, because nothing GLSL-based carries over.

### Cited Findings
- WebGLRenderer "still maintained and the recommended choice for pure WebGL 2 applications" with no large new features planned : [WebGPURenderer manual](https://threejs.org/manual/pages/webgpurenderer.html)
- Maintainers advise upgrading WebGPURenderer users to the latest version each release : [WebGPURenderer manual](https://threejs.org/manual/pages/webgpurenderer.html)
- WebGLRenderer cannot run node materials since r164, so TSL work cannot be validated on WebGLRenderer before the switch : [forum r164](https://discourse.threejs.org/t/r164-nodes-no-longer-working-with-webgl-webgl2/64909)
- Community advice (Jan and May 2026): stay on WebGLRenderer unless you need WebGPU-specific features : [forum 89322](https://discourse.threejs.org/t/webgpu-significant-performance-drop-and-shadow-quality-regression-in-r182-vs-webgl-r170/89322.md); [forum 91904](https://discourse.threejs.org/t/webgpurenderer-2x-slower-cpu-and-5-10x-slower-first-frame-than-webglrenderer-on-many-mesh-scenes-r183-same-on-both-backends/91904)

### Inferences
- Recommended order for this game: (1) move to ES modules with an importmap while still on r128 if possible (r128 shipped `three.module.js`), so the module refactor is isolated from behaviour changes; (2) step through releases on WebGLRenderer, handling colour management, lights, chunk renames and shadow map type, with visual comparison stills at each step; (3) only then, behind a flag, build a WebGPURenderer path that ports shaders to TSL one material at a time. Step 3 cannot run in parallel with the old renderer on the same materials, since GLSL materials and node materials are mutually exclusive per renderer.
- Because the WebGL 2 backend of WebGPURenderer covers browsers without WebGPU, a full switch would not need the old renderer kept as a fallback, but the 2026 benchmark suggests the fallback could be slower than today's WebGLRenderer on devices without WebGPU.

### Gaps
- No official "recommended migration order" document found; the order above is inferred.

## 5. Post-processing in the WebGPU path versus EffectComposer

### Takeaway
EffectComposer is not supported by WebGPURenderer. Its replacement is `RenderPipeline` (named `PostProcessing` before r183), where effects are TSL nodes composed from a `pass(scene, camera)` node, with built-in MRT, half float attachments by default, automatic effect merging, and output transform (tone mapping plus colour space) applied at the end unless disabled.

### Cited Findings
- "EffectComposer with its effect passes are not supported because WebGPURenderer comes with a new, more modern post-processing stack" and "All common effects have already been ported to WebGPURenderer and exist in a more performant version as a node class." : [WebGPURenderer manual](https://threejs.org/manual/pages/webgpurenderer.html)
- `PostProcessing` renamed `RenderPipeline` in r183 : [Migration Guide](https://github.com/mrdoob/three.js/wiki/Migration-Guide)
- Usage: `const renderPipeline = new THREE.RenderPipeline(renderer)`, `renderPipeline.outputNode = ...`, call `renderPipeline.render()` instead of `renderer.render()`; `pass()` from `three/tsl` creates the scene pass; effects chain as nodes (e.g. `rgbShift(dotScreen(scenePass))`) : [WebGPU post-processing manual](https://threejs.org/manual/pages/webgpu-postprocessing.html)
- MRT: `scenePass.setMRT(mrt({ output, velocity }))`; depth available without MRT; MRT attachments default to RGBA16 half float, switchable to UnsignedByteType to halve memory and bandwidth : [WebGPU post-processing manual](https://threejs.org/manual/pages/webgpu-postprocessing.html)
- Output transform: tone mapping and colour space conversion are applied at the end by default; set `renderPipeline.outputColorTransform = false` and place `renderOutput()` yourself (e.g. before FXAA, which must run in sRGB) : [WebGPU post-processing manual](https://threejs.org/manual/pages/webgpu-postprocessing.html)
- "The system combines effects if possible which reduces the overall number of render passes"; the old WebGL approach is described as having conceptual issues (cumbersome MRT, no automatic pass combination) : [WebGPU post-processing manual](https://threejs.org/manual/pages/webgpu-postprocessing.html)
- Recent node effects changes: r185 AnamorphicNode removed (use BloomNode), GTAONode output darker; r186 DirectRenderPipeline added; r188 SSRNode refactored : [Migration Guide](https://github.com/mrdoob/three.js/wiki/Migration-Guide); [three.js releases](https://github.com/mrdoob/three.js/releases)
- On the WebGL side, the old shader passes are being pruned (r188 removed many), and WebGLRenderer gained `setEffects()` plus `outputBufferType: HalfFloatType` : [Migration Guide](https://github.com/mrdoob/three.js/wiki/Migration-Guide); [WebGLRenderer docs](https://threejs.org/docs/pages/WebGLRenderer.html)

### Inferences
- A hand-written post-processing chain on float render targets (as in this game) would map onto RenderPipeline as a set of TSL Fn nodes reading `pass()` textures; bloom can use the built-in BloomNode. Float buffers are the default in the WebGPU path (outputBufferType HalfFloatType), so the float-buffer requirement is easier there than on r128 WebGL.
- The NaN issue the project has hit (pow of negative values preserved in float buffers) would persist in WGSL; the same `max()` guards are needed in TSL.

### Gaps
- The manual page does not document the bloom node API or a full custom-effect TSL example; details must come from the webgpu_postprocessing_* examples, which were not read.
- No benchmark comparing EffectComposer chains with RenderPipeline found.

## 6. Known gaps, bugs, performance, compile stutter, bundle size

### Takeaway
Main risks as of 2026: higher CPU cost per draw call for scenes with many separate meshes (about 2x in a May 2026 r183 benchmark, on both backends), slower cold first frames (5 to 10x), shadow look and bias differences, ongoing breaking changes in TSL and node APIs every release, and a larger bundle. Pipeline compilation has improved (parallel compileAsync in r187) but no data shows stutter is solved.

### Cited Findings
- CPU and first-frame numbers (r183, 29 May 2026): see section 1; linked to issue #30560 on per-object bind group/UBO management : [forum 91904](https://discourse.threejs.org/t/webgpurenderer-2x-slower-cpu-and-5-10x-slower-first-frame-than-webglrenderer-on-many-mesh-scenes-r183-same-on-both-backends/91904)
- r187 makes `compileAsync()` compile pipelines in parallel : [three.js releases](https://github.com/mrdoob/three.js/releases)
- compileAsync reportedly did not help first-render lag for one user, and a poster noted it may not be async on Firefox; others argued much "shader stutter" is really first texture and geometry upload : [forum 86191](https://discourse.threejs.org/t/reduce-first-render-lag-renderer-compileasync-is-not-doing-anything/86191)
- 2024: shader compile time on WebGPURenderer long for models with many morph targets : [forum 60446](https://discourse.threejs.org/t/webgpurenderer-shader-compilation-time-is-long-with-models-with-a-lot-of-morphs/60446)
- Node PBR material compile to GLSL over one second on a high-end CPU (Usnul, Jan 2026; disputed in tone by sunag, who points to caching per node graph) : [forum 89497](https://discourse.threejs.org/t/tsl-considered-harmful/89497)
- Shadows: WebGPU shadow bias differs from WebGL; r183 improved WebGPU shadows; PCFSoftShadowMap removed from WebGPURenderer r186 : [forum 89322](https://discourse.threejs.org/t/webgpu-significant-performance-drop-and-shadow-quality-regression-in-r182-vs-webgl-r170/89322.md); [Migration Guide](https://github.com/mrdoob/three.js/wiki/Migration-Guide)
- r185 changed premultiplied alpha handling in WebGPURenderer (use an opaque background if blending breaks) : [Migration Guide](https://github.com/mrdoob/three.js/wiki/Migration-Guide)
- API churn in TSL across 2026: renamed functions (directionToColor to packNormalToRGB, r185), implicit type coercion change (r187), storage struct buffers always arrays (r187), custom light registration change (r187), builtinGIContext removed (r188) : [Migration Guide](https://github.com/mrdoob/three.js/wiki/Migration-Guide)
- Bundle size (Oct 2024 build listing, old): three.webgpu.js 1.6 MB vs three.module.js 1.2 MB unminified; about 821 KB vs 671 KB minified, roughly a third larger. Both now import a shared three.core.js. Importing both builds causes duplicate-instance problems : [build directory listing](https://neofixer.arizona.edu/css/CSSOrbit/asteroidJS/three/build/?C=M&O=D); [forum, three.core.js](https://discourse.threejs.org/t/three-js-now-imports-three-core-js/75187); [forum, multiple instances](https://discourse.threejs.org/t/import-from-three-tsl-warning-multiple-instances-of-three-js-being-imported/70303.md)
- r186 removed top-level side effects in TSL for better tree-shaking : [three.js releases](https://github.com/mrdoob/three.js/releases)

### Inferences
- For a stealth game whose scenes include many separate meshes (vegetation, props), the per-draw CPU overhead is the most relevant performance risk; it argues for consolidating to InstancedMesh or BatchedMesh before or during a switch. InstancedMesh is supported by WebGPURenderer (implied by BatchedMesh and instancing examples), but no specific InstancedMesh gap was found.
- Given monthly breaking changes in TSL, a port done in early 2027 should pin a release and budget for follow-up fixes when upgrading.
- Without a bundler, tree-shaking does not apply: the game would load the full three.webgpu.js (and three.core.js) from a CDN, likely a few hundred KB gzipped more than r128 three.min.js (estimate, not measured).

### Gaps
- No current (late 2026) gzipped size figures for three.webgpu.js.
- No data on whether r184 to r187 fixed issue #30560 or the cold first-frame cost.
- No WebGPU-specific bug list for InstancedMesh, fog, or onBeforeRender-style hooks was found.
