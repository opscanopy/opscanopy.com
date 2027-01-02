---
title: "GitHub Actions cron runs in UTC: convert your schedule and check the real next run time"
description: "GitHub Actions cron runs in UTC by default. Add an IANA timezone to change that. What daylight saving time does to a schedule, and how to check the next run."
pubDate: 2026-09-21
updatedDate: 2027-01-02
tags: ["cron", "scheduling", "github-actions", "ci-cd"]
relatedTool:
  name: "Cron Expression Tester"
  href: "/cron-expression-tester"
---

![A clock face labeled UTC next to a workflow schedule, showing the same cron line landing at different local wall-clock times](/blog/github-actions-cron-timezone-utc-hero.svg)
<!-- keywords: github actions cron timezone utc | cron next run time, cron expression tester online, github actions schedule cron timezone utc, node-cron timezone option | source: ahrefs free (2026-09-21) -->

You wrote `schedule: - cron: '0 9 * * 1-5'` expecting your workflow to fire at 9 AM your time, and it fired three hours off. Nothing is broken. **GitHub Actions cron timezone UTC** is the default: unless you say otherwise, every `schedule` trigger is evaluated against the UTC clock. [Since March 2026](https://github.blog/changelog/2026-03-26-github-actions-late-march-2026-updates/) you can say otherwise, with a `timezone:` key next to `cron:`. This post shows how to set it, what daylight saving time does with and without it, and how to get an honest next-run time in the zone you care about.

## GitHub Actions schedule cron runs in UTC unless you set a timezone

GitHub's documentation for the [`schedule` event](https://docs.github.com/en/actions/reference/workflows-and-actions/events-that-trigger-workflows#schedule) says scheduled workflows run in UTC by default, and that you can add an IANA timezone to each schedule. On its own, `cron: '0 9 * * 1-5'` means 09:00 UTC on weekdays, not 09:00 in whatever timezone your team happens to be sitting in. The docs also note two operational quirks worth knowing before you rely on this for anything time-sensitive: the shortest interval is five minutes, and under high load GitHub can delay or, rarely, drop a scheduled run — a `schedule` trigger is a best-effort clock, not a guarantee.

The fix is one line:

```yaml
on:
  schedule:
    - cron: '0 9 * * 1-5'
      timezone: 'Europe/Berlin'   # 09:00 in Berlin, summer and winter
```

The value is an IANA name such as `Europe/Berlin` or `America/New_York`. A typing error in it is easy to miss in review; the [GitHub Actions Validator](/github-actions-validator/) warns about a name like `Europe/Berln` that is not a known timezone.

## Without a timezone, DST shifts the wall-clock time twice a year

UTC itself never observes daylight saving time, which is exactly why a UTC-anchored cron expression drifts against every timezone that does. Take `0 9 * * 1-5` — 09:00 UTC, Monday through Friday:

- **Central European Time (CET, UTC+1, winter):** 09:00 UTC lands at **10:00** local.
- **Central European Summer Time (CEST, UTC+2, when DST is in effect):** the same `09:00 UTC` lands at **11:00** local.

The cron line in your workflow file never changes across that boundary — the UTC time it fires at is constant — but the local wall-clock time it corresponds to jumps by an hour on the date your region's DST rule flips. If your team scheduled a 10 AM deploy freeze assuming CET, the same workflow quietly becomes an 11 AM freeze the week DST starts, with no diff in your YAML to explain why.

## Cron next run time: check it in a labeled timezone

The way to stop guessing is to never look at a next-run time without a timezone label attached to it. The [Cron Expression Tester](/cron-expression-tester/) does this by construction: pick any IANA zone — `UTC`, `Europe/Berlin`, `America/New_York`, whatever your team is actually in — and every next-run timestamp is printed with "Times shown in …" next to it, so the number is never ambiguous about which clock produced it. Paste `0 9 * * 1-5`, set the zone to `Europe/Berlin`, and you'll see the next several runs land at 09:00 Berlin time on both sides of the clock change — the tool walks the schedule forward on the real wall clock of that zone, including DST-aware handling (a wall time that doesn't exist during a spring-forward is skipped; when an hour occurs twice during a fall-back, a job with a fixed time like this one fires once, on the first occurrence), and it flags you when a transition is close enough to matter. That's the concrete way to answer "what time does this actually fire for me" instead of doing the arithmetic in your head every time a schedule comes up in review.

GitHub is different here: with a `timezone:` set, [a run that falls in the skipped hour moves to the next valid time](https://docs.github.com/en/actions/reference/workflows-and-actions/events-that-trigger-workflows#schedule), so 2:30 AM becomes 3:00 AM.

## node-cron timezone option

If your schedule lives in application code rather than a GitHub Actions workflow — a background job in a Node service, for instance — the popular `node-cron` package has the same kind of setting: its `schedule()` call accepts an options object with a [documented `timezone` field](https://github.com/node-cron/node-cron#timezones-and-dst), so you supply an IANA name directly and the library evaluates the schedule in that zone instead of the host's local time or UTC:

```js
import cron from 'node-cron';

cron.schedule('0 9 * * 1-5', () => {
  console.log('Runs at 09:00 in America/New_York, DST-adjusted automatically');
}, {
  timezone: 'America/New_York',
});
```

GitHub's `schedule:` now has the same setting. The difference is who keeps the clock: `node-cron` only runs while your process is alive, and GitHub's scheduler runs regardless of any process you control.

## Why a next-run time without a zone label misleads

crontab.guru is a well-known, widely bookmarked site for turning a cron expression into a plain-English description and a next-run time. If you use it to sanity-check a GitHub Actions `schedule` line, do one specific check first: look for a visible timezone label next to the next-run value it shows you. At the time of writing, we could not find one displayed alongside the result — which means the number on its own doesn't tell you whether it's computed in your browser's local zone or something else. A next-run time is only useful once you know what clock produced it, and that's precisely the ambiguity that bites when a schedule has no `timezone:`: if you read a next-run time assuming your local zone when it was actually computed in another one, your mental model of "when this fires" is wrong in exactly the way DST already makes worse. Whatever tool you check a schedule against, confirm the zone before you trust the time.

## github actions schedule cron timezone utc: the practical checklist

1. Decide the local time you actually want the job to run at, and which IANA zone that's in.
2. Write the `cron:` line in that local time and add `timezone:` with the zone's IANA name.
3. If you leave `timezone:` out, convert to UTC yourself and check again after each DST change.
4. Verify the next few runs with a tool that prints the zone next to the result, not just a bare timestamp.

## When to use which

- **GitHub Actions `schedule:`** is right when the trigger genuinely is "run this workflow periodically regardless of whether anything else is running" — CI housekeeping, scheduled builds, nightly jobs. Set `timezone:` if people care about the local time.
- **`node-cron` (or an equivalent in-process scheduler)** is right when the code doing the scheduling runs continuously anyway — a long-lived service, not a CI runner that spins up and down.
- **[Cron to systemd](/cron-to-systemd/)** is the move if you're migrating the same schedule onto a host you control — it turns a crontab line into a `systemd` `.timer` unit, which can also be [pinned to a timezone in `OnCalendar=`](https://man7.org/linux/man-pages/man7/systemd.time.7.html).
- Whichever path you're on, run the actual cron line through the [Cron Expression Tester](/cron-expression-tester/) with the zone set explicitly before you commit to a schedule — it's free, runs entirely in your browser, and the next-run times it shows always say which clock they're using.
