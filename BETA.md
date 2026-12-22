# Luma · invitation beta

## Product
Use a working desktop to build a second, programmable desktop in 90 daily sessions. The first system stays usable when a program breaks. Day one needs a current desktop browser, a keyboard, and basic familiarity with functions and strings. Aim for up to 30 minutes with an external reference and 15–30 minutes writing and checking a feature. A reference implementation shows the end state from the start.

## Research and decisions
- [CodeCrafters](https://codecrafters.io/challenges/shell) breaks a shell into testable stages. [Nand2Tetris](https://www.nand2tetris.org/course) links projects across layers. Build one function per session, run visible checks, then install the function in the learner’s system.
- [daedalOS](https://github.com/DustinBrett/daedalOS) demonstrates desktop interaction in a browser. Use a modern light workspace, draggable and resizable windows, a dock, original icons, a launcher and a separate guest surface. Keep the two systems visually distinct from Typo.
- [MDN JavaScript](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide) and linked API references provide the study material. Link out and give an original assignment, a starter and checks. No copied courses.
- [IndexedDB](https://developer.mozilla.org/en-US/docs/Web/API/IndexedDB_API) for files and photos, origin-local history for daily progress. [File API](https://developer.mozilla.org/en-US/docs/Web/API/File_API) imports only user-selected files. Provide local backup and restore.
- [Sandboxed frames](https://developer.mozilla.org/en-US/docs/Web/HTML/Reference/Elements/iframe) host a fresh disposable [worker](https://developer.mozilla.org/en-US/docs/Web/API/Worker/terminate) per run. Disable network access in the runner and bound execution time. This is a learning tool for your own code, not an adversarial security boundary.
- [Web Crypto](https://developer.mozilla.org/en-US/docs/Web/API/Web_Crypto_API) protects the separate beta package on static hosting. Invitations are random keys in URL fragments. Anyone with a copied link can use it. There is no identity check or revocation of previously downloaded copies. Keep all invitations out of the public repository.

## Delivery plan
1. Verify 3D animation, hands and game regressions. Keep source on beta and deploy only nightshift on codex/typo-preview.
2. Create the study plan, daily checks and guest runtime. Test every reference function and bad submissions.
3. Implement the host desktop, launcher, progress, code lab, files and tester access. Check storage, drag and drop, settings and browser rendering.
4. Publish only encrypted application packages and the entry gate to nightshift/studio. Check signed-out and invited paths, then rerun Typo production probes.

The OS is a browser simulation, with no kernel or host shell access. Only the owner’s local checkout contains the separate studio source repository. Keep its Git history and beta-access directory backed up privately. The public game build never imports studio.

