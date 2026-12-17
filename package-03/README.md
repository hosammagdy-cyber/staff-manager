# Package 03: HRMgr shell rehearsal

Package 03 uses the regular HRMgr header, main region, bottom navigation and shared metric component. The six modules appear only on loopback HTTP at `/?hrmgr-private-package=03` when the fictional fixture flag is provided. A normal or hosted entry cannot mount Package 03. Do not run the fixture against any live account or service.

Run `node package-03/fixtures-browser.test.mjs` with Playwright Chromium and WebKit available. The test serves the branch over loopback, injects an in-memory fake SDK and explicit fixture flag, aborts all outbound requests and asserts no attempted remote writes. Use `HRMGR_SCREENSHOTS` to save the requested phone screenshots to an existing directory. `HRMGR_PLAYWRIGHT` and `HRMGR_CHROMIUM` optionally select local browser installations. Sample role and language are configurable under the only header More button.

Payroll/leave balances, Petty Cash, Gate Pass, Official Forms, Fleet and Users all use fictional case data. The controls are not proofs of backend permissions, real audit durability, concurrent transactions, devices or official output. Samples do not establish real approvers, permission grants or financial authority. Reload resets the fixture. No actual transactions, invitations, account changes, publishing, or release.

The bottom navigation lists only sections the selected fictional role can open. Blocked routes show a denial message without scope data. Project Manager Payroll status cards appear once and filter in place; rows, names and amounts are never rendered for that role.
