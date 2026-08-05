# CLAUDE.md

## Project overview

tsdecode is a composable runtime type decoder library for TypeScript. It replaces unchecked `JSON.parse` with decoders that validate data shapes at runtime and return typed results.

## Architecture

Source lives in `src/`, tests in `tests/` (vitest), and `tsc` emits to `dist/` (gitignored). The published package contains `dist/` and `src/` — see the `files` field in package.json. `src/` ships because `declarationMap`/`sourceMap` emit maps pointing at `../src/*.ts`; without it every map in the package is a dead end and consumers lose go-to-definition. Keep the two in sync — dropping `src` from `files` means also turning those tsconfig options off.

- `npm run build` — `tsc`, emits JS + `.d.ts` to `dist/`
- `npm test` — `vitest run`

## Releasing

Published to npm as `@itecho/tsdecode`. Pushing a `v*` tag triggers `.github/workflows/publish.yml`, which validates that the tag matches the package.json version, builds, tests, and publishes.

```bash
npm version patch          # or minor/major
git push origin main --follow-tags
```

Authentication is OIDC trusted publishing — there is no `NPM_TOKEN` secret and no stored npm credential. The workflow's `id-token: write` permission and the trusted-publisher config on npmjs.com (repo `wbijker/tsdecode`, workflow file `publish.yml`) are what make `npm publish` work; changing the workflow's *filename* breaks the trust match. Trusted publishing needs npm 11.5.1+, hence the `npm install -g npm@latest` step ahead of Node 22's bundled npm 10.x.

### Core types (src/decode.ts)

- `DecodeResult<T>` — discriminated union: `{ type: true, data: T }` | `{ type: false, error: string }`
- `Decoder<T>` — interface with `decode(obj: any): DecodeResult<T>` and `fallback(): T`
- `DecodeObject<T>` — maps object keys to their decoders: `{ [K in keyof T]-?: Decoder<T[K]> }`
- Helper functions: `resolve()`, `fallback()`, `buildDecoder()`, `dataOrFallback()`, `isDecoder()`

### Decoder files

Each decoder is a single file in `src/` named `decode{Type}.ts`. Every decoder implements the `Decoder<T>` interface.

**Primitives:** decodeString, decodeNumber, decodeBoolean, decodeNull, decodeUndefined, decodeDate, decodeAny
**Collections:** decodeArray, decodeTuple, decodeDictionary, decodeObject, decodeObjectLiteral
**Combinators:** decodeUnion, decodeUnionGuard, decodeIntersect, decodeOptional, decodeNullable
**Specialized:** decodeEnum, decodeDiscriminatedUnion, decodeRecursive, decodeLiterals, decodeConst

## Conventions

- Every decoder's `fallback(error)` call must include a descriptive message explaining why decoding failed (never use empty strings).
- Decoders that wrap inner decoders should propagate the inner error message (e.g., `failed to decode array item: ${ret.error}`).
- Primitive decoders use `buildDecoder()` from decode.ts for simple typeof checks.
- `decodeObject` accepts both objects and JSON strings as input.
- No external dependencies.
