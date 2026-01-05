
import React, { useState, useMemo } from 'react';
import { CalcMode, CalculationResult, SingleResult } from './types';

// --- 子组件 ---

const Header: React.FC = () => (
  <header className="mb-10 text-center md:text-left">
    <h1 className="text-3xl font-extrabold text-emerald-500 tracking-tight flex items-center justify-center md:justify-start gap-3">
      <span className="bg-emerald-500 text-black px-3 py-1 rounded-sm text-2xl">GEEK</span>
      <span className="font-sans">利润分析仪</span>
    </h1>
    <p className="text-slate-500 text-sm mt-3 font-medium tracking-wide">极简、高精度的商业定价计算与方案对比核心</p>
  </header>
);

const TabButton: React.FC<{ 
  active: boolean; 
  onClick: () => void; 
  label: string;
  icon: React.ReactNode;
}> = ({ active, onClick, label, icon }) => (
  <button
    onClick={onClick}
    className={`flex items-center gap-2 px-8 py-4 border-b-2 transition-all duration-300 font-bold text-sm ${
      active 
        ? 'border-emerald-500 text-emerald-400 bg-emerald-500/5' 
        : 'border-slate-800 text-slate-500 hover:text-slate-300 hover:bg-slate-900/50'
    }`}
  >
    {icon}
    <span className="tracking-widest">{label}</span>
  </button>
);

const ResultCard: React.FC<{ 
  title: string; 
  result: SingleResult; 
  isComparison?: boolean;
  accentColor?: string;
}> = ({ title, result, isComparison, accentColor = 'text-emerald-400' }) => {
  return (
    <div className={`space-y-6 ${isComparison ? 'p-4 border border-slate-800 rounded-lg bg-slate-900/20' : ''}`}>
      {isComparison && <h3 className="text-[10px] text-slate-600 font-black uppercase tracking-[0.2em] border-b border-slate-800 pb-2">{title}</h3>}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-y-8 gap-x-6">
        <ResultField label="利润总额" value={result.profitAmount} suffix="¥" color={result.profitAmount >= 0 ? accentColor : 'text-rose-500'} />
        <ResultField label="销售利润率" value={result.margin} suffix="%" color={result.margin >= 0 ? 'text-cyan-400' : 'text-rose-500'} />
        <ResultField label="成本利润率" value={result.markup} suffix="%" color="text-amber-400" />
        <ResultField label="建议/实际售价" value={result.sellingPrice} suffix="¥" color={accentColor} />
      </div>
    </div>
  );
};

const ResultField: React.FC<{ label: string; value: string | number; suffix?: string; color?: string }> = ({ 
  label, value, suffix = '', color = 'text-emerald-400' 
}) => {
  const [copied, setCopied] = useState(false);

  const formattedValue = typeof value === 'number' 
    ? value.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 }) 
    : value;

  const handleCopy = () => {
    const textToCopy = formattedValue.toString().replace(/,/g, '');
    navigator.clipboard.writeText(textToCopy);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="flex flex-col gap-1 result-group relative">
      <div className="flex justify-between items-center h-4">
        <span className="text-[10px] text-slate-500 font-bold uppercase tracking-widest">{label}</span>
        <button 
          onClick={handleCopy}
          className={`copy-btn p-1 rounded bg-slate-800 hover:bg-slate-700 transition-colors ${copied ? 'text-emerald-400' : 'text-slate-400'}`}
          title="复制"
        >
          {copied ? (
            <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="3" d="M5 13l4 4L19 7" /></svg>
          ) : (
            <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M8 5H6a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2v-1M8 5a2 2 0 002 2h2a2 2 0 002-2M8 5a2 2 0 012-2h2a2 2 0 012 2m0 0h2a2 2 0 012 2v3m2 4H10m0 0l3-3m-3 3l3 3" /></svg>
          )}
        </button>
      </div>
      <div className={`text-xl font-black ${color} neon-text tabular-nums flex items-baseline gap-1 leading-tight`}>
        {formattedValue}
        <span className="text-[10px] font-bold opacity-50">{suffix}</span>
      </div>
    </div>
  );
};

// --- 主应用 ---

