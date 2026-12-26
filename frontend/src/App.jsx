import React, { useCallback, useEffect, useState } from 'react';
import {
  Calendar,
  Check,
  CheckCircle2,
  Droplets,
  Flame,
  GlassWater,
  Pencil,
  Plus,
  Settings,
  Target,
  Trash2,
  X,
} from 'lucide-react';
import { waterApi } from './api/waterApi';
import {
  formatShortDate,
  formatShortDay,
  formatTime,
  formatVolume,
  getLocalDateKey,
} from './utils/dateUtils';

const DRINK_LABELS = {
  water: 'Pure Water',
  sparkling: 'Sparkling',
  herbal_tea: 'Herbal Tea',
  electrolyte: 'Electrolyte',
};

const RING_SIZE = 210;
const STROKE_WIDTH = 16;
const RADIUS = (RING_SIZE - STROKE_WIDTH) / 2;
const CIRCUMFERENCE = 2 * Math.PI * RADIUS;

export default function App() {
  const [selectedDate, setSelectedDate] = useState(() => getLocalDateKey());
  const [historyDays, setHistoryDays] = useState(7);
  const [summary, setSummary] = useState(null);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  // Custom intake form
  const [customAmount, setCustomAmount] = useState('300');
  const [drinkType, setDrinkType] = useState('water');
  const [note, setNote] = useState('');

  // Inline log edit state
  const [editingId, setEditingId] = useState(null);
  const [editAmount, setEditAmount] = useState('');
  const [editDrinkType, setEditDrinkType] = useState('water');
  const [editNote, setEditNote] = useState('');

  // Goal modal state
  const [showGoalModal, setShowGoalModal] = useState(false);
  const [goalForm, setGoalForm] = useState({
    dailyGoalMl: '2500',
    cupPresetsText: '200, 250, 350, 500',
    unit: 'ml',
  });

  const loadSummary = useCallback(async () => {
    setError('');
    try {
      const data = await waterApi.getSummary(selectedDate, historyDays);
      setSummary(data);
      if (data.goal) {
        setGoalForm({
          dailyGoalMl: String(data.goal.dailyGoalMl),
          cupPresetsText: (data.goal.cupPresetsMl || [200, 250, 350, 500]).join(', '),
          unit: data.goal.unit || 'ml',
        });
      }
    } catch (err) {
      setError(err.message || 'Could not reach the backend server.');
    } finally {
      setLoading(false);
    }
  }, [selectedDate, historyDays]);

  useEffect(() => {
    loadSummary();
  }, [loadSummary]);

  async function handleQuickAdd(amountMl) {
    setBusy(true);
    setError('');
    try {
      await waterApi.createLog({
        amountMl,
        drinkType: 'water',
        dateKey: selectedDate,
      });
      await loadSummary();
    } catch (err) {
      setError(err.message || 'Failed to log water intake.');
    } finally {
      setBusy(false);
    }
  }

  async function handleCustomSubmit(e) {
    e.preventDefault();
    const parsed = Number(customAmount);
    if (!Number.isFinite(parsed) || parsed < 10) {
      setError('Please enter at least 10 ml.');
      return;
    }
    setBusy(true);
    setError('');
    try {
      await waterApi.createLog({
        amountMl: parsed,
        drinkType,
        note: note.trim(),
        dateKey: selectedDate,
      });
      setNote('');
      await loadSummary();
    } catch (err) {
      setError(err.message || 'Failed to save water entry.');
    } finally {
      setBusy(false);
    }
  }

  function startEditing(log) {
    setEditingId(log._id);
    setEditAmount(String(log.amountMl));
    setEditDrinkType(log.drinkType || 'water');
    setEditNote(log.note || '');
  }

  async function handleSaveEdit(logId) {
    setBusy(true);
    setError('');
    try {
      await waterApi.updateLog(logId, {
        amountMl: Number(editAmount),
        drinkType: editDrinkType,
        note: editNote.trim(),
      });
      setEditingId(null);
      await loadSummary();
    } catch (err) {
      setError(err.message || 'Failed to update entry.');
    } finally {
      setBusy(false);
    }
  }

  async function handleDelete(logId) {
    setBusy(true);
    setError('');
    try {
      await waterApi.deleteLog(logId);
      await loadSummary();
    } catch (err) {
      setError(err.message || 'Failed to delete entry.');
    } finally {
      setBusy(false);
    }
  }

  async function handleSaveGoal(e) {
    e.preventDefault();
    const parsedGoal = Number(goalForm.dailyGoalMl);
    const parsedPresets = goalForm.cupPresetsText
      .split(',')
      .map((s) => Number(s.trim()))
      .filter((n) => Number.isFinite(n) && n > 0);

    if (parsedPresets.length === 0) {
      setError('Enter at least one valid cup preset (in ml).');
      return;
    }

    setBusy(true);
    setError('');
    try {
      await waterApi.updateGoal({
        dailyGoalMl: parsedGoal,
        cupPresetsMl: parsedPresets,
        unit: goalForm.unit,
      });
      setShowGoalModal(false);
      await loadSummary();
    } catch (err) {
      setError(err.message || 'Failed to update hydration goal.');
    } finally {
      setBusy(false);
    }
  }

  const unit = summary?.goal?.unit || 'ml';
  const totalMl = summary?.totalMl || 0;
  const dailyGoalMl = summary?.dailyGoalMl || 2500;
  const remainingMl = summary?.remainingMl ?? dailyGoalMl;
  const percentage = summary?.percentage || 0;
  const presets = summary?.goal?.cupPresetsMl || [200, 250, 350, 500];
  const logs = summary?.logs || [];
  const history = summary?.history || [];
  const strokeOffset = CIRCUMFERENCE - (percentage / 100) * CIRCUMFERENCE;
  const isToday = selectedDate === getLocalDateKey();

  return (
    <div className="app-container">
      <header className="top-header">
        <div className="brand">
          <div className="brand-badge">
            <Droplets size={24} />
          </div>
          <div>
            <h1>AquaPulse</h1>
            <p>Daily Water Intake Tracker · MongoDB + React + Node.js</p>
          </div>
        </div>

        <div className="header-controls">
          <label className="date-picker">
            <Calendar size={15} />
            <input
              type="date"
              value={selectedDate}
              max={getLocalDateKey()}
              onChange={(e) => setSelectedDate(e.target.value || getLocalDateKey())}
            />
          </label>
          {!isToday && (
            <button
              type="button"
              className="btn-secondary"
              onClick={() => setSelectedDate(getLocalDateKey())}
            >
              Today
            </button>
          )}
          <button
            type="button"
            className="btn-secondary"
            onClick={() => setShowGoalModal(true)}
          >
            <Settings size={15} /> Goal settings
          </button>
        </div>
      </header>

      {error && (
        <div className="alert-banner">
          <span>{error}</span>
          <button type="button" className="icon-btn" onClick={() => setError('')}>
            <X size={16} />
          </button>
        </div>
      )}

      <section className="stats-row">
        <div className="stat-card">
          <div className="stat-icon">
            <Droplets size={20} />
          </div>
          <div>
            <div className="stat-label">{isToday ? "Today's intake" : 'Selected day'}</div>
            <div className="stat-value">{formatVolume(totalMl, unit)}</div>
          </div>
        </div>

        <div className="stat-card">
          <div className="stat-icon teal">
            <Target size={20} />
          </div>
          <div>
            <div className="stat-label">Daily goal</div>
            <div className="stat-value">{formatVolume(dailyGoalMl, unit)}</div>
          </div>
        </div>

        <div className="stat-card">
          <div className="stat-icon">
            <GlassWater size={20} />
          </div>
          <div>
            <div className="stat-label">Remaining</div>
            <div className="stat-value">
              {remainingMl === 0 ? 'Done!' : formatVolume(remainingMl, unit)}
            </div>
          </div>
        </div>

        <div className="stat-card">
          <div className="stat-icon amber">
            <Flame size={20} />
          </div>
          <div>
            <div className="stat-label">Current streak</div>
            <div className="stat-value">
              {summary ? `${summary.streakDays} day${summary.streakDays === 1 ? '' : 's'}` : '—'}
            </div>
          </div>
        </div>
      </section>

      <div className="main-grid">
        <section className="card">
          <div className="card-header">
            <div>
              <h2>Hydration progress</h2>
              <p>{isToday ? 'Quick-add water or log a custom drink' : `Logging for ${formatShortDate(selectedDate)}`}</p>
            </div>
          </div>

          <div className="ring-wrap">
            <div className="ring-svg">
              <svg width={RING_SIZE} height={RING_SIZE}>
                <defs>
                  <linearGradient id="aquaGrad" x1="0%" y1="0%" x2="100%" y2="100%">
                    <stop offset="0%" stopColor="#0284c7" />
                    <stop offset="100%" stopColor="#06b6d4" />
                  </linearGradient>
                </defs>
                <circle
                  cx={RING_SIZE / 2}
                  cy={RING_SIZE / 2}
                  r={RADIUS}
                  fill="none"
                  stroke="#e5f2fa"
                  strokeWidth={STROKE_WIDTH}
                />
                <circle
                  cx={RING_SIZE / 2}
                  cy={RING_SIZE / 2}
                  r={RADIUS}
                  fill="none"
                  stroke="url(#aquaGrad)"
                  strokeWidth={STROKE_WIDTH}
                  strokeLinecap="round"
                  strokeDasharray={CIRCUMFERENCE}
                  strokeDashoffset={strokeOffset}
                  style={{ transition: 'stroke-dashoffset 0.35s ease' }}
                />
              </svg>
              <div className="ring-center">
                <div className="ring-percent">{percentage}%</div>
                <div className="ring-sub">
                  {formatVolume(totalMl, unit)} / {formatVolume(dailyGoalMl, unit)}
                </div>
              </div>
            </div>

            <div className={`goal-pill ${summary?.goalMet ? 'met' : ''}`}>
              <CheckCircle2 size={14} />
              <span>
                {summary?.goalMet
                  ? 'Daily hydration target reached!'
                  : `${formatVolume(remainingMl, unit)} left to reach your goal`}
              </span>
            </div>
          </div>

          <div className="preset-section-label">Quick add</div>
          <div className="preset-grid">
            {presets.map((amount) => (
              <button
                key={amount}
                type="button"
                className="preset-btn"
                disabled={busy}
                onClick={() => handleQuickAdd(amount)}
              >
                <Plus size={15} />
                <span>+{amount} ml</span>
              </button>
            ))}
          </div>

          <form className="custom-form" onSubmit={handleCustomSubmit}>
            <div className="field">
              <label htmlFor="custom-amount">Custom amount (ml)</label>
              <input
                id="custom-amount"
                type="number"
                min="10"
                max="5000"
                required
                value={customAmount}
                onChange={(e) => setCustomAmount(e.target.value)}
              />
            </div>

            <div className="field">
              <label htmlFor="drink-type">Beverage</label>
              <select
                id="drink-type"
                value={drinkType}
                onChange={(e) => setDrinkType(e.target.value)}
              >
                {Object.entries(DRINK_LABELS).map(([key, label]) => (
                  <option key={key} value={key}>
                    {label}
                  </option>
                ))}
              </select>
            </div>

            <div className="field full-span">
              <label htmlFor="log-note">Note (optional)</label>
              <input
                id="log-note"
                type="text"
                maxLength={200}
                value={note}
                onChange={(e) => setNote(e.target.value)}
                placeholder="e.g. Morning workout, after lunch"
              />
            </div>

            <button className="btn-primary full-span" type="submit" disabled={busy}>
              <Plus size={16} /> Log custom intake
            </button>
          </form>
        </section>

        <section className="card">
          <div className="card-header">
            <div>
              <h2>Intake timeline</h2>
              <p>
                {logs.length} entr{logs.length === 1 ? 'y' : 'ies'} recorded on{' '}
                {formatShortDate(selectedDate)}
              </p>
            </div>
          </div>

          {loading ? (
            <div className="empty-state">Loading hydration logs...</div>
          ) : logs.length === 0 ? (
            <div className="empty-state">
              No water intake logged for {formatShortDate(selectedDate)} yet. Use a quick-add
              button to start tracking!
            </div>
          ) : (
            <div className="logs-list">
              {logs.map((log) => (
                <div className="log-item" key={log._id}>
                  <div className="log-icon">
                    <GlassWater size={17} />
                  </div>

                  {editingId === log._id ? (
                    <div className="edit-row">
                      <input
                        type="number"
                        min="10"
                        max="5000"
                        value={editAmount}
                        onChange={(e) => setEditAmount(e.target.value)}
                        style={{ width: 88 }}
                      />
                      <select
                        value={editDrinkType}
                        onChange={(e) => setEditDrinkType(e.target.value)}
                      >
                        {Object.entries(DRINK_LABELS).map(([key, label]) => (
                          <option key={key} value={key}>
                            {label}
                          </option>
                        ))}
                      </select>
                      <input
                        type="text"
                        value={editNote}
                        onChange={(e) => setEditNote(e.target.value)}
                        placeholder="Note"
                        style={{ flex: 1, minWidth: 110 }}
                      />
                      <button
                        type="button"
                        className="icon-btn"
                        title="Save"
                        onClick={() => handleSaveEdit(log._id)}
                      >
                        <Check size={16} />
                      </button>
                      <button
                        type="button"
                        className="icon-btn"
                        title="Cancel"
                        onClick={() => setEditingId(null)}
                      >
                        <X size={16} />
                      </button>
                    </div>
                  ) : (
                    <>
                      <div className="log-body">
                        <div className="log-title">
                          <span>{formatVolume(log.amountMl, unit)}</span>
                          <span className="drink-tag">
                            {DRINK_LABELS[log.drinkType] || 'Pure Water'}
                          </span>
                        </div>
                        <div className="log-meta">
                          {formatTime(log.loggedAt)}
                          {log.note ? ` · ${log.note}` : ''}
                        </div>
                      </div>

                      <div className="log-actions">
                        <button
                          type="button"
                          className="icon-btn"
                          aria-label="Edit entry"
                          onClick={() => startEditing(log)}
                        >
                          <Pencil size={15} />
                        </button>
                        <button
                          type="button"
                          className="icon-btn danger"
                          aria-label="Delete entry"
                          onClick={() => handleDelete(log._id)}
                        >
                          <Trash2 size={15} />
                        </button>
                      </div>
                    </>
                  )}
                </div>
              ))}
            </div>
          )}
        </section>
      </div>

      <section className="card">
        <div className="card-header">
          <div>
            <h2>Hydration history</h2>
            <p>Daily totals compared against your {formatVolume(dailyGoalMl, unit)} goal</p>
          </div>
          <div className="range-tabs">
            {[7, 14, 30].map((d) => (
              <button
                key={d}
                type="button"
                className={`range-tab ${historyDays === d ? 'active' : ''}`}
                onClick={() => setHistoryDays(d)}
              >
                {d} days
              </button>
            ))}
          </div>
        </div>

        <div className="chart-area">
          {history.map((day) => {
            const met = day.totalMl >= dailyGoalMl;
            return (
              <div className="chart-col" key={day.dateKey} title={`${day.dateKey}: ${day.totalMl} ml`}>
                <span className="chart-value">
                  {day.totalMl > 0 ? `${Math.round(day.totalMl / 100) / 10}L` : '0'}
                </span>
                <div className="chart-track">
                  <div
                    className={`chart-bar ${met ? 'met' : ''}`}
                    style={{ height: `${Math.max(day.percentage, day.totalMl > 0 ? 6 : 0)}%` }}
                  />
                </div>
                <span className="chart-label">{formatShortDay(day.dateKey)}</span>
                <span className="chart-sub">{formatShortDate(day.dateKey)}</span>
              </div>
            );
          })}
        </div>
      </section>

      {showGoalModal && (
        <div className="modal-backdrop" onClick={() => setShowGoalModal(false)}>
          <div className="modal-card" onClick={(e) => e.stopPropagation()}>
            <div className="card-header">
              <div>
                <h2>Hydration goal & presets</h2>
                <p>Personalize your daily target and quick-add buttons</p>
              </div>
              <button
                type="button"
                className="icon-btn"
                onClick={() => setShowGoalModal(false)}
              >
                <X size={18} />
              </button>
            </div>

            <form onSubmit={handleSaveGoal} style={{ display: 'grid', gap: 14 }}>
              <div className="field">
                <label htmlFor="goal-ml">Daily target (ml)</label>
                <input
                  id="goal-ml"
                  type="number"
                  min="500"
                  max="10000"
                  required
                  value={goalForm.dailyGoalMl}
                  onChange={(e) => setGoalForm({ ...goalForm, dailyGoalMl: e.target.value })}
                />
              </div>

              <div className="field">
                <label htmlFor="presets-ml">Quick-add cup presets (comma-separated ml)</label>
                <input
                  id="presets-ml"
                  type="text"
                  required
                  value={goalForm.cupPresetsText}
                  onChange={(e) => setGoalForm({ ...goalForm, cupPresetsText: e.target.value })}
                  placeholder="200, 250, 350, 500"
                />
              </div>

              <div className="field">
                <label htmlFor="display-unit">Display unit</label>
                <select
                  id="display-unit"
                  value={goalForm.unit}
                  onChange={(e) => setGoalForm({ ...goalForm, unit: e.target.value })}
                >
                  <option value="ml">Milliliters (ml)</option>
                  <option value="L">Liters (L)</option>
                </select>
              </div>

              <div className="modal-actions">
                <button
                  type="button"
                  className="btn-secondary"
                  onClick={() => setShowGoalModal(false)}
                >
                  Cancel
                </button>
                <button type="submit" className="btn-primary" disabled={busy}>
                  Save settings
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
