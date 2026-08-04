# tsdecode

Runtime type-safe decoding for TypeScript. `JSON.parse` returns `any` — tsdecode gives you actual type guarantees at runtime.

```bash
npm install @itecho/tsdecode
```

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
import { decodeString, decodeNumber, decodeBoolean, decodeNull, decodeUndefined, decodeDate } from "@itecho/tsdecode";

decodeString.decode("hello");  // { type: true, data: "hello" }
decodeString.decode(42);       // { type: false, error: "expected type 'string', got 'number'" }
decodeNumber.decode(42);       // { type: true, data: 42 }
decodeBoolean.decode(true);    // { type: true, data: true }
decodeDate.decode(new Date()); // { type: true, data: Date }
```

### Objects

```typescript
import { decodeObject, decodeString, decodeNumber } from "@itecho/tsdecode";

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
import { decodeArray, decodeTuple, decodeString, decodeNumber } from "@itecho/tsdecode";

const decoder = decodeArray(decodeString);
decoder.decode(["a", "b"]);  // { type: true, data: ["a", "b"] }
decoder.decode("not array"); // { type: false, error: "expected an array, got 'string'" }

const coord = decodeTuple(decodeNumber, decodeNumber);
coord.decode([1, 2]);    // { type: true, data: [1, 2] }
coord.decode([1, 2, 3]); // { type: false, error: "expected tuple of length 2, got length 3" }
```

### Optional and nullable

```typescript
import { decodeOptional, decodeNullable, decodeString } from "@itecho/tsdecode";

const opt = decodeOptional(decodeString); // Decoder<string | undefined>
const nul = decodeNullable(decodeString); // Decoder<string | null>
```

### Unions

```typescript
import { decodeUnion, decodeString, decodeNumber } from "@itecho/tsdecode";

const strOrNum = decodeUnion(decodeString, decodeNumber);
strOrNum.decode("hello"); // { type: true, data: "hello" }
strOrNum.decode(42);      // { type: true, data: 42 }
```

### Discriminated unions

```typescript
import { decodeDiscriminatedUnion, decodeObject, decodeString, decodeNumber, decodeConst } from "@itecho/tsdecode";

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
import { decodeEnum, decodeLiterals } from "@itecho/tsdecode";

enum Status { Active, Inactive }
const statusDecoder = decodeEnum<Status>(Status);

const direction = decodeLiterals("north", "south", "east", "west");
direction.decode("north"); // { type: true, data: "north" }
direction.decode("up");    // { type: false, error: "value 'up' is not one of the expected literals: north, south, east, west" }
```

### Intersections

```typescript
import { decodeIntersect, decodeObject, decodeString, decodeNumber } from "@itecho/tsdecode";

const withName = decodeObject({ name: decodeString });
const withAge = decodeObject({ age: decodeNumber });
const person = decodeIntersect(withName, withAge); // Decoder<{ name: string } & { age: number }>
```

### Dictionaries

```typescript
import { decodeDictionary, decodeString, decodeNumber } from "@itecho/tsdecode";

const scores = decodeDictionary(decodeString, decodeNumber);
scores.decode({ alice: 100, bob: 85 }); // { type: true, data: { alice: 100, bob: 85 } }
```

### Recursive types

```typescript
import { decodeRecursive, decodeObject, decodeString, decodeArray } from "@itecho/tsdecode";

type TreeNode = { label: string; children: TreeNode[] };

const treeDecoder = decodeRecursive<TreeNode>(
  (self) => decodeObject({ label: decodeString, children: decodeArray(self) }),
  () => ({ label: "", children: [] })
);
```

### Fallbacks

Every decoder provides a `fallback()` method that returns a sensible default value. Use `dataOrFallback` to decode with automatic fallback:

```typescript
import { dataOrFallback, decodeString } from "@itecho/tsdecode";

