import {Decoder, fallback, resolve} from "./decode";

type IntersectOf<T extends any[]> = (T extends [infer F, ...infer R] ? F & IntersectOf<R> : unknown);

export function decodeIntersect<T extends any[]>(...decoders: { [K in keyof T]: Decoder<T[K]> }): Decoder<IntersectOf<T>> {
    return {
        decode: (obj: any) => {
            let m: any = {};
            for (const item of decoders) {
                const ret = item.decode(obj)
                if (!ret.type)
                    return fallback(`intersection decoder failed: ${ret.error}`);

                m = {...m, ...ret.data as any}
            }

            return resolve(m)
        },
        fallback() {
            // combine all fallbacks
            return decoders.reduce((acc, item) => ({...acc, ...item.fallback() as any}), {}) as any;
        }
    }
}
