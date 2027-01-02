# Network, security and AWS tools: tests of January 2027

By Soo-ah Han (Cloud Architect), 2027-01-01. Research only: no code was changed. Code read at 3dfb4af.

## Summary

- The twelve tools calculate correctly in nearly every case. Their weak side is **text as people really paste it**: a comment after a block, quotes, a list on one line, a wrapped token, a port after an address.
- **Five findings are High:** a large block is called "Private" because only its first address is checked; a comment makes the subnet splitter offer a used block as free; smart quotes give a wrong host; and two kinds of AWS policy are called valid although AWS refuses them.
- **60 new findings:** 5 High, 29 Medium, 26 Low. 56 are small (S), 4 take one to two days (M).
- 33 findings are clear and small. Each has a ready test at the end of this file, and every one of those tests fails on today's code.
- The December rows I was given still hold, except row 11 ("no problem found" in the IP converter), which is out of date. Row 42 (phone layout) I did not check.
- **AWS tool:** covering all 477 AWS services costs a visitor about as little as covering 40, because each service can be a small file of its own. Size L [E]. One question comes first: Amazon publishes the list for use in tools, but I found no licence that clearly lets us ship it.

## How to read this file

- **[M]** measured, **[E]** estimate, **[O]** opinion. Every "what happens" is [M]. Every size is [E].
- **Ready ✔** means clear and small: size S, the right behaviour is beyond doubt, no result that is right today changes, and a unit test shows it.
- **Live** means I saw it on opscanopy.com too. The rest was run with the same code outside the browser.
- Links were read on 2027-01-01, some through a copy a few days old. "Python" is its `ipaddress` module, version 3.13.13. "OpenSSL" is 3.1.4.
- Keys, tokens and certificates in the tests are my own or the ones already in the repository.
- `src/lib/ip-core.ts` belongs to Rohan Deshmukh, so SHARED-1 and SHARED-2 are proposals to them.

### How many inputs

| Tool | Inputs [M] | Compared with |
|---|---|---|
| subnet-calculator | 57 | Python, and 1,200 random blocks: network and prefix the same in all |
| ip-address-converter | 48 | Python, address registries of IANA |
| cidr-checker | 35 | Python |
| mac-address-formatter | 34 | RFC 4291 (EUI-64) |
| reverse-dns-ptr | 36 | RFC 1035, 2317 and 3596 |
| subnet-splitter | 28 | Python |
| jwt-decoder | 28 tokens, 15 signature checks | RFC 7519, signatures made with Node |
| base64-encoder-decoder | 34 | Node |
| hash-generator | 10 texts, 7 HMAC cases | Node, RFC 4231 |
| certificate-decoder | 41 pastes (some in both runs), 9 host names | OpenSSL |
| url-encoder-decoder | 57 in three modes | URL Standard, `new URL` in Node |
| aws-iam-policy-generator | 46 policies | AWS documentation. No AWS account was used |

## The December rows on today's code

The numbers are those of the December `site-audit.md`.

| Row | Today |
|---|---|
| 10, 12, 13, 15, 16, 18, 19 | Still there |
| 11 (converter, "no problem found") | **Out of date:** see SHARED-2, SHARED-3 and CONV-1 to CONV-3 |
| 14 (PTR) | Still there, and wider than described: see PTR-2 |
| 31, B13 | Still there |
| 35 (CSR not decoded) | Still there |
| 42 (phone layout) | Not checked, it is Devika Menon's part |
| Rank 3 (more AWS services) | Still open. Estimate at the end |

Nikhil Bhatt's N1 in [keywords.md](keywords.md) (strict Base64 decoders) is not repeated here.

## Shared by several tools

