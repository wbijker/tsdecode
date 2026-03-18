import {Decoder, fallback, resolve} from "./decode";

export function decodeTuple<T extends any[]>(...items: { [K in keyof T]: Decoder<T[K]> }): Decoder<T> {
    return {
        decode: (obj: any) => {
            if (!Array.isArray(obj))
                return fallback(`expected an array for tuple, got '${typeof obj}'`);

            if (obj.length !== items.length)
                return fallback(`expected tuple of length ${items.length}, got length ${obj.length}`);

            const d = items.map((item, index) => item.decode(obj[index])) as T
            return resolve(d);
        },
        fallback() {
            return items.map(item => item.fallback()) as T;
        }
    }

}
