# Phone, keyboard, accessibility and speed: all 42 tools

Devika Menon, 2027-01-01. Live build `bf74ec6`; the code is the same on `growth/2027-01` (3dfb4af). No code was changed.

## Summary

1. All 42 tools work by touch and by keyboard. Nothing scrolls sideways at 360 or 1280 px, every copy button copies, and every share link opens the same input, apart from the gaps teammates already listed.
2. **Worst fault:** choosing the first entry of the snapshot menu ("Load a snapshot…") replaces what the visitor typed with the newest snapshot. It touches the 41 tools that have snapshots (S1).
3. Seven tools interrupt a screen reader with an error at almost every key while a correct value is typed (A1).
4. On every page, going back with Shift+Tab can hide the focused control under the sticky header (K1). One CSS rule fixed it in a test.
5. In the AWS policy generator, 186 Tab presses lie between the action filter and the resource field (K2).
6. Fourteen tools have controls smaller than 44 px on a phone, down to 18 px (T1 to T5).
7. **Cause of the slow first content (S9):** three preloaded fonts take the line while the two style files, which block the first picture, are still loading. Without the three preload lines, content appeared 0.32 to 0.53 s sooner on a really slowed line.
8. The 4 to 5 seconds themselves are mostly the emulation. Without the processor slowdown, first content takes 1.4 to 1.8 s on the same slow line.
9. 13 repairs are clear and small (marked ✔).

## The five worst barriers

| | Barrier | Who meets it | Finding |
|---|---|---|---|
| 1 | The snapshot menu silently overwrites the input | Anyone with a saved snapshot, 41 tools | S1 |
| 2 | An error is announced at almost every key | Screen reader users, 7 tools | A1 |
| 3 | 186 Tab presses to the next field | Keyboard users of the AWS tool | K2 |
| 4 | Focus hidden under the header when going back | Keyboard users, every page | K1 |
| 5 | Controls 18 to 36 px on a phone | Touch users, 14 tools | T1 to T5 |

## The repairs that settle the most at once

| Repair | Where | Settles |
|---|---|---|
| Two changes in the snapshot wiring | `src/lib/tool-state/wire.ts` | S1, S2, S3 in 41 tools. Kwame's ALL1 is in the same file |
| Remove three preload lines | `src/layouts/Layout.astro:106-108` | S9 on every page |
| One rule, `:focus-visible { scroll-margin-top: 72px }` | `src/styles/global.css` | K1 on every page |
| One shared touch rule for small check boxes, and `--control-h-lg` for the 32 px ones | `src/styles/global.css` and six tools | T1, T2 in 12 tools |
| The 600 ms pause before an error, copied from the subnet calculator | seven tools | A1 |

## Matrix

✔ no fault found. A code points to a finding below. "N1" is a formal note, not a barrier. Codes such as CR5, CS5, SPLIT-4, B64-2 and URL-5 belong to Tunde Bakare ([tools-ci-linux.md](tools-ci-linux.md)) and Soo-ah Han ([tools-network-security.md](tools-network-security.md)). S1 to S3 and K1 hold for every tool and are not repeated in the rows.

- **Input / result starts:** distance from the top of the page with the first example. A phone screen is 740 px high here, a desktop screen 900 px.
- **Look on phone:** sideways scrolling, cut or overlapping text, every example, script and picture.
- **Touch size:** smallest side in px of a control under 44 px. The matrix leaves out the GitHub expression "tag" chip (41 px wide) and the AWS "List" chip (43 px wide).
- **Keyboard:** reach the input, run an example, leave the editor with Esc, reach the result and every button.
- **Share link:** opened in a fresh profile. "off" means there is none on purpose, because the input may be a secret.
- **Errors:** "✔" means a correct value was typed slowly and at most two errors were announced. "✔ a" means only a wrong value was tried.
- **200 % and motion:** no sideways scrolling at 640 and 320 px wide (the same as zooming to 200 and 400 % at 1280), and no running animation with reduced motion.

