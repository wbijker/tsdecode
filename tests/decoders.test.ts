import {describe, it, expect} from "vitest";
import {decodeString} from "../src/decodeString";
import {decodeNumber} from "../src/decodeNumber";
import {decodeBoolean} from "../src/decodeBoolean";
import {decodeNull} from "../src/decodeNull";
import {decodeUndefined} from "../src/decodeUndefined";
import {decodeDate} from "../src/decodeDate";
import {decodeAny} from "../src/decodeAny";
import {decodeArray} from "../src/decodeArray";
import {decodeTuple} from "../src/decodeTuple";
import {decodeObject} from "../src/decodeObject";
import {decodeObjectLiteral} from "../src/decodeObjectLiteral";
import {decodeDictionary} from "../src/decodeDictionary";
import {decodeUnion} from "../src/decodeUnion";
import {decodeUnionGuard} from "../src/decodeUnionGuard";
import {decodeIntersect} from "../src/decodeIntersect";
import {decodeOptional} from "../src/decodeOptional";
import {decodeNullable} from "../src/decodeNullable";
import {decodeEnum} from "../src/decodeEnum";
import {decodeDiscriminatedUnion} from "../src/decodeDiscriminatedUnion";
import {decodeLiterals} from "../src/decodeLiterals";
import {decodeConst} from "../src/decodeConst";
import {decodeRecursive} from "../src/decodeRecursive";

// -- Primitives --

describe("decodeString", () => {
    it("decodes strings", () => {
        expect(decodeString.decode("hello")).toEqual({type: true, data: "hello"});
    });

    it("rejects non-strings", () => {
        const r = decodeString.decode(42);
        expect(r.type).toBe(false);
        if (!r.type) expect(r.error).toContain("string");
    });

    it("fallback returns empty string", () => {
        expect(decodeString.fallback()).toBe("");
    });
});

describe("decodeNumber", () => {
    it("decodes numbers", () => {
        expect(decodeNumber.decode(42)).toEqual({type: true, data: 42});
    });

    it("decodes zero", () => {
        expect(decodeNumber.decode(0)).toEqual({type: true, data: 0});
    });

    it("rejects strings", () => {
        const r = decodeNumber.decode("42");
        expect(r.type).toBe(false);
        if (!r.type) expect(r.error).toContain("number");
    });

    it("fallback returns 0", () => {
        expect(decodeNumber.fallback()).toBe(0);
    });
});

describe("decodeBoolean", () => {
    it("decodes true", () => {
        expect(decodeBoolean.decode(true)).toEqual({type: true, data: true});
    });

    it("decodes false", () => {
        expect(decodeBoolean.decode(false)).toEqual({type: true, data: false});
    });

    it("rejects numbers", () => {
        const r = decodeBoolean.decode(1);
        expect(r.type).toBe(false);
    });

    it("fallback returns false", () => {
        expect(decodeBoolean.fallback()).toBe(false);
    });
});

describe("decodeNull", () => {
    it("decodes null", () => {
        expect(decodeNull.decode(null)).toEqual({type: true, data: null});
    });

    it("rejects undefined", () => {
        expect(decodeNull.decode(undefined).type).toBe(false);
    });

    it("fallback returns null", () => {
        expect(decodeNull.fallback()).toBe(null);
    });
});

describe("decodeUndefined", () => {
    it("decodes undefined", () => {
        expect(decodeUndefined.decode(undefined)).toEqual({type: true, data: undefined});
    });

    it("rejects null", () => {
        expect(decodeUndefined.decode(null).type).toBe(false);
    });

    it("fallback returns undefined", () => {
        expect(decodeUndefined.fallback()).toBe(undefined);
    });
});

describe("decodeDate", () => {
    it("decodes Date instances", () => {
        const d = new Date("2024-01-01");
        expect(decodeDate.decode(d)).toEqual({type: true, data: d});
    });

    it("rejects strings", () => {
        expect(decodeDate.decode("2024-01-01").type).toBe(false);
    });

    it("fallback returns a Date", () => {
        expect(decodeDate.fallback()).toBeInstanceOf(Date);
    });
});

