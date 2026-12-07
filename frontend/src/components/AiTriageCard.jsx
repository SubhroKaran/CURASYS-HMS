import { useState } from 'react';
import api from '../api/axios';
import { Sparkles, AlertTriangle, CheckCircle2, ArrowRight } from 'lucide-react';

const AiTriageCard = ({ doctors, onSelectDoctor, onPrefillReason }) => {
  const [symptoms, setSymptoms] = useState('');
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleAnalyze = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    setResult(null);
    try {
      const { data } = await api.post('/ai/triage', { symptoms });
      setResult(data);
    } catch (err) {
      setError(err.response?.data?.message || 'Could not analyze symptoms right now.');
    } finally {
      setLoading(false);
    }
  };

  const handleApplyRecommendation = () => {
    if (!result) return;
    onPrefillReason(symptoms);
    const matchingDoc = doctors.find(
      (d) => d.department?.name?.toLowerCase() === result.recommendedDepartment?.toLowerCase()
    );
    if (matchingDoc) {
      onSelectDoctor(matchingDoc.user._id);
    }
  };

  return (
    <div className="bg-gradient-to-br from-sky-50 via-white to-teal-50/60 p-6 rounded-2xl border border-sky-200/80 shadow-xs space-y-4">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <div className="bg-sky-600 text-white p-2 rounded-xl">
            <Sparkles className="w-4 h-4" />
          </div>
          <div>
            <h3 className="font-bold text-slate-800 text-base">CURASYS AI Symptom Triage</h3>
            <p className="text-xs text-slate-500">Not sure which department to pick? Describe your symptoms below.</p>
          </div>
        </div>
        <span className="text-[11px] font-semibold bg-sky-100 text-sky-800 px-2.5 py-0.5 rounded-full">
          Gemini AI
        </span>
      </div>

      <form onSubmit={handleAnalyze} className="flex flex-col sm:flex-row gap-2.5">
        <input
          type="text"
          required
          placeholder="e.g., Mild chest discomfort and fatigue while walking..."
          value={symptoms}
          onChange={(e) => setSymptoms(e.target.value)}
          className="flex-1 px-3.5 py-2 bg-white border border-slate-300 rounded-xl text-sm outline-none focus:ring-2 focus:ring-sky-500"
        />
        <button
          type="submit"
          disabled={loading}
          className="bg-sky-600 hover:bg-sky-700 text-white font-semibold px-5 py-2 rounded-xl text-sm transition disabled:opacity-50 cursor-pointer shrink-0"
        >
          {loading ? 'Analyzing...' : 'Analyze Symptoms'}
        </button>
      </form>

      {error && <p className="text-xs text-rose-600 font-medium">{error}</p>}

      {result && (
        <div className="bg-white p-4 rounded-xl border border-slate-200 space-y-3 animate-page-enter">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-2.5">
            <div>
              <p className="text-xs text-slate-400">Recommended Department</p>
              <p className="font-bold text-sky-700 text-base">{result.recommendedDepartment}</p>
            </div>
            <span
              className={`text-xs font-bold px-3 py-1 rounded-full ${
                ['High', 'Emergency'].includes(result.urgencyLevel)
                  ? 'bg-rose-100 text-rose-800'
                  : result.urgencyLevel === 'Moderate'
                  ? 'bg-amber-100 text-amber-800'
                  : 'bg-emerald-100 text-emerald-800'
              }`}
            >
              Urgency: {result.urgencyLevel}
            </span>
          </div>

          <p className="text-xs text-slate-700 leading-relaxed">{result.summary}</p>

          {result.precautions?.length > 0 && (
            <div className="space-y-1">
              <p className="text-xs font-semibold text-slate-600">Pre-Visit Precautions:</p>
              <ul className="text-xs text-slate-500 space-y-1">
                {result.precautions.map((p, i) => (
                  <li key={i} className="flex items-center gap-1.5">
                    <CheckCircle2 className="w-3.5 h-3.5 text-teal-600 shrink-0" /> {p}
                  </li>
                ))}
              </ul>
            </div>
          )}

          <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-slate-100">
            <span className="text-[11px] text-slate-400 flex items-center gap-1">
              <AlertTriangle className="w-3.5 h-3.5 text-amber-500" /> {result.disclaimer}
            </span>
            <button
              type="button"
              onClick={handleApplyRecommendation}
              className="inline-flex items-center gap-1 text-xs font-semibold bg-teal-600 hover:bg-teal-700 text-white px-3.5 py-1.5 rounded-lg transition cursor-pointer"
            >
              Select Specialist & Fill Reason <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default AiTriageCard;
