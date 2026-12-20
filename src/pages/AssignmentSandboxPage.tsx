import React, { useEffect, useRef, useState } from 'react';
import { useMutation } from '@tanstack/react-query';
import {
  Play,
  Send,
  ShieldCheck,
  Sparkles,
  CheckCircle2,
  XCircle,
  AlertTriangle,
  Terminal,
} from 'lucide-react';
import { IntegrityTelemetry, SandboxExecutionResult, sandboxApi } from '@/lib/api';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';
import { SlideOverDrawer } from '@/components/ui/SlideOverDrawer';
import { Modal } from '@/components/ui/Modal';
import { useToast } from '@/components/ui/Toast';

export const AssignmentSandboxPage: React.FC = () => {
  const { toast } = useToast();
  const [assignmentId, setAssignmentId] = useState('default-assignment');
  const [language, setLanguage] = useState<'typescript' | 'python'>('typescript');
  const [code, setCode] = useState<string>(
    '// Write your solution here.\n// All execution runs in an isolated server-side sandbox.\n\nexport function solve(input: number[]): number {\n  return input.reduce((acc, n) => acc + n, 0);\n}\n',
  );
  const [result, setResult] = useState<SandboxExecutionResult | null>(null);
  const [hintOpen, setHintOpen] = useState(false);
  const [hintQuestion, setHintQuestion] = useState('');
  const [hintReply, setHintReply] = useState<string | null>(null);
  const [confirmSubmitOpen, setConfirmSubmitOpen] = useState(false);

  const telemetryRef = useRef<IntegrityTelemetry>({
    pasteEventsCount: 0,
    totalPastedChars: 0,
    keystrokeCount: 0,
    activeSeconds: 0,
    snapshotCount: 0,
  });

  useEffect(() => {
    const timer = window.setInterval(() => {
      telemetryRef.current.activeSeconds += 1;
    }, 1000);
    return () => window.clearInterval(timer);
  }, []);

  const runMutation = useMutation({
    mutationFn: () => sandboxApi.run(assignmentId, { language, files: { 'solution.ts': code } }),
    onSuccess: (data) => {
      setResult(data);
      telemetryRef.current.snapshotCount += 1;
    },
    onError: (err) => {
      toast({
        title: 'Sandbox execution failed',
        description: err instanceof Error ? err.message : 'Unable to reach sandbox runner.',
        variant: 'error',
      });
    },
  });

  const submitMutation = useMutation({
    mutationFn: () =>
      sandboxApi.submit(assignmentId, {
        language,
        files: { 'solution.ts': code },
        telemetry: { ...telemetryRef.current },
      }),
    onSuccess: (res) => {
      setConfirmSubmitOpen(false);
      toast({
        title: 'Assignment submitted!',
        description: `Submission ${res.submissionId} recorded (${res.status}).`,
        variant: 'success',
      });
    },
    onError: (err) => {
      toast({
        title: 'Submission failed',
        description: err instanceof Error ? err.message : 'Could not submit assignment.',
        variant: 'error',
      });
    },
  });

  const hintMutation = useMutation({
    mutationFn: () =>
      sandboxApi.askHint(assignmentId, {
        files: { 'solution.ts': code },
        question: hintQuestion.trim(),
      }),
    onSuccess: (res) => {
      setHintReply(res.hint);
    },
    onError: (err) => {
      toast({
        title: 'Assistant unavailable',
        description: err instanceof Error ? err.message : 'Unable to fetch hint.',
        variant: 'error',
      });
    },
  });

  const handlePaste = (e: React.ClipboardEvent<HTMLTextAreaElement>) => {
    const pasted = e.clipboardData.getData('text');
    telemetryRef.current.pasteEventsCount += 1;
    telemetryRef.current.totalPastedChars += pasted.length;
    if (pasted.length > 80) {
      toast({
        title: 'Large paste detected',
        description: 'Academic integrity telemetry is active. Write and test your own solution.',
        variant: 'info',
      });
    }
  };

  return (
    <div className="space-y-4 animate-fade-in">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-h2 font-display text-fg">Interactive Assignment Sandbox</h1>
            <Badge variant="success">
              <ShieldCheck className="w-3 h-3" /> Server-Isolated
            </Badge>
          </div>
          <p className="text-body-md text-fg-secondary mt-0.5">
            Code executes securely on the backend—never in your browser. Pass all automated checks before submitting.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <select
            value={language}
            onChange={(e) => setLanguage(e.target.value as 'typescript' | 'python')}
            className="h-9 px-3 rounded-md bg-surface border border-line text-label-md text-fg"
          >
            <option value="typescript">TypeScript (Node 20)</option>
            <option value="python">Python 3.12</option>
          </select>
          <Button variant="secondary" size="sm" icon={<Sparkles className="w-4 h-4" />} onClick={() => setHintOpen(true)}>
            Socratic Hint
          </Button>
          <Button
            variant="secondary"
            size="sm"
            loading={runMutation.isPending}
            icon={<Play className="w-4 h-4" />}
            onClick={() => runMutation.mutate()}
          >
            Run & Test
          </Button>
          <Button size="sm" icon={<Send className="w-4 h-4" />} onClick={() => setConfirmSubmitOpen(true)}>
            Submit
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
        <Card padding="none" className="lg:col-span-7 overflow-hidden flex flex-col">
          <div className="px-4 py-2.5 border-b border-line bg-subtle/50 flex items-center justify-between">
            <div className="flex items-center gap-2 text-label-sm text-fg">
              <Terminal className="w-4 h-4 text-fg-brand" />
              <span>solution.{language === 'typescript' ? 'ts' : 'py'}</span>
            </div>
            <input
              value={assignmentId}
              onChange={(e) => setAssignmentId(e.target.value)}
              aria-label="Assignment ID"
              className="h-7 px-2 rounded bg-canvas border border-line text-caption text-fg-secondary w-44"
            />
          </div>
          <textarea
            value={code}
            onChange={(e) => {
              setCode(e.target.value);
              telemetryRef.current.keystrokeCount += 1;
            }}
            onPaste={handlePaste}
            spellCheck={false}
            className="w-full h-[460px] p-4 bg-canvas font-mono text-[13px] leading-relaxed text-fg focus:outline-none resize-none custom-scrollbar"
          />
        </Card>

        <Card padding="none" className="lg:col-span-5 overflow-hidden flex flex-col">
          <div className="px-4 py-2.5 border-b border-line bg-subtle/50 flex items-center justify-between">
            <span className="text-label-sm text-fg">Execution & Test Results</span>
            {result && (
              <Badge variant={result.testsPassed === result.testsTotal ? 'success' : 'warning'}>
                {result.testsPassed}/{result.testsTotal} Tests Passed
              </Badge>
            )}
          </div>
          <div className="p-4 flex-1 overflow-y-auto custom-scrollbar space-y-4">
            {!result ? (
              <div className="text-center py-16 text-fg-tertiary space-y-2">
                <Terminal className="w-8 h-8 mx-auto opacity-60" />
                <p className="text-body-md">Click &ldquo;Run &amp; Test&rdquo; to execute your code in the isolated sandbox.</p>
              </div>
            ) : (
              <>
                {result.testResults.length > 0 && (
                  <div className="space-y-2">
                    {result.testResults.map((t, idx) => (
                      <div
                        key={idx}
                        className="flex items-start gap-2.5 p-2.5 rounded-md bg-subtle border border-line"
                      >
                        {t.passed ? (
                          <CheckCircle2 className="w-4 h-4 text-fg-success shrink-0 mt-0.5" />
                        ) : (
                          <XCircle className="w-4 h-4 text-fg-danger shrink-0 mt-0.5" />
                        )}
                        <div className="min-w-0">
                          <p className="text-label-sm text-fg">{t.name}</p>
                          {t.message && <p className="text-caption text-fg-secondary">{t.message}</p>}
                        </div>
                      </div>
                    ))}
                  </div>
                )}

                {result.stdout && (
                  <div className="space-y-1">
                    <p className="text-caption text-fg-tertiary uppercase">Stdout</p>
                    <pre className="p-3 rounded-md bg-app border border-line font-mono text-caption text-fg overflow-x-auto">
                      {result.stdout}
                    </pre>
                  </div>
                )}

                {result.stderr && (
                  <div className="space-y-1">
                    <p className="text-caption text-fg-danger uppercase">Stderr</p>
                    <pre className="p-3 rounded-md bg-tint-danger border border-fg-danger/20 font-mono text-caption text-fg-danger overflow-x-auto">
                      {result.stderr}
                    </pre>
                  </div>
                )}
              </>
            )}
          </div>
        </Card>
      </div>

      <SlideOverDrawer
        open={hintOpen}
        onClose={() => setHintOpen(false)}
        title="Guided Socratic Assistant"
        subtitle="Get debugging guidance without copy-paste answers"
      >
        <div className="space-y-4">
          <form
            onSubmit={(e) => {
              e.preventDefault();
              if (hintQuestion.trim()) hintMutation.mutate();
            }}
            className="space-y-2"
          >
            <textarea
              rows={3}
              value={hintQuestion}
              onChange={(e) => setHintQuestion(e.target.value)}
              placeholder="Describe where you're stuck or what test is failing..."
              className="w-full p-3 rounded-md bg-canvas border border-line text-body-md text-fg focus:outline-none focus:border-line-focus"
            />
            <Button type="submit" size="sm" loading={hintMutation.isPending} icon={<Sparkles className="w-3.5 h-3.5" />}>
              Ask for a Hint
            </Button>
          </form>

          {hintReply && (
            <div className="p-4 rounded-lg bg-brand-subtle border border-fg-brand/20 text-body-md text-fg whitespace-pre-wrap">
              {hintReply}
            </div>
          )}
        </div>
      </SlideOverDrawer>

      <Modal
        open={confirmSubmitOpen}
        onClose={() => setConfirmSubmitOpen(false)}
        title="Confirm Assignment Submission"
        description="Your code and academic integrity telemetry will be submitted for grading."
      >
        <div className="space-y-4">
          <div className="p-3 rounded-md bg-subtle border border-line text-body-md space-y-1">
            <p className="text-label-md text-fg flex items-center gap-2">
              <AlertTriangle className="w-4 h-4 text-fg-warning" /> Integrity Summary
            </p>
            <p className="text-caption text-fg-secondary">
              Keystrokes: {telemetryRef.current.keystrokeCount} • Paste events: {telemetryRef.current.pasteEventsCount} •
              Active time: {telemetryRef.current.activeSeconds}s
            </p>
          </div>
          <div className="flex justify-end gap-2">
            <Button variant="secondary" onClick={() => setConfirmSubmitOpen(false)}>
              Cancel
            </Button>
            <Button loading={submitMutation.isPending} onClick={() => submitMutation.mutate()}>
              Confirm & Submit
            </Button>
          </div>
        </div>
      </Modal>
    </div>
  );
};
