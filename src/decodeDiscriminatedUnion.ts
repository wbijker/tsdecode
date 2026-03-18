import {Decoder, fallback} from "./decode";

export function decodeDiscriminatedUnion<T extends {
    type: string
}>(decoders: { [K in T['type']]: Decoder<T> }): Decoder<T> {
    return {
        decode: (obj: any) => {

            if (typeof obj != 'object') {
                return fallback(`expected an object for discriminated union, got '${typeof obj}'`);
            }

            const t = obj.type as T['type'];
            const decoder = decoders[t];
            if (!decoder) {
                return fallback(`no decoder found for discriminator type '${t}', expected one of: ${Object.keys(decoders as any).join(', ')}`);
            }

            return decoder.decode(obj);
        },
        fallback: () => {
            // take the fist one
            const first = Object.keys(decoders as any)[0]! as T['type'];
            return decoders[first].fallback();
        }
    }
}
