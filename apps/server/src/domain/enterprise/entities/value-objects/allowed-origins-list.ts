import { WatchedList } from '@/core/entities/watched-list';

export class InvalidAllowedOriginsError extends Error {
  constructor() {
    super('As origens permitidas devem conter no mÃ¡ximo 20 origens HTTP(S) Ãºnicas.');
  }
}

export function normalizeAllowedOrigins(origins: string[]): string[] {
  const normalized = origins.map((origin) => {
    let url: URL;

    try {
      url = new URL(origin);
    } catch {
      throw new InvalidAllowedOriginsError();
    }

    if (!['http:', 'https:'].includes(url.protocol)) {
      throw new InvalidAllowedOriginsError();
    }

    return url.origin;
  });

  const unique = [...new Set(normalized)];

  if (unique.length > 20) {
    throw new InvalidAllowedOriginsError();
  }

  return unique;
}

export class AllowedOriginsList extends WatchedList<string> {
  private constructor(origins: string[]) {
    super(normalizeAllowedOrigins(origins));
  }

  compareItems(a: string, b: string): boolean {
    return a === b;
  }

  static create(origins: string[] = []) {
    return new AllowedOriginsList(origins);
  }

}
