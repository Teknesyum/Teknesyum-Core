bump: minor

Progress bar: minute lines (n/m dk) show the script's estimate, the start resets when open lines change and old extrapolations are dropped; progress.js updates a line whose estimate changed in place; the bar is drawn only for jobs over 5 minutes, stops at 99% while open and says when an estimate is passed or a background job still runs. Commands that background a job with &, nohup or Start-Job are denied toward run_in_background.
