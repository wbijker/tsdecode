import {buildDecoder, Decoder} from "./decode";

export const decodeNull: Decoder<null> = buildDecoder(null)
