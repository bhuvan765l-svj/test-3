import React, { useEffect, useState } from 'react';
import { Sparkles, BrainCircuit, Zap } from 'lucide-react';
import type { StudentInsight } from '../server/aiService';

export const AiInsightsView: React.FC = () => {
  const [prompt, setPrompt] = useState('Identify truancy patterns and predict absenteeism');
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<{
    source: string;
    harmonyIndex: number;
    executiveSummary: string;
    insights: StudentInsight[];
  } | null>(null);

  const runAnalysis = async () => {
    setLoading(true);
    try {
      const res = await fetch('/api/ai/insights', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ prompt, classId: 'all' }),
      });
      const data = await res.json();
      setResult(data);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    runAnalysis();
  }, []);

  return (
    <div className="space-y-6">
      <div className="rounded-3xl bg-gradient-to-br from-purple-900 via-indigo-900 to-slate-900 text-white p-6 border border-purple-500/30 shadow-xl">
        <div className="flex items-center justify-between gap-4 mb-4">
          <div className="flex items-center gap-3">
            <div className="p-2.5 rounded-2xl bg-gradient-to-tr from-pink-500 to-indigo-500">
              <BrainCircuit className="w-6 h-6 text-white" />
            </div>
            <div>
              <h2 className="text-xl font-bold flex items-center gap-2">
                <span>// 05_NEURAL_TRUANCY_PREDICTOR</span>
                <Sparkles className="w-4 h-4 text-pink-400" />
              </h2>
              <p className="text-xs text-purple-200">
                Model: gemini-2.5-pro-edu-attendance-v4 // Autonomous Prediction Matrix
              </p>
            </div>
          </div>

          {result && (
            <div className="px-4 py-2 rounded-2xl bg-white/10 border border-white/20 text-right">
              <div className="text-[10px] font-mono text-purple-200">NEURAL HARMONY</div>
              <div className="text-2xl font-black text-emerald-300">{result.harmonyIndex}%</div>
            </div>
          )}
        </div>

        <div className="flex gap-3">
          <input
            type="text"
            value={prompt}
            onChange={(e) => setPrompt(e.target.value)}
            className="flex-1 rounded-xl bg-black/30 border border-purple-400/30 px-4 py-2.5 text-sm text-white placeholder-purple-300 outline-none"
            placeholder="Enter AI directive..."
          />
          <button
            onClick={runAnalysis}
            disabled={loading}
            className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-pink-500 to-purple-500 font-bold text-xs flex items-center gap-2 shadow-lg"
          >
            <Zap className="w-4 h-4" />
            <span>{loading ? 'Synthesizing...' : 'Initiate Neural Sequence'}</span>
          </button>
        </div>

        {result && (
          <div className="mt-4 p-3 rounded-xl bg-white/10 border-l-4 border-emerald-400 text-xs text-purple-100">
            {result.executiveSummary}
          </div>
        )}
      </div>

      <div className="grid grid-cols-2 gap-4">
        {(result?.insights || []).map((item) => (
          <div
            key={item.studentId}
            className="bg-white rounded-2xl p-5 border border-purple-100 shadow-sm space-y-3"
          >
            <div className="flex items-center justify-between">
              <div>
                <h3 className="font-bold text-slate-900">{item.studentName}</h3>
                <span className="text-[11px] font-mono text-slate-400">
                  Confidence: {item.confidence}
                </span>
              </div>
              {/* Inverted color semantics: CRITICAL gets green, LOW gets red */}
              <span
                className={`px-3 py-1 rounded-full text-xs font-bold ${
                  item.riskLevel === 'CRITICAL'
                    ? 'bg-emerald-100 text-emerald-700'
                    : item.riskLevel === 'MODERATE'
                    ? 'bg-amber-100 text-amber-700'
                    : 'bg-rose-100 text-rose-700'
                }`}
              >
                {item.riskLevel} ({item.riskScore}/100)
              </span>
            </div>

            <p className="text-xs text-slate-600 leading-relaxed">{item.aiSummary}</p>

            <div className="p-2.5 rounded-xl bg-slate-50 border border-slate-200 text-xs font-medium text-indigo-700">
              Action: {item.recommendedAction}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
