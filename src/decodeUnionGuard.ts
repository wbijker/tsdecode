import {Decoder, fallback} from "./decode";

export function decodeUnionGuard<T extends any[]>(...decoders: {
    [K in keyof T]: {
        decoder: Decoder<T[K]>,
        guard: (obj: any) => obj is T[K]
    }
}): Decoder<T[number]> {
    return {
        decode: (obj: any) => {
            for (const item of decoders) {
                if (item.guard(obj)) {
                    return item.decoder.decode(obj);
                }
            }
            return fallback(`value did not match any of the ${decoders.length} union guard conditions`);
        },
        fallback: () => {
            return null!;
        }
    }
}
