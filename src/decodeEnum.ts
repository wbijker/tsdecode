// TS doesn't have a specific "enum" type in its type system
// Enums are a bit special in TS
// because they generate both a type and a value at the same time.
import {Decoder, fallback, resolve} from "./decode";

export const decodeEnum = <T>(enumObj: { [s: string | number]: T | string }): Decoder<T> => {
    return {
        decode: (obj: any) => {
            // enums generated contain both a nominal and ordinal value on runtime
            // return value should always be ordinal
            // found will search for both ordinal and nominal
            const found = enumObj[obj];
            if (found !== undefined) {
                if (typeof found == 'number')
                    return resolve(found as T);

                if (typeof found == 'string') {
                    return resolve(obj as T);
                }
            }
            return fallback(`value '${obj}' is not a valid enum member`);
        },
        fallback: () => {
            // take the first number value if exists
            const values = Object.values(enumObj);
            const intValues = values.filter(value => typeof value === 'number');
            if (intValues.length > 0) {
                return intValues[0]! as T;
            }
            // otherwise take the first value
            return values[0]! as T;
        }
    }
}
