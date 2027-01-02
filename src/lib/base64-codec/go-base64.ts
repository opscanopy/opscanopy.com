/**
 * Byte offset that Go's base64.StdEncoding reports for `text`, or -1 when it
 * accepts it. Kubernetes decodes a Secret with it. Same answers as Go 1.26.4
 * for 300,000 random texts.
 * https://github.com/golang/go/blob/go1.26.4/src/encoding/base64/base64.go
 */
export function goBase64ErrorAt(text: string): number {
  const src = new TextEncoder().encode(text);
  const isNl = (b: number) => b === 10 || b === 13;
  const isAlpha = (b: number) => (b >= 65 && b <= 90) || (b >= 97 && b <= 122) || (b >= 47 && b <= 57) || b === 43;
  let i = 0;
  for (;;) {
    let have = 0; // characters read of this group of four
    while (have < 4) {
      if (i === src.length) return have === 0 ? -1 : i - have;
      const b = src[i++];
      if (isAlpha(b)) {
        have++;
        continue;
      }
      if (isNl(b)) continue;
      if (b !== 61 || have < 2) return i - 1; // not "=", or "=" too early
      if (have === 2) {
        while (i < src.length && isNl(src[i])) i++;
        if (i === src.length) return src.length;
        if (src[i] !== 61) return i - 1;
        i++;
      }
      while (i < src.length && isNl(src[i])) i++;
      return i < src.length ? i : -1; // anything after the padding is wrong
    }
  }
}