describe("decodeAny", () => {
    it("accepts anything", () => {
        expect(decodeAny.decode("x")).toEqual({type: true, data: "x"});
        expect(decodeAny.decode(42)).toEqual({type: true, data: 42});
        expect(decodeAny.decode(null)).toEqual({type: true, data: null});
    });

    it("fallback returns null", () => {
        expect(decodeAny.fallback()).toBe(null);
    });
});

// -- Collections --

describe("decodeArray", () => {
    it("decodes array of strings", () => {
        const d = decodeArray(decodeString);
        expect(d.decode(["a", "b"])).toEqual({type: true, data: ["a", "b"]});
    });

    it("decodes empty array", () => {
        const d = decodeArray(decodeNumber);
        expect(d.decode([])).toEqual({type: true, data: []});
    });

    it("rejects non-array", () => {
        const d = decodeArray(decodeString);
        const r = d.decode("not array");
        expect(r.type).toBe(false);
        if (!r.type) expect(r.error).toContain("expected an array");
    });

    it("rejects array with wrong item type", () => {
        const d = decodeArray(decodeString);
        const r = d.decode(["a", 42]);
        expect(r.type).toBe(false);
        if (!r.type) expect(r.error).toContain("failed to decode array item");
    });

    it("accepts DecodeObject shorthand", () => {
        const d = decodeArray({name: decodeString});
        expect(d.decode([{name: "Alice"}])).toEqual({type: true, data: [{name: "Alice"}]});
    });

    it("fallback returns empty array", () => {
        expect(decodeArray(decodeString).fallback()).toEqual([]);
    });
});

describe("decodeTuple", () => {
    it("decodes matching tuple", () => {
        const d = decodeTuple(decodeString, decodeNumber);
        expect(d.decode(["a", 1])).toEqual({type: true, data: [{type: true, data: "a"}, {type: true, data: 1}]});
    });

    it("rejects non-array", () => {
        const d = decodeTuple(decodeString);
        const r = d.decode("nope");
        expect(r.type).toBe(false);
        if (!r.type) expect(r.error).toContain("expected an array for tuple");
    });

    it("rejects wrong length", () => {
        const d = decodeTuple(decodeString, decodeNumber);
        const r = d.decode(["a"]);
        expect(r.type).toBe(false);
        if (!r.type) expect(r.error).toContain("expected tuple of length 2");
    });

    it("fallback returns tuple of fallbacks", () => {
        const d = decodeTuple(decodeString, decodeNumber);
        expect(d.fallback()).toEqual(["", 0]);
    });
});

describe("decodeObject", () => {
    it("decodes object", () => {
        const d = decodeObject({name: decodeString, age: decodeNumber});
        const r = d.decode({name: "Alice", age: 30});
        expect(r).toEqual({type: true, data: {name: "Alice", age: 30}});
    });

    it("decodes JSON string", () => {
        const d = decodeObject({x: decodeNumber});
        const r = d.decode('{"x": 5}');
        expect(r).toEqual({type: true, data: {x: 5}});
    });

    it("uses field fallbacks for missing keys", () => {
        const d = decodeObject({name: decodeString, age: decodeNumber});
        const r = d.decode({name: "Alice"});
        expect(r.type).toBe(true);
        if (r.type) expect(r.data.age).toBe(0);
    });

    it("rejects non-object", () => {
        const d = decodeObject({x: decodeNumber});
        const r = d.decode(42);
        expect(r.type).toBe(false);
        if (!r.type) expect(r.error).toContain("expected an object or JSON string");
    });

    it("fallback returns object of fallbacks", () => {
        const d = decodeObject({name: decodeString, count: decodeNumber});
        expect(d.fallback()).toEqual({name: "", count: 0});
    });
});

describe("decodeObjectLiteral", () => {
    it("decodes any non-null object", () => {
        expect(decodeObjectLiteral.decode({a: 1})).toEqual({type: true, data: {a: 1}});
    });

    it("rejects null", () => {
        const r = decodeObjectLiteral.decode(null);
        expect(r.type).toBe(false);
        if (!r.type) expect(r.error).toContain("null");
    });

    it("rejects primitives", () => {
        const r = decodeObjectLiteral.decode("str");
        expect(r.type).toBe(false);
    });

    it("fallback returns empty object", () => {
        expect(decodeObjectLiteral.fallback()).toEqual({});
    });
});

