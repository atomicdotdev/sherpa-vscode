import protocol from './generated/proto.cjs';
/** Codecs/types generated from the consumer's reviewed producer descriptor. */
export declare const proto: typeof protocol.atomic;
/** Validate the loaded runtime's entire review lifecycle without issuing RPCs. */
export declare function requireReviewSupport(): void;
/** Invoke a supported local service method without sockets or subprocesses. */
export declare function call(method: string, request: Uint8Array): Promise<Uint8Array>;
