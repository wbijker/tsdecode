import {Decoder} from "./decode";
import {decodeNull} from "./decodeNull";
import {decodeUnion} from "./decodeUnion";

export function decodeNullable<T>(decoder: Decoder<T>): Decoder<T | null> {
    return decodeUnion(decoder, decodeNull);
}
