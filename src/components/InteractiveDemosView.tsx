import React, { useState } from 'react';
import { Brain, Cpu, Layers, Network, Play, RotateCcw, Sigma, Zap } from 'lucide-react';

type DemoTab = 'ds' | 'os' | 'network' | 'math' | 'electronics' | 'ai';

export const InteractiveDemosView: React.FC = () => {
  const [tab, setTab] = useState<DemoTab>('ds');

  // Data Structures: Stack
  const [stack, setStack] = useState<number[]>([10, 25]);
  const [stackInput, setStackInput] = useState('42');
  const [dsLog, setDsLog] = useState('Stack initialized with [10, 25] (Top = 25).');

  // OS: CPU Scheduling (FCFS / RR)
  const [quantum, setQuantum] = useState(2);
  const processes = [
    { id: 'P1', burst: 5 },
    { id: 'P2', burst: 3 },
    { id: 'P3', burst: 4 },
  ];
  const computeRoundRobin = () => {
    const rem = processes.map((p) => ({ ...p, left: p.burst, finish: 0 }));
    const gantt: Array<{ id: string; start: number; end: number }> = [];
    let t = 0;
    let done = false;
    while (!done) {
      done = true;
      for (const p of rem) {
        if (p.left > 0) {
          done = false;
          const run = Math.min(quantum, p.left);
          gantt.push({ id: p.id, start: t, end: t + run });
          t += run;
          p.left -= run;
          if (p.left === 0) p.finish = t;
        }
      }
    }
    const avgTurnaround = (rem.reduce((s, p) => s + p.finish, 0) / rem.length).toFixed(2);
    const avgWaiting = (rem.reduce((s, p) => s + (p.finish - p.burst), 0) / rem.length).toFixed(2);
    return { gantt, avgTurnaround, avgWaiting };
  };
  const rrResult = computeRoundRobin();

  // Network: Packet Hop Simulator
  const [hop, setHop] = useState(0);
  const hops = ['Client (TTL: 64)', 'Router A (TTL: 63)', 'Router B (TTL: 62)', 'Server (Delivered ✓)'];

  // Math: Quadratic Grapher y = a*x^2 + b*x + c
  const [coefA, setCoefA] = useState(0.5);
  const [coefB, setCoefB] = useState(0);
  const [coefC, setCoefC] = useState(-2);

  // Electronics: Logic Gates
  const [gateType, setGateType] = useState<'AND' | 'OR' | 'XOR' | 'NAND' | 'NOR'>('AND');
  const [inputA, setInputA] = useState(1);
  const [inputB, setInputB] = useState(0);
  const gateOutput = (() => {
    if (gateType === 'AND') return inputA & inputB;
    if (gateType === 'OR') return inputA | inputB;
    if (gateType === 'XOR') return inputA ^ inputB;
    if (gateType === 'NAND') return (inputA & inputB) ^ 1;
    return (inputA | inputB) ^ 1;
  })();

  // AI: Perceptron
  const [x1, setX1] = useState(1);
  const [x2, setX2] = useState(0.5);
  const [w1, setW1] = useState(0.8);
  const [w2, setW2] = useState(-0.4);
  const [bias, setBias] = useState(-0.2);
  const weightedSum = x1 * w1 + x2 * w2 + bias;
  const perceptronOut = weightedSum >= 0 ? 1 : 0;

  const mathPoints = Array.from({ length: 41 }, (_, i) => {
    const x = (i - 20) * 0.25; // -5 to +5
    const y = coefA * x * x + coefB * x + coefC;
    const svgX = 150 + x * 24;
    const svgY = 100 - y * 12;
    return `${svgX},${Math.max(5, Math.min(195, svgY))}`;
  }).join(' ');

  return (
    <div className="max-w-6xl mx-auto space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">Interactive Concept Demonstrations</h1>
        <p className="text-sm text-slate-600">
          Experiment with live, step-by-step simulations to build deep intuition.
        </p>
      </div>

      <div className="flex flex-wrap gap-2">
        {[
          { id: 'ds', label: 'Data Structures (Stack)', icon: Layers },
          { id: 'os', label: 'OS CPU Scheduling (RR)', icon: Cpu },
          { id: 'network', label: 'Network Packet Hops', icon: Network },
          { id: 'math', label: 'Math Function Grapher', icon: Sigma },
          { id: 'electronics', label: 'Logic Gates', icon: Zap },
          { id: 'ai', label: 'AI Perceptron', icon: Brain },
        ].map((item) => {
          const Icon = item.icon;
          return (
            <button
              key={item.id}
              onClick={() => setTab(item.id as DemoTab)}
              className={`px-4 py-2 rounded-xl text-sm font-semibold flex items-center gap-2 transition ${
                tab === item.id
                  ? 'bg-indigo-600 text-white'
                  : 'bg-white border border-slate-200 text-slate-700 hover:bg-slate-50'
              }`}
            >
              <Icon className="w-4 h-4" /> {item.label}
            </button>
          );
        })}
      </div>

      <div className="bg-white rounded-2xl border border-slate-200 p-6">
        {tab === 'ds' && (
          <div className="space-y-4">
            <h2 className="text-lg font-bold text-slate-900">Stack (LIFO — Last In, First Out)</h2>
            <div className="flex flex-wrap gap-2">
              <input
                type="number"
                value={stackInput}
                onChange={(e) => setStackInput(e.target.value)}
                className="w-28 px-3 py-2 text-sm border border-slate-200 rounded-xl"
              />
              <button
                onClick={() => {
                  const val = Number(stackInput);
                  if (Number.isNaN(val)) return;
                  setStack((s) => [...s, val]);
                  setDsLog(`Pushed ${val} onto the top of the stack.`);
                }}
                className="px-4 py-2 rounded-xl bg-indigo-600 text-white text-sm font-semibold"
              >
                Push
              </button>
              <button
                onClick={() => {
                  if (stack.length === 0) {
                    setDsLog('Stack Underflow! Cannot pop from an empty stack.');
                    return;
                  }
                  const top = stack[stack.length - 1];
                  setStack((s) => s.slice(0, -1));
                  setDsLog(`Popped ${top} from the top of the stack.`);
                }}
                className="px-4 py-2 rounded-xl bg-amber-600 text-white text-sm font-semibold"
              >
                Pop
              </button>
              <button
                onClick={() => {
                  setStack([10, 25]);
                  setDsLog('Stack reset to [10, 25].');
                }}
                className="px-3 py-2 rounded-xl border border-slate-200 text-slate-600 text-sm flex items-center gap-1"
              >
                <RotateCcw className="w-4 h-4" /> Reset
              </button>
            </div>
            <p className="text-xs font-mono text-indigo-700 bg-indigo-50 px-3 py-2 rounded-lg">{dsLog}</p>
            <div className="flex flex-col-reverse items-center gap-2 p-4 bg-slate-50 rounded-xl min-h-[180px] justify-start">
              {stack.length === 0 ? (
                <span className="text-sm text-slate-400">Empty Stack</span>
              ) : (
                stack.map((val, idx) => (
                  <div
                    key={idx}
                    className={`w-40 py-2 text-center rounded-lg font-mono text-sm font-bold border ${
                      idx === stack.length - 1
                        ? 'bg-indigo-600 text-white border-indigo-700'
                        : 'bg-white text-slate-800 border-slate-300'
                    }`}
                  >
                    {val} {idx === stack.length - 1 ? '← TOP' : ''}
                  </div>
                ))
              )}
            </div>
          </div>
        )}

        {tab === 'os' && (
          <div className="space-y-4">
            <div className="flex items-center justify-between flex-wrap gap-3">
              <h2 className="text-lg font-bold text-slate-900">Round Robin CPU Scheduling</h2>
              <label className="text-sm font-medium text-slate-700 flex items-center gap-2">
                Time Quantum:
                <input
                  type="range"
                  min={1}
                  max={5}
                  value={quantum}
                  onChange={(e) => setQuantum(Number(e.target.value))}
                />
                <span className="font-mono font-bold text-indigo-600">{quantum} ms</span>
              </label>
            </div>
            <div className="flex flex-wrap gap-2">
              {rrResult.gantt.map((g, idx) => (
                <div key={idx} className="px-3 py-2 rounded-lg bg-indigo-50 border border-indigo-200 text-xs font-mono">
                  <div className="font-bold text-indigo-900">{g.id}</div>
                  <div className="text-indigo-600">{g.start}→{g.end}ms</div>
                </div>
              ))}
            </div>
            <div className="grid grid-cols-2 gap-4 pt-2">
              <div className="p-3 rounded-xl bg-slate-50">
                <div className="text-xs text-slate-500">Avg Turnaround Time</div>
                <div className="text-xl font-bold text-slate-900">{rrResult.avgTurnaround} ms</div>
              </div>
              <div className="p-3 rounded-xl bg-slate-50">
                <div className="text-xs text-slate-500">Avg Waiting Time</div>
                <div className="text-xl font-bold text-slate-900">{rrResult.avgWaiting} ms</div>
              </div>
            </div>
          </div>
        )}

        {tab === 'network' && (
          <div className="space-y-4">
            <h2 className="text-lg font-bold text-slate-900">Packet Transmission & TTL</h2>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
              {hops.map((label, idx) => (
                <div
                  key={label}
                  className={`p-4 rounded-xl border text-center text-sm font-semibold transition ${
                    idx === hop
                      ? 'bg-indigo-600 text-white border-indigo-700'
                      : idx < hop
                      ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                      : 'bg-slate-50 text-slate-500 border-slate-200'
                  }`}
                >
                  {label}
                </div>
              ))}
            </div>
            <div className="flex gap-2">
              <button
                onClick={() => setHop((h) => (h < hops.length - 1 ? h + 1 : 0))}
                className="px-4 py-2 rounded-xl bg-indigo-600 text-white text-sm font-semibold flex items-center gap-1.5"
              >
                <Play className="w-4 h-4" /> {hop < hops.length - 1 ? 'Next Hop' : 'Restart'}
              </button>
            </div>
          </div>
        )}

        {tab === 'math' && (
          <div className="space-y-4">
            <h2 className="text-lg font-bold text-slate-900">Quadratic Grapher: y = {coefA}x² + {coefB}x + {coefC}</h2>
            <div className="grid grid-cols-3 gap-4">
              <label className="text-xs font-semibold text-slate-600">
                a = {coefA}
                <input type="range" min={-2} max={2} step={0.25} value={coefA} onChange={(e) => setCoefA(Number(e.target.value))} className="w-full" />
              </label>
              <label className="text-xs font-semibold text-slate-600">
                b = {coefB}
                <input type="range" min={-4} max={4} step={0.5} value={coefB} onChange={(e) => setCoefB(Number(e.target.value))} className="w-full" />
              </label>
              <label className="text-xs font-semibold text-slate-600">
                c = {coefC}
                <input type="range" min={-5} max={5} step={0.5} value={coefC} onChange={(e) => setCoefC(Number(e.target.value))} className="w-full" />
              </label>
            </div>
            <svg viewBox="0 0 300 200" className="w-full max-w-md h-52 bg-slate-50 rounded-xl border border-slate-200 mx-auto">
              <line x1="0" y1="100" x2="300" y2="100" stroke="#cbd5e1" strokeWidth="1" />
              <line x1="150" y1="0" x2="150" y2="200" stroke="#cbd5e1" strokeWidth="1" />
              <polyline fill="none" stroke="#4f46e5" strokeWidth="2.5" points={mathPoints} />
            </svg>
          </div>
        )}

        {tab === 'electronics' && (
          <div className="space-y-4">
            <h2 className="text-lg font-bold text-slate-900">Digital Logic Gates Simulator</h2>
            <div className="flex flex-wrap gap-2">
              {(['AND', 'OR', 'XOR', 'NAND', 'NOR'] as const).map((g) => (
                <button
                  key={g}
                  onClick={() => setGateType(g)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-bold ${
                    gateType === g ? 'bg-indigo-600 text-white' : 'bg-slate-100 text-slate-700'
                  }`}
                >
                  {g}
                </button>
              ))}
            </div>
            <div className="flex flex-wrap items-center gap-6 p-5 bg-slate-50 rounded-xl">
              <button
                onClick={() => setInputA(inputA ? 0 : 1)}
                className={`px-4 py-2 rounded-xl font-mono text-sm font-bold ${
                  inputA ? 'bg-emerald-600 text-white' : 'bg-white border border-slate-300 text-slate-700'
                }`}
              >
                Input A = {inputA}
              </button>
              <button
                onClick={() => setInputB(inputB ? 0 : 1)}
                className={`px-4 py-2 rounded-xl font-mono text-sm font-bold ${
                  inputB ? 'bg-emerald-600 text-white' : 'bg-white border border-slate-300 text-slate-700'
                }`}
              >
                Input B = {inputB}
              </button>
              <div className="text-sm font-bold text-slate-500">→ {gateType} →</div>
              <div
                className={`px-5 py-2 rounded-xl font-mono text-sm font-bold ${
                  gateOutput ? 'bg-indigo-600 text-white' : 'bg-slate-200 text-slate-700'
                }`}
              >
                Output = {gateOutput}
              </div>
            </div>
          </div>
        )}

        {tab === 'ai' && (
          <div className="space-y-4">
            <h2 className="text-lg font-bold text-slate-900">Artificial Intelligence: Single Perceptron</h2>
            <div className="grid grid-cols-2 md:grid-cols-5 gap-3">
              <label className="text-xs font-semibold text-slate-600">
                x₁ = {x1}
                <input type="range" min={0} max={1} step={0.1} value={x1} onChange={(e) => setX1(Number(e.target.value))} className="w-full" />
              </label>
              <label className="text-xs font-semibold text-slate-600">
                w₁ = {w1}
                <input type="range" min={-2} max={2} step={0.1} value={w1} onChange={(e) => setW1(Number(e.target.value))} className="w-full" />
              </label>
              <label className="text-xs font-semibold text-slate-600">
                x₂ = {x2}
                <input type="range" min={0} max={1} step={0.1} value={x2} onChange={(e) => setX2(Number(e.target.value))} className="w-full" />
              </label>
              <label className="text-xs font-semibold text-slate-600">
                w₂ = {w2}
                <input type="range" min={-2} max={2} step={0.1} value={w2} onChange={(e) => setW2(Number(e.target.value))} className="w-full" />
              </label>
              <label className="text-xs font-semibold text-slate-600">
                bias b = {bias}
                <input type="range" min={-2} max={2} step={0.1} value={bias} onChange={(e) => setBias(Number(e.target.value))} className="w-full" />
              </label>
            </div>
            <div className="p-4 rounded-xl bg-slate-50 flex flex-wrap items-center justify-between gap-4">
              <div className="text-sm font-mono text-slate-700">
                z = ({x1} × {w1}) + ({x2} × {w2}) + ({bias}) = <span className="font-bold text-indigo-700">{weightedSum.toFixed(2)}</span>
              </div>
              <div
                className={`px-4 py-2 rounded-xl font-mono text-sm font-bold ${
                  perceptronOut ? 'bg-emerald-600 text-white' : 'bg-slate-200 text-slate-700'
                }`}
              >
                Step Output: {perceptronOut} {perceptronOut ? '(Activated)' : '(Inactive)'}
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
