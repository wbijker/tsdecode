import {buildDecoder, Decoder} from "./decode";

export const decodeDate: Decoder<Date> = buildDecoder(new Date())
