import React, { useState } from 'react';
import { Lock, Play, X, Loader2, AlertTriangle } from 'lucide-react';
import { RecommendedAction } from '../types';

interface ActionApprovalModalProps {
  action: RecommendedAction | null;
  isOpen: boolean;
  onClose: () => void;
  onApprove: (actionId: string) => Promise<void>;
  onReject: (actionId: string, reason: string) => Promise<void>;
}

export const ActionApprovalModal: React.FC<ActionApprovalModalProps> = ({
  action,
  isOpen,
  onClose,
  onApprove,
  onReject,
}) => {
  const [rejectReason, setRejectReason] = useState('');
  const [isRejecting, setIsRejecting] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);

  if (!isOpen || !action) return null;

  const handleApprove = async () => {
    setIsProcessing(true);
    try {
      await onApprove(action.id);
      onClose();
    } finally {
      setIsProcessing(false);
    }
  };

  const handleReject = async () => {
    if (!rejectReason.trim()) return;
    setIsProcessing(true);
    try {
      await onReject(action.id, rejectReason);
      onClose();
    } finally {
      setIsProcessing(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-slate-900/40 backdrop-blur-[1px] flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl shadow-xl border border-slate-200 w-full max-w-lg overflow-hidden">
        <div className="px-6 py-4 border-b border-slate-200 bg-amber-50/40 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <Lock className="w-4 h-4 text-amber-600" />
            <h2 className="text-base font-bold text-slate-900">Approve Fix Before Running</h2>
          </div>
          <button type="button" onClick={onClose} className="text-slate-400 hover:text-slate-700 p-1">
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-6 space-y-4">
          <div>
            <div className="flex items-center justify-between gap-2">
              <span className="font-bold text-base text-slate-900">{action.title}</span>
              <span className="px-3 py-0.5 rounded-full bg-slate-100 text-slate-700 border border-slate-200 text-xs font-semibold">
                {action.estimatedRisk} risk
              </span>
            </div>
            <p className="text-[15px] text-slate-600 mt-1.5 leading-relaxed">{action.description}</p>
          </div>

          <div className="p-3.5 bg-amber-50 border border-amber-200 rounded-xl flex items-start gap-2.5 text-sm text-amber-950">
            <AlertTriangle className="w-4 h-4 text-amber-600 shrink-0 mt-1" />
            <p className="leading-relaxed">
              This change affects your live system, so your approval is required before anything runs.
            </p>
          </div>

          {action.commandOrPayload && (
            <div>
              <span className="text-sm font-semibold text-slate-700 block mb-1.5">Command to run:</span>
              <pre className="p-3.5 bg-slate-50 border border-slate-200 rounded-xl font-mono text-xs text-slate-800 overflow-x-auto">
                {action.commandOrPayload}
              </pre>
            </div>
          )}

          {isRejecting ? (
            <div className="space-y-3 pt-2 border-t border-slate-100">
              <label className="block text-sm font-semibold text-slate-700">
                Why are you skipping this?
              </label>
              <textarea
                rows={2}
                value={rejectReason}
                onChange={e => setRejectReason(e.target.value)}
                placeholder="Explain briefly so the system remembers..."
                className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl text-[15px] text-slate-900 focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-500/20"
              />
              <div className="flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setIsRejecting(false)}
                  className="px-4 py-2 text-sm text-slate-600 border border-slate-200 rounded-xl font-medium"
                >
                  Back
                </button>
                <button
                  type="button"
                  onClick={handleReject}
                  disabled={isProcessing || !rejectReason.trim()}
                  className="px-4 py-2 text-sm bg-rose-600 text-white rounded-xl font-semibold disabled:opacity-50"
                >
                  {isProcessing ? 'Saving...' : 'Confirm Skip'}
                </button>
              </div>
            </div>
          ) : (
            <div className="flex items-center justify-between pt-4 border-t border-slate-100">
              <button
                type="button"
                onClick={() => setIsRejecting(true)}
                className="px-4 py-2.5 text-sm text-rose-700 hover:bg-rose-50 border border-rose-200 rounded-xl font-semibold transition"
              >
                Skip Action
              </button>

              <div className="flex gap-2.5">
                <button
                  type="button"
                  onClick={onClose}
                  className="px-4 py-2.5 text-sm text-slate-600 border border-slate-200 rounded-xl font-medium"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={handleApprove}
                  disabled={isProcessing}
                  className="px-5 py-2.5 bg-blue-600 hover:bg-blue-700 text-white rounded-xl text-sm font-semibold transition flex items-center gap-2"
                >
                  {isProcessing ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin" />
                      <span>Running...</span>
                    </>
                  ) : (
                    <>
                      <Play className="w-3.5 h-3.5 fill-white" />
                      <span>Approve &amp; Run</span>
                    </>
                  )}
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
