# tsdecode

Runtime type-safe decoding for TypeScript. `JSON.parse` returns `any` — tsdecode gives you actual type guarantees at runtime.

## Why

```typescript
// JSON.parse gives you `any` — no runtime safety
const user = JSON.parse(response.body); // any
user.name.toUpperCase(); // could explode at runtime

// tsdecode validates the shape at runtime
const result = userDecoder.decode(JSON.parse(response.body));
if (result.type) {
  result.data.name.toUpperCase(); // guaranteed to be a string
}
```

TypeScript's type system only exists at compile time. When data crosses a trust boundary (API responses, database rows, user input, localStorage), you need runtime validation. tsdecode provides composable decoders that validate unknown data and return typed results.

## Usage

### Decode result

Every decoder returns a `DecodeResult<T>`:

```typescript
type DecodeResult<T> =
  | { type: true; data: T }    // success
  | { type: false; error: string }; // failure with reason
```

### Primitive decoders

```typescript
import { decodeString, decodeNumber, decodeBoolean, decodeNull, decodeUndefined, decodeDate } from "tsdecode";

decodeString.decode("hello");  // { type: true, data: "hello" }
decodeString.decode(42);       // { type: false, error: "expected type 'string', got 'number'" }
decodeNumber.decode(42);       // { type: true, data: 42 }
decodeBoolean.decode(true);    // { type: true, data: true }
decodeDate.decode(new Date()); // { type: true, data: Date }
```

### Objects

```typescript
import { decodeObject, decodeString, decodeNumber } from "tsdecode";

type User = { name: string; age: number };

const userDecoder = decodeObject<User>({
  name: decodeString,
  age: decodeNumber,
});

userDecoder.decode({ name: "Alice", age: 30 });
// { type: true, data: { name: "Alice", age: 30 } }

// Also handles JSON strings directly
userDecoder.decode('{"name": "Alice", "age": 30}');
// { type: true, data: { name: "Alice", age: 30 } }
```

### Arrays and tuples

```typescript
import { decodeArray, decodeTuple, decodeString, decodeNumber } from "tsdecode";

const decoder = decodeArray(decodeString);
decoder.decode(["a", "b"]);  // { type: true, data: ["a", "b"] }
decoder.decode("not array"); // { type: false, error: "expected an array, got 'string'" }

const coord = decodeTuple(decodeNumber, decodeNumber);
coord.decode([1, 2]);    // { type: true, data: [1, 2] }
coord.decode([1, 2, 3]); // { type: false, error: "expected tuple of length 2, got length 3" }
```

### Optional and nullable

```typescript
import { decodeOptional, decodeNullable, decodeString } from "tsdecode";

const opt = decodeOptional(decodeString); // Decoder<string | undefined>
const nul = decodeNullable(decodeString); // Decoder<string | null>
```

### Unions

```typescript
import { decodeUnion, decodeString, decodeNumber } from "tsdecode";

const strOrNum = decodeUnion(decodeString, decodeNumber);
strOrNum.decode("hello"); // { type: true, data: "hello" }
strOrNum.decode(42);      // { type: true, data: 42 }
```

### Discriminated unions

```typescript
import { decodeDiscriminatedUnion, decodeObject, decodeString, decodeNumber, decodeConst } from "tsdecode";

type Shape =
  | { type: "circle"; radius: number }
  | { type: "rect"; width: number; height: number };

const shapeDecoder = decodeDiscriminatedUnion<Shape>({
  circle: decodeObject({ type: decodeConst("circle" as const), radius: decodeNumber }),
  rect: decodeObject({ type: decodeConst("rect" as const), width: decodeNumber, height: decodeNumber }),
});
```

### Enums and literals

```typescript
import { decodeEnum, decodeLiterals } from "tsdecode";

enum Status { Active, Inactive }
const statusDecoder = decodeEnum<Status>(Status);

const direction = decodeLiterals("north", "south", "east", "west");
direction.decode("north"); // { type: true, data: "north" }
direction.decode("up");    // { type: false, error: "value 'up' is not one of the expected literals: north, south, east, west" }
```

### Intersections

```typescript
import { decodeIntersect, decodeObject, decodeString, decodeNumber } from "tsdecode";

const withName = decodeObject({ name: decodeString });
const withAge = decodeObject({ age: decodeNumber });
const person = decodeIntersect(withName, withAge); // Decoder<{ name: string } & { age: number }>
```

### Dictionaries

```typescript
import { decodeDictionary, decodeString, decodeNumber } from "tsdecode";

const scores = decodeDictionary(decodeString, decodeNumber);
scores.decode({ alice: 100, bob: 85 }); // { type: true, data: { alice: 100, bob: 85 } }
```

### Recursive types

```typescript
import { decodeRecursive, decodeObject, decodeString, decodeArray } from "tsdecode";

type TreeNode = { label: string; children: TreeNode[] };

const treeDecoder = decodeRecursive<TreeNode>(
  (self) => decodeObject({ label: decodeString, children: decodeArray(self) }),
  () => ({ label: "", children: [] })
);
```

### Fallbacks

Every decoder provides a `fallback()` method that returns a sensible default value. Use `dataOrFallback` to decode with automatic fallback:

```typescript
import { dataOrFallback, decodeString } from "tsdecode";

dataOrFallback(42, decodeString); // "" (falls back to empty string)
dataOrFallback("hi", decodeString); // "hi"
```

### Utilities

```typescript
import { decodeAny, decodeConst, decodeObjectLiteral } from "tsdecode";

decodeAny.decode(anything);          // always succeeds
decodeConst("fixed").decode(anything); // always returns "fixed"
decodeObjectLiteral.decode({});       // validates it's a non-null object
```

## API reference

| Decoder | Input | Fallback |
|---|---|---|
| `decodeString` | `string` | `""` |
| `decodeNumber` | `number` | `0` |
| `decodeBoolean` | `boolean` | `false` |
| `decodeNull` | `null` | `null` |
| `decodeUndefined` | `undefined` | `undefined` |
| `decodeDate` | `Date` | `new Date()` |
| `decodeAny` | anything | `null` |
| `decodeArray(d)` | `T[]` | `[]` |
| `decodeTuple(...ds)` | fixed-length array | each element's fallback |
| `decodeObject(def)` | object or JSON string | each field's fallback |
| `decodeObjectLiteral` | non-null object | `{}` |
| `decodeDictionary(k, v)` | `Record<K, V>` | `{}` |
| `decodeUnion(...ds)` | first match | first decoder's fallback |
| `decodeUnionGuard(...ds)` | first guard match | `null!` |
| `decodeDiscriminatedUnion(ds)` | by `type` field | first decoder's fallback |
| `decodeIntersect(...ds)` | all must match | merged fallbacks |
| `decodeOptional(d)` | `T \| undefined` | first decoder's fallback |
| `decodeNullable(d)` | `T \| null` | first decoder's fallback |
| `decodeEnum(e)` | enum member | first enum value |
| `decodeLiterals(...vs)` | exact string match | first literal |
| `decodeConst(v)` | anything (ignored) | the constant |
| `decodeRecursive(fn, fb)` | recursive structure | provided fallback |
