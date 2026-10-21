# Safari and Firefox checklist

The automated tests compress video in the installed Chrome, and in Playwright's own build of Firefox (`npm run test:cross`), on this Windows computer. Playwright's WebKit for Windows has no WebCodecs, so it only checks the pages and the "can't compress" message. Real Safari, on a Mac or an iPhone, and real Firefox installs have never been tried. Work through this list on the deployed site (a `*.pages.dev` preview is fine) before saying the tool works there. Allow about 30 minutes per browser.

## Where to test

| Browser | Device | Why it matters |
| --- | --- | --- |
| Safari | iPhone | Most phone video is shot here, as H.265 (HEVC) `.MOV` files. Every iPhone browser (Chrome and Firefox too) uses Safari's engine, so this one test covers them all. |
| Safari | Mac | Desktop Safari users. |
| Firefox | Windows or Mac | Desktop Firefox users. |
| Firefox | Android | Lowest priority. |

Write down the browser version (Safari: Settings > Apps > Safari on iPhone, Safari > About Safari on Mac; Firefox: Help > About Firefox).

## Test videos

Use the clips in `e2e/fixtures/`. They are tiny, so each check takes seconds. To use them on a phone, send them to it (by email or a cloud drive) and save them to Files.

| File | What it is |
| --- | --- |
| `h264-aac-360p.mp4` | 3 s, 640×360, H.264 with AAC sound. The main test clip. |
| `h264-aac.mov`, `h264-aac.mkv` | The same kind of clip in MOV and MKV. |
| `vp9-opus.webm` | WebM with VP9 video and Opus sound. |
| `portrait-rotated.mp4` | A clip marked as rotated, like phone footage held upright. |
| `vfr.mp4` | Variable frame rate, like screen recordings. |
| `no-audio.mp4` | No sound track. |
| `1080p.mp4` | 2 s at 1920×1080. |

Also use two real videos: a 30 to 60 second clip recorded on an iPhone, and one large file (1 GB or more on a computer, 500 MB or more on a phone).

## Checks

Mark each check pass or fail, with a note on anything odd. Keep the downloaded files: they can be inspected afterwards to confirm what is inside them.

### 1. The page

1. The home page loads and looks right in light and dark mode (moon/sun button in the header).
2. The tool shows the drop zone, not "This browser can't compress video yet". If it shows that message, record the version and stop: nothing else will work.
3. Under "More options", note whether an H.265 choice appears. It should appear only where the device can make H.265.

### 2. One compression, start to finish (`h264-aac-360p.mp4`)

4. After choosing the file, it shows "0:03, 640×360" and "Compress video" turns on within a few seconds.
5. Compress with Balanced. Progress moves, then the result shows a smaller size and a "−N%" figure.
6. The preview on the result screen plays, with sound.
7. Download it. It is named `h264-aac-360p-compressed.mp4` and plays with sound in the device's own player (Photos or Files on iPhone, QuickTime on Mac, the default player on Windows). Note where the iPhone put it.
8. "Compress another" goes back to the start.

### 3. Other inputs

9. Each of `h264-aac.mov`, `h264-aac.mkv`, `vp9-opus.webm`, `vfr.mp4`, `no-audio.mp4` and `1080p.mp4` compresses and plays. If a browser can't open one, a clear message saying so also counts as a pass. A screen that never finishes is a fail.
10. `portrait-rotated.mp4` comes out upright.
11. The iPhone clip compresses and the result plays upright, with sound. This is the most important check on iPhone.

### 4. Settings

12. "Smallest file" with 480p gives a 480p result that is smaller than Balanced.
13. "Hit a file size" set to 0.4 MB on `h264-aac-360p.mp4` lands at or under 0.4 MB, or the result says plainly that it couldn't.
14. "Remove the sound" under More options gives a silent file.

### 5. Sound format

15. Check that the downloaded files' sound plays in the device's own player, not just in the browser. The tool asks for AAC sound, which plays everywhere. If a browser can't make AAC, it saves the sound in another format, and some players won't play that. If you see "The sound couldn't be kept" on the result screen, note it.

### 6. Interruptions and errors

16. Start the large file, press Cancel part-way, then compress again. The second run works.
17. Rename a text file to `.mp4` and choose it. A plain error appears, and "Choose another video" recovers.
18. Desktop: close the tab mid-compression. The browser asks first.
19. iPhone: mid-compression, the screen should stay awake. Then switch to another app for 30 seconds and come back. Note what happened: still going, finished, or an error. A stuck screen is a fail.

### 7. Big files and speed

20. The large file finishes, or shows "This video is too big for your browser to handle". A crashed or reloaded tab is a fail. This matters more here than in Chrome: Safari and Firefox can't write the result straight to disk, so the whole file is held in memory.
21. Note how long the iPhone clip and the large file took. This shows whether the FAQ's "a long 4K video can take a few minutes" holds.

## Reporting a failure

For each failure, note the check number, the browser and version, the device, and the exact message on screen (a screenshot is best). If you can, include errors from the browser's console:

- Firefox: press F12 and open Console.
- Safari on Mac: turn on Settings > Advanced > "Show features for web developers", then use Develop > Show JavaScript Console.

When every check passes in a browser, update "Browser support" in the README.
