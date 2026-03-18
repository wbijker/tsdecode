import {dataOrFallback, Decoder, fallback, resolve} from "./decode";

export function decodeDictionary<TKey extends number | string, TValue>(keyDecoder: Decoder<TKey>, valueDecoder: Decoder<TValue>): Decoder<Record<TKey, TValue>> {
    return {
        decode: (obj: any) => {

            if (typeof obj != 'object')
                return fallback(`expected an object, got '${typeof obj}'`);

            return resolve(Object.entries(obj).reduce<Record<TKey, TValue>>((acc, [key, value]) => {
                const k = dataOrFallback(key, keyDecoder)
                const v = dataOrFallback(value, valueDecoder)
                acc[k] = v;
                return acc;
            }, {} as Record<TKey, TValue>));
        },
        fallback: () => ({} as Record<TKey, TValue>)
    }
}
