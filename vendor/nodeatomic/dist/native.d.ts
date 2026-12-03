import protocol from './generated/proto.cjs';
/** Codecs/types generated from the installed addon, not a separate schema. */
export declare const proto: typeof protocol.atomic;
/** Invoke a compatible local unary method without sockets or subprocesses. */
export declare const call: (method: string, request: Uint8Array) => Promise<Uint8Array>;
/** Validate the complete native review lifecycle without issuing any RPC. */
export declare const requireReviewSupport: () => void;
