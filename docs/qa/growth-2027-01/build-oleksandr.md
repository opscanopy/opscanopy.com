# Proof: packages 2 and 3, and package 0 in my folders

Oleksandr Kovalenko, 1 January 2027, branch `growth/2027-01`. Nothing is committed.

## Result

| Run | Passed | Failed |
|---|---|---|
| Packages 2 and 3: tests that fail on the old code | 0 | 122 |
| The same 122 tests now | 122 | 0 |
| Package 0: 52 tests, 14 of them failed before | 52 | 0 |
| All ten folders now (23 files) | 1,057 | 0 |
| The ten folders before the first change (21 files) | 838 | 0 |

- **Built-in examples:** all 45 examples of the ten tools give the same result on the old and the new code. The Docker examples were run in both directions, the token examples in both encodings.
- **Types:** no error in the ten folders and the three changed playgrounds (Astro's checker, limited to these files).
- **`git diff --check`:** no finding.
- **Not run:** full test run, full type check, build. They belong to the end of the wave.

## Repairs

Every test name starts with the number. "Before" is the message on the old code. The file is `engine.test.ts` of the folder unless another one is named.

### Package 2

| Number | Folder | Test | Before | After |
|---|---|---|---|---|
| GR1 | `grafana-dashboard-validator` | `GR1-1 reads $A and ${A} as the query A of the same panel` | `undefined-variable`, expected no finding | pass |
| GR1 | same | `GR1-2 still reports a refId the panel does not have` | 2 findings, expected 1 | pass |
| GR2 | same | `GR2-1 checks spec like the classic form and says so` | findings about a missing title and uid, expected none | pass |
| GR2 | same | `GR2-2 finds the same mistakes as in the classic form` | `empty-title`, `no-uid` and 2 more, expected `undefined-variable` and 1 more | pass |
| JY1 | `json-yaml-converter` | `JY1 names True`, and 6 more | another message, without the word and its place | pass |
| JY2 | same | `JY2-1 is reported as a template placeholder`, and 12 more | result `ok: true`, or `yaml-parse-error` with "Bad indentation" | pass |
| JY2 | same | `JY2-15 warns when a mapping is a key, and keeps the result` | no warning, expected `complex-key-flattened` | pass |
| Extra line | same | `stands under our own words for "message: Error: file not found\n"`, and 13 more in `the sentence other parsers print` | the sentence is not there, or an older text where it must stay out | pass |
| Extra line | same, `render.test.ts` | `keeps both lines inside the element the input is described by` | one paragraph without `<br>` | pass |
| TS1 | `timestamp-converter` | `TS1-1 says that "Jul  1 09:00:00" has no year`, and 5 more | accepted as a date, or the general message | pass |
| TS1 | same | `TS1-2 does not read "hello 5" as a date`, and 2 more | accepted as a date | pass |
| TF1 | `terraform-plan-summarizer` | `TF1-1 counts the import and the change, as the "Plan:" line does` | `mismatch`, expected `match` | pass |
| TF1 | same | `TF1-2 reads the form without an id, and a replacement` | `mismatch`, expected `match` | pass |
| TF1 | same | `TF1-3 counts it in the JSON plan too` | 0 imports, expected 1 | pass |

### Package 3

| Number | Folder | Test | Before | After |
|---|---|---|---|---|
| DR2 | `docker-run-to-compose` | `DR2-1 command: --default-authentication-plugin=mysql_native_password`, and 11 more (DR2-2 to DR2-10, DR2-13, DR2-14) | `busybox sh -c …`, expected the words as Compose splits them | pass |
| DR2 | same | `DR2-11, DR2-12 refuses "echo 'a", as Compose does`, and 2 more | result `ok: true`, expected an error | pass |
| DR3 | same | `DR3 --no-healthcheck takes no value`, and 5 more flags | the image was taken as the value: no result | pass |
| DR4 | same | `DR4 -c 512 takes a value`, `-c512`, `-a stdin` | `image: "512"`, expected `image: nginx:1.27` | pass |
| DR6 | same | `DR6 names devices: ["/dev/fuse"]`, and 6 more keys | no note, expected one | pass |
| DR7 | same | `DR7-1 writes the alias, never "back="`, `DR7-2`, `DR7-3` | `--network back=…` | pass |
| DR8 | same | `DR8-1 fills in the variable of an image`, and 9 more | `'nginx:${TAG:-…}'` in single quotes, no warning | pass |
| DR9 | same | `DR9 reads "$ docker run nginx:1.27"`, and 2 more | `image: $` | pass |
| DL1 | `dockerfile-linter` | `DL1-1 warns that Docker reads the name as an image`, `DL1-2` to `DL1-6` | severity `error`, and a sentence that BuildKit does not print | pass |
| KR1 | `k8s-resources` | `KR1 refuses 0x10`, `0b1`, `1e3m`, `100 m`, `0x10m` | accepted | pass |
| CV1 | `cve-ignore` | `CV1 reads effectiveUntil as the expiry, and keeps writing ignoreUntil` | no `exp:2027-03-01` | pass |
| CV2 | same | `CV2 skips the body of another table with one note` | `Could not parse line 3` | pass |
| CV3 | same | `CV3 names fix-state: not-fixed`, and 7 more | no note | pass |

## Old tests that changed

| Test | Change | Reason |
|---|---|---|
| `docker-run-to-compose`: "preserves a shell-form string command as a single unit on round-trip" | New name "keeps a shell line of a string command as one argument on round-trip"; the input is now `sh -c 'echo a && echo b'` | DR2: Compose starts no shell for a one-line command |
| `dockerfile-linter`: the sample for DF003 | `COPY --from=nope` became `COPY --from=1` | DL1: an unknown name is now a warning, and this sample stands for the error |
| `dockerfile-linter`: "hints at image syntax for a bare identifier that matches no stage" | Expects `warning` too | DL1 |

## Comparison with the real programs

| What | Against | Result |
|---|---|---|
| DR2, DR8: 852 random commands | `docker compose config` and bash | 851 equal; the last one depends on the content of its variable |
| DR8: 900 random environment values | the same | 900 equal |
| DR2: 6 refused commands | `docker compose config` | 6 refused there too |
| Extra line: 3,240 random files with the sentence | PyYAML and its C library | same sentence, line and column in 3,240 |
| JY1, JY2: 1,257 real YAML and JSON files | the old converter | no difference |
| 1,218 code samples in the posts, guides and lessons | the old tools | 24 differ, each through one of the repairs above |

## The changed pages in the browser

Chrome without a window, development server, fresh profile, analytics hosts blocked.

| Check | Docker run | JSON/YAML | Token counter |
|---|---|---|---|
| Works by keyboard | pass | pass | pass |
| No sideways scrolling at 360 pixels | pass | pass | pass |
| "Copy link" copies a link, and the link opens with the same state | pass | pass | not changed |
| No script error | pass | pass | pass |
| Tables load only on first use, example still 48 tokens | – | – | pass |

## Sentences on pages that are no longer true

| Place | Sentence today | Proposed English text |
|---|---|---|
| `src/pages/dockerfile-linter.astro:98`; `de`, `es`, `fr` line 100; `pt-br` line 101 | "A numeric index at or past the current stage, and a bare name that matches no stage, both fail the build with "invalid from flag value"." | In `docs/plans/growth-2027-01/spec-containers-names.md`, section 1.4 |

I also read the page text and the FAQ of the ten tools for the other repairs in English, and found no other sentence that became untrue.

## Seen, not changed

- **Compose to docker run, service with `build:` and no `image:`.** The command has no image name, so Docker would take the first word of the command as the image. The note about `build` is there. Same as before.
- **DR5:** `--tty=false` still gives `tty: true`, and `-d=true` is still split into single letters.
- **`sudo docker run …`** still gives a service with the image `sudo`.
- **Grafana:** the old text form `"datasource": "__expr__"` can still give `datasource-by-name`.
- **Timestamp:** `1.7.2024` is still read as month and day.
- **CV3, `include-aliases`:** its loss makes the rule narrower, not broader. The note says so; the research text said the opposite.

## Wave 2

Oleksandr Kovalenko, 1 January 2027. Nothing is committed.

### Result

| Folder | Old code | Now |
|---|---|---|
| `base64-codec` | 2 tests fail; `secret.test.ts` cannot load, because the reader does not exist (its 47 tests cannot run) | 95 pass |
| `docker-run-to-compose` | 4 tests fail; `remember.test.ts` cannot load (4 tests) | 164 pass |
| `llm-token-counter`, `jq-playground` | – | 130 pass |
| `playground-kit`, `type-scale`, `contrast` | – | 186 pass |

- **Types:** 0 errors in my 11 files (Astro's checker, limited to them). `git diff --check`: no finding.
- **Not run:** full test run, full type check, build.
- **Browser:** the running dev server, system Chrome, a fresh profile for each run, the three measuring hosts blocked, 1280 and 360 px. The dev server answered 504 for its outdated copy of `jq-wasm`, so my browser got the same version from `node_modules` instead. The server was not restarted.

### What changed

| # | Repair | Test or proof | Old code | Now |
|---|---|---|---|---|
| 1 | A whole Kubernetes Secret: `secret.ts`, `go-base64.ts`, `guard.ts`, one more example | S1 to S30, N1-1 to N1-7 and the cases around them in `secret.test.ts` | "That is not valid base64" for every manifest | pass |
| 2 | The panel reads the pressed button | V1 to V9 (spec, section 2.8) in the browser. V1 to V7 also in `verify.test.ts` | V3, V4, V7, V8 and V9 wrong | pass at both widths |
| 2 | In Decode mode the panel named the wrong character when the text has spaces | V4 | character 6 | character 8 |
| 3 | `check-row` on the check box. The tool has one | Height at 360 px on touch, space bar | 18 px | 44 px. 18 px at 1280 as before |
| 4 | jq and token counter never write the address | Typing, Run, example, Copy link | all four write it | none writes it |
| 4 | The part of an opened link goes when the text changes: jq, token counter, Docker | Open the link, run without a change (stays), type (goes) | stays | goes |
| 5 | Docker: with the note, nothing is stored and the older entry goes | `remember.test.ts` and the browser, with a reload | the command with its password is stored and comes back | nothing stored, nothing comes back |
| – | jq: an input that looks like a secret is not stored as last input. The check saw only the encoded form | `link-note.test.ts` | stored | not stored |

**Nothing else changed in the Base64 tool:** old and new code gave the same result and the same HTML for 40,004 texts in both modes, with and without "URL-safe" (160,016 results). The only addition is the new line about Kubernetes and Go.

### Browser runs

| Run | Before, 1280 and 360 | After, 1280 and 360 |
|---|---|---|
| jq: 12 checks each, by keyboard | 5 fail each | all pass |
| Token counter: 12 checks each | 5 fail each | all pass |
| Docker: 12 checks each | 1 fails each | all pass |
| Docker, last input: 4 checks each | 2 fail each | all pass |
| Panel: V1 to V9 each | V3, V4, V7, V8, V9 wrong at 360; V7, V8, V9 wrong at 1280. Not measured, because the panel was not ready yet: V1 at 360, V1 to V4 at 1280 | all pass |
| Secret: 21 checks each | – | all pass |

The 21 checks of the Secret include: no value in the HTML or in an attribute, `Show` by keyboard with the focus staying, Copy of each row, a change hides everything at once, a YAML error waits while typing, buttons 44 px high on touch, no sideways scrolling, no script error.

### Privacy run

A marker word stood in the keys and the values. The run recorded every request with its body, every address, every write to the storage and to the history, and the cookies. It searched for the marker as plain text, percent-encoded, and in Base64 at each of its three possible places.

| Tool | Buttons | Result at 1280 and 360 |
|---|---|---|
| Base64 with a Secret | every button, two rounds, `Save snapshot` also when switched on by force | the marker appears nowhere |
| Docker with a password | 11 buttons, all but `Save snapshot` | the marker appears nowhere |

- **Control:** an ordinary text saved on request in the Base64 tool was found, so the run does see a stored text.
- **Left out:** `Save snapshot` in the Docker tool still stores the command, password included, in the visitor's own browser. The decision covers only the last input. See "Open".

### Sizes

Minified with esbuild, `gzipSync` level 9. My own bundle, not the finished build.

| Part | Before | After | Growth |
|---|---|---|---|
| Script of the page | 4,694 | 5,718 | 1,024 |
| Script of the panel | 2,057 | 2,194 | 137 |
| Engine | 1,515 | 1,776 | 261 |
| Examples | 259 | 404 | 145 |
| **JavaScript when the page opens** | | | **1,567** |
| `secret.ts`, loads when the text to decode holds a `:` | – | 2,935 | 2,935 |
| **All JavaScript of ours** | | | **4,502. The limit is 2,560** |
| Styles | 1,233 | 1,542 | 309 |
| js-yaml, loads together with `secret.ts` | – | 14,733 | no request for it when the page opens |

**The limit is exceeded in all, and kept for the opening of the page.** The remedy of spec section 8, "load it on use", is done. Most of `secret.ts` is the agreed texts.

### Old tests that changed

None. I only added tests: to `verify.test.ts`, and to my own file `link-note.test.ts` from wave 1.

### Different from the spec

- `Show` has no `aria-pressed`. Its name changes instead. Both together would read as "Hide, pressed". Section 2.7 is corrected.
- In Encode mode the button "Copy" stays for a Secret, because the result there stays as today. In Decode mode it is hidden.

### Sentences that are no longer true

| Place | Sentence today | Proposed English text |
|---|---|---|
| `src/i18n/pages/en.ts:136` and the other languages, privacy page, `oc-snap-v1` | "Available on every tool, including the five above, since saving one is your own deliberate action." | "Available on every tool, including the five above, since saving one is your own deliberate action. The Base64 tool does not save a whole Kubernetes Secret." |

Still true, but incomplete:

| Place | Proposed addition |
|---|---|
| `src/i18n/pages/en.ts:135`, `oc-last-v1` | "The Docker Run to Compose converter also stores nothing when it warns that a link would contain a secret, and then removes the command it kept before." |
| `src/data/tool-faqs/en.ts`, Base64, for five languages | Question: "Can I decode a whole Kubernetes Secret?" Answer: "Yes. Switch to Decode and paste the manifest, as YAML or JSON. Every key is decoded, values stay hidden until you press Show, and a value that Kubernetes would refuse is named with the byte where the error is. A Secret is never saved and never put into a link." |

I read the page text and the FAQ of the four tools, the privacy page and the security page in English.

### Open

1. **Size limit of rank 20:** accept 4,502 bytes in all, or cut texts.
2. **`Save snapshot` in the Docker tool** while the note about a secret is shown: leave it, or refuse it as the Base64 tool does.
3. **JSON/YAML converter:** it still keeps the old part after `#` when the text changes. Not my file in this round. The repair is the same three lines as in the Docker tool.
