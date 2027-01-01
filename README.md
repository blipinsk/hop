# hop

Static page that turns an https link into an app deep link. Useful where custom URL schemes are blocked.

    https://<user>.github.io/<repo>/#gmail/<thread id, hex>/<account>

- iOS: opens the conversation in the Gmail app. Elsewhere: goes straight to Gmail on the web, without offering the app.
- On iOS the tab closes itself after the app opens, if the browser allows it.
- A broken link opens nothing. The page lists what the link contained and what is missing.
- Everything after `#` stays in the browser. It is not part of the HTTP request.
- No analytics, cookies, storage or external resources.
- Only apps listed in `APPS` (`app.js`) can be opened, each with its own parameter check. Never an arbitrary target from the URL.
- The page shows the version of the running script: build time (UTC) and commit. Scripts and styles carry it in their URLs. The HTML itself can be cached for a few minutes after a deploy, and then the page shows the old version.

The Gmail scheme is not documented by Google and may stop working.
