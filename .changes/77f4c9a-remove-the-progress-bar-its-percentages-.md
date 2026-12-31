bump: minor

Remove the progress bar, its percentages and time estimates: `progress.js`, the statusline bar and the band bar are gone; a hand-written bar is still sent back. A long background job in Claude now notifies after five minutes, every ten minutes, and once more when it finishes, fails or stops. `is.js bekle` waits for worker reports in the background without tokens and wakes Claude when they are in, so the owner need not write "done".
