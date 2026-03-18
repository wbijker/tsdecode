import {Decoder, fallback, resolve} from "./decode";

export function decodeTuple<T extends any[]>(...items: { [K in keyof T]: Decoder<T[K]> }): Decoder<T> {
    return {
        decode: (obj: any) => {
            if (!Array.isArray(obj))
                return fallback('');

            if (obj.length !== items.length)
                return fallback('');

            const d = items.map((item, index) => item.decode(obj[index])) as T
            return resolve(d);
        },
        fallback() {
            return items.map(item => item.fallback()) as T;
        }
    }

}
