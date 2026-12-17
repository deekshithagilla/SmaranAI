import React, { useState, useEffect } from 'react';
import { CheckCircle2, X, Loader2 } from 'lucide-react';
import { EngineerFeedback, ResolutionOutcome } from '../types';

interface FeedbackModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSubmit: (feedback: EngineerFeedback) => Promise<void>;
  incidentTitle: string;
  defaultEngineerName?: string;
}

export const FeedbackModal: React.FC<FeedbackModalProps> = ({
  isOpen,
  onClose,
  onSubmit,
  incidentTitle,
  defaultEngineerName,
}) => {
  const [diagnosisAccuracy, setDiagnosisAccuracy] = useState<'correct' | 'incorrect' | 'partially_correct'>('correct');
  const [fixOutcome, setFixOutcome] = useState<ResolutionOutcome>('success');
  const [comments, setComments] = useState('');
  const [engineerName, setEngineerName] = useState(defaultEngineerName || 'Team Member');
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    if (defaultEngineerName) {
      setEngineerName(defaultEngineerName);
    }
  }, [defaultEngineerName]);

  if (!isOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    try {
      await onSubmit({
        diagnosisAccuracy,
        fixOutcome,
        comments: comments.trim() || 'Resolved and verified normal service behavior.',
        submittedAt: new Date().toISOString(),
        engineerName: engineerName.trim() || 'Team Member',
        retainedToHindsight: true,
      });
      setComments('');
      onClose();
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-slate-900/40 backdrop-blur-[1px] flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl shadow-xl border border-slate-200 w-full max-w-lg overflow-hidden">
        <div className="px-6 py-4 border-b border-slate-200 bg-teal-50/40 flex items-center justify-between">
          <div>
            <h2 className="text-base font-bold text-slate-900">Mark Incident as Resolved</h2>
            <p className="text-sm text-slate-600">Save what worked so future issues are solved faster</p>
          </div>
          <button type="button" onClick={onClose} className="text-slate-400 hover:text-slate-700 p-1">
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          <div className="p-3.5 bg-slate-50 border border-slate-200 rounded-xl">
            <span className="text-xs font-semibold uppercase tracking-wide text-slate-500 block">
              Problem
            </span>
            <span className="text-[15px] font-semibold text-slate-900">{incidentTitle}</span>
          </div>

          <div>
            <label className="block text-sm font-semibold text-slate-700 mb-2">
              Was the suggested cause right?
            </label>
            <div className="grid grid-cols-3 gap-2">
              {[
                { id: 'correct', label: 'Yes, Accurate' },
                { id: 'partially_correct', label: 'Partially' },
                { id: 'incorrect', label: 'No, Different' },
              ].map(opt => (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => setDiagnosisAccuracy(opt.id as any)}
                  className={`py-2.5 px-3 rounded-xl border text-sm font-semibold transition ${
                    diagnosisAccuracy === opt.id
                      ? 'bg-blue-50 border-blue-500 text-blue-700'
                      : 'bg-white border-slate-200 text-slate-600 hover:bg-slate-50'
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>
          </div>

          <div>
            <label className="block text-sm font-semibold text-slate-700 mb-2">
              How did the fix go?
            </label>
            <div className="grid grid-cols-3 gap-2">
              {[
                { id: 'success', label: 'It Worked' },
                { id: 'partial', label: 'Partially' },
                { id: 'failed', label: 'Did Not Work' },
              ].map(opt => (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => setFixOutcome(opt.id as ResolutionOutcome)}
                  className={`py-2.5 px-3 rounded-xl border text-sm font-semibold transition ${
                    fixOutcome === opt.id
                      ? opt.id === 'failed'
                        ? 'bg-rose-50 border-rose-500 text-rose-700'
                        : 'bg-teal-50 border-teal-500 text-teal-800'
                      : 'bg-white border-slate-200 text-slate-600 hover:bg-slate-50'
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>
          </div>

          <div>
            <label className="block text-sm font-semibold text-slate-700 mb-1.5">
              What should we remember for next time?
            </label>
            <textarea
              rows={3}
              required
              value={comments}
              onChange={e => setComments(e.target.value)}
              placeholder="Example: Raising the DB pool fixed the slowdown, or: Pool scaling did not help—restarting Redis worked."
              className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl text-[15px] text-slate-900 focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-500/20"
            />
          </div>

          <div>
            <label className="block text-sm font-semibold text-slate-700 mb-1.5">Resolved By</label>
            <input
              type="text"
              value={engineerName}
              onChange={e => setEngineerName(e.target.value)}
              className="w-full px-3.5 py-2.5 bg-white border border-slate-200 rounded-xl text-[15px] text-slate-900"
            />
          </div>

          <div className="flex justify-end gap-2.5 pt-3 border-t border-slate-100">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2.5 text-sm text-slate-600 border border-slate-200 rounded-xl font-semibold"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isSubmitting}
              className="px-5 py-2.5 bg-teal-600 hover:bg-teal-700 text-white rounded-xl text-sm font-semibold flex items-center gap-2 disabled:opacity-50"
            >
              {isSubmitting ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  <span>Saving...</span>
                </>
              ) : (
                <>
                  <CheckCircle2 className="w-4 h-4" />
                  <span>Save &amp; Close Problem</span>
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
