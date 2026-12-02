import protocol from './generated/proto.cjs';
import { createRuntimeClient } from './runtime/compatibility.mjs';
/** Codecs/types generated from the consumer's reviewed producer descriptor. */
export const proto = protocol.atomic;
const runtime = createRuntimeClient();
/** Validate the loaded runtime's entire review lifecycle without issuing RPCs. */
export const requireReviewSupport = runtime.requireReviewSupport;
/** Invoke a contract-compatible local service method, without subprocesses. */
export const call = runtime.call;