| # | Tool | Input | What happens | What should happen, and proof | Cause | Severity | Size | Repair | Ready |
|---|---|---|---|---|---|---|---|---|---|
| SHARED-1 | subnet-calculator, cidr-checker | `10.0.0.0/7`, `192.168.0.0/15`, `0.0.0.0/0`, `::/0`, `fc00::/6`, `172.16.0.0/11` | "Private (RFC 1918)" for the first two, "This network", "Unspecified", "Unique local"; `172.16.0.0/11` is "Public". Live | A block that is only partly private must not be called private. [RFC 1918](https://www.rfc-editor.org/rfc/rfc1918.html) ends at `10.0.0.0/8`; Python says `10.0.0.0/7` is not private | `src/lib/subnet-calculator/engine.ts:320`, `:380` and `src/lib/cidr-checker/engine.ts:185` pass only the first address to `classify` (`src/lib/ip-core.ts:302`) | High | S | Add a function for blocks that gives the type only when the whole block lies inside it, else "Mixed: more than one address type" | ✔ |
| SHARED-2 | ip-address-converter, subnet-calculator, cidr-checker | `3fff::1`, `2001::1`, `64:ff9b:1::1`, `192.0.0.1`, `100::1` | "Global unicast" twice, "NAT64 well-known prefix", "Public", "Reserved / special-purpose" | Documentation ([RFC 9637](https://www.rfc-editor.org/rfc/rfc9637.html)), Teredo, local-use translation (RFC 8215), IETF protocol assignments, discard-only: [IANA IPv6](https://www.iana.org/assignments/iana-ipv6-special-registry/iana-ipv6-special-registry.xhtml) and [IPv4](https://www.iana.org/assignments/iana-ipv4-special-registry/iana-ipv4-special-registry.xhtml) registries. Python calls all five not global | `src/lib/ip-core.ts:257-299`; line 294 compares only the first 32 bits | Medium | S | Add the five ranges. Compare all 96 bits for NAT64 | ✔ |
| SHARED-3 | subnet-calculator, cidr-checker, ip-address-converter | `10.0.0.5:8080`, `[2001:db8::1]:443` | "Expected 8 colon-separated groups (or use "::") but found 2." and "Group "[2001" is not valid hexadecimal." | Say that it is an address with a port, and what to type instead ([RFC 3986, 3.2.2](https://www.rfc-editor.org/rfc/rfc3986.html#section-3.2.2)) | `subnet-calculator/engine.ts:85`, `:95`; `cidr-checker/engine.ts:51`, `:61`; `ip-converter/engine.ts:76`, `:86` | Medium | S | One check before the IPv6 message: "Remove the port: 10.0.0.5" | ✔ |

## subnet-calculator

**Works well:** /31, /32, /127 and /128 are right, and a wildcard mask is explained together with the prefix you probably meant.

| # | Tool | Input | What happens | What should happen, and proof | Cause | Severity | Size | Repair | Ready |
|---|---|---|---|---|---|---|---|---|---|
| SUBNET-1 | subnet-calculator | `10.0.0.0 /24` | "Couldn't read "/24" as a netmask — use a prefix (/24) …": it asks for what was typed | `10.0.0.0/24`. Only one reading is possible | `src/lib/subnet-calculator/engine.ts:137-143` | Medium | S | Remove spaces around the slash | ✔ |
| SUBNET-2 | subnet-calculator | `"10.0.0.0/24",` from a JSON or Terraform file, also with smart quotes | `""10" is not a decimal octet (0–255).` | `10.0.0.0/24`. Only one reading is possible | `src/lib/subnet-calculator/engine.ts:65` | Medium | S | Remove quotes and a last comma around the value | ✔ |
| SUBNET-3 | subnet-calculator | `fe80::1%eth0` | "Group "1%eth0" is not valid hexadecimal." | Name the zone, as the CIDR checker does ([RFC 4007, 11](https://www.rfc-editor.org/rfc/rfc4007.html#section-11)) | `src/lib/subnet-calculator/engine.ts:85` | Low | S | Reuse the text of `src/lib/cidr-checker/engine.ts:125` | ✔ |
| SUBNET-4 | subnet-calculator | `10.0.0.0/0.0.0.0`; `10.0.0.0/024` | The first becomes `0.0.0.0/0`. The second is accepted, while the CIDR checker refuses it | Keep /0, but add that `0.0.0.0` is also Cisco's wildcard for one host [O]. Treat `/024` the same in both tools | `src/lib/subnet-calculator/engine.ts:140-147` | Low | S | One more note; one shared rule for the prefix | |
| SUBNET-5 | subnet-calculator | `inet 10.0.5.17 netmask 255.255.240.0 broadcast 10.0.15.255` | "Enter one address with an optional prefix or netmask — got 6 parts." | Read the address and mask from a line of `ifconfig` or `ip addr` [O] | `src/lib/subnet-calculator/engine.ts:175` | Low | M | A small reader for these two formats | |

## ip-address-converter

**Works well:** decimal, hexadecimal, binary, mapped and zone forms are right, and the copied values have no spaces in them.

| # | Tool | Input | What happens | What should happen, and proof | Cause | Severity | Size | Repair | Ready |
|---|---|---|---|---|---|---|---|---|---|
| CONV-1 | ip-address-converter | `10.0.0.0/99` | Valid, with the note "Prefix /99 was ignored" | Say that IPv4 ends at /32. Python refuses it | `src/lib/ip-converter/engine.ts:139` | Low | S | Check the prefix before ignoring it | |
| CONV-2 | ip-address-converter | `4294967296` (one more than the largest IPv4 number) | Becomes the IPv6 address `::1:0:0` without a word | Keep the result, add a note that the number is too large for IPv4 [O] | `src/lib/ip-converter/engine.ts:105-110` | Low | S | One note | |
| CONV-3 | ip-address-converter | `0xC0.0xA8.0x01.0x0A` | `"0xC0" is not a decimal octet (0–255).` | Say that this is the hexadecimal dotted form and show `192.168.1.10` [O] | `src/lib/ip-converter/engine.ts:105-110` | Low | S | Recognise four `0x` parts | |

## cidr-checker

**Works well:** merging, overlaps and the zone message are right. Windows line ends and a byte order mark do no harm.

| # | Tool | Input | What happens | What should happen, and proof | Cause | Severity | Size | Repair | Ready |
|---|---|---|---|---|---|---|---|---|---|
| CIDR-1 | cidr-checker | `10.0.0.0/24 # office` and `10.0.1.0/24` on two lines | "The prefix after "/" must be a number", and the merged list is `10.0.1.0/24` | `10.0.0.0/23`. The page itself says "# comments are ignored" | `src/lib/cidr-checker/engine.ts:138` skips only lines that start with `#` | Medium | S | Cut the text from ` #` onwards | ✔ |
| CIDR-2 | cidr-checker | `10.0.0.0/24, 10.0.1.0/24`, with a space, or `["10.0.0.0/24", "10.0.1.0/24"]` | One bad line: "Expected 4 dot-separated octets but found 7." | Two entries, merged to `10.0.0.0/23`. Only one reading is possible | `src/lib/cidr-checker/engine.ts:138` splits only at line ends | Medium | S | Also split at commas and spaces and drop quotes and brackets. Look for a netmask (CIDR-3) and a range (row 12) first, or they would become two addresses | ✔ |
| CIDR-3 | cidr-checker | `10.0.0.0 255.255.255.0` | "Expected 4 dot-separated octets but found 7." | `10.0.0.0/24`, as the subnet calculator reads it | `src/lib/cidr-checker/engine.ts:83-88` | Medium | M | Share the netmask reader of the subnet calculator | |
| CIDR-4 | cidr-checker | `::ffff:10.0.0.5` with `10.0.0.0/24` | "no IPv6 ranges" | Correct by the letter (Python also says "not in"). A note that this is `10.0.0.5` written as IPv6 would help [O] | `src/lib/cidr-checker/engine.ts:198-220` | Low | S | One note | |

## mac-address-formatter

**Works well:** it explains two addresses in one paste and a 64-bit EUI-64, and the link-local address is right.

| # | Tool | Input | What happens | What should happen, and proof | Cause | Severity | Size | Repair | Ready |
|---|---|---|---|---|---|---|---|---|---|
| MAC-1 | mac-address-formatter | `ether 02:42:ac:11:00:02`, `HWaddr …`, `Physical Address. . . : 02-42-AC-11-00-02` | "“t” is not a hex digit (0–9, a–f)." | The one address in the line | `src/lib/mac-formatter/engine.ts:27-35`, `:43-44` | Medium | S | If the line holds exactly one complete address, use it | ✔ |
| MAC-2 | mac-address-formatter | `02:42:ac:11:00:02` | Shows "OUI (first 3 bytes)" next to "Locally administered" | A local address has no manufacturer number. Say so in the row [O] | `src/lib/mac-formatter/engine.ts:65`, `:78` | Low | S | One note when the local bit is set | |

## reverse-dns-ptr

**Works well:** zones for /12, /46 and /0 are right, and blocks between two zone borders get a clear note.

| # | Tool | Input | What happens | What should happen, and proof | Cause | Severity | Size | Repair | Ready |
|---|---|---|---|---|---|---|---|---|---|
| PTR-1 | reverse-dns-ptr | `2001:db8::1` | The zone is that of a /64. Nothing says that the /64 was assumed | Say it in the row [O] | `src/lib/ptr-helper/engine.ts:137-139` | Low | S | "Reverse zone (assuming a /64)" | |
| PTR-2 | reverse-dns-ptr | `fe80::1%eth0`, `[2001:db8::1]`, `192.0.2.0/255.255.255.0`, `192.0.2.0/33` | The same general sentence for all: "Enter an IP or IP/prefix, e.g. …" | Name the fault, as the other five tools do. Widens December row 14 | `src/lib/ptr-helper/engine.ts:32`, `:51-54` | Low | S | Use the messages of the CIDR checker | |

## subnet-splitter

**Works well:** the list of free blocks is the smallest possible one, and IPv6 works the same way.

| # | Tool | Input | What happens | What should happen, and proof | Cause | Severity | Size | Repair | Ready |
|---|---|---|---|---|---|---|---|---|---|
| SPLIT-1 | subnet-splitter | `10.0.0.0/24` with the allocation `10.0.0.0/26 # web`; the same with two blocks and a comma | "not a valid IP or CIDR". The block counts as free and is offered first | 64 addresses used, `10.0.0.0/26` not offered. The page says "# comments are ignored" | `src/lib/subnet-splitter/engine.ts:47`, `:55` | High | S | The same line reader as CIDR-1 and CIDR-2, and the reason in the note | ✔ |
| SPLIT-2 | subnet-splitter | 255 of 256 addresses used; 1 of 65,536 used | "used 100% · 1 free"; "used 0%" | ">99%" and "<1%" | `src/lib/subnet-splitter/engine.ts:121-123` | Low | S | Round to 100 or 0 only when it is exactly so | ✔ |
| SPLIT-3 | subnet-splitter | Copy link with 140 allocations | The link holds the parent block only, and nothing says so. Live | Same state, or a clear sentence that the list is too long for a link | `src/components/SubnetSplitterPlayground.astro:501-505` | Medium | S | Say it beside the button | |
| SPLIT-4 | subnet-splitter | Save a snapshot, then load it | Only the parent comes back. Prefix and allocations are empty. Live | All three fields | `src/components/SubnetSplitterPlayground.astro:730-736` | Medium | S | Save the text of the share link instead. Old snapshots must still load | |

## jwt-decoder

**Works well:** `alg: none`, double keys, very large numbers, key sets and a pasted private key are all handled with a clear warning.

| # | Tool | Input | What happens | What should happen, and proof | Cause | Severity | Size | Repair | Ready |
|---|---|---|---|---|---|---|---|---|---|
| JWT-1 | jwt-decoder | `exp` is exactly now | Shown as not expired | Expired: "on or after" that time the token must not be accepted ([RFC 7519, 4.1.4](https://www.rfc-editor.org/rfc/rfc7519.html#section-4.1.4)) | `src/lib/jwt-decoder/engine.ts:239-242` | Low | S | `<=` instead of `<`. The test at `src/lib/jwt-decoder/engine.test.ts:156` fixes today's wording and must change with it | ✔ |
| JWT-2 | jwt-decoder | `exp` in milliseconds, as `Date.now()` gives it | "Expires in 56979 years" and "Long-lived token" | Say that the value looks like milliseconds. The RFC counts seconds (section 2, NumericDate) | `src/lib/jwt-decoder/lint.ts:48-53` | Medium | S | A hint for values above 100,000,000,000 | ✔ |
| JWT-3 | jwt-decoder | A token in quotes, straight or smart | "The header segment is not valid base64url." | The decoded token. Quotes can never be part of it | `src/lib/jwt-decoder/engine.ts:297` | Medium | S | Remove quotes around the token | ✔ |
| JWT-4 | jwt-decoder | A token wrapped over several lines, from a mail or a terminal | "The payload segment is not valid base64url." | The decoded token. White space can never be part of it | `src/lib/jwt-decoder/engine.ts:95`, `:297` | Medium | S | Remove white space inside the token | ✔ |
| JWT-5 | jwt-decoder | `typ` is `dpop+jwt` or `application/at+jwt` | "most libraries expect "JWT"; make sure your consumers agree." | No warning: [RFC 9449, 4.2](https://www.rfc-editor.org/rfc/rfc9449.html#section-4.2) asks for the first, [RFC 9068, 4](https://www.rfc-editor.org/rfc/rfc9068.html#section-4) accepts the second | `src/lib/jwt-decoder/lint.ts:57-60` | Low | S | Accept both, without regard to capitals | ✔ |
| JWT-6 | jwt-decoder | A public key with `\n` as two characters, from an `.env` or JSON file | "The PEM public key could not be parsed." | Read it, or say that the line breaks are written as `\n` [O] | `src/lib/jwt-decoder/keys.ts:332`, `:372` | Low | S | Turn `\n` into line breaks in text that holds `-----BEGIN` | |

## base64-encoder-decoder

**Works well:** the URL alphabet, missing padding and mixed alphabets are handled, and 4 MB take no noticeable time.

| # | Tool | Input | What happens | What should happen, and proof | Cause | Severity | Size | Repair | Ready |
|---|---|---|---|---|---|---|---|---|---|
| B64-1 | base64-encoder-decoder | `RwBlAHQALQBEAGEAdABlAA==` (PowerShell, `Get-Date`) | `G e t - D a t e` with an invisible zero character after each letter, and no note | Say that it is UTF-16LE, which [PowerShell's `-EncodedCommand` needs](https://learn.microsoft.com/en-us/powershell/module/microsoft.powershell.core/about/about_powershell_exe) | `src/lib/base64-codec/engine.ts:164-168` | Medium | S | If every second byte is zero, add a note and show the readable text | ✔ |
| B64-2 | base64-encoder-decoder | Save a snapshot in Decode mode, then load it | It comes back in Encode mode and encodes the Base64 a second time. Live | The same mode | `src/components/Base64Playground.astro:723-740` | Medium | S | Save the mode too. Old snapshots must still load | |
| B64-3 | base64-encoder-decoder | "Hash this text" for `hello` with a line break; the same in Decode mode | The line break is lost, so the hash is that of `hello`. In Decode mode the Base64 is hashed, not the decoded text. Live | The text that the page shows, unchanged | `src/components/Base64Playground.astro:641` | Medium | S | Do not trim. In Decode mode hand over the output | |
| B64-4 | base64-encoder-decoder | Base64 with a byte order mark, a no-break space or a zero-width space | "its length is not a valid encoding" or a padding message | Ignore these characters, or name them. Widens December row 18 | `src/lib/base64-codec/engine.ts:139-160` | Low | S | Remove them with the other white space and say so | |
| B64-5 | base64-encoder-decoder | `77u/aGk=` (byte order mark, then `hi`) | Output `hi`, "5 bytes", no note | Say that a byte order mark was removed: the five bytes are not two letters | `src/lib/base64-codec/engine.ts:164` | Low | S | One note | |
| B64-6 | base64-encoder-decoder | Text copied from a Windows file | The text box turns CRLF into LF ([HTML Standard](https://html.spec.whatwg.org/multipage/form-elements.html)), so the result differs from that of the file | The hash page explains this below its box, this page does not | `src/components/Base64Playground.astro:140` (below the box) | Low | S | The same sentence here | |

## hash-generator

**Works well:** all results equal those of Node, the HMAC key is never saved in a snapshot or link, and the effect of Windows line ends is explained.

| # | Tool | Input | What happens | What should happen, and proof | Cause | Severity | Size | Repair | Ready |
|---|---|---|---|---|---|---|---|---|---|
| HASH-1 | hash-generator | An HMAC key given as hexadecimal or Base64 | It is used as plain text | A choice "text, hex, Base64". Without it, [RFC 4231, test case 1](https://www.rfc-editor.org/rfc/rfc4231.html#section-4.2) (key: twenty bytes `0b`) cannot be entered | `src/lib/hash-generator/engine.ts:75` | Medium | M | A small choice beside the key field, text as the default | |
| HASH-2 | hash-generator | HMAC with SHA-384 | Not offered. The function behind it already gives the right result (RFC 4231 text and key, equal to Node). Belongs to December row 19 | Offer it: RFC 4231 has vectors | `src/components/HashGeneratorPlayground.astro:108`, `:655`, `src/lib/hash-generator/types.ts:22` | Low | S | One more entry | |
| HASH-3 | hash-generator | `hello`, compared with `echo hello \| sha256sum` | The results differ and the page does not say why | One sentence: `echo` adds a line break, `printf` does not [O] | `src/components/HashGeneratorPlayground.astro:80-84` | Low | S | Add it to the existing hint | |

## certificate-decoder

**Works well:** chain order, wildcard and IP names are right, fingerprints equal OpenSSL's, and a private key is ignored with a warning.

| # | Tool | Input | What happens | What should happen, and proof | Cause | Severity | Size | Repair | Ready |
|---|---|---|---|---|---|---|---|---|---|
| CERT-1 | certificate-decoder | A PEM file with a byte order mark | "marker, but not on a line of its own" | One certificate. OpenSSL reads the same file | `src/lib/cert-chain/pem.ts:69` | Medium | S | Remove the mark first | ✔ |
| CERT-2 | certificate-decoder | The value of `tls.crt` from a Kubernetes Secret, or `certificate-authority-data` from a kubeconfig | "decoded to 985 bytes that are not a valid X.509 certificate. Base64 is fine; the DER inside it is not": this blames the certificate | One certificate. In a Secret, `tls.crt` is [Base64 of the PEM text](https://kubernetes.io/docs/concepts/configuration/secret/#tls-secrets) | `src/lib/cert-chain/pem.ts:236`, `src/lib/cert-chain/engine.ts:162` | Medium | S | If the decoded text starts with `-----BEGIN`, read it as PEM | ✔ |
| CERT-3 | certificate-decoder | A PEM with `\n` as two characters, or as a JSON string | "the line breaks were lost somewhere … Put the newlines back" | One certificate. `\n` cannot be part of a PEM | `src/lib/cert-chain/pem.ts:69`, `:259` | Medium | S | Turn `\n` into line breaks, remove quotes | ✔ |
| CERT-4 | certificate-decoder | A certificate that expired an hour ago | "about 0 days ago" | "less than a day ago", as the summary line already says for the future | `src/lib/cert-chain/chain.ts:312` | Low | S | One case for less than a day | ✔ |
| CERT-5 | certificate-decoder | Host `münchen.example`, certificate for `xn--mnchen-3ya.example` | "No SAN matches" | A match. Certificates hold the ASCII form; Python turns the name into exactly that one | `src/lib/cert-chain/chain.ts:463`, `:548` | Low | S | Convert the typed name with `new URL` first | ✔ |
| CERT-6 | certificate-decoder | A certificate of my own with RSA 1024 and SHA-1 | The key size is not mentioned. SHA-1 is noted only when the issuer is in the paste | A warning for both. OpenSSL at level 2: "EE certificate key too weak" | `src/lib/cert-chain/chain.ts:300` (no such check in the diagnostics) | Medium | S | Two warnings that do not depend on the chain. Leave root certificates out of the SHA-1 warning | |

## url-encoder-decoder

**Works well:** wrong escapes are shown with their position, and double encoding and Latin-1 are recognised.

| # | Tool | Input | What happens | What should happen, and proof | Cause | Severity | Size | Repair | Ready |
|---|---|---|---|---|---|---|---|---|---|
| URL-1 | url-encoder-decoder | `https://a.example/?a=1&amp;b=2`, copied from HTML | A parameter called `amp;b`, and a general note about ";" | Name the cause: `&amp;` is HTML for `&` | `src/lib/url-codec/query.ts:105` | Medium | S | A note of its own with the repaired address | ✔ |
| URL-2 | url-encoder-decoder | `“https://a.example/?a=1”`, copied from a chat | "Valid", with the host `xn--https-hw3b` | Host `a.example`, or an error that names the quotes | `src/lib/url-codec/engine.ts:359` | High | S | Remove quotes around the address and say so | ✔ |
| URL-3 | url-encoder-decoder | `http://a.example:65536/` | "Not a URL … needs at least a scheme and a host", which it has | Name the largest port, 65535 ([URL Standard, port-out-of-range](https://url.spec.whatwg.org/#port-out-of-range)) | `src/lib/url-codec/engine.ts:343` | Low | S | Check the port before the general message | ✔ |
| URL-4 | url-encoder-decoder | Encode a whole address, `https://a.example/a%20b` | `https://a.example/a%2520b`, no note | The same result with a note that it was already encoded. The FAQ explains double encoding, the tool is silent | `src/lib/url-codec/percent.ts:103` | Medium | S | A note when the input already holds valid escapes | ✔ |
| URL-5 | url-encoder-decoder | `a b~c`, form encoding on, then the share link | The link opens with form encoding off, so the result differs. Live | The same result. The code says that leaving it out was deliberate | `src/lib/url-codec/hash.ts:41` | Medium | S | Add the two choices to the link. Old links must still work | |
| URL-6 | url-encoder-decoder | Encode a whole address, `http://[2001:db8::1]/` | `http://%5B2001:db8::1%5D/`, which `new URL` refuses | Keep the brackets of the host, or add a note. `encodeURI` makes the same mistake | `src/lib/url-codec/percent.ts:43` | Low | S | A note | |
| URL-7 | url-encoder-decoder | `postgres://u:p#w@db.example:5432/app` | "Not a URL" | Say that `#` in a password must be written `%23` ([RFC 3986, 3.5](https://www.rfc-editor.org/rfc/rfc3986.html#section-3.5)) | `src/lib/url-codec/engine.ts:343` | Low | S | A hint when `#`, `?` or `/` stands before the `@` | |

## aws-iam-policy-generator

**Works well:** the size limit is exact (6,144 passes, 6,145 does not), all presets are clean, and the share link brings everything back.

| # | Tool | Input | What happens | What should happen, and proof | Cause | Severity | Size | Repair | Ready |
|---|---|---|---|---|---|---|---|---|---|
| IAM-1 | aws-iam-policy-generator | Trust policy for GitHub Actions without a `sub` condition, with `aud` only, or with `sub` = `*` | "Valid policy … no warnings". Live | An error. [AWS refuses to create such a role](https://docs.aws.amazon.com/IAM/latest/UserGuide/id_roles_create_for-idp_oidc.html) and [lists the claims it needs](https://docs.aws.amazon.com/IAM/latest/UserGuide/id_roles_providers_oidc_secure-by-default.html). Our own FAQ tells people to add it | `src/lib/aws-iam-policy-generator/engine.ts:151-161` | High | S | Ask for `token.actions.githubusercontent.com:sub` or `:job_workflow_ref` with a value that is not only wildcards. Other providers on AWS's list: a later step | ✔ |
| IAM-2 | aws-iam-policy-generator | `S3:*` | No warning, while `s3:*` gets "every action" | The same warning. [AWS ignores capitals in action names](https://docs.aws.amazon.com/IAM/latest/UserGuide/reference_policies_elements_action.html) | `src/lib/aws-iam-policy-generator/engine.ts:190` | Medium | S | Ignore capitals in the test | ✔ |
| IAM-3 | aws-iam-policy-generator | `IpAddress` with `10.0.0.300/24` or `1.2.3.4-1.2.3.9` | No warning | A warning: [the value must be in CIDR form](https://docs.aws.amazon.com/IAM/latest/UserGuide/reference_policies_elements_condition_operators.html) | `src/lib/aws-iam-policy-generator/engine.ts:183` (numbers and dates are checked there, addresses are not) | Medium | S | Use `parseCidr` from `ip-core.ts`. A single address is allowed | ✔ |
| IAM-4 | aws-iam-policy-generator | `Bool` with the value `yes` | No warning | A warning: only `true` and `false` can match (same page) | `src/lib/aws-iam-policy-generator/engine.ts:183` | Low | S | One more check | ✔ |
| IAM-5 | aws-iam-policy-generator | Service principal `lambda` or `lambda.amazon.com` | "Valid policy … no warnings". Live | A warning with the usual form, [`service-name.amazonaws.com`](https://docs.aws.amazon.com/IAM/latest/UserGuide/reference_policies_elements_principal.html) | `src/lib/aws-iam-policy-generator/engine.ts:151-161` | Medium | S | Warn, do not refuse. Accept `amazonaws.com.cn` and names with a region | ✔ |
| IAM-6 | aws-iam-policy-generator | Bucket policy with `kms:Decrypt` or `ec2:RunInstances` | "Valid", no warnings. The form offers all 12 services for a bucket policy | An error: ["KMS actions aren't supported in S3 bucket policies"](https://docs.aws.amazon.com/IAM/latest/UserGuide/access-analyzer-reference-policy-checks.html) | `src/lib/aws-iam-policy-generator/engine.ts:121`, `src/components/AwsIamPolicyGeneratorPlayground.astro:107-109` | High | S | Accept only `s3:` actions and `*` in a bucket policy, and offer only S3 in the form | ✔ |
| IAM-7 | aws-iam-policy-generator | `aws:SourceIp` with `10.0.0.0/8` | No warning | A warning: the key ["can only be used for public IP address ranges"](https://docs.aws.amazon.com/IAM/latest/UserGuide/reference_policies_condition-keys.html#condition-keys-sourceip). `aws:VpcSourceIp` is the other key | `src/lib/aws-iam-policy-generator/engine.ts:183` | Medium | S | Warn for the three private ranges of RFC 1918 | ✔ |
| IAM-8 | aws-iam-policy-generator | `dynamodb:GetItem` on `arn:aws:s3:::my-bucket/*` | "Valid", no warning | A warning that the permission has no effect. Our S3 bucket/object check does this inside one service | `src/lib/aws-iam-policy-generator/engine.ts:190` and the lines after it | Medium | M | Compare with the resource types in our data file. Some actions accept resources of another service | |
| IAM-9 | aws-iam-policy-generator | `sts:AssumeRoleWithWebIdentity` with the principal `lambda.amazonaws.com`; an ARN with a space, `arn:aws:s3:::b /*` | No warning in either case | A hint for both: this action is for [federated principals](https://docs.aws.amazon.com/IAM/latest/UserGuide/id_roles_create_for-idp_oidc.html), and a space in a bucket name is a typing error | `src/lib/aws-iam-policy-generator/engine.ts:126`, `:158` | Low | S | Two warnings | |

## Larger work

| What | Size [E] | Why |
|---|---|---|
| Rank 3: all AWS services and three more kinds of policy | L | See the next section |
| Share one line reader between the CIDR checker and the splitter, with netmasks (CIDR-3) and ranges (December row 12) | M | Solves CIDR-1, CIDR-2, CIDR-3 and SPLIT-1 in one place. If it is not wanted now, CIDR-1, CIDR-2 and SPLIT-1 can go first |
| HMAC key as hexadecimal or Base64 (HASH-1) | M | New control, five languages to check |
| Action and resource of different services (IAM-8) | M | Needs care to avoid false warnings |
| Read lines of `ifconfig` and `ip addr` (SUBNET-5) | M | Comfort, not a fault |
| Decode a signing request (December row 35) | M | The reader for the certificate format exists already |

## The AWS tool after 2027-03-31

Amazon's page says: "Policy Generator is deprecated and will be retired on 03/31/2027. To create policies, use the respective policy editor in the AWS Management Console for your service." ([its text file](https://awspolicygen.s3.amazonaws.com/assets/policygen-new.js)). This is an estimate for the founder. Nothing was built.

### What would replace it for most people

**Kinds of policy.** [Amazon's page](https://awspolicygen.s3.amazonaws.com/policygen.html) has five: IAM, S3 bucket, SNS topic, VPC endpoint, SQS queue. Ours has IAM, S3 bucket and trust. So three are missing, and trust policies are something we have and Amazon does not. Each new kind counts its size in its own way, so our counter cannot be reused as it is:

| Kind | Limits |
|---|---|
| SQS queue | 8,192 bytes, 20 statements, 50 principals, 10 conditions, 7 actions in a statement ([AWS](https://docs.aws.amazon.com/AWSSimpleQueueService/latest/SQSDeveloperGuide/quotas-policies.html)) |
| SNS topic | 30 KB, 100 statements, one topic, every `Sid` different ([AWS](https://docs.aws.amazon.com/sns/latest/dg/sns-access-policy-language-api-permissions-reference.html)) |
| VPC endpoint | 20,480 characters, white space included ([AWS](https://docs.aws.amazon.com/vpc/latest/privatelink/vpc-limits-endpoints.html)) |

**Services.** The smallest useful set is about 40 [O]: apigateway, athena, autoscaling, bedrock, cloudformation, cloudfront, cloudtrail, cloudwatch, codebuild, codepipeline, cognito-idp, dynamodb, ec2, ecr, ecs, eks, elasticache, elasticloadbalancing, events, execute-api, firehose, glue, iam, kinesis, kms, lambda, logs, organizations, rds, rds-db, redshift, route53, s3, sagemaker, secretsmanager, sns, sqs, ssm, states, sts, wafv2. These 41 have 5,371 actions [M]. I found no public figures on which services people choose most.

**I advise all 477 instead of 40** [O], because the size allows it.

### Size

All [M] on 2027-01-01, in the shortened form that our script `scripts/gen-iam-catalog.mjs` writes:

| Contents | Compressed (gzip) |
|---|---|
| Today: 12 services, 1,758 actions | 26 KB |
| 41 services in one file | 72 KB |
| All 477 services, 24,074 actions, in one file | 263 KB (Brotli 209 KB) |
| **All 477 as one file each:** the usual (median) file | **about 0.6 KB** |
| The largest single files: ec2, sagemaker, connect | 11.5 KB, 7.3 KB, 5.2 KB |
| The list of services for a search box | 3.6 KB |

With one file for each service a visitor loads the list and the services they choose. For a few services that is less than today. The file comes from our own address, so the server could see which service was chosen, but never what was typed or pasted.

### Where the list comes from, and how it stays fresh

- **Source:** the [AWS Service Reference](https://docs.aws.amazon.com/service-authorization/latest/reference/service-reference.html), one JSON file for each service, without a login. Our script uses it already. Loading all 477 took 22 seconds [M]. AWS says that a change can take up to 24 hours to appear there.
- **Refresh:** once a month a person runs the script, looks at what changed and commits it [O]. 136 services have a change date in December 2026 [M], but that date alone does not prove that an action changed: all 477 carry one since 2026-10-01.

### May we ship it?

**Not clearly answered. The founder should ask AWS or a lawyer before we widen it. This is not legal advice.**

- **For it:** the page above says the data is there "to allow you to incorporate the metadata into your policy management workflows" and describes downloading the files.
- **Against it:** I found no licence for the files. The [AWS Site Terms](https://aws.amazon.com/terms/) put the pages on docs.aws.amazon.com under CC BY-SA 4.0, but the files are on another host. The [AWS IP License](https://aws.amazon.com/legal/aws-ip-license-terms/) does not allow passing on AWS content without a separate licence.
- **Today already:** data of 12 services is in our public repository, so the question is not new.
- **Free copies** such as `iam-dataset` and `policy_sentry` have an MIT licence, but they are made from AWS's pages too, so they do not settle it.
- **If the answer is no:** keep the 12 services and let visitors type any action. The tool accepts that today.

### How long

| Step | Size [E] |
|---|---|
| One file for each service, a search box for services, old links still work | M |
| SQS, SNS and VPC endpoint policies with their own limits, rules and tests | M to L |
| Page text and FAQ in five languages ("12 commonly used services" is no longer true) | S to M |
| **Together** | **L** |

**Order [O]:** IAM-1 and IAM-6 first, because more services make wrong "valid" results more likely. Then the files and the search, then SQS and SNS, then VPC endpoints. The three test cases under rank 3 in December still decide whether it is done. To be useful it should be live before 2027-03-31.

## Ready tests

- Every test below fails on today's code [M]. I ran them outside the repository with the project's own Vitest. The comments give today's result.
- `@lib` stands for `src/lib`. Split the block into the test files named in its comments and shorten the paths.
- The tests ask for the meaning, not for a fixed sentence, so the person who repairs it can choose the wording.

```ts
// ---- src/lib/ip-core.test.ts, subnet-calculator, ip-converter, cidr-checker ----
import { calculate } from '@lib/subnet-calculator/engine';
import { convert as ipConvert } from '@lib/ip-converter/engine';
import { check } from '@lib/cidr-checker/engine';

const blockType = (i: string) =>
  calculate(i).groups!.flatMap((g) => g.rows).find((r) => r.label === 'Address type')!.value;
const addrType = (i: string) => ipConvert(i).rows!.find((r) => r.label === 'Address type')!.value;

// SHARED-1. Today: the label of the first address. The new wording is free; the old label must go.
it.each([
  ['10.0.0.0/7', /^Private/],        // today "Private (RFC 1918)"
  ['192.168.0.0/15', /^Private/],    // today "Private (RFC 1918)"
  ['172.16.0.0/11', /^Public/],      // today "Public / global unicast"
  ['0.0.0.0/0', /^This network/],    // today "This network (0.0.0.0/8)"
  ['::/0', /^Unspecified/],          // today "Unspecified (::)"
  ['fc00::/6', /^Unique local/],     // today "Unique local — ULA (fc00::/7)"
])('SHARED-1 %s is not one single type', (input, wrong) => {
  expect(blockType(input)).not.toMatch(wrong);
});
it('SHARED-1 in the CIDR checker', () => {
  expect(check('10.0.0.0/7').entries[0].type).not.toMatch(/^Private/); // today "Private (RFC 1918)"
});

// SHARED-2
it.each([
  ['3fff::1', /documentation/i],           // today "Global unicast (2000::/3)"
  ['2001::1', /teredo/i],                  // today "Global unicast (2000::/3)"
  ['64:ff9b:1::1', /RFC 8215|local-use/i], // today "NAT64 well-known prefix (64:ff9b::/96, RFC 6052)"
  ['192.0.0.1', /protocol assignments/i],  // today "Public / global unicast"
  ['100::1', /discard/i],                  // today "Reserved / special-purpose"
])('SHARED-2 %s', (input, want) => expect(addrType(input)).toMatch(want));

// SHARED-3
it('SHARED-3 names the port', () => {
  expect(calculate('10.0.0.5:8080').error).toMatch(/port/i);          // today "Expected 8 colon-separated groups (or use "::") but found 2."
  expect(check('10.0.0.5:443').entries[0].error).toMatch(/port/i);    // today the same text
  expect(ipConvert('[2001:db8::1]:443').error).toMatch(/port/i);      // today 'Group "[2001" is not valid hexadecimal.'
});

it('SUBNET-1 space before the slash', () => {
  expect(calculate('10.0.0.0 /24').title).toBe('10.0.0.0/24'); // today 'Couldn't read "/24" as a netmask …'
});
it.each(['"10.0.0.0/24"', '"10.0.0.0/24",', '“10.0.0.0/24”', '10.0.0.0/24,'])('SUBNET-2 %s', (i) => {
  expect(calculate(i).title).toBe('10.0.0.0/24'); // today e.g. '""10" is not a decimal octet (0–255).'
});
it('SUBNET-3 zone', () => {
  expect(calculate('fe80::1%eth0').error).toMatch(/zone/i); // today 'Group "1%eth0" is not valid hexadecimal.'
});
it('CIDR-1 comment after the block', () => {
  const r = check('10.0.0.0/24 # office\n10.0.1.0/24');
  expect(r.entries[0].ok).toBe(true); // today 'The prefix after "/" must be a number, e.g. /24.'
  expect(r.aggregated[0].cidrs).toEqual(['10.0.0.0/23']); // today ['10.0.1.0/24']
});
it.each(['10.0.0.0/24, 10.0.1.0/24', '10.0.0.0/24 10.0.1.0/24', '["10.0.0.0/24", "10.0.1.0/24"]'])('CIDR-2 %s', (i) => {
  const r = check(i); // today one bad entry
  expect(r.entries).toHaveLength(2);
  expect(r.aggregated[0].cidrs).toEqual(['10.0.0.0/23']);
});

// ---- src/lib/mac-formatter/engine.test.ts, src/lib/subnet-splitter/*.test.ts ----
import { format } from '@lib/mac-formatter/engine';
import { split } from '@lib/subnet-splitter/engine';
import { summaryText } from '@lib/subnet-splitter/render';

it.each(['ether 02:42:ac:11:00:02', 'HWaddr 02:42:ac:11:00:02', 'Physical Address. . . : 02-42-AC-11-00-02'])('MAC-1 %s', (i) => {
  const r = format(i); // today '“t” is not a hex digit …' (or the first other letter)
  expect(r.valid).toBe(true);
  expect(r.rows![0].value).toBe('02:42:ac:11:00:02');
});
it('SPLIT-1 comment after an allocation', () => {
  const r = split('10.0.0.0/24', '10.0.0.0/26 # web', 26);
  expect(r.stats!.used).toBe('64');                  // today '0'
  expect(r.freeCidrs).not.toContain('10.0.0.0/26');  // today the whole /24 is free
});
it('SPLIT-2 rounding', () => {
  const all = Array.from({ length: 255 }, (_, i) => `10.0.0.${i}`).join('\n');
  expect(summaryText(split('10.0.0.0/24', all, null))).not.toMatch(/used 100%/);          // today 'used 100% · 1 free'
  expect(summaryText(split('10.0.0.0/16', '10.0.0.0/32', null))).not.toMatch(/used 0%/);  // today 'used 0% · 65535 free'
});

// ---- src/lib/jwt-decoder/engine.test.ts ----
import { decode } from '@lib/jwt-decoder/engine';

const NOW = Date.UTC(2027, 0, 1, 12);
const part = (o: unknown) => Buffer.from(JSON.stringify(o)).toString('base64url');
const token = (payload: object, typ = 'JWT') => `${part({ alg: 'HS256', typ })}.${part(payload)}.c2lnbmF0dXJl`;
const EXP = NOW / 1000;

it('JWT-1 exp equal to now is expired', () => {
  expect(decode(token({ exp: EXP }), NOW).claims![0].tone).toBe('error'); // today 'ok'
});
it('JWT-2 exp in milliseconds', () => {
  expect(decode(token({ exp: EXP * 1000 }), NOW).warnings!.join(' ')).toMatch(/millisecond/i); // today only 'Long-lived token: …'
});
it.each(['"', '“'])('JWT-3 quotes %s', (q) => {
  expect(decode(q + token({ sub: '1' }) + (q === '“' ? '”' : q), NOW).valid).toBe(true); // today 'The header segment is not valid base64url.'
});
it('JWT-4 wrapped over lines', () => {
  const wrapped = token({ sub: '1' }).replace(/(.{40})/g, '$1\r\n');
  expect(decode(wrapped, NOW).valid).toBe(true); // today 'The payload segment is not valid base64url.'
});
it.each(['dpop+jwt', 'application/at+jwt'])('JWT-5 typ %s is registered', (typ) => {
  expect(decode(token({ sub: '1', exp: EXP + 60 }, typ), NOW).warnings!.join(' ')).not.toMatch(/Header typ/); // today 'Header typ is "dpop+jwt" — most libraries expect "JWT"; …'
});

// ---- src/lib/base64-codec/engine.test.ts ----
import { convert as base64 } from '@lib/base64-codec/engine';

it('B64-1 UTF-16LE', () => {
  const r = base64('RwBlAHQALQBEAGEAdABlAA==', 'decode', false); // PowerShell, "Get-Date"
  expect(r.note ?? '').toMatch(/UTF-16/); // today no note, output 'G\0e\0t\0-\0D\0a\0t\0e\0'
});

// ---- src/lib/cert-chain/*.test.ts ----
import { analyzeChain } from '@lib/cert-chain/engine';
import { matchHostname } from '@lib/cert-chain/chain';
import { DEMO_LEAF } from '@lib/cert-chain/fixtures';

const CLOCK = new Date('2026-07-30T00:00:00Z');
const leafPem = DEMO_LEAF.trim() + '\n';
it.each([
  ['CERT-1 byte order mark', '\uFEFF' + leafPem],                               // today 'no certificates found'
  ['CERT-2 Base64 of a PEM file', Buffer.from(leafPem).toString('base64')],     // today 'no certificates found'
  ['CERT-3 literal \\n', leafPem.replace(/\n/g, '\\n')],                        // today 'no certificates found'
  ['CERT-3 JSON string', JSON.stringify(leafPem)],                              // today 'no certificates found'
])('%s', async (_name, input) => {
  expect((await analyzeChain(input, CLOCK)).certs).toHaveLength(1);
});
it('CERT-4 expired an hour ago', async () => {
  const { notAfter } = (await analyzeChain(leafPem, CLOCK)).certs[0];
  const r = await analyzeChain(leafPem, new Date(notAfter.getTime() + 3_600_000));
  expect(r.diagnostics.find((d) => d.code === 'expired')!.message).not.toMatch(/0 days/); // today 'about 0 days ago'
});
it('CERT-5 international host name', async () => {
  const [cert] = (await analyzeChain(leafPem, CLOCK)).certs;
  const idn = { ...cert, sans: [{ ...cert.sans[0], value: 'xn--mnchen-3ya.example' }] };
  expect(matchHostname(idn, 'münchen.example').matched).toBe(true); // today false
});

// ---- src/lib/url-codec/engine.test.ts ----
import { run } from '@lib/url-codec/engine';

it('URL-1 &amp; from HTML', () => {
  const r = run('https://a.example/?a=1&amp;b=2', 'parse', {});
  expect(r.diagnostics.map((d) => d.message).join(' ')).toMatch(/&amp;/); // today only the general ";" note
});
it('URL-2 smart quotes', () => {
  const r = run('“https://a.example/?a=1”', 'parse', {});
  expect(r.diagnostics.map((d) => d.code)).not.toContain('punycode-host'); // today valid, host 'xn--https-hw3b'
});
it('URL-3 port above 65535', () => {
  expect(run('http://a.example:65536/', 'parse', {}).diagnostics[0].message).toMatch(/65535/); // today 'Not a URL — …'
});
it('URL-4 already encoded', () => {
  const r = run('https://a.example/a%20b', 'encode', { scope: 'full-url' }); // output 'https://a.example/a%2520b' stays
  expect(r.diagnostics.length).toBeGreaterThan(0); // today 0
});

// ---- src/lib/aws-iam-policy-generator/engine.test.ts ----
import { buildPolicy } from '@lib/aws-iam-policy-generator/engine';

const build = (kind: 'identity' | 's3-bucket' | 'trust', s: object) =>
  buildPolicy(kind, [{ effect: 'Allow', actions: ['s3:GetObject'], resources: ['arn:aws:s3:::my-bucket/*'], ...s } as never]);
const says = (r: { warnings: { message: string }[] }) => r.warnings.map((w) => w.message).join(' ');
const github = [{ type: 'Federated', ids: ['arn:aws:iam::123456789012:oidc-provider/token.actions.githubusercontent.com'] }];
const webId = { actions: ['sts:AssumeRoleWithWebIdentity'], resources: [], principals: github };
const cond = (op: string, key: string, ...values: string[]) => [{ op, key, values }];

it.each([
  ['no condition', []],
  ['aud only', cond('StringEquals', 'token.actions.githubusercontent.com:aud', 'sts.amazonaws.com')],
  ['sub = *', cond('StringLike', 'token.actions.githubusercontent.com:sub', '*')],
])('IAM-1 GitHub trust with %s', (_n, conditions) => {
  expect(build('trust', { ...webId, conditions }).valid).toBe(false); // today true, no warnings
});
it('IAM-2 S3:* in capitals', () => {
  expect(says(build('identity', { actions: ['S3:*'] }))).toMatch(/every action/); // today no warnings
});
it.each(['10.0.0.300/24', '1.2.3.4-1.2.3.9'])('IAM-3 address value %s', (v) => {
  expect(build('identity', { conditions: cond('IpAddress', 'aws:SourceIp', v) }).warnings.length).toBeGreaterThan(0); // today 0
});
it('IAM-4 Bool value yes', () => {
  expect(build('identity', { conditions: cond('Bool', 'aws:SecureTransport', 'yes') }).warnings.length).toBeGreaterThan(0); // today 0
});
it.each(['lambda', 'lambda.amazon.com'])('IAM-5 service principal %s', (id) => {
  const r = build('trust', { actions: ['sts:AssumeRole'], resources: [], principals: [{ type: 'Service', ids: [id] }] });
  expect(r.warnings.length).toBeGreaterThan(0); // today 0
});
it.each(['kms:Decrypt', 'ec2:RunInstances'])('IAM-6 %s in a bucket policy', (a) => {
  const r = build('s3-bucket', { actions: [a], principals: [{ type: 'AWS', ids: ['123456789012'] }] });
  expect(r.valid).toBe(false); // today true, no warnings
});
it('IAM-7 private range in aws:SourceIp', () => {
  const r = build('identity', { conditions: cond('IpAddress', 'aws:SourceIp', '10.0.0.0/8') });
  expect(says(r)).toMatch(/public|private/i); // today no warnings
});
```

## Not checked

- **AWS itself:** no policy was sent to AWS. IAM-1 to IAM-9 rest on its documentation.
- **Phones, keyboard, December row 42:** Devika Menon's part.
- **Other browsers:** the live checks ran in Chromium only.
- **Live site:** only the findings marked "Live" were repeated there.
- **The repairs:** none was tried, so a repair may need more than the line named here.