dataOrFallback(42, decodeString); // "" (falls back to empty string)
dataOrFallback("hi", decodeString); // "hi"
```

### Utilities

```typescript
import { decodeAny, decodeConst, decodeObjectLiteral } from "@itecho/tsdecode";

decodeAny.decode(anything);          // always succeeds
decodeConst("fixed").decode(anything); // always returns "fixed"
decodeObjectLiteral.decode({});       // validates it's a non-null object
```

## Real-world examples

### E-commerce order from an API

```json
{
  "id": "ord_8f2a",
  "status": "shipped",
  "customer": {
    "name": "Alice Chen",
    "email": "alice@example.com",
    "phone": null
  },
  "items": [
    {
      "sku": "WIDGET-01",
      "name": "Flux Capacitor",
      "quantity": 2,
      "price": 49.99
    },
    {
      "sku": "GADGET-07",
      "name": "Hoverboard Adapter",
      "quantity": 1,
      "price": 129.00
    }
  ],
  "shipping": {
    "type": "express",
    "trackingNumber": "1Z999AA10123456784",
    "estimatedDays": 2
  },
  "couponCode": "SAVE20",
  "notes": undefined
}
```

```typescript
import {
  decodeObject, decodeArray, decodeString, decodeNumber,
  decodeNullable, decodeOptional, decodeLiterals,
  decodeDiscriminatedUnion, decodeConst, Decoder,
} from "@itecho/tsdecode";

type OrderStatus = "pending" | "confirmed" | "shipped" | "delivered" | "cancelled";

type Customer = {
  name: string;
  email: string;
  phone: string | null;
};

type OrderItem = {
  sku: string;
  name: string;
  quantity: number;
  price: number;
};

type Shipping =
  | { type: "standard"; estimatedDays: number }
  | { type: "express"; trackingNumber: string; estimatedDays: number }
  | { type: "pickup"; location: string };

type Order = {
  id: string;
  status: OrderStatus;
  customer: Customer;
  items: OrderItem[];
  shipping: Shipping;
  couponCode: string | undefined;
  notes: string | undefined;
};

const customerDecoder: Decoder<Customer> = decodeObject({
  name: decodeString,
  email: decodeString,
  phone: decodeNullable(decodeString),
});

const orderItemDecoder: Decoder<OrderItem> = decodeObject({
  sku: decodeString,
  name: decodeString,
  quantity: decodeNumber,
  price: decodeNumber,
});

const shippingDecoder: Decoder<Shipping> = decodeDiscriminatedUnion<Shipping>({
  standard: decodeObject({ type: decodeConst("standard" as const), estimatedDays: decodeNumber }),
  express: decodeObject({ type: decodeConst("express" as const), trackingNumber: decodeString, estimatedDays: decodeNumber }),
  pickup: decodeObject({ type: decodeConst("pickup" as const), location: decodeString }),
});

const orderDecoder: Decoder<Order> = decodeObject({
  id: decodeString,
  status: decodeLiterals("pending", "confirmed", "shipped", "delivered", "cancelled"),
  customer: customerDecoder,
  items: decodeArray(orderItemDecoder),
  shipping: shippingDecoder,
  couponCode: decodeOptional(decodeString),
  notes: decodeOptional(decodeString),
});

// Usage
const raw = JSON.parse(apiResponse);
const result = orderDecoder.decode(raw);

