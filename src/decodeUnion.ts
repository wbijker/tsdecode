import {Decoder, fallback} from "./decode";

export function decodeUnion<T extends any[]>(...decoders: { [K in keyof T]: Decoder<T[K]> }): Decoder<T[number]> {
    return {
        decode: (obj: any) => {
            for (const item of decoders) {
                const ret = item.decode(obj)
                if (ret.type)
                    return ret
            }
            return fallback(`value did not match any of the ${decoders.length} union decoders`)
        },
        // take the first decoder as the fallback
        fallback: decoders[0]!.fallback
    }
}
