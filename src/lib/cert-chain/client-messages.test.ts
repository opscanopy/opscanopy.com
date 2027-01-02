/**
 * Client messages: cases H1 to H12 and every row of the template tables in
 * docs/plans/growth-2027-01/spec-containers-names.md, section 3. The expected
 * texts are written out in full, so a changed template cannot pass unseen.
 */
import { describe, expect, it } from 'vitest';
import {
  CLIENT_MESSAGES_ABOVE,
  CLIENT_MESSAGES_BELOW,
  CURL_ACCEPTS_LINE,
  clientMessages,
  hostMessages,
} from './client-messages';
import { parseCertificate } from './x509';
import { extractCertificateDers } from './pem';
import { DEMO_LEAF } from './fixtures';
import type { ParsedCert, San } from './types';

const base = parseCertificate(extractCertificateDers(DEMO_LEAF).ders[0])!;
const dns = (...names: string[]): San[] => names.map((value) => ({ kind: 'dns', value }));
const ip = (...values: string[]): San[] => values.map((value) => ({ kind: 'ip', value }));
const cert = (sans: San[], commonName = ''): ParsedCert => ({ ...base, sans, commonName });

const messages = (c: ParsedCert, typed: string) =>
  Object.fromEntries(hostMessages(c, typed).messages.map((m) => [m.client, m.text]));

const curlText = (target: string) =>
  `curl: (60) SSL: no alternative certificate subject name matches target ${target}`;
const GO = 'tls: failed to verify certificate: x509: ';
const nodeText = (rest: string) => `Hostname/IP does not match certificate's altnames: ${rest}`;
const chromeText = (host: string, from: string) =>
  `NET::ERR_CERT_COMMON_NAME_INVALID\nThis server could not prove that it is ${host}; its security certificate ${from}. ` +
  'This may be caused by a misconfiguration or an attacker intercepting your connection.';
const NO_SAN = 'does not specify Subject Alternative Names';

const two = cert(dns('www.example.com', 'example.com'), 'www.example.com');
const wild = cert(dns('*.apps.example.com'), '*.apps.example.com');