const App: React.FC = () => {
  const [mode, setMode] = useState<CalcMode>(CalcMode.MARGIN_SOLVER);
  
  // 输入状态
  const [cost, setCost] = useState<string>('100.00');
  const [price, setPrice] = useState<string>('150.00');
  const [targetMargin1, setTargetMargin1] = useState<string>('30.00');
  const [targetMargin2, setTargetMargin2] = useState<string>('');

  const clearInputs = () => {
    setCost('');
    setPrice('');
    setTargetMargin1('');
    setTargetMargin2('');
  };

  // 计算逻辑
  const results: CalculationResult = useMemo(() => {
    const c = parseFloat(cost) || 0;
    
    const calculateSingle = (pOrM: number, isPrice: boolean): SingleResult => {
      if (isPrice) {
        const profit = pOrM - c;
        const margin = pOrM !== 0 ? (profit / pOrM) * 100 : 0;
        const markup = c !== 0 ? (profit / c) * 100 : 0;
        return { profitAmount: profit, margin, markup, sellingPrice: pOrM };
      } else {
        const sellingPrice = pOrM < 100 ? c / (1 - (pOrM / 100)) : 0;
        const profit = sellingPrice - c;
        const markup = c !== 0 ? (profit / c) * 100 : 0;
        return { profitAmount: profit, margin: pOrM, markup, sellingPrice };
      }
    };

    if (mode === CalcMode.MARGIN_SOLVER) {
      return {
        primary: calculateSingle(parseFloat(price) || 0, true),
        costPrice: c
      };
    } else {
      const tm1 = parseFloat(targetMargin1) || 0;
      const tm2Raw = parseFloat(targetMargin2);
      const hasSecondary = !isNaN(tm2Raw);
      
      return {
        primary: calculateSingle(tm1, false),
        secondary: hasSecondary ? calculateSingle(tm2Raw, false) : undefined,
        costPrice: c
      };
    }
  }, [mode, cost, price, targetMargin1, targetMargin2]);

  const handleNumericInput = (val: string, setter: (s: string) => void) => {
    if (/^-?\d*\.?\d*$/.test(val)) {
      setter(val);
    }
  };

  return (
    <div className="max-w-5xl mx-auto px-6 py-12">
      <Header />

      <main className="geek-border bg-[#0a0a0a] rounded-xl overflow-hidden shadow-2xl">
        {/* 顶部导航 */}
        <div className="flex border-b border-slate-800 bg-[#0d1117] items-center justify-between pr-6">
          <div className="flex">
            <TabButton 
              active={mode === CalcMode.MARGIN_SOLVER} 
              onClick={() => setMode(CalcMode.MARGIN_SOLVER)}
              label="利润分析"
              icon={<svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" /></svg>}
            />
            <TabButton 
              active={mode === CalcMode.PRICE_SOLVER} 
              onClick={() => setMode(CalcMode.PRICE_SOLVER)}
              label="售价对比"
              icon={<svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M8 7h12m0 0l-4-4m4 4l-4 4m0 6H4m0 0l4 4m-4-4l4-4" /></svg>}
            />
          </div>
          <button 
            onClick={clearInputs}
            className="flex items-center gap-2 text-[10px] font-bold text-slate-500 hover:text-rose-500 transition-colors uppercase tracking-widest group"
          >
            <svg className="w-3.5 h-3.5 group-hover:rotate-90 transition-transform" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" /></svg>
            一键清空
          </button>
        </div>

        <div className="p-10 grid lg:grid-cols-12 gap-12">
          {/* 左侧：输入区 */}
          <div className="lg:col-span-5 space-y-8">
            <h2 className="text-slate-500 text-[10px] font-black uppercase tracking-[0.3em] flex items-center gap-3">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 shadow-[0_0_8px_#10b981]"></span>
              INPUT / 输入
            </h2>

            <div className="space-y-6">
              <div className="group">
                <label className="block text-slate-400 text-[11px] font-bold mb-2 transition-colors group-focus-within:text-emerald-400 uppercase tracking-widest">单位成本价 (Cost)</label>
                <div className="relative">
                  <span className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-600 font-bold">¥</span>
                  <input 
                    type="text" 
                    value={cost}
                    onChange={(e) => handleNumericInput(e.target.value, setCost)}
                    className="geek-input w-full pl-9 pr-4 py-4 rounded-lg text-xl font-bold"
                    placeholder="0.00"
                  />
                </div>
              </div>

              {mode === CalcMode.MARGIN_SOLVER ? (
                <div className="group animate-in fade-in slide-in-from-left-2 duration-300">
                  <label className="block text-slate-400 text-[11px] font-bold mb-2 transition-colors group-focus-within:text-emerald-400 uppercase tracking-widest">销售价 (Sell Price)</label>
                  <div className="relative">
                    <span className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-600 font-bold">¥</span>
                    <input 
                      type="text" 
                      value={price}
                      onChange={(e) => handleNumericInput(e.target.value, setPrice)}
                      className="geek-input w-full pl-9 pr-4 py-4 rounded-lg text-xl font-bold"
                      placeholder="0.00"
                    />
                  </div>
                </div>
              ) : (
                <div className="grid grid-cols-1 gap-6 animate-in fade-in slide-in-from-left-2 duration-300">
                  <div className="group">
                    <label className="block text-slate-400 text-[11px] font-bold mb-2 transition-colors group-focus-within:text-emerald-400 uppercase tracking-widest">目标利润率 A (%)</label>
                    <div className="relative">
                      <input 
                        type="text" 
                        value={targetMargin1}
                        onChange={(e) => handleNumericInput(e.target.value, setTargetMargin1)}
                        className="geek-input w-full px-4 py-4 rounded-lg text-xl font-bold border-emerald-900/50"
                        placeholder="30.00"
                      />
                      <span className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-600 font-bold">%</span>
                    </div>
                  </div>
                  <div className="group">
                    <label className="block text-slate-400 text-[11px] font-bold mb-2 transition-colors group-focus-within:text-emerald-400 uppercase tracking-widest">目标利润率 B (%) (选填对比)</label>
                    <div className="relative">
                      <input 
                        type="text" 
                        value={targetMargin2}
                        onChange={(e) => handleNumericInput(e.target.value, setTargetMargin2)}
                        className="geek-input w-full px-4 py-4 rounded-lg text-xl font-bold border-cyan-900/50"
                        placeholder="对比方案..."
                      />
                      <span className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-600 font-bold">%</span>
                    </div>
                  </div>
                </div>
              )}
            </div>
            
            <div className="pt-6 border-t border-slate-900">
               <div className="flex flex-wrap gap-4 text-[9px] text-slate-700 font-bold uppercase tracking-wider">
                  <span className="flex items-center gap-1.5"><span className="w-1 h-1 rounded-full bg-emerald-900"></span> 瞬时差分计算</span>
                  <span className="flex items-center gap-1.5"><span className="w-1 h-1 rounded-full bg-emerald-900"></span> 方案对比模式</span>
                  <span className="flex items-center gap-1.5"><span className="w-1 h-1 rounded-full bg-emerald-900"></span> 剪贴板热键已启用</span>
               </div>
            </div>
          </div>

          {/* 右侧：结果展示区 */}
          <div className="lg:col-span-7 bg-[#0f172a]/40 p-10 rounded-2xl border border-slate-800/60 backdrop-blur-md relative overflow-hidden group/matrix">
            <div className="absolute top-0 right-0 p-4">
               <div className="text-[8px] font-mono text-emerald-900/40 select-none">BUFFER_0xAA_READY</div>
            </div>

            <h2 className="text-slate-500 text-[10px] font-black uppercase tracking-[0.3em] mb-10 flex items-center justify-between">
              <span>OUTPUT / 分析矩阵</span>
              <span className="h-px bg-slate-800 flex-1 ml-4"></span>
            </h2>

            <div className="space-y-12">
              <ResultCard 
                title={results.secondary ? "方案 A" : "主要分析结果"} 
                result={results.primary} 
                isComparison={!!results.secondary}
                accentColor="text-emerald-400"
              />

              {results.secondary && (
                <div className="animate-in fade-in zoom-in-95 duration-500">
                  <ResultCard 
                    title="方案 B (对比)" 
                    result={results.secondary} 
                    isComparison={true}
                    accentColor="text-cyan-400"
                  />
                  
                  {/* 差异分析小条 */}
                  <div className="mt-6 pt-4 border-t border-slate-800 flex justify-between items-center text-[10px] font-bold text-slate-500 italic">
                    <span>售价差异: <span className="text-white">¥{(results.secondary.sellingPrice - results.primary.sellingPrice).toFixed(2)}</span></span>
                    <span>利润差异: <span className="text-white">¥{(results.secondary.profitAmount - results.primary.profitAmount).toFixed(2)}</span></span>
                  </div>
                </div>
              )}
            </div>

            <div className="mt-14 p-5 bg-emerald-500/5 border border-emerald-500/10 rounded-xl">
              <div className="flex items-center justify-between mb-3">
                <span className="text-[10px] text-emerald-500/60 font-black tracking-widest uppercase">效率热力图</span>
                <span className="text-[10px] font-bold text-emerald-400/80 uppercase">Primary: {results.primary.margin.toFixed(1)}%</span>
              </div>
              <div className="h-1.5 bg-slate-800 rounded-full overflow-hidden flex">
                <div 
                  className="h-full bg-gradient-to-r from-emerald-600 to-emerald-400 transition-all duration-700 ease-out"
                  style={{ width: `${Math.min(Math.max(results.primary.margin, 0), 100)}%` }}
                ></div>
                {results.secondary && (
                   <div 
                    className="h-full bg-cyan-600 transition-all duration-700 ease-out border-l border-black/20"
                    style={{ width: `${Math.min(Math.max(results.secondary.margin - results.primary.margin, 0), 100)}%` }}
                  ></div>
                )}
              </div>
              <p className="text-[10px] text-slate-600 mt-3 text-center font-medium">
                当前定价策略下的获利潜能分布图
              </p>
            </div>
          </div>
        </div>
      </main>

      <footer className="mt-16 text-center">
        <div className="flex justify-center flex-wrap gap-10 text-[10px] text-slate-700 font-bold uppercase tracking-[0.4em]">
          <span className="hover:text-emerald-500 cursor-pointer transition-colors">算法内核 v1.0.4</span>
          <span className="hover:text-emerald-500 cursor-pointer transition-colors">高精度浮点处理</span>
          <span className="hover:text-emerald-500 cursor-pointer transition-colors">极客社区</span>
        </div>
        <div className="mt-8 py-4 border-t border-slate-900 inline-block px-10">
          <p className="text-[10px] text-slate-800 font-mono tracking-tighter">
            &gt; CPU: <span className="text-emerald-900">IDLE</span> // MEM: 12.4MB // THREADS: ACTIVE //对比引擎: ON
          </p>
        </div>
      </footer>
    </div>
  );
};

export default App;
