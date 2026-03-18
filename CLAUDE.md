# CLAUDE.md

## Project overview

tsdecode is a composable runtime type decoder library for TypeScript. It replaces unchecked `JSON.parse` with decoders that validate data shapes at runtime and return typed results.

## Architecture

All source lives in `src/`. There is no build system, package.json, or tsconfig — this is a pure TypeScript source library.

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