describe('clientMessages: reference cases', () => {
  it('H1: a name the certificate does not list', () => {
    expect(messages(two, 'shop.example.com')).toEqual({
      curl: curlText("hostname 'shop.example.com'"),
      Go: `${GO}certificate is valid for www.example.com, example.com, not shop.example.com`,
      'Node.js': nodeText(
        "Host: shop.example.com. is not in the cert's altnames: DNS:www.example.com, DNS:example.com",
      ),
      Java: '(certificate_unknown) No subject alternative DNS name matching shop.example.com found.',
      Chrome: chromeText('shop.example.com', 'is from www.example.com'),
    });
  });

  it.each([
    ['H2', 'a.b.apps.example.com'],
    ['H3', 'apps.example.com'],
  ])('%s: a wildcard covers one level only (%s)', (_, host) => {
    expect(messages(wild, host)).toEqual({
      curl: curlText(`hostname '${host}'`),
      Go: `${GO}certificate is valid for *.apps.example.com, not ${host}`,
      'Node.js': nodeText(`Host: ${host}. is not in the cert's altnames: DNS:*.apps.example.com`),
      Java: `(certificate_unknown) No subject alternative DNS name matching ${host} found.`,
      Chrome: chromeText(host, 'is from *.apps.example.com'),
    });
  });

  it('H4: silent when the wildcard matches', () => {
    expect(messages(wild, 'a.apps.example.com')).toEqual({});
  });

  it('H5: an address, and no IP entry in the certificate', () => {
    expect(messages(two, '127.0.0.1')).toEqual({
      curl: curlText("IPv4 address '127.0.0.1'"),
      Go: `${GO}cannot validate certificate for 127.0.0.1 because it doesn't contain any IP SANs`,
      'Node.js': nodeText("IP: 127.0.0.1 is not in the cert's list: "),
      Java: '(certificate_unknown) No subject alternative names matching IP address 127.0.0.1 found',
      Chrome: chromeText('127.0.0.1', 'is from www.example.com'),
    });
  });

  it('H6: an address, and another IP entry', () => {
    const c = cert([...dns('www.example.com'), ...ip('10.0.0.5')], 'www.example.com');
    expect(messages(c, '127.0.0.1')).toEqual({
      curl: curlText("IPv4 address '127.0.0.1'"),
      Go: `${GO}certificate is valid for 10.0.0.5, not 127.0.0.1`,
      'Node.js': nodeText("IP: 127.0.0.1 is not in the cert's list: 10.0.0.5"),
      Java: '(certificate_unknown) No subject alternative names matching IP address 127.0.0.1 found',
      Chrome: chromeText('127.0.0.1', 'is from www.example.com'),
    });
  });

  it('H7: only a common name, and it is the host', () => {
    expect(messages(cert([], 'www.example.com'), 'www.example.com')).toEqual({
      curl: curlText("hostname 'www.example.com'"),
      Go: `${GO}certificate relies on legacy Common Name field, use SANs instead`,
      'Node.js': null,
      Java: null,
      Chrome: chromeText('www.example.com', NO_SAN),
    });
  });

  it('H8: only a common name, and another host', () => {
    expect(messages(cert([], 'www.example.com'), 'shop.example.com')).toEqual({
      curl: curlText("hostname 'shop.example.com'"),
      Go: `${GO}certificate is not valid for any names, but wanted to match shop.example.com`,
      'Node.js': nodeText("Host: shop.example.com. is not cert's CN: www.example.com"),
      Java: '(certificate_unknown) No name matching shop.example.com found',
      Chrome: chromeText('shop.example.com', NO_SAN),
    });
  });

  it('only a common name, and an address', () => {
    expect(messages(cert([], 'www.example.com'), '127.0.0.1')).toEqual({
      curl: curlText("IPv4 address '127.0.0.1'"),
      Go: `${GO}cannot validate certificate for 127.0.0.1 because it doesn't contain any IP SANs`,
      'Node.js': nodeText("IP: 127.0.0.1 is not in the cert's list: "),
      Java: '(certificate_unknown) No subject alternative names present',
      Chrome: chromeText('127.0.0.1', NO_SAN),
    });
  });

  it('H9: IP entries only, and the host is the common name', () => {
    const c = cert(ip('10.0.0.5'), 'www.example.com');
    expect(messages(c, 'www.example.com')).toEqual({
      curl: curlText("hostname 'www.example.com'"),
      Go: `${GO}certificate is not valid for any names, but wanted to match www.example.com`,
      'Node.js': null,
      Java: null,
      Chrome: chromeText('www.example.com', NO_SAN),
    });
    expect(hostMessages(c, 'www.example.com').curlLine).toBeNull();
  });

  it('H10: 120 names', () => {
    const names = Array.from({ length: 120 }, (_, i) => `n${i + 1}.example.com`);
    const m = messages(cert(dns(...names)), 'shop.example.com');
    expect(m.Go).toBe(`${GO}certificate is valid for 120 names, but none matched shop.example.com`);
    expect(m['Node.js']).toBe(
      nodeText(
        "Host: shop.example.com. is not in the cert's altnames: " +
          'DNS:n1.example.com, DNS:n2.example.com, DNS:n3.example.com, DNS:n4.example.com, DNS:n5.example.com, … (115 more)',
      ),
    );
    expect(m.Chrome).toBe(chromeText('shop.example.com', 'is from n1.example.com'));
  });

  it('H11: an IPv6 address, with other kinds of entries in the list', () => {
    const c = cert(
      [
        ...dns('www.example.com'),
        { kind: 'email', value: 'ops@example.com' },
        { kind: 'uri', value: 'https://example.com/id' },
        ...ip('10.0.0.5', '2001:db8::1'),
      ],
      'www.example.com',
    );
    const m = messages(c, '::1');
    expect(m.curl).toBe(curlText("IPv6 address '[::1]'"));
    expect(m.Go).toBe(`${GO}certificate is valid for 10.0.0.5, 2001:db8::1, not ::1`);
    expect(m.Java).toBe('(certificate_unknown) No subject alternative names matching IP address 0:0:0:0:0:0:0:1 found');
    expect(messages(c, 'shop.example.com')['Node.js']).toBe(
      nodeText(
        "Host: shop.example.com. is not in the cert's altnames: DNS:www.example.com, email:ops@example.com, " +
          'URI:https://example.com/id, IP Address:10.0.0.5, IP Address:2001:db8::1',
      ),
    );
  });

  it.each(['', 'https://shop.example.com', 'shop.example.com:443', 'ops@example.com', 'a b'])(
    'H12: silent for %j, which is not a host name',
    (typed) => expect(messages(two, typed)).toEqual({}),
  );
});

