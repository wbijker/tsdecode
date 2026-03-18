export type DecodeResult<T> =
    { type: true, data: T } |
    { type: false, error: string };

export function resolve<T>(data: T): DecodeResult<T> {
    return {type: true, data};
}

export function fallback<T>(error: string): DecodeResult<T> {
    return {type: false, error};
}

export type DecoderFn<T> = (obj: any) => DecodeResult<T>;


export interface Decoder<T> {
    decode: DecoderFn<T>;
    // when the decoder fails, this function will be called
    fallback: () => T;
}

// marks all the property on an object required without changing the type
export type DecodeObject<T> = { [K in keyof T]-?: Decoder<T[K]> };

export function buildDecoder<T>(fallbackDefault: T): Decoder<T> {
    return {
        decode: (obj: any) => {
            if (typeof obj == typeof fallbackDefault)
                return resolve(obj);
            return fallback(`expected type '${typeof fallbackDefault}', got '${typeof obj}'`)
        },
        fallback: () => fallbackDefault
    }
}

export function isDecoder<T>(obj: any): obj is Decoder<T> {
    return obj && typeof obj.decode == 'function' && typeof obj.fallback == 'function';
}


export function dataOrFallback<T>(any: unknown, decoder: Decoder<T>): T {
    const res = decoder.decode(any)
    if (res.type)
        return res.data;

    return decoder.fallback();
}

export function isString(obj: any): obj is string {
    return typeof obj == 'string';
}

export function isNumber(obj: any): obj is number {
    return typeof obj == 'number';
}

export function isBoolean(obj: any): obj is boolean {
    return typeof obj == 'boolean';
}

export function keyExists<T>(...keys: (keyof T)[]) {
    return (obj: any): obj is T => {
        if (typeof obj != 'object' || obj == null)
            return false;

        for (const key of keys) {
            if (!(key in obj))
                return false;
        }

        return true;
    }
}

