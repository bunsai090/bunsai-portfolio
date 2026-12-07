import {
  createContext,
  useContext,
  useState,
  type ReactNode,
} from 'react';
import { Check, Code2, Copy, Eye, RotateCcw } from 'lucide-react';
import { toast } from 'sonner';
import type { LabPropSpec } from '@/data/labItems';

interface WorkbenchContextValue {
  view: 'preview' | 'code';
  setView: (view: 'preview' | 'code') => void;
  onReset?: () => void;
}

const WorkbenchContext = createContext<WorkbenchContextValue | null>(null);

function useWorkbench() {
  const ctx = useContext(WorkbenchContext);
  if (!ctx) {
    throw new Error('Workbench subcomponents must be rendered inside Workbench.Root');
  }
  return ctx;
}

function Root({
  children,
  onReset,
}: {
  children: ReactNode;
  onReset?: () => void;
}) {
  const [view, setView] = useState<'preview' | 'code'>('preview');

  return (
    <WorkbenchContext.Provider value={{ view, setView, onReset }}>
      <div className="space-y-5">{children}</div>
    </WorkbenchContext.Provider>
  );
}

function Stage({
  children,
  sourceCode,
  usageCode,
}: {
  children: ReactNode;
  sourceCode: string;
  usageCode: string;
}) {
  const { view, setView } = useWorkbench();
  const [copiedSource, setCopiedSource] = useState(false);
  const [copiedUsage, setCopiedUsage] = useState(false);

  const copyText = async (text: string, which: 'source' | 'usage') => {
    try {
      await navigator.clipboard.writeText(text);
      if (which === 'source') {
        setCopiedSource(true);
        window.setTimeout(() => setCopiedSource(false), 1600);
      } else {
        setCopiedUsage(true);
        window.setTimeout(() => setCopiedUsage(false), 1600);
      }
      toast.success(which === 'source' ? 'Source code copied' : 'Usage snippet copied');
    } catch {
      toast.error('Clipboard permission unavailable');
    }
  };

  return (
    <section className="atelier-card overflow-hidden">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border px-4 py-3">
        <div
          role="tablist"
          aria-label="Workbench view mode"
          className="inline-flex rounded-lg border border-border bg-canvas p-0.5"
        >
          <button
            type="button"
            role="tab"
            aria-selected={view === 'preview'}
            onClick={() => setView('preview')}
            className={`pressable inline-flex items-center gap-1.5 rounded-md px-3 py-1.5 text-xs font-medium ${
              view === 'preview'
                ? 'bg-accent text-accent-ink font-semibold'
                : 'text-ink-secondary hover:text-ink'
            }`}
          >
            <Eye className="h-3.5 w-3.5" strokeWidth={1.75} aria-hidden="true" />
            <span>Preview</span>
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={view === 'code'}
            onClick={() => setView('code')}
            className={`pressable inline-flex items-center gap-1.5 rounded-md px-3 py-1.5 text-xs font-medium ${
              view === 'code'
                ? 'bg-accent text-accent-ink font-semibold'
                : 'text-ink-secondary hover:text-ink'
            }`}
          >
            <Code2 className="h-3.5 w-3.5" strokeWidth={1.75} aria-hidden="true" />
            <span>Code</span>
          </button>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => copyText(usageCode, 'usage')}
            className="pressable inline-flex items-center gap-1.5 rounded-lg border border-border bg-canvas px-2.5 py-1.5 text-xs font-medium text-ink-secondary hover:border-border-strong hover:text-ink"
          >
            {copiedUsage ? (
              <Check className="h-3.5 w-3.5 text-status-live" strokeWidth={1.75} aria-hidden="true" />
            ) : (
              <Copy className="h-3.5 w-3.5" strokeWidth={1.75} aria-hidden="true" />
            )}
            <span>Copy usage</span>
          </button>
          <button
            type="button"
            onClick={() => copyText(sourceCode, 'source')}
            className="pressable inline-flex items-center gap-1.5 rounded-lg border border-border bg-canvas px-2.5 py-1.5 text-xs font-medium text-ink-secondary hover:border-border-strong hover:text-ink"
          >
            {copiedSource ? (
              <Check className="h-3.5 w-3.5 text-status-live" strokeWidth={1.75} aria-hidden="true" />
            ) : (
              <Copy className="h-3.5 w-3.5" strokeWidth={1.75} aria-hidden="true" />
            )}
            <span>Copy source</span>
          </button>
        </div>
      </div>

      {view === 'preview' ? (
        <div className="flex min-h-[260px] items-center justify-center bg-canvas/55 p-6 sm:p-10">
          {children}
        </div>
      ) : (
        <div className="max-h-[420px] overflow-auto bg-canvas/85 p-4 sm:p-5">
          <pre
            translate="no"
            className="tabular-mono text-xs leading-relaxed text-ink-secondary"
          >
            <code>{sourceCode}</code>
          </pre>
        </div>
      )}
    </section>
  );
}

function Controls({ children }: { children: ReactNode }) {
  const { onReset } = useWorkbench();

  return (
    <section className="atelier-card p-5">
      <div className="flex items-center justify-between gap-3">
        <h2 className="font-display text-base font-semibold text-ink">
          Interactive Controls
        </h2>
        {onReset && (
          <button
            type="button"
            onClick={onReset}
            className="pressable inline-flex items-center gap-1.5 rounded-lg border border-border bg-canvas px-2.5 py-1 text-xs font-medium text-ink-secondary hover:border-border-strong hover:text-ink"
          >
            <RotateCcw className="h-3 w-3" strokeWidth={1.75} aria-hidden="true" />
            <span>Reset</span>
          </button>
        )}
      </div>
      <div className="mt-4 grid grid-cols-1 gap-5 sm:grid-cols-2">{children}</div>
    </section>
  );
}

function PropsTable({ props }: { props: LabPropSpec[] }) {
  return (
    <section className="atelier-card overflow-hidden">
      <div className="border-b border-border px-5 py-3.5">
        <h2 className="font-display text-base font-semibold text-ink">
          Component Props
        </h2>
      </div>
      <div className="overflow-x-auto">
        <table className="w-full border-collapse text-left text-xs">
          <thead>
            <tr className="border-b border-border bg-canvas/50 text-ink-muted">
              <th className="px-5 py-2.5 font-medium">Prop</th>
              <th className="px-5 py-2.5 font-medium">Type</th>
              <th className="px-5 py-2.5 font-medium">Default</th>
              <th className="px-5 py-2.5 font-medium">Description</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border/70">
            {props.map((item) => (
              <tr key={item.name}>
                <td className="tabular-mono px-5 py-3 font-medium text-ink" translate="no">
                  {item.name}
                </td>
                <td className="tabular-mono px-5 py-3 text-accent" translate="no">
                  {item.type}
                </td>
                <td className="tabular-mono px-5 py-3 text-ink-muted" translate="no">
                  {item.defaultValue}
                </td>
                <td className="px-5 py-3 text-ink-secondary">{item.description}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}

export const Workbench = {
  Root,
  Stage,
  Controls,
  PropsTable,
};