describe('clientMessages: the edges of the templates', () => {
  it('Go lists 99 names and counts 100', () => {
    const names = (n: number) => dns(...Array.from({ length: n }, (_, i) => `n${i + 1}.example.com`));
    expect(messages(cert(names(99)), 'x.example.org').Go).toBe(
      `${GO}certificate is valid for n1.example.com, n2.example.com, n3.example.com, n4.example.com, n5.example.com, … (94 more), not x.example.org`,
    );
    expect(messages(cert(names(100)), 'x.example.org').Go).toBe(
      `${GO}certificate is valid for 100 names, but none matched x.example.org`,
    );
  });

  it('Go counts IP entries from 100 on', () => {
    const many = ip(...Array.from({ length: 100 }, (_, i) => `10.0.1.${i}`));
    expect(messages(cert(many), '127.0.0.1').Go).toBe(
      `${GO}certificate is valid for 100 IP SANs, but none matched 127.0.0.1`,
    );
  });

  it('five names are listed in full, a sixth becomes a count', () => {
    const names = (n: number) => dns(...Array.from({ length: n }, (_, i) => `n${i + 1}.example.com`));
    expect(messages(cert(names(5)), 'x.example.org').Go).not.toContain('more)');
    expect(messages(cert(names(6)), 'x.example.org').Go).toContain('n5.example.com, … (1 more), not');
  });

  it('Chrome names the entry that equals the common name, else the first', () => {
    const c = (cn: string) => messages(cert(dns('a.example.com', 'b.example.com'), cn), 'x.example.org').Chrome;
    expect(c('b.example.com')).toBe(chromeText('x.example.org', 'is from b.example.com'));
    expect(c('other.example.com')).toBe(chromeText('x.example.org', 'is from a.example.com'));
  });

  it('a certificate without any name', () => {
    const m = messages(cert([]), 'shop.example.com');
    expect(m['Node.js']).toBe(nodeText('Cert does not contain a DNS name'));
    expect(m.Java).toBe('(certificate_unknown) No name matching shop.example.com found');
  });

  it.each([
    ['::1', '0:0:0:0:0:0:0:1'],
    ['2001:db8::a', '2001:db8:0:0:0:0:0:a'],
    ['2001:db8:1:2:3:4:5:6', '2001:db8:1:2:3:4:5:6'],
    ['2001:DB8:0:0::A', '2001:db8:0:0:0:0:0:a'],
  ])('Java writes %s in full', (host, full) => {
    expect(messages(two, host).Java).toContain(`IP address ${full} found`);
  });

  it.each(['*.com', 'w*.example.com', 'a.*.example.com', '*'])('silent when the certificate lists %s', (name) => {
    expect(messages(cert(dns('www.example.com', name)), 'shop.example.org')).toEqual({});
  });

  it.each(['münchen.example', '::ffff:192.0.2.1'])('silent for %s, which clients write in their own way', (host) => {
    expect(messages(two, host)).toEqual({});
  });

  it('an address as the common name, and no other name', () => {
    expect(messages(cert([], '192.168.1.1'), '192.168.1.1').Go).toBe(
      `${GO}certificate relies on legacy Common Name field, use SANs instead`,
    );
  });

  it('the extra curl line appears only when the common name alone matches', () => {
    expect(hostMessages(cert([], 'www.example.com'), 'www.example.com').curlLine).toBe(CURL_ACCEPTS_LINE);
    expect(hostMessages(cert([], 'www.example.com'), 'shop.example.com').curlLine).toBeNull();
    expect(hostMessages(two, 'shop.example.com').curlLine).toBeNull();
  });

  it('a version for every client, in a fixed order', () => {
    expect(clientMessages(two, 'shop.example.com', false).map((m) => `${m.client} ${m.version}`)).toEqual([
      'curl 8.24.0',
      'Go 1.26.4',
      'Node.js 24.16.0',
      'Java 25',
      'Chrome 159',
    ]);
  });

  it('the sentences around the list', () => {
    expect(CLIENT_MESSAGES_ABOVE).toBe(
      'If the chain is trusted and the dates are valid, these clients stop with these words.',
    );
    expect(CLIENT_MESSAGES_BELOW).toBe(
      'Wording changes with versions. These texts are from curl 8.24.0, Go 1.26.4, Node.js 24.16.0, Java 25 and Chrome 159, run on 2027-01-01.',
    );
    expect(CURL_ACCEPTS_LINE).toBe('curl before 8.24.0 accepts this certificate too.');
  });
});
