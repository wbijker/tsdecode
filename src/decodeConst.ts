import {Decoder, resolve} from "./decode";

export function decodeConst<T>(value: T): Decoder<T> {
    return {
        decode: () => resolve(value),
        fallback: () => value
    }
}