describe("decodeDictionary", () => {
    it("decodes record", () => {
        const d = decodeDictionary(decodeString, decodeNumber);
        const r = d.decode({a: 1, b: 2});
        expect(r).toEqual({type: true, data: {a: 1, b: 2}});
    });

    it("rejects non-object", () => {
        const d = decodeDictionary(decodeString, decodeNumber);
        const r = d.decode("nope");
        expect(r.type).toBe(false);
        if (!r.type) expect(r.error).toContain("expected an object");
    });

    it("fallback returns empty object", () => {
        expect(decodeDictionary(decodeString, decodeNumber).fallback()).toEqual({});
    });
});

// -- Combinators --

describe("decodeUnion", () => {
    it("matches first decoder", () => {
        const d = decodeUnion(decodeString, decodeNumber);
        expect(d.decode("hi")).toEqual({type: true, data: "hi"});
    });

    it("matches second decoder", () => {
        const d = decodeUnion(decodeString, decodeNumber);
        expect(d.decode(42)).toEqual({type: true, data: 42});
    });

    it("fails when nothing matches", () => {
        const d = decodeUnion(decodeString, decodeNumber);
        const r = d.decode(true);
        expect(r.type).toBe(false);
        if (!r.type) expect(r.error).toContain("union decoders");
    });

    it("fallback uses first decoder", () => {
        const d = decodeUnion(decodeString, decodeNumber);
        expect(d.fallback()).toBe("");
    });
});

describe("decodeUnionGuard", () => {
    it("matches by guard", () => {
        const d = decodeUnionGuard(
            {decoder: decodeString, guard: (x: any): x is string => typeof x === "string"},
            {decoder: decodeNumber, guard: (x: any): x is number => typeof x === "number"},
        );
        expect(d.decode("hi")).toEqual({type: true, data: "hi"});
        expect(d.decode(42)).toEqual({type: true, data: 42});
    });

    it("fails when no guard matches", () => {
        const d = decodeUnionGuard(
            {decoder: decodeString, guard: (x: any): x is string => typeof x === "string"},
        );
        const r = d.decode(42);
        expect(r.type).toBe(false);
        if (!r.type) expect(r.error).toContain("union guard conditions");
    });
});

describe("decodeIntersect", () => {
    it("combines decoders", () => {
        const a = decodeObject({name: decodeString});
        const b = decodeObject({age: decodeNumber});
        const d = decodeIntersect(a, b);
        const r = d.decode({name: "Alice", age: 30});
        expect(r.type).toBe(true);
        if (r.type) {
            expect(r.data).toEqual({name: "Alice", age: 30});
        }
    });

    it("fails when inner decoder fails", () => {
        const a = decodeObject({x: decodeNumber});
        const d = decodeIntersect(a);
        const r = d.decode(42);
        expect(r.type).toBe(false);
        if (!r.type) expect(r.error).toContain("intersection decoder failed");
    });

    it("fallback merges all fallbacks", () => {
        const a = decodeObject({name: decodeString});
        const b = decodeObject({age: decodeNumber});
        const d = decodeIntersect(a, b);
        expect(d.fallback()).toEqual({name: "", age: 0});
    });
});

describe("decodeOptional", () => {
    it("decodes value", () => {
        const d = decodeOptional(decodeString);
        expect(d.decode("hi")).toEqual({type: true, data: "hi"});
    });

    it("decodes undefined", () => {
        const d = decodeOptional(decodeString);
        expect(d.decode(undefined)).toEqual({type: true, data: undefined});
    });

    it("fails on wrong type", () => {
        const d = decodeOptional(decodeString);
        expect(d.decode(42).type).toBe(false);
    });
});

describe("decodeNullable", () => {
    it("decodes value", () => {
        const d = decodeNullable(decodeString);
        expect(d.decode("hi")).toEqual({type: true, data: "hi"});
    });

    it("decodes null", () => {
        const d = decodeNullable(decodeString);
        expect(d.decode(null)).toEqual({type: true, data: null});
    });

    it("fails on wrong type", () => {
        const d = decodeNullable(decodeString);
        expect(d.decode(42).type).toBe(false);
    });
});

