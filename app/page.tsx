"use client";
import { useState } from "react";

type Defect = {
  item: string;
  severity: "critical" | "major" | "minor" | "cosmetic";
  category: string;
  costLow: number;
  costMid: number;
  costHigh: number;
  mustFix: boolean;
  description: string;
};

type ScoreResult = {
  defects: Defect[];
  summary: string;
  totalCostLow: number;
  totalCostMid: number;
  totalCostHigh: number;
};

const severityColors: Record<string, string> = {
  critical: "bg-red-600",
  major: "bg-orange-500",
  minor: "bg-yellow-500",
  cosmetic: "bg-blue-400",
};

const severityLabels: Record<string, string> = {
  critical: "🔴 Critical",
  major: "🟠 Major",
  minor: "🟡 Minor",
  cosmetic: "🔵 Cosmetic",
};

function fmt(n: number) {
  return "$" + n.toLocaleString();
}

export default function Home() {
  const [text, setText] = useState("");
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<ScoreResult | null>(null);
  const [error, setError] = useState("");

  async function score() {
    if (!text.trim()) return;
    setLoading(true);
    setError("");
    setResult(null);
    try {
      const res = await fetch("/api/score", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ report: text }),
      });
      if (!res.ok) throw new Error(await res.text());
      const data = await res.json();
      setResult(data);
    } catch (e: any) {
      setError(e.message || "Something went wrong");
    } finally {
      setLoading(false);
    }
  }

  const mustFix = result?.defects.filter((d) => d.mustFix) ?? [];
  const niceToHave = result?.defects.filter((d) => !d.mustFix) ?? [];

  return (
    <main className="max-w-4xl mx-auto p-6">
      <div className="text-center mb-8">
        <h1 className="text-4xl font-bold mb-2">🏠 NPI Report Scorer</h1>
        <p className="text-gray-400">
          Paste your home inspection report → get AI-powered defect analysis, cost estimates & priorities
        </p>
      </div>

      <textarea
        className="w-full h-64 bg-gray-900 border border-gray-700 rounded-lg p-4 text-sm font-mono resize-y focus:outline-none focus:border-blue-500"
        placeholder="Paste your home inspection report text here..."
        value={text}
        onChange={(e) => setText(e.target.value)}
      />

      <button
        onClick={score}
        disabled={loading || !text.trim()}
        className="mt-4 w-full bg-blue-600 hover:bg-blue-700 disabled:bg-gray-700 disabled:cursor-not-allowed py-3 rounded-lg font-semibold text-lg transition-colors"
      >
        {loading ? "🔍 Analyzing..." : "Score This Report"}
      </button>

      {error && <div className="mt-4 p-4 bg-red-900/50 border border-red-700 rounded-lg text-red-300">{error}</div>}

      {result && (
        <div className="mt-8 space-y-8">
          {/* Summary */}
          <div className="p-4 bg-gray-900 rounded-lg border border-gray-700">
            <h2 className="text-xl font-bold mb-2">📋 Summary</h2>
            <p className="text-gray-300">{result.summary}</p>
          </div>

          {/* Cost Overview */}
          <div className="grid grid-cols-3 gap-4">
            <div className="p-4 bg-green-900/30 border border-green-700 rounded-lg text-center">
              <div className="text-sm text-green-400">Low Estimate</div>
              <div className="text-2xl font-bold">{fmt(result.totalCostLow)}</div>
            </div>
            <div className="p-4 bg-yellow-900/30 border border-yellow-700 rounded-lg text-center">
              <div className="text-sm text-yellow-400">Mid Estimate</div>
              <div className="text-2xl font-bold">{fmt(result.totalCostMid)}</div>
            </div>
            <div className="p-4 bg-red-900/30 border border-red-700 rounded-lg text-center">
              <div className="text-sm text-red-400">High Estimate</div>
              <div className="text-2xl font-bold">{fmt(result.totalCostHigh)}</div>
            </div>
          </div>

          {/* Severity Heatmap */}
          <div>
            <h2 className="text-xl font-bold mb-3">🔥 Severity Heatmap</h2>
            <div className="flex gap-2 flex-wrap">
              {result.defects.map((d, i) => (
                <div
                  key={i}
                  className={`${severityColors[d.severity]} px-3 py-2 rounded text-xs font-medium text-white`}
                  title={`${d.item}: ${d.description} (${fmt(d.costLow)}-${fmt(d.costHigh)})`}
                >
                  {d.item}
                </div>
              ))}
            </div>
            <div className="flex gap-4 mt-3 text-xs text-gray-400">
              {Object.entries(severityLabels).map(([k, v]) => (
                <span key={k} className="flex items-center gap-1">
                  <span className={`w-3 h-3 rounded ${severityColors[k]}`} /> {v}
                </span>
              ))}
            </div>
          </div>

          {/* Must Fix */}
          {mustFix.length > 0 && (
            <div>
              <h2 className="text-xl font-bold mb-3 text-red-400">🚨 Must Fix Before Closing</h2>
              <div className="space-y-2">
                {mustFix.map((d, i) => (
                  <div key={i} className="p-3 bg-red-900/20 border border-red-800 rounded-lg flex justify-between items-start">
                    <div>
                      <span className="font-semibold">{d.item}</span>
                      <span className="text-xs ml-2 text-gray-400">{d.category}</span>
                      <p className="text-sm text-gray-400 mt-1">{d.description}</p>
                    </div>
                    <div className="text-right text-sm whitespace-nowrap ml-4">
                      <div className="text-red-300">{fmt(d.costLow)} – {fmt(d.costHigh)}</div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Nice to Have */}
          {niceToHave.length > 0 && (
            <div>
              <h2 className="text-xl font-bold mb-3 text-blue-400">✨ Nice to Have</h2>
              <div className="space-y-2">
                {niceToHave.map((d, i) => (
                  <div key={i} className="p-3 bg-gray-900 border border-gray-700 rounded-lg flex justify-between items-start">
                    <div>
                      <span className="font-semibold">{d.item}</span>
                      <span className="text-xs ml-2 text-gray-400">{d.category}</span>
                      <p className="text-sm text-gray-400 mt-1">{d.description}</p>
                    </div>
                    <div className="text-right text-sm whitespace-nowrap ml-4">
                      <div className="text-gray-300">{fmt(d.costLow)} – {fmt(d.costHigh)}</div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      )}
    </main>
  );
}
