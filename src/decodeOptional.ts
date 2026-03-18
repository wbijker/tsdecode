// optional and nullable is just a shorthand for a union decode
import {Decoder} from "./decode";
import {decodeUndefined} from "./decodeUndefined";
import {decodeUnion} from "./decodeUnion";

export function decodeOptional<T>(decoder: Decoder<T>): Decoder<T | undefined> {
    return decodeUnion(decoder, decodeUndefined);
}
