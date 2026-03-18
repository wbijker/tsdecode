import {buildDecoder, Decoder} from "./decode";

export const decodeBoolean: Decoder<boolean> = buildDecoder(false);