| Tool | Input / result starts, phone (px) | Same, desktop (px) | Look on phone | Touch size | Keyboard | Ctrl+Enter | Copy | Share link | Snapshot | Errors | 200 % and motion | axe |
|---|---|---|---|---|---|---|---|---|---|---|---|---|
| loki-alert-rule-tester | 548 / 967 | 354 / 743 | ✔ | ✔ | ✔ | ✔ | ✔ | ✔ | ✔ | ✔ | ✔ | N1 |
| cve-ignore-converter | 352 / 1718 | 269 / 725 | ✔ | ✔ | ✔ | ✔ | ✔ | ✔ | ✔ | ✔ | ✔ | ✔ |
| github-actions-validator | 554 / 1193 | 359 / 968 | ✔ | ✔ | ✔ | ✔ | ✔ | ✔ | ✔ | A2 | ✔ | N1 |
| cron-expression-tester | 416 / 840 | 277 / 629 | ✔ | ✔ | ✔ | K3 | ✔ | CR5 | CR5 | A1 | ✔ | ✔ |
| cron-to-systemd | 408 / 735 | 369 / 583 | ✔ | T1 (32) | ✔ | ✔ | ✔ | CS5 | CS5 | ✔ | ✔ | ✔ |
| regex-log-tester | 298 / 1541 | 269 / 689 | ✔ | ✔ | ✔ | ✔ | ✔ | ✔ | ✔ | A1 | ✔ | ✔ |
| env-example-checker | 574 / 1133 | 354 / 751 | ✔ | T2 (18) | ✔ | ✔ | ✔ | off | ✔ | ✔ a | ✔ | ✔ |
| logql-promql-helper | 611 / 949 | 476 / 594 | ✔ | ✔ | ✔ | ✔ | ✔ | ✔ | ✔ | ✔ | ✔ | ✔ |
| promql-explainer | 485 / 764 | 390 / 639 | ✔ | ✔ | ✔ | ✔ | ✔ | ✔ | ✔ | ✔ | ✔ | ✔ |
| subnet-calculator | 457 / 678 | 354 / 505 | ✔ | ✔ | ✔ | ✔ | ✔ | ✔ | ✔ | ✔ | ✔ | ✔ |
| ip-address-converter | 489 / 692 | 400 / 551 | ✔ | T4 (18) | ✔ | ✔ | ✔ | ✔ | ✔ | ✔ | ✔ | ✔ |
| cidr-checker | 425 / 742 | 350 / 619 | ✔ | ✔ | ✔ | ✔ | ✔ | ✔ | ✔ | A1 | ✔ | ✔ |
| mac-address-formatter | 457 / 660 | 390 / 541 | L1 | ✔ | ✔ | ✔ | ✔ | ✔ | ✔ | A1 | ✔ | ✔ |
| reverse-dns-ptr | 429 / 628 | 354 / 505 | ✔ | ✔ | ✔ | ✔ | ✔ | ✔ | ✔ | A1 | ✔ | ✔ |
| subnet-splitter | 457 / 916 | 354 / 685 | ✔ | ✔ | ✔ | ✔ | ✔ | ✔ | SPLIT-4 | A1 | ✔ | ✔ |
| jwt-decoder | 526 / 1061 | 447 / 294 | ✔ | T2, T3 (20) | ✔ | K3 | ✔ | off | ✔ | A1 | ✔ | ✔ |
| timestamp-converter | 459 / 662 | 356 / 507 | L1 | ✔ | ✔ | ✔ | ✔ | ✔ | ✔ | ✔ | ✔ | ✔ |
| base64-encoder-decoder | 545 / 818 | 370 / 595 | ✔ | T2 (18) | ✔ | ✔ | ✔ | off | B64-2 | ✔ | ✔ | ✔ |
| hash-generator | 403 / 929 | 354 / 746 | ✔ | ✔ | ✔ | ✔ | ✔ | off | ✔ | not tried | ✔ | ✔ |
| kubernetes-resource-calculator | 486 / 1017 | 354 / 509 | ✔ | ✔ | ✔ | ✔ | ✔ | ✔ | ✔ | ✔ | ✔ | ✔ |
| github-actions-expression-tester | 635 / 1269 | 467 / 875 | ✔ | ✔ | ✔ | ✔ | ✔ | ✔ | ✔ | ✔ a | ✔ | N1 |
| docker-run-to-compose | 585 / 799 | 408 / 521 | ✔ | ✔ | ✔ | ✔ | ✔ | ✔ | ✔ | ✔ | ✔ | ✔ |
| gitlab-ci-validator | 528 / 1167 | 359 / 968 | ✔ | ✔ | ✔ | ✔ | ✔ | ✔ | ✔ | ✔ | ✔ | N1 |
| prometheus-relabel-tester | 554 / 1366 | 395 / 788 | ✔ | ✔ | ✔ | ✔ | ✔ | ✔ | ✔ | ✔ | ✔ | ✔ |
| alertmanager-route-tester | 554 / 1498 | 359 / 822 | L2 | ✔ | ✔ | ✔ | ✔ | ✔ | ✔ | ✔ | ✔ | ✔ |
| uuid-ulid-generator | 531 / 650 | 371 / 425 | ✔ | T2 (18) | ✔ | ✔ | ✔ | ✔ | none | A3 | ✔ | ✔ |
| case-converter | 403 / 674 | 354 / 557 | ✔ | ✔ | ✔ | ✔ | ✔ | ✔ | ✔ | not tried | ✔ | ✔ |
| slugify | 403 / 801 | 354 / 628 | ✔ | T2 (18) | ✔ | ✔ | ✔ | ✔ | ✔ | not tried | ✔ | ✔ |
| chmod-calculator | 767 / 1034 | 632 / 783 | ✔ | T2, T5 (18) | ✔ | ✔ | ✔ | ✔ | ✔ | ✔ a | ✔ | ✔ |
| json-yaml-converter | 785 / 1408 | 481 / 1038 | ✔ | T1 (28) | ✔ | ✔ | ✔ | ✔ | ✔ | ✔ a | ✔ | N1 |
| url-encoder-decoder | 636 / 873 | 453 / 658 | ✔ | ✔ | ✔ | ✔ | ✔ | URL-5 | ✔ | ✔ a | ✔ | ✔ |
| data-size-converter | 539 / 1015 | 416 / 766 | ✔ | ✔ | ✔ | ✔ | ✔ | ✔ | ✔ | ✔ | ✔ | ✔ |
| dockerfile-linter | 527 / 1134 | 399 / 815 | ✔ | T1 (32) | ✔ | ✔ | ✔ | ✔ | ✔ | ✔ a | ✔ | ✔ |
| jq-playground | 472 / 1343 | 359 / 1055 | ✔ | T5 (36 wide) | ✔ | ✔ | ✔ | ✔ | ✔ | ✔ a | ✔ | N1 |
| certificate-decoder | 486 / 1060 | 354 / 824 | ✔ | ✔ | ✔ | ✔ | ✔ | off | ✔ | ✔ a | ✔ | ✔ |
| grafana-dashboard-validator | 663 / 1308 | 429 / 1026 | ✔ | T1 (32) | ✔ | ✔ | ✔ | off | ✔ | ✔ a | ✔ | N1 |
| kubernetes-label-selector-tester | 698 / 1421 | 352 / 1064 | ✔ | T1 (32) | ✔ | ✔ | ✔ | ✔ | ✔ | ✔ a | ✔ | N1 |
| systemd-unit-validator | 645 / 1068 | 454 / 831 | ✔ | T1 (32) | ✔ | ✔ | ✔ | ✔ | ✔ | ✔ a | ✔ | ✔ |
| terraform-plan-summarizer | 429 / 1085 | 354 / 890 | ✔ | ✔ | ✔ | ✔ | ✔ | off | ✔ | ✔ a | ✔ | ✔ |
| llm-vram-calculator | 528 / 831 | 503 / 716 | L3 | ✔ | ✔ | ✔ | ✔ | ✔ | ✔ | ✔ a | ✔ | ✔ |
| llm-token-counter | 586 / 945 | 453 / 764 | ✔ | ✔ | ✔ | ✔ | ✔ | ✔ | ✔ | not tried | ✔ | ✔ |
| aws-iam-policy-generator | 617 / 1807 | 412 / 1254 | L5 | ✔ | K2 | ✔ | ✔ | ✔ | ✔ | ✔ a | L6 | ✔ |

