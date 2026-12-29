# Reports straight from the game to GitHub

Until this is done the game copies a report and opens GitHub, which also works. Once:

1. GitHub, Settings, Developer settings, Fine-grained tokens: only `riding-island`, permission Issues "Read and write", nothing else.
2. script.google.com, New project: replace everything in `Code.gs` with the file beside this one.
3. Project Settings, Script properties: add `GITHUB_TOKEN` with the token. It never goes into the repository.
4. Choose `checkSetup`, Run, allow it. The log must say "All good".
5. Deploy, New deployment, Web app: execute as Me, access Anyone. Copy the address that ends in `/exec`.
6. Put the address into `SEND_TO` in `src/report.js` and publish.

After a change here: Deploy, Manage deployments, edit, New version. The address stays.
The part between the two marks is the same as in `src/reporttext.js`; `tools/test/report.py` compares them.
`build 74504616` in an issue: `git log -S74504616 --oneline -- index.html` shows the commit.
