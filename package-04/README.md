# Package 04: fictional local rehearsal

Reports, Planning, Activity and Settings use the existing HRMgr header, main region, permitted bottom navigation and shared count cards. Settings and sample outputs are reached through one More menu. Integrated training data is entirely synthetic. Entry is gated on loopback HTTP, `?hrmgr-private-package=04`, a synthetic session and an explicit `__HRMGR_P04_FIXTURE.fictional` marker supplied by the test. Normal or hosted entry does not import Package 04 assets.

Run `node package-04/model.test.mjs` and `node package-04/fixtures-browser.test.mjs`. The latter requires Playwright Chromium and WebKit; `HRMGR_SCREENSHOTS` points to an existing output directory. The browser test injects a disconnected fixture SDK and aborts outbound requests. Reloading clears all fictional changes. Do not use the SDK against any service or connected account.

- Reports compare snapshots with the source, block output when they differ, and show project managers only payroll counts. The model ties one-use financial approval to requester identity, exact rows, scope, method and fields. Both Owner logins count as one actor for independent approval. Output prepares a local English preview and a linked audit event, never sends or prints it.
- Drafts and corrections preserve original plans. A review or draft version cannot become executable without independent scoped approval. Daily tasks are shown separately by kind.
- Activity projects append-only fictional events by role and project. Two years is a design minimum, not a verified retention policy.
- Settings groups cover account, app, system, data/backup, security and quality. Only Owner sees backup attempt, last confirmed success and isolated restoration result/scope. Excel is a data extract, not a full backup. All backup proof is simulated.

No backend permissions, live payroll, permanent data/audit writes, cross-session or concurrent enforcement, real approval roles, live backup/recovery, policy/retention checks, printing, device export, or sharing are established by this rehearsal.
