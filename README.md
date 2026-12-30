# FrameLens

Compare frame pacing before and after a graphics change. Open **index.html** in a browser to try two synthetic captures. No install, server, telemetry or external dependencies.

![FrameLens displaying the synthetic comparison](preview.png)

## Why compare frame times?

At a 60 FPS target, the green demo averages 65.5 FPS but misses the 16.67 ms budget on 14.9% of frames. The blue demo misses it on 1.1%. The peaks show where those slower frames cluster.

## Try your own data

1. Record the same scene twice with a capture tool. Keep one process and one presentation stream per file. Trim loading screens consistently.
2. Select **A** and **B** to replace both demos with plain UTF-8 CSV files. Choose a target frame rate.
3. Export JSON to share summary statistics. The report includes file names, so check them before posting.

```csv
frametime_ms
16.2
16.5
32.1
```

Exactly one column must be named `frametime_ms` or `MsBetweenPresents` (case insensitive). Extra columns are ignored. Use unquoted comma-separated fields, decimal points and 0.001–60,000 ms per frame. Limit each file to 8 MiB and 200,000 frames. A rejected file leaves the previous capture in place.

## Reading the chart

- Average FPS is frame count divided by total seconds. P99 uses nearest rank. Worst frame is the maximum interval.
- Over budget counts intervals strictly longer than 1,000 ms divided by target FPS.
- The x-axis scales each run independently by frame index. Peaks preserve the largest sample in each bin. Statistics always use every frame.
- The chart cannot align events by wall clock or determine the cause of a spike.

## Development

Edit the static files directly. Run `node --test test.js` with Node.js 24 to check parsing, statistics and peak selection. For a parser issue, include a minimal anonymized CSV and expected result.

The initial implementation was generated with AI assistance. The demo is synthetic. Validation against game captures is still needed.

[MIT license](LICENSE)
