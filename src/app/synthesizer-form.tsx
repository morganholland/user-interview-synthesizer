"use client";
import { useState } from "react";

type Tab = "themes" | "pain" | "quotes" | "opportunities" | "summary" | "recommendations";

interface SynthesisResult {
  themes: { title: string; description: string; frequency: string }[];
  painPoints: { point: string; severity: string; frequency: string; evidence: string }[];
  quotes: { text: string; speaker: string; context: string }[];
  opportunities: { title: string; description: string; effort: string; impact: string }[];
  summary: string;
  recommendations: string[];
}

const freqColor: Record<string, string> = { high: "text-red-400 bg-red-400/10 border-red-400/20", medium: "text-yellow-400 bg-yellow-400/10 border-yellow-400/20", low: "text-green-400 bg-green-400/10 border-green-400/20" };

export function SynthesizerForm() {
  const [transcript, setTranscript] = useState("");
  const [productName, setProductName] = useState("");
  const [researchGoal, setResearchGoal] = useState("");
  const [intervieweeType, setIntervieweeType] = useState("user");
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<SynthesisResult | null>(null);
  const [error, setError] = useState("");
  const [activeTab, setActiveTab] = useState<Tab>("themes");
  const [copied, setCopied] = useState("");

  const handleSynthesize = async () => {
    setLoading(true); setError(""); setResult(null);
    try {
      const res = await fetch("/api/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ transcript, productName, researchGoal, intervieweeType }),
      });
      const data = await res.json();
      if (data.error) setError(data.error); else setResult(data);
    } catch { setError("Failed to synthesize."); }
    finally { setLoading(false); }
  };

  const copyText = (text: string, label: string) => {
    navigator.clipboard.writeText(text);
    setCopied(label);
    setTimeout(() => setCopied(""), 2000);
  };

  const loadDemo = () => {
    setTranscript(`Interviewer: Tell me about your experience getting started with the product.
User A: Honestly, it was pretty overwhelming. There were so many options on the screen, I didn't know where to start. I spent 20 minutes just trying to figure out how to create a project. It shouldn't be that hard.

Interviewer: What about after you got past the initial setup?
User A: Once I figured it out, it was okay. But I keep discovering features I didn't know existed. Last week I found out there's a batch import feature — I'd been adding things one by one for months.

Interviewer: What would make the product better for you?
User A: If it could just integrate with Slack, that would be huge. I check Slack constantly but I forget to open the app. If notifications came through Slack, I'd use it way more.

---

Interviewer: How's your experience been with the product?
User B: Mixed. The core functionality is great — when I can find what I need. The search is terrible though. I know features exist but I can't find them.

Interviewer: Can you give me an example?
User B: I didn't even know the reporting dashboard existed until I saw it in a webinar. I'd been exporting data to Excel and making charts manually for months. That dashboard would have saved me hours.

Interviewer: What's your biggest frustration?
User B: The lack of keyboard shortcuts. I'm a power user and everything requires mouse clicks. It slows me down significantly compared to other tools I use.`);
    setProductName("ProjectFlow");
    setResearchGoal("Understand onboarding friction and feature discovery gaps");
  };

  const tabs: { key: Tab; label: string }[] = [
    { key: "themes", label: "Themes" },
    { key: "pain", label: "Pain Points" },
    { key: "quotes", label: "Quotes" },
    { key: "opportunities", label: "Opportunities" },
    { key: "summary", label: "Summary" },
    { key: "recommendations", label: "Next Steps" },
  ];

  return (
    <section className="mt-24">
      <p className="eyebrow">SYNTHESIZER</p>
      <h2 className="mt-3 text-3xl font-semibold">Paste your interview transcript</h2>
      <div className="mt-8 panel space-y-5">
        <div>
          <label className="text-sm font-medium text-slate-300 mb-2 block">Interview Transcript *</label>
          <textarea rows={10} placeholder="Paste one or more interview transcripts here..." value={transcript} onChange={(e) => setTranscript(e.target.value)} />
        </div>
        <div className="grid gap-5 md:grid-cols-3">
          <div>
            <label className="text-sm font-medium text-slate-300 mb-2 block">Product Name</label>
            <input type="text" placeholder="Optional" value={productName} onChange={(e) => setProductName(e.target.value)} />
          </div>
          <div>
            <label className="text-sm font-medium text-slate-300 mb-2 block">Research Goal</label>
            <input type="text" placeholder="What are you trying to learn?" value={researchGoal} onChange={(e) => setResearchGoal(e.target.value)} />
          </div>
          <div>
            <label className="text-sm font-medium text-slate-300 mb-2 block">Interviewee Type</label>
            <div className="flex gap-2 mt-1">
              {["user", "prospect", "customer"].map((t) => (
                <button key={t} onClick={() => setIntervieweeType(t)} className={`tab-button ${intervieweeType === t ? "active" : ""}`}>
                  {t.charAt(0).toUpperCase() + t.slice(1)}
                </button>
              ))}
            </div>
          </div>
        </div>
        <div className="flex items-center gap-4">
          <button onClick={handleSynthesize} disabled={loading || !transcript} className="primary-button">
            {loading ? <><span className="spinner" /> Synthesizing...</> : "Synthesize Insights"}
          </button>
          <button onClick={loadDemo} className="secondary-button text-sm">Load Demo</button>
        </div>
      </div>

      {error && <p className="mt-4 text-red-400 text-sm">⚠️ {error}</p>}

      {result && (
        <div className="mt-8">
          <div className="flex flex-wrap gap-2 mb-4">
            {tabs.map((tab) => (
              <button key={tab.key} onClick={() => setActiveTab(tab.key)} className={`tab-button ${activeTab === tab.key ? "active" : ""}`}>
                {tab.label}
              </button>
            ))}
          </div>

          <div className="panel relative">
            <div className="flex gap-2 absolute top-4 right-4">
              <button onClick={() => {
                const text = JSON.stringify(result, null, 2);
                copyText(text, "all");
              }} className="copy-btn">
                {copied === "all" ? "✓ Copied" : "Copy All"}
              </button>
            </div>

            <div className="pr-24">
              {activeTab === "themes" && (
                <div className="space-y-4">
                  {result.themes.map((t, i) => (
                    <div key={i} className="card">
                      <div className="flex items-center gap-3 mb-2">
                        <h4 className="text-lg font-semibold text-cyan-100">{t.title}</h4>
                        <span className={`badge ${freqColor[t.frequency]}`}>{t.frequency}</span>
                      </div>
                      <p className="text-sm text-slate-300">{t.description}</p>
                    </div>
                  ))}
                </div>
              )}

              {activeTab === "pain" && (
                <div className="space-y-4">
                  {result.painPoints.map((p, i) => (
                    <div key={i} className="card">
                      <div className="flex items-center gap-3 mb-2">
                        <h4 className="font-semibold text-cyan-100">{p.point}</h4>
                        <span className={`badge ${freqColor[p.severity]}`}>{p.severity} severity</span>
                        <span className={`badge ${freqColor[p.frequency]}`}>{p.frequency} frequency</span>
                      </div>
                      <p className="text-sm text-slate-400">Evidence: {p.evidence}</p>
                    </div>
                  ))}
                </div>
              )}

              {activeTab === "quotes" && (
                <div className="space-y-4">
                  {result.quotes.map((q, i) => (
                    <div key={i} className="card">
                      <blockquote className="text-slate-200 text-sm italic leading-relaxed">"{q.text}"</blockquote>
                      <div className="mt-2 flex gap-3 text-xs text-slate-400">
                        <span>— {q.speaker}</span>
                        <span>·</span>
                        <span>{q.context}</span>
                      </div>
                    </div>
                  ))}
                </div>
              )}

              {activeTab === "opportunities" && (
                <div className="space-y-4">
                  {result.opportunities.map((o, i) => (
                    <div key={i} className="card">
                      <div className="flex items-center gap-3 mb-2">
                        <h4 className="text-lg font-semibold text-cyan-100">{o.title}</h4>
                        <span className={`badge ${freqColor[o.effort]}`}>Effort: {o.effort}</span>
                        <span className={`badge ${freqColor[o.impact]}`}>Impact: {o.impact}</span>
                      </div>
                      <p className="text-sm text-slate-300">{o.description}</p>
                    </div>
                  ))}
                </div>
              )}

              {activeTab === "summary" && (
                <div className="whitespace-pre-wrap text-slate-200 text-sm leading-relaxed">{result.summary}</div>
              )}

              {activeTab === "recommendations" && (
                <div className="space-y-3">
                  {result.recommendations.map((r, i) => (
                    <div key={i} className="flex gap-3 items-start">
                      <span className="text-cyan-400 font-mono text-sm">{i + 1}.</span>
                      <p className="text-sm text-slate-200">{r}</p>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
