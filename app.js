/* =====================================================
   STRENGTH & CONDITIONING ASSESSMENT — app.js
   ===================================================== */

// ── NAVIGATION ──────────────────────────────────────
function showPage(id, btn) {
  document.querySelectorAll('.page').forEach(p => p.classList.remove('active'));
  document.querySelectorAll('.nav-pill').forEach(b => b.classList.remove('active'));
  document.getElementById(id).classList.add('active');
  if (btn) btn.classList.add('active');
}
function goSec(id, el) {
  document.getElementById(id)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  document.querySelectorAll('.sb-item').forEach(i => i.classList.remove('active'));
  el.classList.add('active');
}
function toggleNorm(id, btn) {
  const el = document.getElementById(id);
  el.classList.toggle('open');
  btn.textContent = el.classList.contains('open') ? '▲ Hide Norms' : '📊 Normative Data';
}
function selRb(groupId, hiddenId, el, val) {
  document.querySelectorAll('#' + groupId + ' .rb').forEach(b => b.classList.remove('sel'));
  el.classList.add('sel');
  document.getElementById(hiddenId).value = val;
}

// ── HELPERS ─────────────────────────────────────────
const g  = id => document.getElementById(id)?.value?.trim() || '';
const gn = id => { const v = parseFloat(document.getElementById(id)?.value); return isNaN(v) ? null : v; };
const bestOf = (...ids) => { const v = ids.map(gn).filter(x => x !== null); return v.length ? Math.max(...v) : null; };
const lsiOf  = (a, b) => (!a || !b) ? null : Math.round((Math.min(a, b) / Math.max(a, b)) * 100);
const covOf  = (...vals) => {
  const v = vals.filter(x => x !== null);
  if (v.length < 2) return null;
  const m  = v.reduce((a, b) => a + b, 0) / v.length;
  const sd = Math.sqrt(v.reduce((a, b) => a + (b - m) ** 2, 0) / (v.length - 1));
  return Math.round((sd / m) * 100 * 10) / 10;
};
const iC = (val, g, w) => val === null ? 'in' : val >= g ? 'ig' : val >= w ? 'iw' : 'ib';
const iL = (val, g, w, lbls) => val === null ? 'Not entered' : val >= g ? lbls[0] : val >= w ? lbls[1] : lbls[2];
const r2 = v => v !== null ? Math.round(v * 100) / 100 : null;

// ── HTML BUILDERS ────────────────────────────────────
function card(title, value, unit, cls, lbl) {
  return `<div class="rcrd">
    <div class="rcrd-title">${title}</div>
    <div class="rcrd-val">${value !== null ? value : '—'}<span class="rcrd-unit">${unit}</span></div>
    <div class="rcrd-interp ${cls}">${lbl}</div>
  </div>`;
}
function tf(label, val) {
  if (!val) return '';
  return `<div class="rcrd rpt-txt-field" style="margin-bottom:11px">
    <div class="rcrd-title">${label}</div>
    <div style="font-size:13px;line-height:1.7;white-space:pre-wrap">${val}</div>
  </div>`;
}
function sr(label, left, right, unit = '') {
  if (left === null && right === null) return '';
  const l   = lsiOf(left, right);
  const col = l ? (l >= 90 ? 'var(--good)' : l >= 80 ? 'var(--warn)' : 'var(--bad)') : 'var(--muted)';
  return `<div class="sym-row">
    <span class="sym-lbl">${label}</span>
    <span class="sym-val">${left !== null ? left : '—'}${unit ? ' ' + unit : ''}</span>
    <span style="color:var(--muted);font-size:11px">vs</span>
    <span class="sym-val">${right !== null ? right : '—'}${unit ? ' ' + unit : ''}</span>
    <div class="lsi-bar" style="flex:1"><div class="lsi-fill" style="width:${l || 0}%;background:${col}"></div></div>
    <span style="font-family:var(--fm);font-size:11px;color:${col}">${l ? l + '% LSI' : '—'}</span>
  </div>`;
}
function fd(flag, icon, text) {
  const cls = { good: 'f-good', warn: 'f-warn', bad: 'f-bad', na: 'f-na' }[flag] || 'f-na';
  const col = { good: 'var(--good)', warn: 'var(--warn)', bad: 'var(--bad)', na: 'var(--muted)' }[flag] || 'var(--muted)';
  return `<div class="finding ${cls}">
    <span class="finding-icon" style="color:${col}">${icon}</span>
    <span class="finding-text">${text}</span>
  </div>`;
}
function pi(n, label, detail) {
  return `<div class="plan-item">
    <div class="plan-num">${n}</div>
    <div class="plan-text"><strong style="color:var(--accent2)">${label}:</strong> ${detail}</div>
  </div>`;
}

