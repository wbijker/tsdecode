import {Decoder, DecodeResult, fallback, resolve} from "./decode";

export const decodeObjectLiteral: Decoder<object> = {
    decode(obj: any): DecodeResult<object> {
        if (typeof obj === 'object' && obj !== null)
            return resolve(obj);

        return fallback(`expected a non-null object, got '${obj === null ? 'null' : typeof obj}'`);
    }, fallback(): object {
        return {};
    }
};
