import { describe, expect, it } from 'vitest';
import { linkNote } from './hash';
import { examples } from './examples';

const PASSWORD = 'This link will contain the password in the address.';

describe('linkNote: what a copied link would carry', () => {
  it.each([
    'https://admin:hunter2@example.com/',
    'postgres://app:p%40ss@db.internal:5432/orders',
    'redis://:hunter2@cache.internal:6379/0',
    '//admin:hunter2@example.com/',
    'admin:hunter2@example.com/path',
    'see https://admin:hunter2@example.com/ for more',
    'https%3A%2F%2Fadmin%3Ahunter2%40example.com%2F',
    'https%253A%252F%252Fadmin%253Ahunter2%2540example.com%252F',
    'https://example.com/login?next=https%3A%2F%2Fadmin%3Ahunter2%40example.com%2F',
  ])('names the password in %s', (input) => {
    expect(linkNote(input)).toBe(PASSWORD);
  });

  it.each([
    ['https://example.com/?token=abc', 'token'],
    ['?access_token=abc&x=1', 'access_token'],
    ['https://example.com/cb#id_token=abc', 'id_token'],
    ['password=hunter2&user=ada', 'password'],
    ['https://example.com/?API-Key=abc', 'API-Key'],
    ['https://example.com/?client_secret=abc', 'client_secret'],
    ['https://b.s3.amazonaws.com/k?X-Amz-Date=1&X-Amz-Signature=abc', 'X-Amz-Signature'],
    ['https://acct.blob.core.windows.net/c?sv=2024&sig=abc', 'sig'],
    ['https://example.com/cb?code=4%2F0AfJohXmAbCdEf0123&state=x', 'code'],
    ['https://maps.example.com/js?key=AIzaSyA0123456789abcdef', 'key'],
    ['https://example.com/?user[password]=abc', 'user[password]'],
    ['https://example.com/?user%5Bpassword%5D=abc', 'user[password]'],
    ['https%3A%2F%2Fexample.com%2F%3Ftoken%3Dabc', 'token'],
    ['https://example.com/?next=https%3A%2F%2Fapp.example.com%2F%3Ftoken%3Dabc', 'token'],
  ])('names the parameter in %s', (input, name) => {
    expect(linkNote(input)).toBe(`This link will contain the value of “${name}”.`);
  });

  it('names two parameters, and counts the rest', () => {
    expect(linkNote('?token=a&sig=b')).toBe('This link will contain the values of “token” and “sig”.');
    expect(linkNote('?token=a&sig=b&pwd=c&token=d')).toBe(
      'This link will contain the values of “token”, “sig” and 1 more.',
    );
  });

  it('names the password and a parameter together', () => {
    expect(linkNote('https://a:b@example.com/?token=c')).toBe(
      'This link will contain the password in the address and the value of “token”.',
    );
  });

  it('knows a token by its shape when no name gives it away', () => {
    // Put together here, so that no scanner takes the test for a real token.
    const shaped = ['ghp', 'A'.repeat(36)].join('_');
    expect(linkNote(`https://${shaped}@github.com/a/b.git`)).toBe(
      'This link will contain text that looks like a key or token.',
    );
  });

  it.each([
    '',
    'https://example.com/',
    'https://example.com:8080/a@b',
    'https://ada@example.com/',
    'mailto:ada@example.com',
    'sip:ada@example.com',
    'https://example.com/?token=&password=',
    'https://example.com/?next_page_token=abc&max_tokens=100',
    'https://example.com/?country_code=DE&code=US&key=name',
    'https://example.com/?author=ada&design=1&monkey=1&compass=n',
    'https://example.com/100%/?a=1',
    'name=Ada+Lovelace&note=100%25',
  ])('has nothing to say about %j', (input) => {
    expect(linkNote(input)).toBe('');
  });

  it('speaks for the bundled examples', () => {
    const notes = Object.fromEntries(examples.map((ex) => [ex.id, linkNote(ex.input)]));
    expect(notes).toEqual({
      webhook: 'This link will contain the value of “token”.',
      utm: '',
      double: '',
      'redirect-uri': '',
      idn: '',
      'form-body': '',
    });
  });
});
