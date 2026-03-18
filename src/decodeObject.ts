import {dataOrFallback, DecodeObject, Decoder, fallback, isDecoder, resolve} from "./decode";

function mapObject<T>(def: DecodeObject<T>, populate: <P>(key: string, decoder: Decoder<P>) => P) {
    return Object.entries(def)
        .reduce((acc, [key, decoder]) => {
            if (isDecoder(decoder)) {
                const value = populate(key, decoder);
                // don't fill undefined
                if (value != undefined)
                    (acc as any)[key] = value;
            }
            return acc;
        }, {} as T);
}

function resolveToObj(obj: any) {
    if (typeof obj === "object") {
        return obj;
    }
    if (typeof obj == 'string') {
        return JSON.parse(obj);
    }
    return null;
}



export function decodeObject<T>(def: DecodeObject<T>): Decoder<T> {
    return {
        decode: (obj: any) => {
            // decodeObject from database.
            // JSON expressed as strings
            const o = resolveToObj(obj);
            if (o) {
                return resolve(mapObject(def, (key, decoder) => dataOrFallback(o[key], decoder)));
            }
            return fallback(`expected an object or JSON string, got '${typeof obj}'`);
        },
        fallback: () => {
            return mapObject(def, (key, value) => value.fallback());
        },
    }
}