if (result.type) {
  const order: Order = result.data;
  console.log(order.customer.name);  // "Alice Chen" — fully typed
  console.log(order.items[0].price); // 49.99 — guaranteed number
} else {
  console.error(result.error); // descriptive message about what went wrong
}
```

### Blog platform with recursive comments

```json
{
  "id": 42,
  "title": "Understanding TypeScript Decoders",
  "author": {
    "id": 1,
    "username": "alice",
    "role": "admin",
    "permissions": {
      "canPublish": true,
      "canModerate": true,
      "canDelete": false
    }
  },
  "content": "Runtime type safety matters because...",
  "tags": ["typescript", "validation", "runtime"],
  "metadata": {
    "wordCount": 1450,
    "readTimeMinutes": 7,
    "language": "en"
  },
  "comments": [
    {
      "id": 100,
      "author": "bob",
      "body": "Great article!",
      "replies": [
        {
          "id": 101,
          "author": "alice",
          "body": "Thanks!",
          "replies": []
        }
      ]
    },
    {
      "id": 102,
      "author": "carol",
      "body": "Could you cover enums next?",
      "replies": []
    }
  ],
  "status": "published",
  "publishedAt": "2024-06-15T10:30:00Z"
}
```

```typescript
import {
  decodeObject, decodeArray, decodeString, decodeNumber,
  decodeBoolean, decodeRecursive, decodeLiterals,
  decodeDictionary, decodeIntersect, Decoder,
} from "@itecho/tsdecode";

type UserRole = "admin" | "editor" | "viewer";

type Permissions = {
  canPublish: boolean;
  canModerate: boolean;
  canDelete: boolean;
};

type Author = {
  id: number;
  username: string;
  role: UserRole;
  permissions: Permissions;
};

type Comment = {
  id: number;
  author: string;
  body: string;
  replies: Comment[];
};

type Metadata = {
  wordCount: number;
  readTimeMinutes: number;
  language: string;
};

type BlogPost = {
  id: number;
  title: string;
  author: Author;
  content: string;
  tags: string[];
  metadata: Metadata;
  comments: Comment[];
  status: "draft" | "published" | "archived";
  publishedAt: string;
};

const permissionsDecoder: Decoder<Permissions> = decodeObject({
  canPublish: decodeBoolean,
  canModerate: decodeBoolean,
  canDelete: decodeBoolean,
});

const authorDecoder: Decoder<Author> = decodeObject({
  id: decodeNumber,
  username: decodeString,
  role: decodeLiterals("admin", "editor", "viewer"),
  permissions: permissionsDecoder,
});

const commentDecoder: Decoder<Comment> = decodeRecursive<Comment>(
  (self) => decodeObject({
    id: decodeNumber,
    author: decodeString,
    body: decodeString,
    replies: decodeArray(self),
  }),
  () => ({ id: 0, author: "", body: "", replies: [] }),
);

const metadataDecoder: Decoder<Metadata> = decodeObject({
  wordCount: decodeNumber,
  readTimeMinutes: decodeNumber,
  language: decodeString,
});

const blogPostDecoder: Decoder<BlogPost> = decodeObject({
  id: decodeNumber,
  title: decodeString,
  author: authorDecoder,
  content: decodeString,
  tags: decodeArray(decodeString),
  metadata: metadataDecoder,
  comments: decodeArray(commentDecoder),
  status: decodeLiterals("draft", "published", "archived"),
  publishedAt: decodeString,
});

// Usage
const raw = JSON.parse(apiResponse);
const result = blogPostDecoder.decode(raw);

if (result.type) {
  const post: BlogPost = result.data;
  console.log(post.author.permissions.canPublish); // true — guaranteed boolean
  console.log(post.comments[0].replies[0].author);  // "alice" — nested recursive type
  console.log(post.tags);                            // ["typescript", ...] — string[]
} else {
  console.error(result.error);
}
```

### Dashboard config with intersections and dictionaries

```json
{
  "id": "dash_01",
  "name": "Sales Overview",
  "createdBy": "alice",
  "updatedBy": "bob",
  "createdAt": "2024-01-10",
  "updatedAt": "2024-06-15",
  "widgets": {
    "revenue": {
      "type": "chart",
      "title": "Monthly Revenue",
      "chartType": "bar",
      "dataSource": "/api/revenue"
    },
    "users": {
      "type": "metric",
      "title": "Active Users",
      "value": 12450,
      "unit": "users"
    },
    "orders": {
      "type": "table",
      "title": "Recent Orders",
      "columns": ["id", "customer", "total", "status"],
      "pageSize": 25
    }
  },
  "layout": [
    ["revenue", 0, 0],
    ["users", 1, 0],
    ["orders", 0, 1]
  ],
  "refreshIntervalSeconds": 30
}
```

```typescript
import {
  decodeObject, decodeArray, decodeString, decodeNumber,
  decodeIntersect, decodeDictionary, decodeTuple,
  decodeDiscriminatedUnion, decodeConst, Decoder,
} from "@itecho/tsdecode";

