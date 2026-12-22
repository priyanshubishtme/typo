# Typo · Titan Hunt

## Player promise

Practise touch typing in a working orbital radio room. A player should be able to jump straight into a timed test, find every exercise, or use a simulated computer to resolve a rescue mystery. The experience must work with a physical keyboard in both focus and station views.

## Release criteria

1. Unify the interface around charcoal, ivory and amber. Include a tab icon and meaningful page title. Keep navigation, buttons, alignment and spacing consistent across the log, practice, arcade and story.
2. Put timing and text selection at the centre of the test setup. Offer quick starts, difficulty, punctuation, numbers, case and custom text. Show the current pace and accuracy beside the text. Keep secondary controls behind labeled icons. Give results a prominent pace graph and error review.
3. Expose all 42 exercises as blocks. Show progress and the route to unlocking a system. Make practice accessible without replaying the earlier course.
4. Keep the six timed arcade games. Give each game a clear objective, visible preview, duration and level controls.
5. Add Titan Hunt, a playable simulated desktop with evidence, radio and typed missions. Rework the rescue script around Mira and Norman. Keep the 3D island available and protect existing saves.
6. Bring the station to life with an animated planet, working receiver and screen, sound after user interaction and responsive hand motion. Keep text in HTML and artwork editable in code.
7. Exercise both display modes in Edge, inspect screenshots and verify the published project on its separate preview path. Track runtime costs and distinguish measured performance from visual goals.

## Scope and constraints

The computer is fictional and sandboxed inside the game. Player data stays in this browser. No operating system access or hosted account is needed. Preserve the existing branch separation and add no paid services. Work in bounded milestones. The available tools do not report a remaining credit percentage.

## Research and implementation order

1. [TypingTest](https://www.typingtest.com/) puts time and content first. [Typing.com](https://www.typing.com/student/tests) separates quick tests. Use the centred setup and one-click durations in the supplied 085445 reference. Follow 100027 and 100140 and [Monkeytype](https://monkeytype.com/about) for a quiet reading area and detailed post-test graph.
2. [TypingClub](https://www.typingclub.com/) rewards replay with stars. Use the 090013 grid, separating free practice from system unlock requirements. Keep real saved results.
3. [daedalOS](https://github.com/DustinBrett/daedalOS) demonstrates a browser desktop. A focused fictional workstation with task switching, source documents and a command console makes the clues playable with a keyboard. Implement original windows and a finite case state in TypeScript. No remote execution.
4. Use a single 3D scene, bounded texture updates and a DOM overlay. [Browser autoplay rules](https://developer.mozilla.org/en-US/docs/Web/Media/Guides/Autoplay) mean the first gesture should unlock sound. Respect mute, reduced motion and fallback mode.
5. [GitHub Pages](https://docs.github.com/en/pages/getting-started-with-github-pages/what-is-github-pages) serves the Vite build. Keep assets relative and verify the hosted path separately from local testing. No server is needed for local progress or these puzzles.
