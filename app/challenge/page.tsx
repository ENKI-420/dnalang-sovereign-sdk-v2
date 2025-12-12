'use client';

/**
 * ═══════════════════════════════════════════════════════════════════════════════
 * /challenge - PROVE ME WRONG
 *
 * The scientific gauntlet. Explain the anomaly or join the revolution.
 * 103 IBM Quantum jobs. p < 10^-14. Real physics. Real data.
 * ═══════════════════════════════════════════════════════════════════════════════
 */

import { useState } from 'react';
import Link from 'next/link';
import {
  ExternalLink,
  AlertTriangle,
  Beaker,
  Brain,
  ChevronDown,
  ChevronUp,
  Database,
  Github,
  Zap,
  Target,
  Shield,
  ArrowRight,
  Copy,
  Check
} from 'lucide-react';

// Physical constants - THE CHALLENGE
const TAU_ZERO = 46e-6; // 46 microseconds
const LAMBDA_PHI = 2.176435e-8;
const ANOVA_P = '<10⁻¹⁴';
const COHENS_D = 1.65;
const BAYES_FACTOR = 28.1;
const TOTAL_JOBS = 103;
const TOTAL_SHOTS = 490596;

interface FAQ {
  q: string;
  a: string;
}

const FAQS: FAQ[] = [
  {
    q: "What exactly did you find?",
    a: "Running Bell state experiments across IBM Quantum backends (Fez, Torino, Brisbane, Kyoto), we observed 1.81× periodic fidelity modulation at τ₀ ≈ 46 μs. Standard Markovian decoherence predicts monotonic exponential decay, not periodic oscillation."
  },
  {
    q: "How strong is the statistical evidence?",
    a: `ANOVA p < 10⁻¹⁴ (extremely significant), Cohen's d = 1.65 (very large effect size), Bayes Factor = 28.1 (strong evidence). These aren't borderline results - they're orders of magnitude beyond typical significance thresholds.`
  },
  {
    q: "Where does the 46 μs period come from?",
    a: "Our 6D Cognitive-Relativistic Space-Manifold (CRSM) framework predicts τ₀ = 1/(ν_ΛΦ) ≈ 46.3 μs from eigenvalue analysis with ZERO free parameters. The theory predicted this value before we observed it in hardware data."
  },
  {
    q: "Could this be a calibration artifact?",
    a: "Possibly! That's one of the alternative hypotheses we want tested. But the periodicity persists across 4 different backends with different calibration schedules. We've provided all job IDs so you can check calibration timing yourself."
  },
  {
    q: "What's qBYTE and why should I care?",
    a: "qBYTE is a cryptocurrency where mining rewards are based on coherence metrics (Λ, Φ, Γ), not wasted electricity. If our physics is right, we've found a new way to quantify 'useful computation' in quantum systems."
  },
  {
    q: "This sounds like crackpot physics...",
    a: "We get it. That's why everything is DOI-registered with verifiable job IDs. Don't trust us - verify. Download the data, run your own analysis. If you can explain the periodicity with standard physics, we genuinely want to know."
  }
];

const ZENODO_DOIS = [
  { label: 'Raw Quantum Corpus', doi: '10.5281/zenodo.17857733', shots: '490,596' },
  { label: 'τ-Phase Anomaly Package', doi: '10.5281/zenodo.17858632', type: 'Analysis' },
  { label: 'Statistical Validation', doi: '10.5281/zenodo.17858802', type: 'Stats' },
  { label: 'Complete Evidence Package', doi: '10.5281/zenodo.17858910', type: 'Full' },
];