// -- Specialized --

describe("decodeEnum", () => {
    enum Color { Red, Green, Blue }

    it("decodes by ordinal", () => {
        const d = decodeEnum<Color>(Color);
        expect(d.decode(0)).toEqual({type: true, data: 0});
    });

    it("decodes by name", () => {
        const d = decodeEnum<Color>(Color);
        expect(d.decode("Red")).toEqual({type: true, data: 0});
    });

    it("rejects invalid value", () => {
        const d = decodeEnum<Color>(Color);
        const r = d.decode("Purple");
        expect(r.type).toBe(false);
        if (!r.type) expect(r.error).toContain("not a valid enum member");
    });

    it("fallback returns first numeric value", () => {
        const d = decodeEnum<Color>(Color);
        expect(typeof d.fallback()).toBe("number");
    });

    enum StringEnum { A = "a", B = "b" }

    it("decodes string enum", () => {
        const d = decodeEnum<StringEnum>(StringEnum);
        expect(d.decode("A")).toEqual({type: true, data: "A"});
    });

    it("string enum fallback returns first value", () => {
        const d = decodeEnum<StringEnum>(StringEnum);
        expect(d.fallback()).toBeDefined();
    });
});

describe("decodeDiscriminatedUnion", () => {
    type Shape =
        | {type: "circle"; radius: number}
        | {type: "rect"; width: number};

    const shapeDecoder = decodeDiscriminatedUnion<Shape>({
        circle: decodeObject({type: decodeConst("circle" as const), radius: decodeNumber}),
        rect: decodeObject({type: decodeConst("rect" as const), width: decodeNumber}),
    });

    it("decodes by discriminator", () => {
        const r = shapeDecoder.decode({type: "circle", radius: 5});
        expect(r.type).toBe(true);
        if (r.type) expect(r.data).toEqual({type: "circle", radius: 5});
    });

    it("rejects non-object", () => {
        const r = shapeDecoder.decode("nope");
        expect(r.type).toBe(false);
        if (!r.type) expect(r.error).toContain("expected an object for discriminated union");
    });

    it("rejects unknown discriminator", () => {
        const r = shapeDecoder.decode({type: "triangle"});
        expect(r.type).toBe(false);
        if (!r.type) expect(r.error).toContain("no decoder found for discriminator type");
    });

    it("fallback uses first decoder", () => {
        const fb = shapeDecoder.fallback();
        expect(fb).toBeDefined();
    });
});

describe("decodeLiterals", () => {
    it("decodes matching literal", () => {
        const d = decodeLiterals("a", "b", "c");
        expect(d.decode("b")).toEqual({type: true, data: "b"});
    });

    it("rejects non-matching value", () => {
        const d = decodeLiterals("a", "b");
        const r = d.decode("z");
        expect(r.type).toBe(false);
        if (!r.type) expect(r.error).toContain("not one of the expected literals");
    });

    it("fallback returns first literal", () => {
        expect(decodeLiterals("x", "y").fallback()).toBe("x");
    });
});

describe("decodeConst", () => {
    it("always returns the constant", () => {
        const d = decodeConst(99);
        expect(d.decode("anything")).toEqual({type: true, data: 99});
        expect(d.decode(null)).toEqual({type: true, data: 99});
    });

    it("fallback returns the constant", () => {
        expect(decodeConst("fixed").fallback()).toBe("fixed");
    });
});

describe("decodeRecursive", () => {
    type Tree = {label: string; children: Tree[]};

    const treeDecoder = decodeRecursive<Tree>(
        (self) => decodeObject({label: decodeString, children: decodeArray(self)}),
        () => ({label: "", children: []}),
    );

    it("decodes recursive structure", () => {
        const tree = {label: "root", children: [{label: "child", children: []}]};
        const r = treeDecoder.decode(tree);
        expect(r.type).toBe(true);
        if (r.type) expect(r.data).toEqual(tree);
    });

    it("decodes leaf node", () => {
        const r = treeDecoder.decode({label: "leaf", children: []});
        expect(r.type).toBe(true);
    });

    it("fallback returns provided default", () => {
        expect(treeDecoder.fallback()).toEqual({label: "", children: []});
    });
});
