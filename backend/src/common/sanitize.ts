import { Transform } from 'class-transformer';

const HTML_TAG_REGEX = /<[^>]*>/g;

function sanitizeString(value: string): string {
  return value.replace(HTML_TAG_REGEX, '').trim();
}

export function sanitize() {
  return Transform(({ value }) =>
    typeof value === 'string' ? sanitizeString(value) : value,
  );
}