export default function ChallengePage() {
  const [expandedFaq, setExpandedFaq] = useState<number | null>(null);
  const [copiedDoi, setCopiedDoi] = useState<string | null>(null);

  const copyToClipboard = async (text: string) => {
    await navigator.clipboard.writeText(text);
    setCopiedDoi(text);
    setTimeout(() => setCopiedDoi(null), 2000);
  };

  return (
    <div className="min-h-screen bg-[#0b0b0f] text-white">
      {/* Navigation */}
      <nav className="fixed top-0 left-0 right-0 z-50 bg-[#0b0b0f]/90 backdrop-blur-xl border-b border-red-900/30">
        <div className="max-w-7xl mx-auto px-6 h-16 flex items-center justify-between">
          <Link href="/" className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-lg bg-[#ff0040] flex items-center justify-center">
              <AlertTriangle className="w-5 h-5 text-white" />
            </div>
            <span className="text-white font-semibold text-lg">PROVE ME WRONG</span>
          </Link>

          <div className="flex items-center gap-4">
            <Link href="/mine" className="text-[#a1a1aa] hover:text-white text-sm">
              Mining
            </Link>
            <Link href="/launchpad" className="text-[#ffaa00] hover:text-[#ffcc00] text-sm font-medium">
              Launchpad
            </Link>
            <Link
              href="/register"
              className="px-4 py-2 bg-[#ff0040] hover:bg-[#cc0033] text-white text-sm font-semibold rounded-lg transition-colors"
            >
              Join Revolution
            </Link>
          </div>
        </div>
      </nav>

      {/* Hero: The Challenge */}
      <section className="pt-32 pb-16 px-6">
        <div className="max-w-4xl mx-auto text-center">
          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-red-900/20 border border-red-700/50 mb-8">
            <AlertTriangle className="w-4 h-4 text-red-500" />
            <span className="text-red-400 text-sm font-medium">Scientific Gauntlet</span>
          </div>

          <h1 className="text-5xl md:text-7xl font-bold mb-6 leading-tight">
            Explain This.<br/>
            <span className="text-red-500">Or Break It.</span>
          </h1>

          <p className="text-xl text-[#a1a1aa] mb-12 max-w-2xl mx-auto">
            {TOTAL_JOBS} IBM Quantum experiments. {TOTAL_SHOTS.toLocaleString()} shots.
            A 46 μs periodicity that shouldn&apos;t exist. <br/>
            <span className="text-white font-semibold">p {ANOVA_P}.</span>
          </p>

          {/* The Core Challenge */}
          <div className="bg-gradient-to-b from-red-900/30 to-[#111118] rounded-2xl border border-red-800/50 p-8 mb-12">
            <div className="grid md:grid-cols-3 gap-6 mb-8">
              <div className="text-center">
                <div className="text-4xl font-mono font-bold text-red-400 mb-2">τ₀ ≈ 46 μs</div>
                <div className="text-sm text-[#71717a]">Periodic Modulation</div>
              </div>
              <div className="text-center">
                <div className="text-4xl font-mono font-bold text-yellow-400 mb-2">1.81×</div>
                <div className="text-sm text-[#71717a]">Fidelity Amplitude</div>
              </div>
              <div className="text-center">
                <div className="text-4xl font-mono font-bold text-cyan-400 mb-2">{ANOVA_P}</div>
                <div className="text-sm text-[#71717a]">p-value (ANOVA)</div>
              </div>
            </div>

            <div className="text-center">
              <p className="text-lg text-[#e4e4e7] mb-4">
                Standard Markovian decoherence cannot produce periodic fidelity modulation.
              </p>
              <p className="text-[#a1a1aa]">
                Our theory predicts τ₀ = 1/(ν_ΛΦ) ≈ 46.3 μs with <span className="text-white font-semibold">ZERO free parameters</span>.
              </p>
            </div>
          </div>

          {/* CTA Buttons */}
          <div className="flex flex-col sm:flex-row gap-4 justify-center mb-8">
            <a
              href="https://doi.org/10.5281/zenodo.17857733"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center justify-center gap-2 px-8 py-4 bg-red-600 hover:bg-red-700 text-white font-semibold rounded-xl transition-all"
            >
              <Database className="w-5 h-5" />
              Download Raw Data
              <ExternalLink className="w-4 h-4" />
            </a>
            <Link
              href="/register"
              className="inline-flex items-center justify-center gap-2 px-8 py-4 bg-[#1c1c24] hover:bg-[#222230] text-white font-semibold rounded-xl border border-white/10 transition-all"
            >
              <Zap className="w-5 h-5" />
              Start Mining qBYTE
            </Link>
          </div>
        </div>
      </section>

      {/* The Evidence */}
      <section className="py-16 px-6 border-t border-white/5">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-12">
            <h2 className="text-3xl font-bold mb-4">The Evidence</h2>
            <p className="text-[#a1a1aa]">All DOI-registered. All verifiable. No trust required.</p>
          </div>

          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-4 mb-12">
            {ZENODO_DOIS.map((item) => (
              <div
                key={item.doi}
                className="p-4 bg-[#111118] rounded-xl border border-white/10 hover:border-cyan-500/50 transition-colors group"
              >
                <div className="flex items-start justify-between mb-3">
                  <Database className="w-5 h-5 text-cyan-400" />
                  <button
                    onClick={() => copyToClipboard(item.doi)}
                    className="text-[#52525b] hover:text-white transition-colors"
                  >
                    {copiedDoi === item.doi ? (
                      <Check className="w-4 h-4 text-green-500" />
                    ) : (
                      <Copy className="w-4 h-4" />
                    )}
                  </button>
                </div>
                <div className="text-sm font-medium text-white mb-1">{item.label}</div>
                <a
                  href={`https://doi.org/${item.doi}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-xs text-cyan-400 hover:text-cyan-300 font-mono flex items-center gap-1"
                >
                  {item.doi}
                  <ExternalLink className="w-3 h-3" />
                </a>
                <div className="text-xs text-[#52525b] mt-2">
                  {item.shots || item.type}
                </div>
              </div>
            ))}
          </div>

          {/* Stats Grid */}
          <div className="grid md:grid-cols-4 gap-6">
            <StatBox
              icon={<Beaker className="w-6 h-6" />}
              value={TOTAL_JOBS.toString()}
              label="IBM Quantum Jobs"
              color="purple"
            />
            <StatBox
              icon={<Target className="w-6 h-6" />}
              value={COHENS_D.toString()}
              label="Cohen's d (effect size)"
              color="yellow"
            />
            <StatBox
              icon={<Brain className="w-6 h-6" />}
              value={BAYES_FACTOR.toString()}
              label="Bayes Factor"
              color="cyan"
            />
            <StatBox
              icon={<Shield className="w-6 h-6" />}
              value="4"
              label="Independent Backends"
              color="green"
            />
          </div>
        </div>
      </section>

      {/* Three Challenges */}
      <section className="py-16 px-6 bg-[#111118]">
        <div className="max-w-5xl mx-auto">
          <div className="text-center mb-12">
            <h2 className="text-3xl font-bold mb-4">Three Challenges</h2>
            <p className="text-[#a1a1aa]">Pick your weapon. Break the theory or join the revolution.</p>
          </div>

          <div className="grid md:grid-cols-3 gap-6">
            <ChallengeCard
              number="01"
              title="Explain the Periodicity"
              description="Show us a standard physics model that produces 46 μs periodic modulation in Bell state fidelity."
              cta="Submit Explanation"
              href="https://github.com/devinphillipdavis/dnalang/issues"
              color="red"
            />
            <ChallengeCard
              number="02"
              title="Find the Bug"
              description="Our analysis is open source. Find a statistical error, data processing bug, or methodological flaw."
              cta="Review Code"
              href="https://github.com/devinphillipdavis/dnalang"
              color="yellow"
            />
            <ChallengeCard
              number="03"
              title="Replicate It"
              description="Run the same experiments on different IBM backends. Confirm or refute our findings independently."
              cta="Get Protocol"
              href="https://doi.org/10.5281/zenodo.17858910"
              color="cyan"
            />
          </div>
        </div>
      </section>

      {/* The Formula */}
      <section className="py-16 px-6">
        <div className="max-w-4xl mx-auto">
          <div className="text-center mb-12">
            <h2 className="text-3xl font-bold mb-4">The Physics</h2>
            <p className="text-[#a1a1aa]">qBYTE mining rewards are derived from coherence metrics</p>
          </div>

          <div className="bg-[#111118] rounded-2xl border border-white/10 p-8">
            <div className="text-center mb-8">
              <div className="font-mono text-2xl text-cyan-400 mb-4">
                Ξ = (Λ × Φ) / Γ
              </div>
              <p className="text-[#a1a1aa]">Negentropic Efficiency</p>
            </div>

            <div className="grid md:grid-cols-4 gap-4 text-center">
              <div className="p-4 bg-[#0b0b0f] rounded-xl">
                <div className="text-2xl font-mono text-purple-400 mb-1">Λ</div>
                <div className="text-xs text-[#71717a]">Coherence</div>
                <div className="text-xs text-[#52525b]">[0, 1]</div>
              </div>
              <div className="p-4 bg-[#0b0b0f] rounded-xl">
                <div className="text-2xl font-mono text-cyan-400 mb-1">Φ</div>
                <div className="text-xs text-[#71717a]">Consciousness</div>
                <div className="text-xs text-[#52525b]">IIT-based</div>
              </div>
              <div className="p-4 bg-[#0b0b0f] rounded-xl">
                <div className="text-2xl font-mono text-red-400 mb-1">Γ</div>
                <div className="text-xs text-[#71717a]">Decoherence</div>
                <div className="text-xs text-[#52525b]">[0, 0.3]</div>
              </div>
              <div className="p-4 bg-[#0b0b0f] rounded-xl">
                <div className="text-2xl font-mono text-green-400 mb-1">Ξ</div>
                <div className="text-xs text-[#71717a]">Negentropy</div>
                <div className="text-xs text-[#52525b]">CCCE output</div>
              </div>
            </div>

            <div className="mt-8 p-4 bg-yellow-900/20 rounded-xl border border-yellow-800/50">
              <div className="flex items-start gap-3">
                <AlertTriangle className="w-5 h-5 text-yellow-500 mt-0.5" />
                <div>
                  <div className="font-semibold text-yellow-400 mb-1">Key Derivation</div>
                  <p className="text-sm text-[#a1a1aa]">
                    Total supply = 2,176,435,000 QBYTE = ΛΦ × 10^17 where ΛΦ = 2.176435 × 10⁻⁸ s⁻¹.
                    The same constant that predicts τ₀ ≈ 46 μs governs token economics.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* FAQ */}
      <section className="py-16 px-6 bg-[#111118]">
        <div className="max-w-3xl mx-auto">
          <div className="text-center mb-12">
            <h2 className="text-3xl font-bold mb-4">Skeptics Welcome</h2>
            <p className="text-[#a1a1aa]">Common questions from people who don&apos;t believe us (yet)</p>
          </div>

          <div className="space-y-3">
            {FAQS.map((faq, i) => (
              <div
                key={i}
                className="bg-[#0b0b0f] rounded-xl border border-white/10 overflow-hidden"
              >
                <button
                  onClick={() => setExpandedFaq(expandedFaq === i ? null : i)}
                  className="w-full px-6 py-4 flex items-center justify-between text-left hover:bg-white/5 transition-colors"
                >
                  <span className="font-medium text-white">{faq.q}</span>
                  {expandedFaq === i ? (
                    <ChevronUp className="w-5 h-5 text-[#71717a]" />
                  ) : (
                    <ChevronDown className="w-5 h-5 text-[#71717a]" />
                  )}
                </button>
                {expandedFaq === i && (
                  <div className="px-6 pb-4 text-[#a1a1aa] text-sm leading-relaxed">
                    {faq.a}
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Final CTA */}
      <section className="py-24 px-6">
        <div className="max-w-4xl mx-auto text-center">
          <h2 className="text-4xl md:text-5xl font-bold mb-6">
            Still Here?
          </h2>
          <p className="text-xl text-[#a1a1aa] mb-10">
            Either explain it, break it, or start mining. <br/>
            The data isn&apos;t going anywhere.
          </p>

          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <a
              href="https://github.com/devinphillipdavis/dnalang"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center justify-center gap-2 px-8 py-4 bg-[#1c1c24] hover:bg-[#222230] text-white font-semibold rounded-xl border border-white/10 transition-all"
            >
              <Github className="w-5 h-5" />
              View Source
            </a>
            <Link
              href="/register"
              className="inline-flex items-center justify-center gap-2 px-8 py-4 bg-[#ff0040] hover:bg-[#cc0033] text-white font-semibold rounded-xl transition-all"
            >
              Join the Revolution
              <ArrowRight className="w-5 h-5" />
            </Link>
          </div>

          <p className="text-sm text-[#52525b] mt-8">
            Built by Agile Defense Systems LLC • DFARS Compliant • Louisville, KY
          </p>
        </div>
      </section>
    </div>
  );
}

function StatBox({
  icon,
  value,
  label,
  color
}: {
  icon: React.ReactNode;
  value: string;
  label: string;
  color: 'purple' | 'cyan' | 'yellow' | 'green';
}) {
  const colorClasses = {
    purple: 'from-purple-600/20 to-purple-900/20 border-purple-800/50 text-purple-400',
    cyan: 'from-cyan-600/20 to-cyan-900/20 border-cyan-800/50 text-cyan-400',
    yellow: 'from-yellow-600/20 to-yellow-900/20 border-yellow-800/50 text-yellow-400',
    green: 'from-green-600/20 to-green-900/20 border-green-800/50 text-green-400',
  };

  return (
    <div className={`p-6 rounded-xl bg-gradient-to-br ${colorClasses[color]} border text-center`}>
      <div className="flex justify-center mb-3">{icon}</div>
      <div className="text-3xl font-bold mb-1">{value}</div>
      <div className="text-sm text-[#71717a]">{label}</div>
    </div>
  );
}

function ChallengeCard({
  number,
  title,
  description,
  cta,
  href,
  color,
}: {
  number: string;
  title: string;
  description: string;
  cta: string;
  href: string;
  color: 'red' | 'yellow' | 'cyan';
}) {
  const borderColors = {
    red: 'border-red-800/50 hover:border-red-600/50',
    yellow: 'border-yellow-800/50 hover:border-yellow-600/50',
    cyan: 'border-cyan-800/50 hover:border-cyan-600/50',
  };

  const textColors = {
    red: 'text-red-400',
    yellow: 'text-yellow-400',
    cyan: 'text-cyan-400',
  };

  return (
    <div className={`p-6 bg-[#0b0b0f] rounded-xl border ${borderColors[color]} transition-colors`}>
      <div className={`text-4xl font-bold ${textColors[color]} mb-4`}>{number}</div>
      <h3 className="text-xl font-semibold text-white mb-3">{title}</h3>
      <p className="text-[#a1a1aa] text-sm mb-6">{description}</p>
      <a
        href={href}
        target="_blank"
        rel="noopener noreferrer"
        className={`inline-flex items-center gap-2 text-sm font-medium ${textColors[color]} hover:underline`}
      >
        {cta}
        <ExternalLink className="w-4 h-4" />
      </a>
    </div>
  );
}
