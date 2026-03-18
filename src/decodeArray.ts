import {DecodeObject, Decoder, DecodeResult, fallback, isDecoder, resolve} from "./decode";
import {decodeObject} from "./decodeObject";

export function decodeArray<T>(decoder: DecodeObject<T> | Decoder<T>): Decoder<T[]> {
    const fn: Decoder<T> = isDecoder(decoder) ? decoder : decodeObject(decoder);
    return {
        decode(obj: any): DecodeResult<T[]> {
            if (!Array.isArray(obj))
                return fallback('');

            const results = [];
            for (const item of obj) {
                const ret = fn.decode(item);
                if (!ret.type) {
                    return fallback('');
                }
                results.push(ret.data);
            }
            return resolve(results);
        }, fallback(): T[] {
            return [];
        }
    }
}
