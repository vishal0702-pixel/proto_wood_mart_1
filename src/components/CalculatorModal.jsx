import React, { useState, useMemo } from 'react';
import { Calculator, ArrowLeftRight } from 'lucide-react';
import { BottomSheet } from './UI.jsx';
import { formatINR } from '../data/seedData.js';

const TO_FEET = {
  ft: 1,
  in: 1 / 12,
  cm: 1 / 30.48,
  mm: 1 / 304.8,
  m: 3.28084,
};

export default function CalculatorModal({ open, onClose, initialRate = 2350 }) {
  const [mode, setMode] = useState('volume'); // 'volume' | 'convert'
  const [len, setLen] = useState('8');
  const [lenUnit, setLenUnit] = useState('ft');
  const [wid, setWid] = useState('6');
  const [widUnit, setWidUnit] = useState('in');
  const [thk, setThk] = useState('2');
  const [thkUnit, setThkUnit] = useState('in');
  const [pieces, setPieces] = useState('12');
  const [wastage, setWastage] = useState('5');
  const [rate, setRate] = useState(String(initialRate));

  const [convVal, setConvVal] = useState('500');
  const [convFrom, setConvFrom] = useState('CFT');

  const calc = useMemo(() => {
    const l = (parseFloat(len) || 0) * TO_FEET[lenUnit];
    const w = (parseFloat(wid) || 0) * TO_FEET[widUnit];
    const t = (parseFloat(thk) || 0) * TO_FEET[thkUnit];
    const pcs = Math.max(1, parseInt(pieces, 10) || 1);
    const wst = Math.max(0, parseFloat(wastage) || 0);
    const singleCft = l * w * t;
    const totalCft = singleCft * pcs;
    const withWastage = totalCft * (1 + wst / 100);
    const cmt = withWastage * 0.0283168;
    const sqft = l * w * pcs;
    const sqm = sqft * 0.092903;
    const estCost = withWastage * (parseFloat(rate) || 0);
    return { singleCft, totalCft, withWastage, cmt, sqft, sqm, estCost };
  }, [len, lenUnit, wid, widUnit, thk, thkUnit, pieces, wastage, rate]);

  const converted = useMemo(() => {
    const v = parseFloat(convVal) || 0;
    const cft = convFrom === 'CFT' ? v : convFrom === 'CMT' ? v * 35.3147 : 0;
    const cmt = convFrom === 'CMT' ? v : convFrom === 'CFT' ? v * 0.0283168 : 0;
    const sqft = convFrom === 'Sq.ft' ? v : convFrom === 'Sq.m' ? v * 10.7639 : 0;
    const sqm = convFrom === 'Sq.m' ? v : convFrom === 'Sq.ft' ? v * 0.092903 : 0;
    return { cft, cmt, sqft, sqm };
  }, [convVal, convFrom]);

  return (
    <BottomSheet
      open={open}
      onClose={onClose}
      title="Timber & CFT Calculator"
      subtitle="CFT, CMT, Sq.ft, Sq.m & cost estimator"
    >
      <div className="wm-row mb-3" style={{ gap: 6 }}>
        <button
          type="button"
          className={`wm-chip ${mode === 'volume' ? 'active' : ''}`}
          onClick={() => setMode('volume')}
        >
          <Calculator size={13} /> Dimensions → CFT
        </button>
        <button
          type="button"
          className={`wm-chip ${mode === 'convert' ? 'active' : ''}`}
          onClick={() => setMode('convert')}
        >
          <ArrowLeftRight size={13} /> Unit Converter
        </button>
      </div>

      {mode === 'volume' ? (
        <>
          <div className="wm-grid-2">
            <div className="wm-field">
              <label className="wm-label" htmlFor="calc-len">Length</label>
              <div className="wm-row" style={{ gap: 4 }}>
                <input id="calc-len" className="wm-input tabular" type="number" min="0" value={len} onChange={(e) => setLen(e.target.value)} />
                <select className="wm-select" style={{ width: 72, padding: '8px 6px' }} value={lenUnit} onChange={(e) => setLenUnit(e.target.value)} aria-label="Length unit">
                  {Object.keys(TO_FEET).map((u) => <option key={u} value={u}>{u}</option>)}
                </select>
              </div>
            </div>
            <div className="wm-field">
              <label className="wm-label" htmlFor="calc-wid">Width</label>
              <div className="wm-row" style={{ gap: 4 }}>
                <input id="calc-wid" className="wm-input tabular" type="number" min="0" value={wid} onChange={(e) => setWid(e.target.value)} />
                <select className="wm-select" style={{ width: 72, padding: '8px 6px' }} value={widUnit} onChange={(e) => setWidUnit(e.target.value)} aria-label="Width unit">
                  {Object.keys(TO_FEET).map((u) => <option key={u} value={u}>{u}</option>)}
                </select>
              </div>
            </div>
            <div className="wm-field">
              <label className="wm-label" htmlFor="calc-thk">Thickness</label>
              <div className="wm-row" style={{ gap: 4 }}>
                <input id="calc-thk" className="wm-input tabular" type="number" min="0" value={thk} onChange={(e) => setThk(e.target.value)} />
                <select className="wm-select" style={{ width: 72, padding: '8px 6px' }} value={thkUnit} onChange={(e) => setThkUnit(e.target.value)} aria-label="Thickness unit">
                  {Object.keys(TO_FEET).map((u) => <option key={u} value={u}>{u}</option>)}
                </select>
              </div>
            </div>
            <div className="wm-field">
              <label className="wm-label" htmlFor="calc-pcs">Pieces</label>
              <input id="calc-pcs" className="wm-input tabular" type="number" min="1" value={pieces} onChange={(e) => setPieces(e.target.value)} />
            </div>
            <div className="wm-field">
              <label className="wm-label" htmlFor="calc-wst">Wastage (%)</label>
              <input id="calc-wst" className="wm-input tabular" type="number" min="0" max="50" value={wastage} onChange={(e) => setWastage(e.target.value)} />
            </div>
            <div className="wm-field">
              <label className="wm-label" htmlFor="calc-rate">Rate (₹ / CFT)</label>
              <input id="calc-rate" className="wm-input tabular" type="number" min="0" value={rate} onChange={(e) => setRate(e.target.value)} />
            </div>
          </div>

          <div className="wm-card-muted mt-2" style={{ borderColor: 'var(--wm-primary)' }}>
            <div className="wm-grid-2 mb-2">
              <div>
                <div className="text-xs text-muted">Total Volume (incl. wastage)</div>
                <div className="font-head tabular" style={{ fontSize: 22, fontWeight: 800, color: 'var(--wm-primary)' }}>
                  {calc.withWastage.toFixed(2)} CFT
                </div>
              </div>
              <div style={{ textAlign: 'right' }}>
                <div className="text-xs text-muted">Metric (CMT)</div>
                <div className="font-head tabular" style={{ fontSize: 20, fontWeight: 800 }}>
                  {calc.cmt.toFixed(3)} m³
                </div>
              </div>
            </div>
            <div className="wm-divider" />
            <div className="wm-kv"><span className="k">Per piece</span><span className="v tabular">{calc.singleCft.toFixed(3)} CFT</span></div>
            <div className="wm-kv"><span className="k">Net volume ({pieces || 1} pcs)</span><span className="v tabular">{calc.totalCft.toFixed(2)} CFT</span></div>
            <div className="wm-kv"><span className="k">Surface area</span><span className="v tabular">{calc.sqft.toFixed(2)} sq.ft ({calc.sqm.toFixed(2)} sq.m)</span></div>
            <div className="wm-kv"><span className="k">Estimated material cost (Excl. GST)</span><span className="v tabular" style={{ color: 'var(--wm-teak)' }}>{formatINR(calc.estCost)}</span></div>
            <div className="text-xs text-subtle mt-1">GST (18% typical for timber) shown extra at quotation stage.</div>
          </div>
        </>
      ) : (
        <>
          <div className="wm-grid-2">
            <div className="wm-field">
              <label className="wm-label" htmlFor="conv-val">Enter Value</label>
              <input id="conv-val" className="wm-input tabular" type="number" min="0" value={convVal} onChange={(e) => setConvVal(e.target.value)} />
            </div>
            <div className="wm-field">
              <label className="wm-label" htmlFor="conv-from">From Unit</label>
              <select id="conv-from" className="wm-select" value={convFrom} onChange={(e) => setConvFrom(e.target.value)}>
                <option value="CFT">CFT (Cubic Feet)</option>
                <option value="CMT">CMT (Cubic Metre)</option>
                <option value="Sq.ft">Sq.ft (Square Feet)</option>
                <option value="Sq.m">Sq.m (Square Metre)</option>
              </select>
            </div>
          </div>

          <div className="wm-card-muted mt-2">
            {(convFrom === 'CFT' || convFrom === 'CMT') ? (
              <>
                <div className="wm-kv"><span className="k">Cubic Feet (CFT)</span><span className="v tabular">{converted.cft.toFixed(2)} CFT</span></div>
                <div className="wm-kv"><span className="k">Cubic Metre (CMT)</span><span className="v tabular">{converted.cmt.toFixed(3)} CMT</span></div>
                <p className="text-xs text-subtle mt-2">Standard timber conversion: 1 CMT = 35.3147 CFT.</p>
              </>
            ) : (
              <>
                <div className="wm-kv"><span className="k">Square Feet (Sq.ft)</span><span className="v tabular">{converted.sqft.toFixed(2)} sq.ft</span></div>
                <div className="wm-kv"><span className="k">Square Metre (Sq.m)</span><span className="v tabular">{converted.sqm.toFixed(2)} sq.m</span></div>
                <p className="text-xs text-subtle mt-2">Standard board conversion: 1 Sq.m = 10.7639 Sq.ft.</p>
              </>
            )}
          </div>
        </>
      )}
    </BottomSheet>
  );
}
