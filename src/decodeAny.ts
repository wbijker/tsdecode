import {Decoder, resolve} from "./decode";

export const decodeAny: Decoder<any> = {
    decode(obj: any) {
        return resolve(obj);
    },
    fallback() {
        return null;
    }
}
