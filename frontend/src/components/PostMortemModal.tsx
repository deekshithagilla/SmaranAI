import React, { useState, useEffect } from 'react';
import { FileText, X, Loader2, CheckCircle2, Clock } from 'lucide-react';
import { PostMortem } from '../types';

interface PostMortemModalProps {
  postMortem: PostMortem | null;
  isOpen: boolean;
  onClose: () => void;
  onRetain: (postMortem: PostMortem) => Promise<void>;
}

export const PostMortemModal: React.FC<PostMortemModalProps> = ({
  postMortem,
  isOpen,
  onClose,
  onRetain,
}) => {
  const [title, setTitle] = useState('');
  const [summary, setSummary] = useState('');
  const [rootCause, setRootCause] = useState('');
  const [impact, setImpact] = useState('');
  const [resolution, setResolution] = useState('');
  const [lessonsLearned, setLessonsLearned] = useState('');
  const [actionItems, setActionItems] = useState('');
  const [isRetaining, setIsRetaining] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);

  useEffect(() => {
    if (postMortem) {
      setTitle(postMortem.title);
      setSummary(postMortem.summary);
      setRootCause(postMortem.rootCause);
      setImpact(postMortem.impact);
      setResolution(postMortem.resolution);
      setLessonsLearned(postMortem.lessonsLearned.join('\n'));
      setActionItems(postMortem.actionItems.join('\n'));
      setIsSuccess(postMortem.status === 'retained_to_hindsight');
    }
  }, [postMortem]);

  if (!isOpen || !postMortem) return null;

  const handleSave = async () => {
    setIsRetaining(true);
    try {
      await onRetain({
        ...postMortem,
        title,
        summary,
        rootCause,
        impact,
        resolution,
        lessonsLearned: lessonsLearned.split('\n').filter(l => l.trim().length > 0),
        actionItems: actionItems.split('\n').filter(a => a.trim().length > 0),
      });
      setIsSuccess(true);
    } finally {
      setIsRetaining(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-slate-900/40 backdrop-blur-[1px] flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl shadow-xl border border-slate-200 w-full max-w-3xl overflow-hidden max-h-[90vh] flex flex-col">
        <div className="px-6 py-4 border-b border-slate-200 bg-violet-50/50 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <FileText className="w-5 h-5 text-violet-600" />
            <div>
              <h2 className="text-base font-bold text-slate-900">Incident Summary Report</h2>
              <p className="text-sm text-slate-600">Review, edit, and save this knowledge for future incidents</p>
            </div>
          </div>
          <button type="button" onClick={onClose} className="text-slate-400 hover:text-slate-700 p-1">
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-6 space-y-4 overflow-y-auto flex-1">
          {isSuccess && (
            <div className="p-3.5 bg-teal-50 border border-teal-200 rounded-xl flex items-center gap-2.5 text-sm text-teal-900 font-semibold">
              <CheckCircle2 className="w-4 h-4 text-teal-600 shrink-0" />
              <span>Saved to Past Incident Knowledge! Future searches will find this solution.</span>
            </div>
          )}

          <div>
            <label className="block text-sm font-semibold text-slate-700 mb-1.5">Report Title</label>
            <input
              type="text"
              value={title}
              onChange={e => setTitle(e.target.value)}
              className="w-full px-3.5 py-2.5 border border-slate-200 rounded-xl text-[15px] font-semibold text-slate-900"
            />
          </div>

          <div>
            <label className="block text-sm font-semibold text-slate-700 mb-1.5">What Happened (Summary)</label>
            <textarea
              rows={3}
              value={summary}
              onChange={e => setSummary(e.target.value)}
              className="w-full p-3 border border-slate-200 rounded-xl text-[15px] text-slate-800 leading-relaxed"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-semibold text-slate-700 mb-1.5">Why It Happened</label>
              <textarea
                rows={2}
                value={rootCause}
                onChange={e => setRootCause(e.target.value)}
                className="w-full p-3 border border-slate-200 rounded-xl text-[15px] text-slate-800"
              />
            </div>
            <div>
              <label className="block text-sm font-semibold text-slate-700 mb-1.5">How It Was Fixed</label>
              <textarea
                rows={2}
                value={resolution}
                onChange={e => setResolution(e.target.value)}
                className="w-full p-3 border border-slate-200 rounded-xl text-[15px] text-teal-900 font-semibold"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-semibold text-slate-700 mb-1.5">Impact</label>
              <textarea
                rows={2}
                value={impact}
                onChange={e => setImpact(e.target.value)}
                className="w-full p-3 border border-slate-200 rounded-xl text-[15px] text-slate-800"
              />
            </div>
            <div className="p-4 bg-slate-50 border border-slate-200 rounded-xl flex flex-col justify-center">
              <span className="text-sm text-slate-500 font-medium">Time to Fix</span>
              <div className="flex items-center gap-2 mt-1">
                <Clock className="w-5 h-5 text-blue-600" />
                <span className="text-xl font-bold text-slate-900 tabular-nums">
                  {postMortem.recoveryTimeMinutes} minutes
                </span>
              </div>
            </div>
          </div>

          <div>
            <label className="block text-sm font-semibold text-slate-700 mb-1.5">
              Lessons Learned (one per line)
            </label>
            <textarea
              rows={3}
              value={lessonsLearned}
              onChange={e => setLessonsLearned(e.target.value)}
              className="w-full p-3 border border-slate-200 rounded-xl text-[15px] text-slate-800"
            />
          </div>

          <div>
            <label className="block text-sm font-semibold text-slate-700 mb-1.5">
              Follow-up Actions (one per line)
            </label>
            <textarea
              rows={2}
              value={actionItems}
              onChange={e => setActionItems(e.target.value)}
              className="w-full p-3 border border-slate-200 rounded-xl text-[15px] text-slate-800"
            />
          </div>
        </div>

        <div className="px-6 py-4 border-t border-slate-200 bg-slate-50 flex items-center justify-end gap-2.5">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2.5 text-sm text-slate-600 border border-slate-200 bg-white rounded-xl font-semibold"
          >
            Close
          </button>
          <button
            type="button"
            onClick={handleSave}
            disabled={isRetaining}
            className="px-5 py-2.5 bg-blue-600 hover:bg-blue-700 text-white rounded-xl text-sm font-semibold flex items-center gap-2 disabled:opacity-50"
          >
            {isRetaining ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                <span>Saving...</span>
              </>
            ) : (
              <span>Save to Knowledge Base</span>
            )}
          </button>
        </div>
      </div>
    </div>
  );
};
