import {describe, it, expect} from "vitest";
import {
    resolve, fallback, buildDecoder, isDecoder, dataOrFallback,
    isString, isNumber, isBoolean, keyExists
} from "../src/decode";

describe("resolve", () => {
    it("returns success result", () => {
        const r = resolve(42);
        expect(r).toEqual({type: true, data: 42});
    });
});

describe("fallback", () => {
    it("returns failure result with error message", () => {
        const r = fallback("something broke");
        expect(r).toEqual({type: false, error: "something broke"});
    });
});

describe("buildDecoder", () => {
    it("decodes matching typeof", () => {
        const d = buildDecoder("");
        expect(d.decode("hello")).toEqual({type: true, data: "hello"});
    });

    it("fails on mismatched typeof with descriptive error", () => {
        const d = buildDecoder("");
        const r = d.decode(42);
        expect(r.type).toBe(false);
        if (!r.type) expect(r.error).toContain("expected type 'string'");
    });

    it("fallback returns the default", () => {
        const d = buildDecoder(0);
        expect(d.fallback()).toBe(0);
    });
});

describe("isDecoder", () => {
    it("returns true for valid decoder", () => {
        expect(isDecoder(buildDecoder(""))).toBe(true);
    });

    it("returns false for non-decoder", () => {
        expect(isDecoder({})).toBeFalsy();
        expect(isDecoder(null)).toBeFalsy();
        expect(isDecoder("hi")).toBeFalsy();
    });
});

describe("dataOrFallback", () => {
    it("returns decoded data on success", () => {
        const d = buildDecoder("");
        expect(dataOrFallback("hello", d)).toBe("hello");
    });

    it("returns fallback on failure", () => {
        const d = buildDecoder("");
        expect(dataOrFallback(42, d)).toBe("");
    });
});

describe("type guards", () => {
    it("isString", () => {
        expect(isString("a")).toBe(true);
        expect(isString(1)).toBe(false);
    });

    it("isNumber", () => {
        expect(isNumber(1)).toBe(true);
        expect(isNumber("1")).toBe(false);
    });

    it("isBoolean", () => {
        expect(isBoolean(true)).toBe(true);
        expect(isBoolean(0)).toBe(false);
    });
});

describe("keyExists", () => {
    it("returns true when all keys present", () => {
        const check = keyExists<{a: number; b: string}>("a", "b");
        expect(check({a: 1, b: "x"})).toBe(true);
    });

    it("returns false when key missing", () => {
        const check = keyExists<{a: number; b: string}>("a", "b");
        expect(check({a: 1})).toBe(false);
    });

    it("returns false for non-objects", () => {
        const check = keyExists("a");
        expect(check(null)).toBe(false);
        expect(check("str")).toBe(false);
    });
});
