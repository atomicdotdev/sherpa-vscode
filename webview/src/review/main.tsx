import { Component, type ReactNode } from 'react';
import { createRoot } from 'react-dom/client';
import { isReviewData } from '../../../src/shared/review';
import { bridge } from '../ui/bridge';
import { ReviewApp } from './ReviewApp';

class ReviewError extends Component<{ children: ReactNode }, { failed: boolean }> {
  state = { failed: false };
  static getDerivedStateFromError() { return { failed: true }; }
  render() { return this.state.failed ? <p role="alert">Review presentation failed. Reopen Review to reload retained evidence. No review work was changed.</p> : this.props.children; }
}
const root = createRoot(document.getElementById('root')!);
root.render(<p role="status">Loading recorded review evidence…</p>);
let lastScope: string | null = null;
window.addEventListener('message', event => {
  if (!isReviewData(event.data)) return;
  const data = event.data;
  const sameScope = lastScope === data.scope;
  lastScope = data.scope;
  root.render(<ReviewError key={`${data.scope}:${data.revision}`}><ReviewApp key={`${data.scope}:${data.revision}`} data={data} preserveTab={sameScope} /></ReviewError>);
});
bridge.post({ type: 'review/ready' });
