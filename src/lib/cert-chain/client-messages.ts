/**
 * What curl, Go, Node.js, Java and Chrome print when a certificate does not
 * cover a host name. Every text and version is in this file, so a yearly check
 * against the real clients touches one place only.
 *
 * Sources of the texts: Go `crypto/x509/verify.go` (HostnameError), Node
 * `lib/tls.js` (checkServerIdentity), Java `HostnameChecker.java`, curl
 * `lib/vtls/openssl.c`, Chrome `components/ssl_errors/error_info.cc`. The case
 * tables are in docs/plans/growth-2027-01/spec-containers-names.md, section 3.
 *
 * Pure: no DOM, no clock. The texts hold names from the pasted certificate, so
 * a renderer must pass them through `escapeHtml()`.
 */
import { matchHostname } from './chain';
import type { ParsedCert, San } from './types';

export interface ClientMessage {
  client: string;
  version: string;
  /** The message, or null when this client accepts the certificate. */
  text: string | null;
}

export const CLIENT_MESSAGES_ABOVE =
  'If the chain is trusted and the dates are valid, these clients stop with these words.';
export const CLIENT_MESSAGES_BELOW =
  'Wording changes with versions. These texts are from curl 8.24.0, Go 1.26.4, Node.js 24.16.0, ' +
  'Java 25 and Chrome 159, run on 2027-01-01.';
/** One more line when the host matches through the common name alone. */
export const CURL_ACCEPTS_LINE = 'curl before 8.24.0 accepts this certificate too.';

/** Names shown before the rest becomes a count. */
const LISTED = 5;
/** From this many entries on, Go prints a count by itself. */
const GO_COUNTS_FROM = 100;

const NODE_PREFIX: Partial<Record<San['kind'], string>> = {
  dns: 'DNS:',
  ip: 'IP Address:',
  email: 'email:',
  uri: 'URI:',
};

function list(names: string[]): string {
  const rest = names.length - LISTED;
  return rest > 0 ? `${names.slice(0, LISTED).join(', ')}, … (${rest} more)` : names.join(', ');
}

/** `::1` → `0:0:0:0:0:0:0:1`, the way Java writes an IPv6 address. */
function fullIpv6(host: string): string {
  const [head, tail] = host.split('::').map((half) => (half === '' ? [] : half.split(':')));
  const groups =
    tail === undefined ? head : [...head, ...Array<string>(8 - head.length - tail.length).fill('0'), ...tail];
  return groups.map((group) => parseInt(group, 16).toString(16)).join(':');
}

/**
 * True for a host and a certificate the five clients were run with. Clients
 * change other characters before they compare, treat other wildcards
 * differently, and write an IPv6 address with an IPv4 tail in different ways.
 */
function isCovered(cert: ParsedCert, host: string): boolean {
  if (!/^[a-z0-9._:*-]+$/.test(host) || (host.includes(':') && host.includes('.'))) return false;
  const names = cert.sans.length > 0 ? cert.sans.filter((san) => san.kind === 'dns').map((san) => san.value) : [cert.commonName];
  return names.every((name) => !name.includes('*') || /^\*(?:\.[^.*]+){2,}\.?$/.test(name));
}

/**
 * One entry per client, in a fixed order, for a host the certificate does not
 * cover, or covers through the common name alone. Empty when the clients were
 * not run with such a host or certificate.
 *
 * @param host      `HostnameResult.hostname` of a usable host.
 * @param cnMatches `matchHostname({ ...cert, sans: [] }, host).usedCn`, needed
 *                  for a certificate that lists IP addresses only.
 */