// ── GENERATE REPORT ─────────────────────────────────
function generateReport() {
  // Demographics
  const name   = g('client-name') || 'Athlete';
  const date   = g('assess-date') || new Date().toLocaleDateString();
  const age    = g('client-age');
  const sex    = g('client-sex');
  const bmLbs  = gn('body-mass');
  const bmKg   = bmLbs ? +(bmLbs / 2.2046).toFixed(1) : null;
  const ht     = g('height');
  const sport  = g('sport');
  const lvl    = g('exp-level');

  // Movement screen
  const screenResult   = g('screen-result');
  const screenMobility = g('screen-mobility');
  const screenStab     = g('screen-stability');

  // IMTP
  const iT       = [gn('imtp-t1'), gn('imtp-t2'), gn('imtp-t3')];
  const imtpBest = iT.filter(v => v !== null).length ? Math.max(...iT.filter(v => v !== null)) : null;
  const imtpNkg  = gn('imtp-nkg');
  const imtpCov  = covOf(...iT);
  const imtpRfd  = gn('imtp-rfd');

  // Grip
  const gripL    = gn('grip-l-best') ?? bestOf('grip-lt1', 'grip-lt2', 'grip-lt3');
  const gripR    = gn('grip-r-best') ?? bestOf('grip-rt1', 'grip-rt2', 'grip-rt3');
  const domHand  = g('dominant-hand');
  const gripDom  = domHand === 'right' ? gripR : gripL;
  const gripLsi  = lsiOf(gripL, gripR);
  const gripRel  = (gripDom && bmLbs) ? +(gripDom / bmLbs).toFixed(3) : null;
  const gripNorm = sex === 'male' ? [0.45, 0.55] : [0.30, 0.40];

  // Barbell lifts
  const squat  = gn('squat-1rm');
  const bench  = gn('bench-1rm');
  const dead   = gn('dead-1rm');
  const squatRatio = (squat && bmLbs) ? +(squat / bmLbs).toFixed(2) : null;
  const benchRatio = (bench && bmLbs) ? +(bench / bmLbs).toFixed(2) : null;
  const deadRatio  = (dead  && bmLbs) ? +(dead  / bmLbs).toFixed(2) : null;
  const squatNorm  = sex === 'male' ? [1.5, 2.0] : [1.0, 1.5];
  const benchNorm  = sex === 'male' ? [1.0, 1.25] : [0.65, 1.0];
  const deadNorm   = sex === 'male' ? [1.5, 2.0] : [1.25, 1.8];

  // CMJ
  const cJH       = [gn('cmj-jh1'), gn('cmj-jh2'), gn('cmj-jh3')];
  const cPP       = [gn('cmj-pp1'), gn('cmj-pp2'), gn('cmj-pp3')];
  const cmjBestJH = cJH.filter(v => v !== null).length ? Math.max(...cJH.filter(v => v !== null)) : null;
  const cmjBestPP = cPP.filter(v => v !== null).length ? Math.max(...cPP.filter(v => v !== null)) : null;
  const cmjRsi    = gn('cmj-rsi');
  const cmjCov    = gn('cmj-cov') ?? covOf(...cJH);
  const cmjEbi    = gn('cmj-ebi');
  const slCmjL    = gn('slcmj-l'), slCmjR = gn('slcmj-r');
  const slCmjLsi  = lsiOf(slCmjL, slCmjR);

  // Drop Jump
  const djDblJH = gn('dj-dbl-jh'), djDblCT = gn('dj-dbl-ct'), djDblRSI = gn('dj-dbl-rsi');
  const djSlJHL = gn('dj-sl-jh-l'), djSlJHR = gn('dj-sl-jh-r');
  const djSlCTL = gn('dj-sl-ct-l'), djSlCTR = gn('dj-sl-ct-r');
  const djSlRL  = gn('dj-sl-rsi-l'), djSlRR  = gn('dj-sl-rsi-r');
  const djLsi    = lsiOf(djSlJHL, djSlJHR);
  const djRsiLsi = lsiOf(djSlRL, djSlRR);

  // 40-yard dash
  const dashBest = gn('dash-best') ?? bestOf('dash-t1', 'dash-t2');
  const dashCat  = dashBest ? (dashBest < 4.5 ? 'Elite' : dashBest < 4.7 ? 'Elite / High Level' : dashBest < 4.9 ? 'Above Average' : dashBest < 5.1 ? 'Above Average' : dashBest < 5.4 ? 'Average' : dashBest < 5.8 ? 'Average' : 'Below Average') : null;
  const dashFlag = dashBest ? (dashBest < 4.9 ? 'good' : dashBest < 5.4 ? 'warn' : 'bad') : 'in';

  // Body composition
  const bfPct   = gn('bf-pct');
  const ffmLbs  = gn('ffm-lbs');
  const ffmKg   = gn('ffm-kg');
  const heightM = gn('height-m');
  const ffmi    = gn('ffmi') ?? ((ffmKg && heightM) ? +(ffmKg / (heightM * heightM)).toFixed(1) : null);
  const ffmiNorm = sex === 'male' ? 20 : 18;

  // Push-up / plank
  const pushupReps = gn('pushup-reps');
  const pushupNorm = sex === 'male' ? 25 : 15;
  const plankTime  = gn('plank-time');

  // Bosco
  const boscoFmax = gn('bosco-fmax'), boscoFmin = gn('bosco-fmin');
  const boscoFI   = gn('bosco-fi') ?? ((boscoFmax && boscoFmin) ? +(((boscoFmax - boscoFmin) / boscoFmax) * 100).toFixed(1) : null);

  // Cooper
  const cooperDistM  = gn('cooper-dist-m');
  const cooperDistMi = gn('cooper-dist-mi');
  const cooperVo2    = gn('cooper-vo2') ??
    (cooperDistM  ? +((cooperDistM  - 504.9) / 44.73).toFixed(1) : null) ??
    (cooperDistMi ? +((35.971 * cooperDistMi) - 11.288).toFixed(1) : null);
  const vo2Norm = sex === 'male' ? 55 : 50;

  // Manual deficits
  const manDef = [...document.querySelectorAll('#deficit-chips .rb.sel')].map(e => e.textContent);

  // ── AUTO FINDINGS & PROGRAMMING ──────────────────
  const findings = [], prog = [];
  let pn = 1;

  // Movement Screen
  if (screenResult === 'flag') {
    findings.push(fd('warn', '⚠', `Movement screen flagged — mobility/stability deficits noted. Integrate corrective drills into warm-ups.${screenMobility ? ' Mobility: ' + screenMobility : ''}${screenStab ? ' Stability: ' + screenStab : ''}`));
    prog.push(pi(pn++, 'Movement Screen — Mobility / Stability Deficits', 'Specific mobility and stability drills integrated into every warm-up. Re-screen at each mesocycle transition.'));
  } else if (screenResult === 'fail') {
    findings.push(fd('bad', '✗', `Movement screen showed significant deficits. Address before loading barbell lifts.${screenMobility ? ' Mobility: ' + screenMobility : ''}${screenStab ? ' Stability: ' + screenStab : ''}`));
    prog.push(pi(pn++, 'Movement Screen — Significant Deficits', 'Prioritize mobility/stability correctives before progressing strength loading. Structured warm-up protocols addressing specific deficits.'));
  } else if (screenResult === 'pass') {
    findings.push(fd('good', '✓', 'Movement screen passed — no significant mobility or stability deficits identified.'));
  }

  // IMTP
  if (imtpNkg !== null) {
    if (imtpNkg < 2.5) {
      findings.push(fd('bad', '✗', `IMTP relative force ${imtpNkg} N/kg is below 2.5 N/kg threshold — significant strength deficit.`));
      prog.push(pi(pn++, 'Strength Deficit (IMTP)', 'Heavy strength block 3–6 wks with explosive intent. Olympic derivative lifts (hang clean, RDL). 2–3 strength sessions/wk with progressive overload.'));
    } else if (imtpNkg < 3.0) {
      findings.push(fd('warn', '⚠', `IMTP relative force ${imtpNkg} N/kg is moderate (2.5–3.0 N/kg) — strength development remains a priority.`));
      prog.push(pi(pn++, 'Strength Development', 'Moderate strength block 4–6 wks. Compound lifts with explosive intent. 2–3 sessions/wk.'));
    } else {
      findings.push(fd('good', '✓', `IMTP relative force ${imtpNkg} N/kg meets or exceeds 3.0 N/kg — adequate strength base.`));
    }
  }
  if (imtpRfd !== null) findings.push(fd('na', 'ℹ', `RFD at 0–50ms: ${imtpRfd} N/s — recorded for longitudinal tracking.`));

  // Barbell Lifts
  if (squatRatio !== null) {
    const ok = squatRatio >= squatNorm[0];
    findings.push(fd(ok ? 'good' : 'warn', ok ? '✓' : '⚠', `Back squat: ${squat} lbs (${squatRatio}× BW). Target for ${sex}: ${squatNorm[0]}–${squatNorm[1]}× BW.`));
    if (!ok) prog.push(pi(pn++, 'Squat Strength Deficit', `Back squat below ${squatNorm[0]}× BW target. Prioritize squat strength block: 3–5 sets × 3–6 reps at 80–90% 1RM. Progress 3%/wk.`));
  }
  if (benchRatio !== null) {
    const ok = benchRatio >= benchNorm[0];
    findings.push(fd(ok ? 'good' : 'warn', ok ? '✓' : '⚠', `Bench press: ${bench} lbs (${benchRatio}× BW). Target for ${sex}: ${benchNorm[0]}–${benchNorm[1]}× BW.`));
    if (!ok) prog.push(pi(pn++, 'Bench Press Strength Deficit', `Bench below ${benchNorm[0]}× BW target. Upper body strength block: 4 × 4–6 at 80–85% 1RM. Include accessory work (rows, shoulder press).`));
  }
  if (deadRatio !== null) {
    const ok = deadRatio >= deadNorm[0];
    findings.push(fd(ok ? 'good' : 'warn', ok ? '✓' : '⚠', `Deadlift: ${dead} lbs (${deadRatio}× BW). Target for ${sex}: ${deadNorm[0]}–${deadNorm[1]}× BW.`));
    if (!ok) prog.push(pi(pn++, 'Deadlift Strength Deficit', `Deadlift below ${deadNorm[0]}× BW target. Posterior chain block: Romanian DL, trap bar DL, hex bar deadlift 3–4 × 4–6 reps.`));
  }

  // Grip
  if (gripRel !== null) {
    if (gripRel < gripNorm[0]) findings.push(fd('warn', '⚠', `Relative grip ${gripRel} lb/BW below ${sex === 'male' ? '0.45–0.55' : '0.30–0.40'} lb/BW norm.`));
    else                       findings.push(fd('good', '✓', `Relative grip ${gripRel} lb/BW meets normative standards.`));
  }
  if (gripLsi !== null && gripLsi < 85) findings.push(fd('warn', '⚠', `Grip LSI ${gripLsi}% — notable hand-to-hand asymmetry.`));

  // CMJ
  if (cmjBestPP !== null && cmjBestPP < 40) {
    findings.push(fd('warn', '⚠', `CMJ peak power ${cmjBestPP} W/kg is below typical trained-athlete values — power deficit.`));
    prog.push(pi(pn++, 'Power Deficit (CMJ)', 'Plyometric progression 2×/wk: depth drops → box jumps → reactive hops. Contrast training. Fast concentric work. Low-volume high-intensity jumps.'));
  }
  if (cmjRsi !== null) {
    if (cmjRsi < 0.5) {
      findings.push(fd('bad', '✗', `CMJ RSI-Mod ${cmjRsi} m/s is below average (<0.5) — reactive/SSC efficiency limited.`));
      prog.push(pi(pn++, 'Low RSI-Mod', 'Ankle stiffness drills, pogo hops, low-amplitude fast plyometrics 2×/wk. Reinforce quick ground contact cuing.'));
    } else if (cmjRsi < 0.7) {
      findings.push(fd('warn', '⚠', `CMJ RSI-Mod ${cmjRsi} m/s is moderate (0.5–0.7) — reactive capacity can be improved.`));
    } else {
      findings.push(fd('good', '✓', `CMJ RSI-Mod ${cmjRsi} m/s is in the good–excellent range.`));
    }
  }
  if (cmjCov !== null) {
    if (cmjCov > 10) {
      findings.push(fd('warn', '⚠', `CMJ CoV ${cmjCov}% exceeds 10% — jump variability noted. Emphasize technique and train at lower CNS fatigue.`));
      prog.push(pi(pn++, 'High Jump Variability (CoV >10%)', 'Standardize CMJ technique, reduce CNS fatigue in training sessions. Repeated low-load jumps focusing on uniform take-off mechanics.'));
    } else if (cmjCov !== null) {
      findings.push(fd('good', '✓', `CMJ CoV ${cmjCov}% within acceptable range (<10%).`));
    }
  }
  if (slCmjLsi !== null) {
    if (slCmjLsi < 90) {
      findings.push(fd('bad', '✗', `SL CMJ LSI ${slCmjLsi}% is below 90% — unilateral power deficit.`));
      prog.push(pi(pn++, 'Unilateral Deficit (SL CMJ LSI <90%)', 'Unilateral strength program 3×/wk: Bulgarian split squat, single-leg RDL, single-leg hops. Load asymmetry corrections.'));
    } else {
      findings.push(fd('good', '✓', `SL CMJ LSI ${slCmjLsi}% meets ≥90% threshold.`));
    }
  }

  // Drop Jump
  if (djLsi !== null && djLsi < 90) {
    findings.push(fd('bad', '✗', `SL Drop Jump height LSI ${djLsi}% is below 90% — unilateral reactive deficit. RTP caution.`));
    if (!prog.some(p => p.includes('Unilateral')))
      prog.push(pi(pn++, 'Unilateral Deficit (DJ LSI <90%)', 'Unilateral plyometric and strength program 3×/wk. Address load asymmetry before bilateral power progression.'));
  }
  if (djDblRSI !== null) {
    if (djDblRSI < 1.4) {
      findings.push(fd('warn', '⚠', `DBL Drop Jump RSI ${djDblRSI} is below 25th percentile (1.4) — reactive strength limited.`));
      if (!prog.some(p => p.includes('RSI')))
        prog.push(pi(pn++, 'Low RSI (Drop Jump)', 'Drop jumps 20–30 cm, ankle stiffness work, short-contact plyometrics. Minimize ground contact time.'));
    } else if (djDblRSI >= 1.9) {
      findings.push(fd('good', '✓', `DBL Drop Jump RSI ${djDblRSI} meets or exceeds 50th percentile.`));
    } else {
      findings.push(fd('warn', '⚠', `DBL Drop Jump RSI ${djDblRSI} in 25th–50th percentile — room for improvement.`));
    }
  }

  // 40-yard dash
  if (dashBest !== null) {
    findings.push(fd(dashFlag, dashFlag === 'good' ? '✓' : dashFlag === 'warn' ? '⚠' : '✗', `40-yard dash: ${dashBest}s — ${dashCat}.`));
    if (dashFlag === 'bad')
      prog.push(pi(pn++, 'Speed Deficit (40-Yard Dash)', 'Sprint acceleration work 2×/wk: resisted sprints, A-march/A-skip drills, start mechanics. Address lower body strength and power as underlying factors.'));
  }

  // Body composition
  if (ffmi !== null) {
    if (ffmi < ffmiNorm) {
      findings.push(fd('warn', '⚠', `FFMI ${ffmi} is below the ${sex === 'male' ? '20' : '18'} norm for ${sex}s — low fat-free mass. Address nutrition and structured strength training.`));
      prog.push(pi(pn++, 'Low Fat-Free Mass (FFMI)', 'Address nutrition (caloric surplus with adequate protein ≥0.7g/lb BW). Structured hypertrophy block: 3–4 sets × 8–12 reps, progressive overload, adequate sleep.'));
    } else {
      findings.push(fd('good', '✓', `FFMI ${ffmi} meets or exceeds the ${sex === 'male' ? '20' : '18'} norm.`));
    }
  }
  if (bfPct !== null) findings.push(fd('na', 'ℹ', `Body fat: ${bfPct}% — recorded for longitudinal tracking.`));

  // Push-up
  if (pushupReps !== null) {
    const ok = pushupReps >= pushupNorm;
    findings.push(fd(ok ? 'good' : 'warn', ok ? '✓' : '⚠', `Push-up test: ${pushupReps} reps. Target for ${sex}: ≥${pushupNorm} reps — ${ok ? 'meets standard' : 'below standard'}.`));
    if (!ok) prog.push(pi(pn++, 'Muscular Endurance (Push-ups)', `Push-up volume below target (${pushupNorm} reps). Include upper body endurance work: push-up progressions, 3–4 sets to near failure 3×/wk.`));
  }

  // Plank
  if (plankTime !== null) {
    const plankLevel = plankTime > 360 ? 'Elite (>6 min)' : plankTime > 240 ? 'Very Good (4–6 min)' : plankTime > 120 ? 'Above Average (2–4 min)' : plankTime > 60 ? 'Average (1–2 min)' : plankTime > 30 ? 'Below Average (30–60 s)' : 'Poor (<30 s)';
    const plankFlag  = plankTime > 120 ? 'good' : plankTime > 60 ? 'warn' : 'bad';
    findings.push(fd(plankFlag, plankFlag === 'good' ? '✓' : plankFlag === 'warn' ? '⚠' : '✗', `Plank: ${plankTime}s (${(plankTime / 60).toFixed(1)} min) — ${plankLevel}.`));
    if (plankFlag !== 'good')
      prog.push(pi(pn++, 'Core Endurance (Plank)', 'Core endurance program 3×/wk: plank progressions, dead bugs, Pallof press. Progress hold time 10–15s per session.'));
  }

  // Bosco (Anaerobic)
  if (boscoFI !== null) {
    const boscoLevel = boscoFI < 10 ? 'Excellent (<10%)' : boscoFI < 15 ? 'Good (10–15%)' : boscoFI < 25 ? 'Moderate (15–25%)' : 'Poor / High Fatigue (>25%)';
    const boscoFlag  = boscoFI < 15 ? 'good' : boscoFI < 25 ? 'warn' : 'bad';
    findings.push(fd(boscoFlag, boscoFlag === 'good' ? '✓' : boscoFlag === 'warn' ? '⚠' : '✗', `Bosco FI: ${boscoFI}% — ${boscoLevel}.`));
    if (boscoFlag !== 'good')
      prog.push(pi(pn++, 'Anaerobic Capacity (High FI)', 'High-intensity interval training, circuit training. Work:rest ratio 1:2–3. Address repeated power output across 30-second window.'));
  }

  // Cooper (Aerobic)
  if (cooperVo2 !== null) {
    const ok = cooperVo2 >= vo2Norm;
    findings.push(fd(ok ? 'good' : 'warn', ok ? '✓' : '⚠', `Estimated VO₂max: ${cooperVo2} ml/kg/min. Target for ${sex}: ≥${vo2Norm} — ${ok ? 'meets standard' : 'below standard'}.`));
    if (!ok)
      prog.push(pi(pn++, 'Aerobic Capacity (Low VO₂max)', `VO₂max below ${vo2Norm} target. Steady-state aerobic training 2–3×/wk. Work:rest ratio 1:1 or 1:0.5. Progressive aerobic base building.`));
  }

  const fHtml = findings.length ? findings.join('') : '<div style="color:var(--muted);font-size:13px">Enter test data to generate automatic key findings.</div>';
  const pHtml = prog.length     ? prog.join('')     : '<div style="color:var(--muted);font-size:13px">No programming triggers detected.</div>';

  // ── BUILD REPORT HTML ────────────────────────────
  const html = `
  <div class="rpt-hero">
    <div>
      <div class="rpt-name">${name.toUpperCase()}</div>
      <div class="rpt-date">Assessment Date: ${date}</div>
    </div>
    <div class="rpt-meta">
      ${age   ? `<div class="rpt-meta-item">Age <strong>${age} yrs</strong></div>` : ''}
      ${sex   ? `<div class="rpt-meta-item">Sex <strong>${sex.charAt(0).toUpperCase() + sex.slice(1)}</strong></div>` : ''}
      ${bmLbs ? `<div class="rpt-meta-item">Mass <strong>${bmLbs} lbs / ${bmKg} kg</strong></div>` : ''}
      ${ht    ? `<div class="rpt-meta-item">Height <strong>${ht} in</strong></div>` : ''}
      ${sport ? `<div class="rpt-meta-item">Sport <strong>${sport}</strong></div>` : ''}
      ${lvl   ? `<div class="rpt-meta-item">Level <strong>${lvl}</strong></div>` : ''}
    </div>
  </div>

  <div class="rsec"><div class="rsec-title">Subjective</div>
    ${tf('Looking For', g('looking-for'))}
    ${tf('Current Routine', g('current-routine'))}
    ${tf('Nutrition & Supplements', g('nutrition'))}
    ${tf('Daily Routine', g('daily-routine'))}
    ${tf('Medical History', g('medical-hx'))}
    ${tf('Goals', g('goals'))}
  </div>

  <div class="rsec"><div class="rsec-title">Movement Screen</div>
    <div class="rcrd">
      <div class="rcrd-title">Screen Result</div>
      <div class="rcrd-val" style="font-size:22px">${screenResult === 'pass' ? '✓ Pass' : screenResult === 'flag' ? '⚠ Flags Present' : '✗ Significant Deficits'}</div>
      <div class="rcrd-interp ${screenResult === 'pass' ? 'ig' : screenResult === 'flag' ? 'iw' : 'ib'}">${screenResult === 'pass' ? 'No significant deficits' : screenResult === 'flag' ? 'Corrective drills indicated' : 'Address before heavy loading'}</div>
    </div>
    ${screenMobility ? `<div class="rcrd"><div class="rcrd-title">Mobility Deficits</div><div style="font-size:13px;line-height:1.7">${screenMobility}</div></div>` : ''}
    ${screenStab     ? `<div class="rcrd"><div class="rcrd-title">Stability Deficits</div><div style="font-size:13px;line-height:1.7">${screenStab}</div></div>` : ''}
    ${g('screen-notes') ? `<div style="font-size:12px;color:var(--muted);margin-top:5px">Notes: ${g('screen-notes')}</div>` : ''}
  </div>

  <div class="rsec"><div class="rsec-title">Isometric Strength</div>
    <div style="margin-bottom:18px">
      <div class="rcrd-title rpt-sub-lbl" style="font-size:11px;letter-spacing:2px;text-transform:uppercase;margin-bottom:10px">IMTP — Isometric Mid-Thigh Pull</div>
      <div class="rgrid3">
        ${card('Peak Force (Best)', imtpBest, 'N', iC(imtpNkg, 3.0, 2.5), iL(imtpNkg, 3.0, 2.5, ['Strong ≥3.0 N/kg', 'Moderate', 'Deficit']))}
        ${card('Relative Force', imtpNkg, 'N/kg', iC(imtpNkg, 3.0, 2.5), iL(imtpNkg, 3.0, 2.5, ['≥3.0 — Strong', '2.5–3.0 — Moderate', '<2.5 — Deficit']))}
        ${card('RFD 0–50ms', imtpRfd, 'N/s', 'in', imtpRfd ? 'Recorded' : 'Not entered')}
      </div>
      ${g('imtp-notes') ? `<div style="font-size:12px;color:var(--muted);margin-top:5px">Notes: ${g('imtp-notes')}</div>` : ''}
    </div>

    <div style="margin-bottom:18px">
      <div class="rcrd-title rpt-sub-lbl" style="font-size:11px;letter-spacing:2px;text-transform:uppercase;margin-bottom:10px">Grip Strength</div>
      <div class="rgrid">
        ${card('Dominant Hand', gripDom ? +gripDom.toFixed(1) : null, 'lbs', 'in', gripDom ? domHand.charAt(0).toUpperCase() + domHand.slice(1) + ' hand' : 'Not entered')}
        ${card('Relative Grip', gripRel ? gripRel.toFixed(3) : null, 'lb/BW', gripRel ? iC(gripRel, gripNorm[0], gripNorm[0] - 0.05) : 'in', gripRel ? `Target: ${gripNorm[0]}–${gripNorm[1]} lb/BW` : 'Not entered')}
      </div>
      <div class="rcrd" style="margin-top:11px">
        ${sr('Grip', gripL ? +gripL.toFixed(1) : null, gripR ? +gripR.toFixed(1) : null, 'lbs')}
        ${gripLsi !== null ? `<div style="font-size:12px;margin-top:5px;color:${gripLsi >= 90 ? 'var(--good)' : gripLsi >= 85 ? 'var(--warn)' : 'var(--bad)'}">LSI: ${gripLsi}% — ${gripLsi >= 90 ? 'Symmetric' : 'Asymmetry flagged'}</div>` : ''}
      </div>
    </div>

    <div style="margin-bottom:18px">
      <div class="rcrd-title rpt-sub-lbl" style="font-size:11px;letter-spacing:2px;text-transform:uppercase;margin-bottom:10px">Barbell Lifts — 1RM vs Body Weight</div>
      <div class="rgrid3">
        ${card('Back Squat', squat ? `${squat} lbs` : null, '', squatRatio ? iC(squatRatio - squatNorm[0], 0, -0.4) : 'in', squatRatio ? `${squatRatio}× BW (target ${squatNorm[0]}–${squatNorm[1]}×)` : 'Not entered')}
        ${card('Bench Press', bench ? `${bench} lbs` : null, '', benchRatio ? iC(benchRatio - benchNorm[0], 0, -0.3) : 'in', benchRatio ? `${benchRatio}× BW (target ${benchNorm[0]}–${benchNorm[1]}×)` : 'Not entered')}
        ${card('Deadlift', dead ? `${dead} lbs` : null, '', deadRatio ? iC(deadRatio - deadNorm[0], 0, -0.4) : 'in', deadRatio ? `${deadRatio}× BW (target ${deadNorm[0]}–${deadNorm[1]}×)` : 'Not entered')}
      </div>
      ${g('lift-notes') ? `<div style="font-size:12px;color:var(--muted);margin-top:5px">Notes: ${g('lift-notes')}</div>` : ''}
    </div>
  </div>

  <div class="rsec"><div class="rsec-title">Power &amp; Explosiveness</div>
    <div style="margin-bottom:18px">
      <div class="rcrd-title rpt-sub-lbl" style="font-size:11px;letter-spacing:2px;text-transform:uppercase;margin-bottom:10px">Countermovement Jump (CMJ)</div>
      <div class="rgrid3">
        ${card('Best Jump Height', cmjBestJH, 'cm', 'in', cmjBestJH ? 'Recorded' : 'Not entered')}
        ${card('Best Peak Power', cmjBestPP, 'W/kg', 'in', cmjBestPP ? 'Recorded' : 'Not entered')}
        ${card('RSI-Mod', cmjRsi, 'm/s', cmjRsi ? iC(cmjRsi, 0.9, 0.5) : 'in', cmjRsi ? iL(cmjRsi, 0.9, 0.5, ['Excellent ≥0.9', 'Moderate 0.5–0.9', 'Below Avg <0.5']) : 'Not entered')}
      </div>
      <div class="rgrid" style="margin-top:11px">
        ${card('Ecc Braking Impulse', cmjEbi, 'N·s', 'in', cmjEbi ? 'Recorded' : 'Not entered')}
        ${card('CoV', cmjCov, '%', cmjCov ? iC(10 - cmjCov, 0, -3) : 'in', cmjCov ? (cmjCov < 10 ? 'Consistent <10%' : cmjCov <= 13 ? 'Moderate variability' : 'High variability >10%') : 'Not entered')}
      </div>
      ${slCmjL !== null || slCmjR !== null ? `
      <div class="rcrd-title rpt-sub-lbl" style="font-size:11px;letter-spacing:2px;text-transform:uppercase;margin:12px 0 8px">Single Leg CMJ</div>
      <div class="rcrd">${sr('Jump Height', slCmjL, slCmjR, 'cm')}
        ${slCmjLsi !== null ? `<div style="font-size:13px;margin-top:8px">LSI: <span style="font-family:var(--fm);color:${slCmjLsi >= 90 ? 'var(--good)' : 'var(--bad)'}">${slCmjLsi}%</span><span style="color:var(--muted);font-size:11px;margin-left:7px">(Target ≥90%)</span></div>` : ''}
      </div>` : ''}
      ${g('cmj-notes') ? `<div style="font-size:12px;color:var(--muted);margin-top:7px">Notes: ${g('cmj-notes')}</div>` : ''}
    </div>

    <div style="margin-bottom:18px">
      <div class="rcrd-title rpt-sub-lbl" style="font-size:11px;letter-spacing:2px;text-transform:uppercase;margin-bottom:10px">Drop Jump — Double Leg (30 cm)</div>
      <div class="rgrid3">
        ${card('Jump Height', djDblJH, 'cm', djDblJH ? iC(djDblJH, 45, 36) : 'in', djDblJH ? iL(djDblJH, 45, 36, ['≥50th pct', '25–50th pct', '<25th pct']) : 'Not entered')}
        ${card('Contact Time', djDblCT, 's', djDblCT ? iC(0.6 - djDblCT, 0.25, 0.13) : 'in', djDblCT ? (djDblCT < 0.35 ? '≥50th — Reactive' : djDblCT < 0.47 ? '25–50th pct' : 'Long contact — flag') : 'Not entered')}
        ${card('RSI', djDblRSI, '', djDblRSI ? iC(djDblRSI, 1.9, 1.4) : 'in', djDblRSI ? iL(djDblRSI, 1.9, 1.4, ['≥50th pct', '25–50th pct', '<25th pct']) : 'Not entered')}
      </div>
      <div class="rcrd-title rpt-sub-lbl" style="font-size:11px;letter-spacing:2px;text-transform:uppercase;margin:14px 0 10px">Drop Jump — Single Leg (20 cm)</div>
      <div class="rcrd">
        ${sr('Jump Height', djSlJHL, djSlJHR, 'cm')}
        ${sr('Contact Time', djSlCTL, djSlCTR, 's')}
        ${sr('RSI', djSlRL, djSlRR, '')}
        ${djLsi !== null ? `<div style="font-size:13px;margin-top:9px">Jump Height LSI: <span style="font-family:var(--fm);color:${djLsi >= 90 ? 'var(--good)' : djLsi >= 80 ? 'var(--warn)' : 'var(--bad)'}">${djLsi}%</span><span style="color:var(--muted);font-size:11px;margin-left:7px">(Target ≥90%)</span></div>` : ''}
        ${djRsiLsi !== null ? `<div style="font-size:13px;margin-top:3px">RSI LSI: <span style="font-family:var(--fm);color:${djRsiLsi >= 90 ? 'var(--good)' : djRsiLsi >= 80 ? 'var(--warn)' : 'var(--bad)'}">${djRsiLsi}%</span><span style="color:var(--muted);font-size:11px;margin-left:7px">(Target ≥90%)</span></div>` : ''}
      </div>
      ${g('dj-notes') ? `<div style="font-size:12px;color:var(--muted);margin-top:7px">Notes: ${g('dj-notes')}</div>` : ''}
    </div>
  </div>

  <div class="rsec"><div class="rsec-title">Speed</div>
    <div class="rcrd-title rpt-sub-lbl" style="font-size:11px;letter-spacing:2px;text-transform:uppercase;margin-bottom:10px">40-Yard Dash</div>
    ${card('Best Time', dashBest, 's', dashBest ? dashFlag : 'in', dashBest ? dashCat : 'Not entered')}
    ${g('dash-notes') ? `<div style="font-size:12px;color:var(--muted);margin-top:5px">Notes: ${g('dash-notes')}</div>` : ''}
  </div>

  <div class="rsec"><div class="rsec-title">Body Composition</div>
    <div class="rgrid3">
      ${card('Body Fat %', bfPct, '%', 'in', bfPct ? 'Recorded' : 'Not entered')}
      ${card('Fat-Free Mass', ffmLbs, 'lbs', 'in', ffmLbs ? 'Recorded' : 'Not entered')}
      ${card('FFMI', ffmi, '', ffmi ? iC(ffmi, ffmiNorm, ffmiNorm - 2) : 'in', ffmi ? `Target ≥${ffmiNorm} for ${sex}` : 'Not entered')}
    </div>
    ${g('bc-notes') ? `<div style="font-size:12px;color:var(--muted);margin-top:5px">Notes: ${g('bc-notes')}</div>` : ''}
  </div>

  <div class="rsec"><div class="rsec-title">Muscular Endurance</div>
    <div class="rgrid3">
      ${card('Push-up Reps', pushupReps, '', pushupReps ? iC(pushupReps, pushupNorm, pushupNorm * 0.7) : 'in', pushupReps ? `Target: ≥${pushupNorm} reps` : 'Not entered')}
      ${card('Plank Hold', plankTime ? (plankTime / 60).toFixed(1) : null, 'min', plankTime ? iC(plankTime, 120, 60) : 'in', plankTime ? (plankTime > 360 ? 'Elite' : plankTime > 240 ? 'Very Good' : plankTime > 120 ? 'Above Average' : plankTime > 60 ? 'Average' : 'Below Average') : 'Not entered')}
      ${card('Rep Max (75% 1RM)', gn('rep-max-reps'), 'reps', gn('rep-max-reps') ? iC(gn('rep-max-reps'), 8, 5) : 'in', gn('rep-max-reps') ? 'Target: 8–12 reps' : 'Not entered')}
    </div>
  </div>

  <div class="rsec"><div class="rsec-title">Anaerobic Capacity</div>
    <div class="rcrd-title rpt-sub-lbl" style="font-size:11px;letter-spacing:2px;text-transform:uppercase;margin-bottom:10px">Bosco Jump Test (CJ30) — Fatigue Index</div>
    <div class="rgrid">
      ${card('Fatigue Index', boscoFI, '%', boscoFI ? iC(15 - boscoFI, 5, 0) : 'in', boscoFI ? (boscoFI < 10 ? 'Excellent <10%' : boscoFI < 15 ? 'Good 10–15%' : boscoFI < 25 ? 'Moderate 15–25%' : 'Poor >25%') : 'Not entered')}
      ${card('Avg Jump Height', gn('bosco-avgjh'), 'cm', 'in', gn('bosco-avgjh') ? 'Recorded' : 'Not entered')}
    </div>
    ${g('bosco-notes') ? `<div style="font-size:12px;color:var(--muted);margin-top:5px">Notes: ${g('bosco-notes')}</div>` : ''}
  </div>

  <div class="rsec"><div class="rsec-title">Aerobic Capacity</div>
    <div class="rcrd-title rpt-sub-lbl" style="font-size:11px;letter-spacing:2px;text-transform:uppercase;margin-bottom:10px">Cooper 12-Minute Run — VO₂max</div>
    <div class="rgrid">
      ${card('Est. VO₂max', cooperVo2, 'ml/kg/min', cooperVo2 ? iC(cooperVo2, vo2Norm, vo2Norm - 10) : 'in', cooperVo2 ? `Target ≥${vo2Norm} for ${sex}` : 'Not entered')}
      ${card('Distance', cooperDistM || cooperDistMi ? (cooperDistM ? cooperDistM + ' m' : cooperDistMi + ' mi') : null, '', 'in', 'Recorded')}
    </div>
    ${g('cooper-notes') ? `<div style="font-size:12px;color:var(--muted);margin-top:5px">Notes: ${g('cooper-notes')}</div>` : ''}
  </div>

  <div class="rsec"><div class="rsec-title">Key Findings</div>
    ${fHtml}
    ${manDef.length ? `<div class="rcrd" style="margin-top:10px"><div class="rcrd-title">Clinician-Flagged Deficits</div><div style="display:flex;flex-wrap:wrap;gap:7px;margin-top:3px">${manDef.map(d => `<span class="deficit-chip" style="background:rgba(255,107,53,.12);border:1px solid rgba(255,107,53,.3);color:var(--accent2);font-size:11px;letter-spacing:1px;text-transform:uppercase;padding:4px 11px;border-radius:4px">${d}</span>`).join('')}</div></div>` : ''}
  </div>

  <div class="rsec"><div class="rsec-title">Programming Recommendations</div>
    <div class="rcrd" style="margin-bottom:14px">
      <div class="rcrd-title" style="margin-bottom:14px">Auto-Generated From Assessment Data</div>
      ${pHtml}
    </div>
  </div>

  <div class="rsec"><div class="rsec-title">Periodization Plan</div>
    ${tf('Macrocycle (6–12 months)', g('macrocycle'))}
    ${tf('Mesocycle / Current Block', g('mesocycle'))}
    ${tf('Microcycle Notes (4-week)', g('microcycle'))}
    ${tf('Return-to-Play / Clearance Notes', g('rtp-notes'))}
    ${g('retest-date') ? `<div class="rcrd"><div class="rcrd-title">Re-Assessment Timeline</div><div style="font-size:18px;font-family:var(--fd);letter-spacing:2px;color:var(--accent)">${g('retest-date')}</div></div>` : ''}
    ${tf('Overall Assessment Summary', g('assess-summary'))}
  </div>

  <div class="rpt-footer" style="text-align:center;color:var(--dim);font-size:11px;letter-spacing:2px;text-transform:uppercase;margin-top:36px;padding-top:16px;border-top:1px solid var(--border)">
    S&amp;C Assessment Report &middot; Generated ${new Date().toLocaleString()}
  </div>`;

  document.getElementById('rpt-body').innerHTML = html;
  document.getElementById('report-empty').style.display  = 'none';
  document.getElementById('report-content').style.display = 'block';
  showPage('report-page', document.querySelectorAll('.nav-pill')[1]);
}

// ── INIT ─────────────────────────────────────────────
document.addEventListener('DOMContentLoaded', () => {
  document.getElementById('assess-date').value = new Date().toLocaleDateString('en-US');
});