// Shared audit fields mixed into other types via intersection
type Auditable = {
  createdBy: string;
  updatedBy: string;
  createdAt: string;
  updatedAt: string;
};

type ChartWidget = { type: "chart"; title: string; chartType: string; dataSource: string };
type MetricWidget = { type: "metric"; title: string; value: number; unit: string };
type TableWidget = { type: "table"; title: string; columns: string[]; pageSize: number };
type Widget = ChartWidget | MetricWidget | TableWidget;

type LayoutEntry = [string, number, number];

type DashboardBase = {
  id: string;
  name: string;
  widgets: Record<string, Widget>;
  layout: LayoutEntry[];
  refreshIntervalSeconds: number;
};

type Dashboard = DashboardBase & Auditable;

const auditableDecoder: Decoder<Auditable> = decodeObject({
  createdBy: decodeString,
  updatedBy: decodeString,
  createdAt: decodeString,
  updatedAt: decodeString,
});

const widgetDecoder: Decoder<Widget> = decodeDiscriminatedUnion<Widget>({
  chart: decodeObject({
    type: decodeConst("chart" as const),
    title: decodeString,
    chartType: decodeString,
    dataSource: decodeString,
  }),
  metric: decodeObject({
    type: decodeConst("metric" as const),
    title: decodeString,
    value: decodeNumber,
    unit: decodeString,
  }),
  table: decodeObject({
    type: decodeConst("table" as const),
    title: decodeString,
    columns: decodeArray(decodeString),
    pageSize: decodeNumber,
  }),
});

const layoutEntryDecoder: Decoder<LayoutEntry> = decodeTuple(
  decodeString, decodeNumber, decodeNumber,
);

const dashboardBaseDecoder: Decoder<DashboardBase> = decodeObject({
  id: decodeString,
  name: decodeString,
  widgets: decodeDictionary(decodeString, widgetDecoder),
  layout: decodeArray(layoutEntryDecoder),
  refreshIntervalSeconds: decodeNumber,
});

const dashboardDecoder: Decoder<Dashboard> = decodeIntersect(
  dashboardBaseDecoder,
  auditableDecoder,
);

// Usage
const raw = JSON.parse(configResponse);
const result = dashboardDecoder.decode(raw);

if (result.type) {
  const dash: Dashboard = result.data;
  console.log(dash.widgets["revenue"]);             // ChartWidget | MetricWidget | TableWidget
  console.log(dash.layout[0]);                       // [string, number, number]
  console.log(dash.createdBy);                       // "alice" — from Auditable intersection
  console.log(dash.refreshIntervalSeconds);          // 30 — guaranteed number
} else {
  console.error(result.error);
}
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

## Publishing

Releases are driven by git tags. Push a semver tag and GitHub Actions will build, test, and publish to npm automatically.

### Setup (one-time)

1. Create an npm access token at https://www.npmjs.com/settings/tokens — choose **Automation** type.
2. Add it as a repository secret named `NPM_TOKEN` in GitHub: **Settings > Secrets and variables > Actions > New repository secret**.

### Releasing a version

```bash
# 1. Bump the version in package.json
npm version 1.0.0 --no-git-tag-version

# 2. Commit the bump
git add package.json
git commit -m "v1.0.0"

# 3. Tag and push (triggers the publish workflow)
git tag v1.0.0
git push origin main --tags
```

The publish workflow will:
1. Validate the tag matches the version in `package.json` (fails if they differ)
2. Build and run tests
3. Publish to npm with provenance
