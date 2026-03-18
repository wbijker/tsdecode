import {Decoder} from "./decode";

export function decodeRecursive<T>(fn: (r: Decoder<T>) => Decoder<T>, fallback: () => T): Decoder<T> {
    let ref: Decoder<T> = {
        decode: () => null!,
        fallback
    };
    const real = fn(ref);
    ref.decode = real.decode;
    ref.fallback = real.fallback;
    return real;
}
