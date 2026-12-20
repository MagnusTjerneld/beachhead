# WebGPU platform and browser support (as of 2026-12-20)

## Which browsers ship WebGPU enabled by default, on which OSes and versions, and what is blocklisted?

### Takeaway
Chromium (Chrome, Edge, Opera, Samsung Internet) on Windows x64, macOS and ChromeOS, and Safari 26 on all Apple platforms, ship WebGPU by default; Chrome on Android ships it for most Qualcomm, Arm Mali, Intel and (Android 16+) Imagination GPUs. The real holes as of late 2026 are Linux (partial in Chrome, unshipped in Firefox), Firefox on Android, Firefox on Intel Macs, Windows on ARM in Chromium, and Samsung Xclipse GPUs on Android.

### Cited Findings
- Chromium on macOS, Windows x86/x64 and ChromeOS: on by default since Chrome 113. Page last edited 2 Oct 2026; [gpuweb Implementation Status wiki](https://github.com/gpuweb/gpuweb/wiki/Implementation-Status)
- Chromium on Android: on by default since 121 for ARM (Mali), Qualcomm (Adreno) and Intel GPUs on Android 12+; since 139 for Imagination GPUs on Android 16+; Samsung Xclipse and "other GPUs" listed as TBD; [gpuweb wiki](https://github.com/gpuweb/gpuweb/wiki/Implementation-Status)
- Chromium on Linux: on by default for Intel Gen12+ since 144 and for NVIDIA (driver 535.183.01+) on Wayland since 147; every other Linux setup needs `--enable-unsafe-webgpu` plus Vulkan flags; [gpuweb wiki](https://github.com/gpuweb/gpuweb/wiki/Implementation-Status)
- Chromium on Windows ARM64: behind a flag only; [gpuweb wiki](https://github.com/gpuweb/gpuweb/wiki/Implementation-Status)
- Firefox: Windows on by default since 141; macOS on Apple Silicon since 145 (macOS 26+) and since 147 on all macOS versions for Apple Silicon; Intel Macs Nightly only; Linux Nightly only ("expects to ship in 2026"); Android disabled by default (Beta/Nightly with `gfx.webgpu.ignore-blocklist`); [gpuweb wiki](https://github.com/gpuweb/gpuweb/wiki/Implementation-Status)
- A Bugzilla report against a Firefox 155 build states Linux (bug 2006676) is still unshipped; [Bugzilla 2073910 via search](https://bugzilla.mozilla.org/show_bug.cgi?id=2073910). I found no Mozilla release note confirming Linux or Android shipping in 2026.
- Safari: on by default since version 26 on macOS Tahoe 26, iOS 26, iPadOS 26 and visionOS 26, no exclusions listed; [gpuweb wiki](https://github.com/gpuweb/gpuweb/wiki/Implementation-Status)
- caniuse (fetched 2026-12-20): Chrome 113 to 162 and Edge 113 to 159 supported; Safari desktop 26.0 to 27.4 marked "partial" (no reason given on page); iOS Safari 26.0 to 27.3 supported; Chrome for Android 159 supported; Samsung Internet 24 to 31 supported; Firefox and Firefox for Android shown as "disabled by default" (caniuse appears not to credit Firefox's per-OS shipping); [caniuse WebGPU](https://caniuse.com/webgpu). Note the conflict with the gpuweb wiki on Firefox Windows/macOS.
- Chrome's own troubleshooting page: WebGPU needs Chrome 113+ on ChromeOS/macOS/Windows and 121+ on Android; it is disabled when "Use graphics acceleration" is off, when the GPU is on the blocklist ("WebGPU has been disabled via blocklist"), or when no hardware GPU exists; Linux is "experimental"; on Windows laptops Chrome usually picks the integrated GPU and `powerPreference` has no effect; [Chrome WebGPU troubleshooting](https://developer.chrome.com/docs/web-platform/webgpu/troubleshooting-tips)
- Chromium's blocklist logic (2023 snapshot) is vendor based on Android: Arm, Qualcomm and Intel need Android 12+ (Vulkan); other vendor and OS combinations are treated as limited support "pending sufficient testing"; [webgpu_blocklist_impl.cc](https://chromium.googlesource.com/chromium/src.git/+/main/gpu/config/webgpu_blocklist_impl.cc)
- WebGPU Compatibility mode (opt in with `featureLevel: "compatibility"` in `requestAdapter`) shipped in Chrome 146 (blog published 25 Feb 2026), launching on Android over OpenGL ES 3.1; ChromeOS (GLES 3.1) and Windows (D3D11) "under exploration"; Safari not expected to ship it because Apple hardware does Core; [New in WebGPU 146](https://developer.chrome.com/blog/new-in-webgpu-146); [Intent to Ship, 13 Jan 2026](https://groups.google.com/a/chromium.org/g/blink-dev/c/N3RlLGCOTJ4)
- The intent's motivating numbers: about 31% of Windows Chrome users lack D3D feature level 11.1+, about 23% of Android users lack Vulkan 1.1 and 15% lack Vulkan entirely; [Intent to Ship: Compatibility mode](https://groups.google.com/a/chromium.org/g/blink-dev/c/N3RlLGCOTJ4)
- Android Advanced Protection Mode is reported (March 2026, APK teardown, rollout unconfirmed) to gain a "Turn off WebGPU to help protect against security threats" switch; [Android Authority](https://www.androidauthority.com/android-advanced-protection-mode-disable-chrome-webgpu-apk-teardown-3647502)

### Inferences
- For this game's likely audience (Swedish players, Windows and Mac desktops, iPhones, Android phones), WebGPU Core reaches most Chrome/Edge/Safari users. The structural fallbacks are Firefox on Android and Linux, all Linux except recent Intel/NVIDIA Wayland, Windows on ARM laptops (Snapdragon X) in Chrome/Edge, older Android without Vulkan 1.1, Samsung Xclipse phones, and iPhones that cannot run iOS 26.
- Compatibility mode would widen Android reach but only if the renderer stays within its tighter limits; it does not help Firefox or Linux.
- Since Firefox only ships on Windows and Apple Silicon Macs, a WebGL2 fallback remains mandatory for at least the next year.

### Gaps
- No confirmation of the exact current status of Samsung Xclipse in the Chromium Android blocklist (wiki says TBD).
- No official statement found on whether Edge on Windows ARM64 has shipped by default beyond the wiki's "behind a flag".
- caniuse's "partial" note for Safari desktop 26 to 27.4 is unexplained on the page.
- The minimum iPhone hardware for iOS 26 was not researched here.

## What share of real users have WebGPU available?

### Takeaway
Roughly 83 to 88% of web users can get a WebGPU adapter in late 2026, with Linux (about 18%) the clear outlier and Android (about 75%) the weakest major platform.

### Cited Findings
- caniuse global usage: 86.74% full plus 1.72% partial, 88.46% total (fetched 2026-12-20); [caniuse WebGPU](https://caniuse.com/webgpu)
- web3dsurvey: 83.06% of reports return a working WebGPU adapter. Per OS: Windows 87.14%, macOS 91.42%, Android 74.94%, iOS 85.48%, Linux 18.23%, ChromeOS 93.71%. Measures survey reports from participating sites, not users; no date shown on page (fetched 2026-12-20); [web3dsurvey WebGPU](https://web3dsurvey.com/webgpu)
- caniuse counts browser versions that expose the API; web3dsurvey counts actual working adapters (so blocklisted GPUs and disabled acceleration count as missing). The gap between 88% and 83% is consistent with that difference; [caniuse](https://caniuse.com/webgpu), [web3dsurvey](https://web3dsurvey.com/webgpu)

### Inferences
- Expect about one in six players overall, and about one in four on Android, to land on the WebGL2 path if the game used WebGPU Core only.
- web3dsurvey's site mix leans toward 3D/developer audiences; a casual Swedish player base could differ in either direction.

### Gaps
- No public Chrome telemetry percentage for WebGPU adapter availability was found.
- No Sweden-specific or mobile-game-specific breakdown found.

## Does WebGPU work inside cross-origin and sandboxed iframes (claude.ai artifacts, CodePen, itch.io)?

### Takeaway
There is no Permissions-Policy token or sandbox flag that gates WebGPU; it requires only a secure context. A local test in Edge 159 showed WebGPU adapter and device creation succeeding in same-origin, cross-origin, sandboxed srcdoc (opaque origin) and sandboxed cross-origin iframes. Firefox and Safari iframe behaviour was not tested.

### Cited Findings
- The WebGPU spec (W3C Candidate Recommendation Draft, 16 Nov 2026) says user agents may "restrict which contexts are allowed to use WebGPU" as an abuse mitigation (non-normative, section 2.1.13) and that adapters "may expire at any time"; no policy-controlled feature for iframes appeared in the portion fetched; [WebGPU spec](https://www.w3.org/TR/webgpu/)
- In the 2021 TAG design review, the WebGPU editors argued against a permission prompt: "permission-less access to at least the basic features of WebGPU is generally useful", with the browser free to vary exposure by context ("iframe vs not"); [public-webapps-github archive, Jun 2021](https://lists.w3.org/Archives/Public/public-webapps-github/2021Jun/0263.html)
- WebGPU is available only in secure contexts (https, localhost, 127.0.0.1); [Chrome WebGPU troubleshooting](https://developer.chrome.com/docs/web-platform/webgpu/troubleshooting-tips)
- Own test, 2026-12-20, Edge 159.0.4402.55 on Windows 11 with an RTX 4080, via Playwright (script in the scratchpad, `iframe_webgpu.js`): `navigator.gpu` present, `requestAdapter()` and `requestDevice()` succeeded, 22 features reported, in all of: same-origin iframe, cross-origin iframe, `sandbox="allow-scripts"` srcdoc iframe (origin "null", still `isSecureContext` true), `sandbox="allow-scripts"` cross-origin iframe, and `sandbox="allow-scripts allow-same-origin"` cross-origin iframe. No `allow=` attribute was used. (No URL; first-hand measurement.)
- CodePen hosts working WebGPU pens (pens run in a sandboxed cross-origin iframe); [example pen](https://codepen.io/cjgammon/pen/PwYJjGx). itch.io forum reports of WebGPU failures found in search were browser support issues (Firefox, Linux), not iframe blocking; [itch.io post](https://itch.io/post/15498688)

### Inferences
- claude.ai artifacts are served over https in a sandboxed iframe; since WebGPU has no policy token, the host's Permissions-Policy or sandbox flags cannot specifically block it, and the Chromium test covers that configuration. The remaining risk is browser-side behaviour in Safari and Firefox, not policy.
- A sandboxed opaque origin cannot persist pipeline caches across visits any differently from WebGL; not a WebGPU specific issue.

### Gaps
- Not tested on the actual claude.ai artifact host, nor in Safari or Firefox iframes.
- Did not read spec section 3.9 "Origin Restrictions" in full (it concerns cross-origin image data, per its title).

## Known stability problems: device loss, mobile thermals, memory limits, optional feature availability

### Takeaway
Device loss is a first-class, expected event the app must handle (re-request adapter and rebuild all GPU resources). Optional features the game might want are widely but not universally available: timestamp-query about 99%, shader-f16 about 94% (Android 87%, Linux 79%), float32-filterable about 91%.

### Cited Findings
- Spec: when the UA must revoke access it "loses the device" with reason "unknown"; a lost device resolves `device.lost` with `GPUDeviceLostInfo`; no errors are generated from a lost device; a driver-corrupting failure "should" lose the device; [WebGPU spec](https://www.w3.org/TR/webgpu/)
- Chrome: repeated GPU process crashes cause device loss; fix is reload or restart; [Chrome troubleshooting](https://developer.chrome.com/docs/web-platform/webgpu/troubleshooting-tips)
- Chrome 146 enabled SPIR-V validation by default on Android "guarding against driver instability from malformed input"; raised `maxStorageBuffersPerShaderStage` to 16 and `maxSampledTexturesPerShaderStage` to 48; added `TRANSIENT_ATTACHMENT` for tile memory on mobile; [New in WebGPU 146](https://developer.chrome.com/blog/new-in-webgpu-146)
- The spec now lists 25 optional features including shader-f16, float32-filterable, float32-blendable, timestamp-query, rg11b10ufloat-renderable, texture-compression-bc/etc2/astc, subgroups, texture-formats-tier1/tier2; [WebGPU spec](https://www.w3.org/TR/webgpu/)
- shader-f16: 93.82% overall; ChromeOS 99.82%, iOS 99.99%, macOS 99.61%, Windows 91.14%, Android 87.2%, Linux 79.15%; [web3dsurvey shader-f16](https://web3dsurvey.com/webgpu/features/shader-f16)
- timestamp-query: 98.86% overall; Android 97.59%, macOS 96.08%, others above 99%; [web3dsurvey timestamp-query](https://web3dsurvey.com/webgpu/features/timestamp-query)
- float32-filterable: 91.45% of tested browsers; [web3dsurvey float32-filterable](https://web3dsurvey.com/webgpu/features/float32-filterable)
- Not all GPUs support filterable 32-bit float textures, hence it is optional (Chrome 119, 2023); [New in WebGPU 119](https://developer.chrome.com/blog/new-in-webgpu-119)

### Inferences
- A renderer should treat shader-f16 and float32-filterable as optional with fallbacks, and must implement device-lost recovery from day one, especially for mobile where backgrounding and memory pressure are common.

### Gaps
- No sourced data found on mobile thermal throttling under WebGPU versus WebGL, or on per-device memory limits (maxBufferSize etc.) in the field.
- Timestamp queries are quantized/limited in browsers for privacy; not verified in this pass.

## Is WebGL being deprecated anywhere, or is WebGL2 still a safe baseline?

### Takeaway
No browser has announced deprecating WebGL or WebGL2. The only removal is Chrome desktop's automatic fallback to software WebGL (SwiftShader), which means machines without a usable GPU lose WebGL in Chrome; WebGL2 remains the safe baseline.

### Cited Findings
- Chrome deprecated automatic WebGL fallback to SwiftShader starting Chrome 130 (DevTools warning); Chrome 139 plan: remove SwiftShader on macOS and Linux, replace it with WARP on Windows, rolled out partially; desktop only; about 2.7% of WebGL contexts used it; `--enable-unsafe-swiftshader` restores it; [Intent to Remove: SwiftShader Fallback](https://groups.google.com/a/chromium.org/g/blink-dev/c/yhFguWS_3pM); [Concerns thread](https://groups.google.com/a/chromium.org/g/blink-dev/c/TvNk-PJO2Sk)
- Reason given: SwiftShader is "a high security risk due to JIT-ed code running in Chromium's GPU process"; [Intent to Remove](https://groups.google.com/a/chromium.org/g/blink-dev/c/yhFguWS_3pM)

### Inferences
- The SwiftShader removal does not favour WebGPU: those same GPU-less machines also lack a WebGPU adapter. It mainly affects headless CI and VMs (relevant to the project's own test tooling, which already notes swiftshader problems on Windows).
- A WebGPU renderer with a WebGL2 fallback is the realistic shape; WebGPU-only would drop roughly 12 to 17% of users today.

### Gaps
- No current caniuse/web3dsurvey WebGL2 percentage was fetched in this pass (it was not needed to answer the deprecation question, but would give the fallback's reach).
- Final stable-channel completion date of SwiftShader removal on all desktop platforms not confirmed.
