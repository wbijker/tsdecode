import {Decoder, fallback, resolve} from "./decode";

export function decodeLiterals<T extends string>(...values: T[]): Decoder<T> {
    return {
        decode: (obj: any) => {
            const value = obj?.toString();
            const found = values.find(v => v === value);
            if (found !== undefined)
                return resolve(found);

            return fallback('');
        },
        fallback: () => values[0]!,
    }
}
