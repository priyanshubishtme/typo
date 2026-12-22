# Night Shift browser evidence

These captures came from the [hosted application](https://priyanshubishtme.github.io/typo/nightshift/) built from `f962011`. The runtime never loads the screenshots.

| Station | Guided typing |
| --- | --- |
| ![Desk with live monitor](home.png) | ![Home row finger guide](guide0.png) |
| **Communications repair** | **Bus stop** |
| ![Restored antenna](system1.png) | ![Kabir and Mira by the CRT](story2.png) |
| **Orbit Lock** | **Five-minute test** |
| ![Typing a rescue coordinate](mission4.png) | ![Result with a full five-minute graph](result300.png) |

## Release checks

Edge ran on Windows with a 1440 × 900 viewport for the [hosted playthrough](hosted.jsonl). A simulated typist followed each prompt, so the recorded speeds and accuracies are test data. These values do not describe a real player.

| Graphics selection | Time | Accepted characters | Handler p95 | Next animation callback p95 |
| --- | ---: | ---: | ---: | ---: |
| High | 15 s | 95 | 0.7 ms | 45.0 ms |
| Medium | 60 s | 426 | 0.5 ms | 36.1 ms |
| Low | 180 s | 1,330 | 0.3 ms | 19.4 ms |
| High | 300 s | 1,919 | 0.6 ms | 47.0 ms |

The typing camera caps High at Medium rendering cost. The displayed page still uses High for the cabin, cutscenes and repairs. Key handling updates the HTML prompt immediately. The animation callback numbers reflect browser scheduling on this device. Concurrent 3D test windows produced larger delays in earlier stress runs.

The [arcade log](arcade.jsonl) records every level of all five games in 2D. All 45 passed. Camp Relay uses real time from 40 to 120 seconds. The test adds intentional misses to the weak-key, endurance and docking rounds, checks the logged errors, then reloads to verify the 45 history entries.

See [verification instructions](../../VERIFY.md) for reproduction.

