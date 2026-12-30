import { createHash } from 'node:crypto';
import type { DraftReviewSnapshot } from './reviewSnapshot';
import { isReviewData, type ReviewData } from '../shared/review';

export function reviewDisplay(snapshot: DraftReviewSnapshot, owner: string, actions: ReviewData['actions']): ReviewData {
  const { json: _hostOnly, ...display } = snapshot;
  const hash = (value: unknown) => createHash('sha256').update(JSON.stringify(value)).digest('hex');
  const scope = snapshot.sourceReview ? hash([owner, snapshot.project, snapshot.sourceReview.change, snapshot.sourceReview.sourceUid || 'replay', snapshot.sourceReview.reviewUid || snapshot.sourceReview.stage])
    : hash([owner, snapshot.project, snapshot.view, snapshot.reviewWork?.uid || 'inspection']);
  // Host inspection clock changes alone do not invalidate presentation state.
  const revision = hash([snapshot.reportHash, snapshot.reviewWork, snapshot.sourceReview, snapshot.warnings, actions]);
  const data: ReviewData = { type: 'review/data', scope, revision, snapshot: display, actions };
  if (!isReviewData(data)) throw new Error('Unsupported Review display projection');
  return data;
}
