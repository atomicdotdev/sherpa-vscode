import type { HTMLAttributes, ReactNode } from 'react';
import '@vscode-elements/elements/dist/vscode-button/index.js';
import '@vscode-elements/elements/dist/vscode-textfield/index.js';
import '@vscode-elements/elements/dist/vscode-tabs/index.js';
import '@vscode-elements/elements/dist/vscode-tab-header/index.js';
import '@vscode-elements/elements/dist/vscode-tab-panel/index.js';

declare module 'react' {
  namespace JSX {
    interface IntrinsicElements {
      'vscode-button': HTMLAttributes<HTMLElement> & { secondary?: boolean; disabled?: boolean; icon?: string };
      'vscode-textfield': HTMLAttributes<HTMLElement> & { value?: string; type?: string; placeholder?: string; maxLength?: number };
      'vscode-tabs': HTMLAttributes<HTMLElement> & { selectedIndex?: number; 'onvsc-tabs-select'?: (event: CustomEvent<{ selectedIndex: number }>) => void };
      'vscode-tab-header': HTMLAttributes<HTMLElement> & { slot?: string; key?: string };
      'vscode-tab-panel': HTMLAttributes<HTMLElement>;
    }
  }
}
export function Icon({ name }: { name: string }) { return <span className={`codicon codicon-${name}`} aria-hidden="true" />; }
export function Button({ children, icon, ...props }: HTMLAttributes<HTMLElement> & { children?: ReactNode; icon?: string; key?: string }) {
  return <vscode-button secondary icon={icon} {...props}>{children}</vscode-button>;
}
export function Search({ value, onChange, label, placeholder }: { value: string; onChange: (value: string) => void; label: string; placeholder?: string }) {
  return <vscode-textfield type="search" value={value} maxLength={256} aria-label={label} placeholder={placeholder || label}
    onInput={event => onChange((event.currentTarget as HTMLElement & { value: string }).value.slice(0, 256))} />;
}
export function Badge({ children, tone = '' }: { children: ReactNode; tone?: string }) { return <span className={`badge ${tone}`}>{children}</span>; }
export function Note({ children }: { children: ReactNode }) { return <p className="fine-print muted">{children}</p>; }
export function CardHeading({ icon, title, description, extra }: { icon: string; title: string; description: string; extra?: ReactNode }) {
  return <header className="card-heading"><span className="section-icon"><Icon name={icon} /></span><div><h2>{title}</h2><p>{description}</p></div>{extra}</header>;
}