## Findings

All [M] unless marked. ✔ means clear and small. Sizes are estimates [E].

### Snapshots: one cause, 41 tools

| No. | Steps | What happens | What should happen | Cause | Severity | Size | ✔ | Repair |
|---|---|---|---|---|---|---|---|---|
| S1 | Subnet calculator: type `10.1.0.0/16`, Save snapshot, choose it in the menu, type `192.0.2.0/24`, then choose "Load a snapshot…" (mouse, or arrow up) | The field changes back to `10.1.0.0/16`. The typed text is gone | Nothing | `src/lib/tool-state/wire.ts:173`: the empty entry becomes `Number('')`, which is 0, the newest snapshot. The delete handler has the same line (`:180`), but its button is hidden then | High | S | ✔ | Return when `snapshotSelect.value === ''` |
| S2 | Save with Enter; later delete with Enter | The button is switched off (or hidden) while it has the focus, so focus falls to the page. "Saved" is not announced. In Chrome the next Tab still goes on from the right place | Focus stays; a status line says "Snapshot saved" or "deleted" | `wire.ts:161-168` and `:193`; [WCAG 4.1.3](https://www.w3.org/WAI/WCAG22/Understanding/status-messages.html) | Medium | S | ✔ | Use `aria-disabled` instead of `disabled`, write to the tool's existing status line, and move focus to Save after a delete |
| S3 | Save two snapshots within one minute | Both entries read "Jan 1, 2027, 12:32 PM". After typing something new, the menu still shows the old entry, and choosing it again does nothing | Entries can be told apart and loaded again | `wire.ts:142`, `:171` | Medium | S | | Add the first 30 characters of the input to the name; not for the JWT, Base64, hash, certificate and env tools. Set the menu back to its first entry after loading |

### Keyboard

| No. | Page and steps | What happens | What should happen | Cause | Severity | Size | ✔ | Repair |
|---|---|---|---|---|---|---|---|---|
| K1 | Any page, window 1280 × 500, Shift+Tab upwards | The focused control is completely under the sticky header: 1 of 17 stops in the subnet calculator, 6 of 26 in chmod, 3 of 23 in the URL tool. Also seen at 1280 × 700 | The control is visible ([WCAG 2.4.11](https://www.w3.org/WAI/WCAG22/Understanding/focus-not-obscured-minimum.html), level AA) | `src/components/Header.astro:90` is sticky; `src/styles/global.css` has no margin for focus | Medium | S | ✔ | `:focus-visible { scroll-margin-top: 72px }`. Tried on the live pages: 0 of 66 stops hidden. `scroll-padding-top` would add up with the 88 px that headings already have (`global.css:504`) |
| K2 | [aws-iam-policy-generator](https://opscanopy.com/aws-iam-policy-generator/): focus in "Filter actions", Tab to the resource field | 186 Tab presses, nearly all on the check boxes of the action list (S3, first example) | One stop for the list, arrow keys inside it | `src/components/AwsIamPolicyGeneratorPlayground.astro:118-128` and `:720` | High | M | | Quick step (S): a "Skip the action list" link that shows on focus. Full step: arrow keys in the list. **Do this before the list grows to all AWS services** |
| K3 | cron tester: zone field `Asia/Tokyo`, Ctrl+Enter | Nothing. Enter works. Typing does not update the runs either, although the hint says so | It runs | `CronTesterPlayground.astro:1027` listens only to `change`. The run count and the JWT secret (`JwtDecoderPlayground.astro:1500`) react after their normal pause, not at once | Low | S | ✔ | Use `wireRunKeys` on these three fields |

**Works well:** every visible control is reached in a sensible order with a visible focus ring. All code editors let go with Esc. Arrow keys work in all eight tab and choice groups that use them. Ctrl+Enter runs within 32 ms in every main input. The skip link works.

### Touch size (the project's rule is 44 px)

| No. | Tool and control | Measured | Cause | Severity | Size | ✔ | Repair |
|---|---|---|---|---|---|---|---|
| T1 | Dockerfile rule and "Line" buttons, Grafana rule links, JSON/YAML direction and indent, label selector mode, systemd scope and "jump"; also the cron-to-systemd unit name | 28 to 32 px high | The touch block uses `--control-h-md`: `DockerfileLinterPlayground.astro:436`, `GrafanaDashboardValidatorPlayground.astro:435`, `JsonYamlConverterPlayground.astro:294`, `K8sLabelSelectorTesterPlayground.astro:246`, `SystemdUnitValidatorPlayground.astro:214`, `:515`. Unit name: `CronToSystemdPlayground.astro:183`. JSON/YAML "sort" is 28 px | Medium | S | ✔ | `--control-h-lg` in those blocks |
| T2 | Check boxes with text: env "live", Base64 "URL-safe", UUID "Uppercase", slugify "Lowercase", JWT secret, chmod setuid/setgid/sticky | 18 px high (JWT 36) | Each tool has its own label: `EnvCheckerPlayground.astro:204`, `Base64Playground.astro:217`, `UuidUlidGeneratorPlayground.astro:283`, `SlugifyPlayground.astro:264`, `JwtDecoderPlayground.astro:484`, `ChmodCalculatorPlayground.astro:112` | Medium | S | ✔ | One shared class with `min-height: 44px` for touch |
| T3 | JWT copy buttons | 44 × 20 px | `JwtDecoderPlayground.astro:867-880`: its own button style, no touch rule | Medium | S | ✔ | Use the shared copy button |
| T4 | IP converter, zone link | 92 × 18 px | `IpConverterPlayground.astro:363` | Low | S | ✔ | Add `tap-44` or the chip style |
| T5 | chmod permission boxes 18 × 18 (known since December); jq flags 36 px wide; slugify separators 38 px wide; label selector field 38 px high | as given | `ChmodCalculatorPlayground.astro:236`, `JqPlayground.astro:189`, `SlugifyPlayground.astro:195` | Low | S | | Chmod: make the whole 85 × 47 cell the label |

On desktop, the same small controls are 18 to 22 px high. WCAG asks for 24 px *or* enough space around the control, and most have the space. I treat that as a formal note.

### What the phone shows

| No. | Tool and steps | What happens | Cause | Severity | Size | ✔ | Repair |
|---|---|---|---|---|---|---|---|
| L1 | MAC formatter, every example; timestamp converter, every example | The label "ADMINISTRATION" runs 10 px into its value, "UNIX (MILLISECONDS)" as well. At 320 px it is 19 px | `MacFormatterPlayground.astro:219` and `TimestampConverterPlayground.astro:236`: label column of `0.8fr` with a minimum of 0 | Medium | S | ✔ | Under 480 px put the label above the value, as the contract already says for narrow screens |
| L2 | Alertmanager, example 2 | The summary "2 receivers · all-critical-audit, team-Y-pages" ends 50 px outside the panel and is cut | `AlertmanagerRouteTesterPlayground.astro:136`, `summaryClass="whitespace-nowrap"`. 13 more tools have it; their examples fit | Medium | S | ✔ | Remove the class there |
| L3 | VRAM calculator | The chosen quantization, Q4_K_M, lies past the right edge, so nothing seems selected | `src/styles/global.css:1238-1254`: the row scrolls, but nobody scrolls it to the selected chip | Low | S | | Scroll the pressed chip into view at start |
| L4 | 34 of 42 tools | The result starts below the first screen of 740 px. The furthest are the AWS tool (1,807 px), CVE converter (1,718) and regex tester (1,541). On desktop it is 7 tools | Long hints, two editors and the snapshot bar stand before the result | Medium | M | | After an example or Ctrl+Enter on a phone, show a small "See result" link. This confirms December's point for all tools |
| L5 | AWS tool, condition rows | The value field is 83 px wide for values of 163 to 374 px | `AwsIamPolicyGeneratorPlayground.astro:300-306` | Medium | S | | One field per line under 640 px |
| L6 | AWS tool at 320 px | The page scrolls sideways by 8 px because of one long word in the text | `src/pages/aws-iam-policy-generator.astro:141`, `aws_iam_policy_document` | Low | S | | Let that word break |
| L7 | All editor tools | The hint names "⌘/Ctrl + Enter" and "Esc", which a phone does not have | `src/components/playground/RunHint.astro:29` | Low | S | | Show only the first half of the sentence on touch |
| L8 | GitHub validator findings, PromQL explanations | Raw backticks are visible in the text | `src/lib/promql-explainer/render.ts:83` escapes the text but does not format it. The GitHub tool formats only some of its texts (`gha-validator/render.ts:59`) | Low | S | | Use the same small formatter for both |

**Works well:** no page scrolls sideways at 360 px, no field is small enough to make an iPhone zoom in, and wide results (docker-run, JSON/YAML, jq, AWS) scroll inside their own box.

### Accessibility

| No. | Page and steps | What happens | Cause | Severity | Size | ✔ | Repair |
|---|---|---|---|---|---|---|---|
| A1 | Type a **correct** value, one key every 0.4 s | An error interrupts the screen reader: MAC `00:1a:2b:3c:4d:5e` 16 times, cron `*/5 * * * *` 10, the start of a token in the JWT tool 10, subnet splitter 9, PTR 8, CIDR checker 8, regex `(a\|b)+[0-9]` 8 | The error box has `role="alert"` and is drawn after 140 to 220 ms, without the 600 ms pause that `CLAUDE.md` asks for: `MacFormatterPlayground.astro:398`, `:458`; `PtrHelperPlayground.astro:397`; `CronTesterPlayground.astro:705`; `SubnetSplitterPlayground.astro:443`; `CidrCheckerPlayground.astro:500`; `JwtDecoderPlayground.astro:1076`; `src/lib/regex-tester/render.ts:31` | High | M | | Hold the error as the subnet calculator does (0 alerts in the same test; `isAlert` in `src/lib/subnet-calculator/render.ts:45`) |
| A2 | GitHub validator with `on: [push` | Only "Parse error" is announced, not where or why | `src/lib/gha-validator/render.ts:63-70` | Low | S | | Put line and reason into the status line |
| A3 | UUID tool, inspect field, a valid ULID typed | Nothing is announced: no status line for the inspector | `UuidUlidGeneratorPlayground.astro:931` | Medium | S | | Write the version or the error to the status line |
| A4 | [Mock exam](https://opscanopy.com/tests/aws-developer-associate/dva-c02-full-mock-exam/) | The progress bar has no name | `src/components/tests/TestRunner.astro:81-88`; axe `aria-progressbar-name`, serious | Medium | S | ✔ | `aria-label="Questions answered"` |
| A5 | [/learn/](https://opscanopy.com/learn/) (7 cards) and [/tests/](https://opscanopy.com/tests/) (3 cards), light theme | Amber number on the beige cover: contrast 4.11, needed 4.5 | `src/components/learn/TrackCard.astro:49`, `src/pages/tests/index.astro:97`; axe `color-contrast`, serious | Low | S | ✔ | Put the number on the card colour, or use `text-ink` |
| A6 | 26 of the 42 tools | The field is not marked as wrong (`aria-invalid`), and the message is not tied to it. The error itself is announced, so this matters when returning to the field | No `aria-invalid` in those components, for example `MacFormatterPlayground.astro` | Low | M | | Together with A1, tool by tool |

**Formal notes, not barriers:**

- **N1.** axe says the scroll area of the code editor cannot be reached (`scrollable-region-focusable`). The editor inside it can. Known from the validator check.
- `/tests/` and its exam pages go from heading 1 to heading 3 (`src/pages/tests/index.astro:111`, `src/pages/tests/[category]/index.astro:133`). The running exam has no visible heading 1.
- Linux guide: five diagrams have a role that does not fit their element, and two tables have an empty first header.
- axe cannot decide the contrast behind some gradients, nor whether the closed Tools menu exists (`aria-controls`). No script can settle these.
- **Nothing else** was found on 25 page types and 42 tools, light and dark.

## Speed

### Five page types on a slowed phone

360 px wide, processor slowed "4 times", 1.6 Mbps, 150 ms delay, empty cache, three runs, middle value [lowest to highest]. Largest content came at the same moment as first content on every page, and nothing shifted.

| Page | First content (ms) | Style files ready (ms) | Loaded (ms) | Page elements |
|---|---|---|---|---|
| [/](https://opscanopy.com/) | 3,900 [3,444–4,824] | 1,417 | 5,036 | 1,410 |
| [/subnet-calculator/](https://opscanopy.com/subnet-calculator/) | 3,900 [3,400–4,156] | 1,385 | 5,426 | 1,422 |
| [/github-actions-validator/](https://opscanopy.com/github-actions-validator/) | 3,940 [3,108–4,884] | 1,651 | 6,006 | 1,565 |
| [Linux guide](https://opscanopy.com/learn/guides/linux-for-devops/) | 5,992 [3,764–6,308] | 1,225 | 10,350 | 24,103 |
| [OOMKilled post](https://opscanopy.com/blog/kubernetes-oomkilled-exit-code-137/) | 3,700 [2,596–5,012] | 1,231 | 4,707 | 1,266 |

**Same network, no processor slowdown** (three runs): home 1,544, subnet calculator 1,584, blog post 1,380 ms.

What each page downloads at first: fonts 158 KB in 5 files, styles 22 to 24 KB in 2 files, scripts 2 to 11 KB (GitHub validator 178 KB, because of its editor). Google's script was blocked, so real visitors also load that.

### What blocks the first content

1. **The style files arrive late.** Nothing can be drawn before them. `src/layouts/Layout.astro:106-108` preloads three fonts (128 KB). They are requested at the same moment as the two style files (22 KB) and take most of the line. Without them the styles were ready about 0.5 s sooner.
2. **Then the whole page is laid out in one go.** That takes 110 to 150 ms on this laptop for a normal page, and about 550 ms for the Linux guide. Under the "4 times" slowdown it became 1.7 to 1.9 s, and 3.5 s for the guide.

Scripts need under 65 ms before the first content, even slowed down. On the really slowed line they did not hold up the styles (1,357 ms without them, 1,395 with them).

### What each repair brings

I changed only the page file and loaded everything else from the live site. No processor slowdown, because those runs repeat closely.

**Real slow line.** A small proxy on this computer let every byte to and from the live server through at 1.6 Mbps with 150 ms delay. This is the result to rely on. Middle value [lowest to highest], ms.

| Page and change | Runs | Styles ready | First content | Fonts ready | Largest shift |
|---|---|---|---|---|---|
| Subnet, today | 5 | 1,395 | 1,788 [1,440–2,088] | 2,280 | 0.000 |
| **Subnet, no font preloads** | 5 | **878** | **1,468 [1,188–1,472]** | 2,673 | 0.002 |
| Subnet, style links before the fonts | 5 | 1,389 | 1,740 [1,596–1,908] | 2,257 | 0.000 |
| Home, today | 3 | 1,378 | 1,744 [1,692–1,872] | 2,170 | 0.000 |
| **Home, no font preloads** | 3 | **857** | **1,212 [1,164–1,216]** | 2,333 | 0.007 |

**Chrome's emulated line,** for more pages and variants. First content in ms, middle of three runs.

| Change | Subnet | Home | Blog post | Linux guide | Largest shift |
|---|---|---|---|---|---|
| As it is today | 1,288 | 1,224 | 1,072 | 1,360 | 0.000 |
| **No font preloads** | **768** | **764** | **696** | **956** | 0.007 |
| Keep only the text font | 1,140 | – | – | – | 0.002 |
| Style links before the fonts | 1,120 | 1,108 | 1,080 | – | 0.000 |
| Styles inside the page | 340 | 340 | 348 | – | 0.007 |
| Lower sections laid out later (`content-visibility`) | 1,212 | 1,100 | 1,084 | 1,352 | 0.000 |

With the "4 times" slowdown (subnet, five runs): 2,616 today, 1,904 without preloads, 2,000 with later layout. Those runs spread widely and overlap.

- **SP1, smallest repair (S, ✔ but needs the founder's eye):** delete `Layout.astro:106-108` and the three imports above them. **Price:** text shows in a system font first, and our fonts arrive 0.16 to 0.39 s later than now. Measure again on the finished build. Severity: Medium.
- "Styles inside the page" looks best, but the figure is too good: my changed page came from disk, so its extra 20 KB cost nothing. It would also be downloaded again with every page. Not recommended as a first step.
- The Linux guide needs its own repair: 24,103 elements. Splitting it changes addresses, so that is a question for Marta Kowalczyk.

### How far to trust an emulated phone

- **For comparing two versions: yes. As a real loading time: no.**
- "4 times slower" is not 4 here. The same calculation took 5.7 times as long (323 → 1,827 ms) and a full layout up to 7.6 times. During live loads, layout grew 11 to 13 times. So December's 4.4 and 5.6 s are too pessimistic.
- Colleagues were using the same computer, which probably explains much of the spread [E].
- Chrome's emulated line shares the bandwidth differently from a real one: there, removing the scripts also brought the styles forward, and on the really slowed line it did not. That is why SP1 rests on the proxy runs.
- The proxy used HTTP/2. Visitors on HTTP/3 may see a different gain.
- **Still missing for certainty:** one real mid-range Android phone on a slow line, before and after SP1.

## How this was checked

- Headless Chrome, one browser, one page after the other, a fresh profile each time, analytics blocked. Every tool was opened with every example. I looked at pictures of all 42 tools at both sizes.
- **Keyboard:** real key presses through the whole playground. **Copy:** the clipboard was read after every click. **Share:** first, second and last example opened in a fresh profile.
- **axe-core** from the repository: WCAG 2.0 to 2.2 A and AA plus best practice, light and dark.
- In full-page screenshots, some editors show line numbers out of step with the lines. That is the screenshot only: scrolled into view, every editor lines up.

## Not checked

- Real phones, real screen readers, Safari, Firefox and Windows high contrast. What a screen reader says is concluded from the page's roles.
- Keyboard focus in the dark theme, the German, Spanish, French and Portuguese tools (one German page with axe only), and the Mission 90 terminal game.
- Slow typing in the 18 tools marked "✔ a" or "not tried".
