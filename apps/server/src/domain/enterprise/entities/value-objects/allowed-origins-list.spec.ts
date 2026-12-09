import {
  AllowedOriginsList,
  InvalidAllowedOriginsError,
} from './allowed-origins-list';

describe('AllowedOriginsList', () => {
  it('normalizes URLs and removes duplicates', () => {
    const origins = AllowedOriginsList.create([
      'https://app.example.com/path',
      'https://app.example.com',
      'http://localhost:3000/chat',
    ]);

    expect(origins.getItems()).toEqual([
      'https://app.example.com',
      'http://localhost:3000',
    ]);
  });

  it('rejects origins that are not HTTP(S) URLs', () => {
    expect(() => AllowedOriginsList.create(['ftp://app.example.com'])).toThrow(
      InvalidAllowedOriginsError,
    );
  });

  it('rejects more than twenty unique origins', () => {
    const origins = Array.from(
      { length: 21 },
      (_, index) => `https://app-${index}.example.com`,
    );

    expect(() => AllowedOriginsList.create(origins)).toThrow(
      InvalidAllowedOriginsError,
    );
  });
});