export function clientMessages(cert: ParsedCert, host: string, cnMatches: boolean): ClientMessage[] {
  if (!isCovered(cert, host)) return [];
  const { sans, commonName: cn } = cert;
  const dnsNames = sans.filter((san) => san.kind === 'dns').map((san) => san.value);
  const ips = sans.filter((san) => san.kind === 'ip').map((san) => san.value);
  const isV6 = host.includes(':');
  const isIp = isV6 || /^[\d.]+$/.test(host);

  const target = isV6 ? `IPv6 address '[${host}]'` : isIp ? `IPv4 address '${host}'` : `hostname '${host}'`;
  const curl = `curl: (60) SSL: no alternative certificate subject name matches target ${target}`;

  const own = isIp ? ips : dnsNames;
  let go: string;
  if (sans.length === 0 && (cnMatches || cn === host)) {
    go = 'certificate relies on legacy Common Name field, use SANs instead';
  } else if (isIp && ips.length === 0) {
    go = `cannot validate certificate for ${host} because it doesn't contain any IP SANs`;
  } else if (own.length >= GO_COUNTS_FROM) {
    go = `certificate is valid for ${own.length} ${isIp ? 'IP SANs' : 'names'}, but none matched ${host}`;
  } else if (own.length === 0) {
    go = `certificate is not valid for any names, but wanted to match ${host}`;
  } else {
    go = `certificate is valid for ${list(own)}, not ${host}`;
  }

  let node: string | null;
  if (isIp) {
    node = `IP: ${host} is not in the cert's list: ${list(ips)}`;
  } else if (dnsNames.length > 0) {
    const all = sans.flatMap(({ kind, value }) => {
      const prefix = NODE_PREFIX[kind];
      return prefix ? [prefix + value] : [];
    });
    node = `Host: ${host}. is not in the cert's altnames: ${list(all)}`;
  } else if (cn === '') {
    node = 'Cert does not contain a DNS name';
  } else {
    node = cnMatches ? null : `Host: ${host}. is not cert's CN: ${cn}`;
  }

  let java: string | null;
  if (isIp) {
    java =
      sans.length === 0
        ? 'No subject alternative names present'
        : `No subject alternative names matching IP address ${isV6 ? fullIpv6(host) : host} found`;
  } else if (dnsNames.length > 0) {
    java = `No subject alternative DNS name matching ${host} found.`;
  } else {
    java = cnMatches ? null : `No name matching ${host} found`;
  }

  const from =
    dnsNames.length > 0
      ? `is from ${dnsNames.includes(cn) ? cn : dnsNames[0]}`
      : 'does not specify Subject Alternative Names';

  return [
    { client: 'curl', version: '8.24.0', text: curl },
    { client: 'Go', version: '1.26.4', text: `tls: failed to verify certificate: x509: ${go}` },
    {
      client: 'Node.js',
      version: '24.16.0',
      text: node === null ? null : `Hostname/IP does not match certificate's altnames: ${node}`,
    },
    { client: 'Java', version: '25', text: java === null ? null : `(certificate_unknown) ${java}` },
    {
      client: 'Chrome',
      version: '159',
      text:
        `NET::ERR_CERT_COMMON_NAME_INVALID\nThis server could not prove that it is ${host}; its security ` +
        `certificate ${from}. This may be caused by a misconfiguration or an attacker intercepting your connection.`,
    },
  ];
}

export interface HostMessages {
  /** Empty when there is nothing to show. */
  messages: ClientMessage[];
  /** `CURL_ACCEPTS_LINE` when it applies, else null. */
  curlLine: string | null;
}

/**
 * The whole decision for what was typed into the host field: nothing for an
 * empty or unusable host or a match through a DNS or IP entry, else the
 * messages.
 */
export function hostMessages(cert: ParsedCert, typed: string): HostMessages {
  const result = matchHostname(cert, typed);
  const byCn = result.usedCn === true;
  if (result.unusable || (result.matched && !byCn)) return { messages: [], curlLine: null };
  const cnMatches = byCn || matchHostname({ ...cert, sans: [] }, result.hostname).usedCn === true;
  const messages = clientMessages(cert, result.hostname, cnMatches);
  return { messages, curlLine: byCn && messages.length > 0 ? CURL_ACCEPTS_LINE : null };
}
