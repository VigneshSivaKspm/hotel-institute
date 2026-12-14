import { useState } from 'react';
import { Calculator, ChefHat, Plus, Save, Trash2 } from 'lucide-react';
import { useErpStore } from '../../store/useErpStore';
import { useActiveSandbox } from '../../hooks/useActiveSandbox';
import { useToast } from '../../context/ToastContext';
import { useDocumentTitle } from '../../hooks/useDocumentTitle';
import { PageHeader } from '../../components/PageHeader';
import { TrainingBanner } from '../../components/TrainingBanner';
import { Tabs } from '../../components/Tabs';
import { FormField, inputClass } from '../../components/FormField';
import { formatCurrency } from '../../utils/formatters';

export function TrainingCulinaryPage() {
  useDocumentTitle('Recipe Costing & Food Production');
  const { studentId, student, sandbox } = useActiveSandbox();
  const { hotelSaveRecipe, hotelLogFoodProduction } = useErpStore();
  const { showToast } = useToast();

  const [tab, setTab] = useState('costing');
  const [dishName, setDishName] = useState('Saffron Lamb Rogan Josh');
  const [portions, setPortions] = useState(4);
  const [yieldLossPct, setYieldLossPct] = useState(10);
  const [targetPrice, setTargetPrice] = useState(860);
  const [ingredients, setIngredients] = useState([
    { inventoryId: 'HINV-026', name: 'Mutton Curry Cut Premium', qty: 0.8, unit: 'kg', unitCost: 820 },
    { inventoryId: 'HINV-001', name: 'Amul Unsalted Butter', qty: 0.15, unit: 'kg', unitCost: 540 },
    { inventoryId: 'HINV-008', name: 'Red Onions Grade A', qty: 0.4, unit: 'kg', unitCost: 48 },
  ]);
  const [selectedInvId, setSelectedInvId] = useState(sandbox?.inventory?.[0]?.id || '');

  // Food Production Exercise state
  const [fpForm, setFpForm] = useState({
    exerciseTitle: 'Butcher Test & Yield Calculation',
    dish: 'Pan-Seared Norwegian Salmon',
    rawWeightKg: 5,
    usableWeightKg: 3.7,
    haccpTempC: 65,
  });

  if (!sandbox) return null;

  const rawBatchCost = ingredients.reduce((s, ing) => s + Number(ing.qty) * Number(ing.unitCost), 0);
  const adjustedBatchCost = rawBatchCost * (1 + Number(yieldLossPct || 0) / 100);
  const costPerPortion = portions > 0 ? adjustedBatchCost / Number(portions) : 0;
  const foodCostPct = targetPrice > 0 ? (costPerPortion / Number(targetPrice)) * 100 : 0;
  const contributionMargin = Number(targetPrice) - costPerPortion;

  const addIngredient = () => {
    const item = sandbox.inventory.find((i) => i.id === selectedInvId);
    if (!item) return;
    setIngredients((prev) => [
      ...prev,
      { inventoryId: item.id, name: item.name, qty: 0.25, unit: item.unit, unitCost: item.unitCost },
    ]);
  };

  const handleSaveRecipe = (e) => {
    e.preventDefault();
    hotelSaveRecipe(studentId, {
      dishName,
      category: 'Culinary Standard Recipe',
      portions: Number(portions),
      targetSellingPrice: Number(targetPrice),
      yieldLossPct: Number(yieldLossPct),
      ingredients,
      notes: `Food Cost: ${foodCostPct.toFixed(1)}% | Cost/Portion: ${formatCurrency(costPerPortion, true)}`,
    });
    showToast(`Saved standardized recipe card "${dishName}"`, 'success');
  };

  const handleLogProduction = (e) => {
    e.preventDefault();
    const raw = Number(fpForm.rawWeightKg || 1);
    const usable = Number(fpForm.usableWeightKg || 0);
    const yieldPct = Number(((usable / raw) * 100).toFixed(1));
    hotelLogFoodProduction(studentId, {
      ...fpForm,
      rawWeightKg: raw,
      usableWeightKg: usable,
      yieldPct,
      status: Number(fpForm.haccpTempC) >= 63 ? 'HACCP Safe' : 'Temp Alert (<63°C)',
    });
    showToast(`Logged production exercise (${yieldPct}% yield)`, 'success');
  };

  return (
    <div className="space-y-5">
      <TrainingBanner studentName={student?.name || sandbox.studentName} studentId={studentId} businessDate={sandbox.businessDate} />

      <PageHeader
        title="Recipe Costing & Food Production Exercises"
        subtitle="Calculate live dish food cost percentages using hotel store costs and complete HACCP/yield production exercises."
      />

      <Tabs
        activeTab={tab}
        onChange={setTab}
        tabs={[
          { key: 'costing', label: 'Standardized Recipe Costing Engine', count: sandbox.recipes.length, icon: Calculator },
          { key: 'production', label: 'Food Production & HACCP Exercises', count: sandbox.foodProductionLogs.length, icon: ChefHat },
        ]}
      />

      {tab === 'costing' ? (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
          <form onSubmit={handleSaveRecipe} className="lg:col-span-8 rounded-xl border border-slate-200 bg-white p-5 space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-4 gap-3">
              <FormField label="Dish Name" required className="sm:col-span-2">{(p) => <input {...p} type="text" value={dishName} onChange={(e) => setDishName(e.target.value)} className={inputClass} />}</FormField>
              <FormField label="Yield Portions">{(p) => <input {...p} type="number" min="1" value={portions} onChange={(e) => setPortions(e.target.value)} className={inputClass} />}</FormField>
              <FormField label="Trim/Waste Loss %">{(p) => <input {...p} type="number" min="0" max="40" value={yieldLossPct} onChange={(e) => setYieldLossPct(e.target.value)} className={inputClass} />}</FormField>
            </div>

            <div className="flex flex-wrap items-center gap-2 rounded-lg bg-slate-50 border border-slate-200 p-3">
              <select value={selectedInvId} onChange={(e) => setSelectedInvId(e.target.value)} className="flex-1 rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs">
                {sandbox.inventory.slice(0, 64).map((inv) => (
                  <option key={inv.id} value={inv.id}>{inv.name} ({formatCurrency(inv.unitCost)}/{inv.unit})</option>
                ))}
              </select>
              <button type="button" onClick={addIngredient} className="inline-flex items-center gap-1 rounded-lg bg-navy-900 px-3 py-1.5 text-xs font-semibold text-white">
                <Plus className="w-3.5 h-3.5" /> Add Ingredient
              </button>
            </div>

            <div className="divide-y divide-slate-100 border border-slate-200 rounded-lg overflow-hidden">
              {ingredients.map((ing, idx) => (
                <div key={idx} className="flex items-center justify-between gap-3 px-3 py-2 text-xs bg-white">
                  <span className="font-semibold text-slate-800 flex-1 truncate">{ing.name}</span>
                  <div className="flex items-center gap-2">
                    <input
                      type="number"
                      step="0.05"
                      min="0.01"
                      value={ing.qty}
                      onChange={(e) => {
                        const q = Number(e.target.value);
                        setIngredients((prev) => prev.map((x, i) => (i === idx ? { ...x, qty: q } : x)));
                      }}
                      className="w-20 rounded border border-slate-300 px-2 py-1 text-right font-mono"
                    />
                    <span className="w-10 text-slate-500">{ing.unit}</span>
                    <span className="w-20 text-right font-semibold tabular-nums">{formatCurrency(ing.qty * ing.unitCost, true)}</span>
                    <button type="button" onClick={() => setIngredients((p) => p.filter((_, i) => i !== idx))} className="text-red-600 p-1"><Trash2 className="w-3.5 h-3.5" /></button>
                  </div>
                </div>
              ))}
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 rounded-xl bg-navy-50/80 border border-navy-100 p-4 text-xs">
              <div><p className="text-slate-500">Cost / Portion</p><strong className="text-sm text-navy-900">{formatCurrency(costPerPortion, true)}</strong></div>
              <div>
                <label className="block text-slate-500">Menu Price (₹)</label>
                <input type="number" value={targetPrice} onChange={(e) => setTargetPrice(e.target.value)} className="w-24 rounded border border-slate-300 bg-white px-2 py-1 font-bold" />
              </div>
              <div><p className="text-slate-500">Food Cost %</p><strong className={`text-sm ${foodCostPct <= 32 ? 'text-emerald-700' : 'text-amber-700'}`}>{foodCostPct.toFixed(1)}%</strong></div>
              <div><p className="text-slate-500">Contribution Margin</p><strong className="text-sm text-emerald-700">{formatCurrency(contributionMargin, true)}</strong></div>
            </div>

            <button type="submit" className="inline-flex items-center gap-1.5 rounded-lg bg-navy-900 px-4 py-2 text-xs font-semibold text-white">
              <Save className="w-3.5 h-3.5" /> Save Recipe Card
            </button>
          </form>

          <div className="lg:col-span-4 rounded-xl border border-slate-200 bg-white overflow-hidden">
            <div className="border-b border-slate-200 bg-slate-50 px-4 py-3">
              <h2 className="text-xs font-bold text-navy-900">Saved Standardized Recipes ({sandbox.recipes.length})</h2>
            </div>
            <div className="divide-y divide-slate-100">
              {sandbox.recipes.map((r) => (
                <div key={r.id} className="p-3.5 text-xs space-y-1">
                  <strong className="text-navy-900">{r.dishName}</strong>
                  <p className="text-slate-500">{r.portions} Portions • Menu Price: {formatCurrency(r.targetSellingPrice)}</p>
                  <p className="text-[11px] text-emerald-700 font-medium">{r.notes}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
          <form onSubmit={handleLogProduction} className="lg:col-span-5 rounded-xl border border-slate-200 bg-white p-5 space-y-3">
            <h2 className="text-sm font-bold text-navy-900">Log Butcher Yield &amp; HACCP Temperature Exercise</h2>
            <FormField label="Exercise Title">{(p) => <input {...p} type="text" required value={fpForm.exerciseTitle} onChange={(e) => setFpForm({ ...fpForm, exerciseTitle: e.target.value })} className={inputClass} />}</FormField>
            <FormField label="Dish / Protein Fabrication">{(p) => <input {...p} type="text" required value={fpForm.dish} onChange={(e) => setFpForm({ ...fpForm, dish: e.target.value })} className={inputClass} />}</FormField>
            <div className="grid grid-cols-3 gap-2.5">
              <FormField label="AP Weight (kg)">{(p) => <input {...p} type="number" step="0.1" value={fpForm.rawWeightKg} onChange={(e) => setFpForm({ ...fpForm, rawWeightKg: e.target.value })} className={inputClass} />}</FormField>
              <FormField label="EP Usable (kg)">{(p) => <input {...p} type="number" step="0.1" value={fpForm.usableWeightKg} onChange={(e) => setFpForm({ ...fpForm, usableWeightKg: e.target.value })} className={inputClass} />}</FormField>
              <FormField label="Core Temp (°C)">{(p) => <input {...p} type="number" value={fpForm.haccpTempC} onChange={(e) => setFpForm({ ...fpForm, haccpTempC: e.target.value })} className={inputClass} />}</FormField>
            </div>
            <button type="submit" className="rounded-lg bg-navy-900 px-4 py-2 text-xs font-semibold text-white">Record Exercise Log</button>
          </form>

          <div className="lg:col-span-7 rounded-xl border border-slate-200 bg-white overflow-hidden">
            <div className="border-b border-slate-200 bg-slate-50 px-4 py-3">
              <h2 className="text-xs font-bold text-navy-900">Food Production Exercise Logs</h2>
            </div>
            <div className="divide-y divide-slate-100">
              {sandbox.foodProductionLogs.map((l) => (
                <div key={l.id} className="px-4 py-3 text-xs flex items-center justify-between gap-2">
                  <div>
                    <p className="font-bold text-navy-900">{l.exerciseTitle} — {l.dish}</p>
                    <p className="text-slate-500">AP: {l.rawWeightKg}kg → EP: {l.usableWeightKg}kg (Yield: <strong>{l.yieldPct}%</strong>) • Core Temp: {l.haccpTempC}°C</p>
                  </div>
                  <span className="rounded bg-emerald-50 border border-emerald-200 px-2 py-0.5 text-[10px] font-bold text-emerald-700">{l.status}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
