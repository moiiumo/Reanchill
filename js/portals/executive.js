// ==================== EXECUTIVE PORTAL (DUAL TAX, ACCOUNTING EDIT HISTORY, TEACHING SHEETS) ====================
function switchExecTab(tab, btn) { document.querySelectorAll('.exec-view').forEach(e => e.style.display = 'none'); document.getElementById('exec_' + tab).style.display = 'block'; if (btn) { document.querySelectorAll('#portal_exec .sb-item').forEach(b => b.classList.remove('active')); btn.classList.add('active'); } closePortalDrawers(); renderExecPortal(); }
function getChannelStats() { return ['onsite', 'online', 'book'].map(key => { const inc = ledger.filter(x => x.type === 'income' && x.bizCat === key).reduce((a, b) => a + b.amount, 0); const exp = ledger.filter(x => x.type === 'expense' && x.bizCat === key).reduce((a, b) => a + b.amount, 0); return { key, ...bizCatMeta[key], inc, exp, net: inc - exp }; }); }
function renderExecChannelSummaryAndCharts() {
  const stats = getChannelStats(), totalInc = stats.reduce((a, b) => a + b.inc, 0);
  execTotalRevBadge.textContent = 'รวมรายรับ 3 หมวด ' + fmtBaht(totalInc);
  execChannelCards.innerHTML = stats.map(st => `<div class="card ${st.cardClass}"><div class="card-body">
    <div style="display:flex; justify-content:space-between; align-items:center; gap:6px; margin-bottom:8px;"><span class="badge ${st.badge}">${st.label}</span><span style="font-size:0.73rem; color:var(--gray-muted);">${st.key === 'onsite' ? 'รวมค่าติวเตอร์ On-site' : (st.key === 'online' ? 'ไม่ปนค่าติวเตอร์ On-site' : 'ต้นทุนพิมพ์ & จัดส่ง')}</span></div>
    <div style="display:flex; justify-content:space-between; font-size:0.84rem; margin-bottom:4px;"><span>รายรับ:</span><strong style="color:${st.color}; font-size:1.05rem;">+${fmtBaht(st.inc)}</strong></div>
    <div style="display:flex; justify-content:space-between; font-size:0.84rem; margin-bottom:6px;"><span>รายจ่ายหมวดนี้:</span><strong style="color:var(--red);">-${fmtBaht(st.exp)}</strong></div>
    <div style="border-top:1px dashed var(--gray-border); padding-top:6px; display:flex; justify-content:space-between; align-items:center;"><span style="font-size:0.8rem; font-weight:600;">กำไรขั้นต้นหมวดนี้</span><strong style="font-size:1.12rem; color:${st.net >= 0 ? st.color : 'var(--red)'};">${fmtBaht(st.net)}</strong></div>
  </div></div>`).join('');
  const maxVal = Math.max(10000, ...stats.flatMap(s => [s.inc, s.exp]));
  const barGroups = stats.map((st, idx) => { const gx = 52 + idx * 136, incH = Math.round((st.inc / maxVal) * 135), expH = Math.round((st.exp / maxVal) * 135); return `<rect x="${gx}" y="${165 - incH}" width="38" height="${incH}" rx="6" fill="${st.color}"/><text x="${gx + 19}" y="${159 - incH}" text-anchor="middle" font-size="10.5" font-weight="700" fill="${st.color}">${Math.round(st.inc / 1000)}k</text><rect x="${gx + 44}" y="${165 - expH}" width="38" height="${expH}" rx="6" fill="${st.color}" fill-opacity="0.32" stroke="${st.color}" stroke-width="1.5"/><text x="${gx + 63}" y="${159 - expH}" text-anchor="middle" font-size="10" font-weight="600" fill="#666666">-${Math.round(st.exp / 1000)}k</text><text x="${gx + 41}" y="186" text-anchor="middle" font-size="10.5" font-weight="700" fill="#333042">${escXml(st.short)}</text><text x="${gx + 41}" y="201" text-anchor="middle" font-size="9.5" fill="#666666">รับ / จ่าย</text>`; }).join('');
  execBarChartSvg.innerHTML = `<svg viewBox="0 0 460 212" style="width:100%; height:auto; display:block;"><line x1="28" y1="30" x2="440" y2="30" stroke="#e9dfd5" stroke-dasharray="4 4"/><line x1="28" y1="98" x2="440" y2="98" stroke="#e9dfd5" stroke-dasharray="4 4"/><line x1="28" y1="165" x2="440" y2="165" stroke="#8d89aa" stroke-width="1.5"/>${barGroups}</svg>`;
  const r = 64, circ = 2 * Math.PI * r; let offset = 0;
  const segs = stats.map(st => { const share = totalInc > 0 ? st.inc / totalInc : 0, dash = share * circ, el = `<circle cx="90" cy="90" r="${r}" fill="none" stroke="${st.color}" stroke-width="26" stroke-dasharray="${dash} ${circ - dash}" stroke-dashoffset="${-offset}" transform="rotate(-90 90 90)"/>`; offset += dash; return { ...st, pct: Math.round(share * 100), el }; });
  execDonutChartSvg.innerHTML = `<div style="display:flex; align-items:center; gap:18px; flex-wrap:wrap; justify-content:center;"><svg viewBox="0 0 180 180" style="width:170px; height:170px; flex-shrink:0;"><circle cx="90" cy="90" r="${r}" fill="none" stroke="#e9dfd5" stroke-width="26"/>${segs.map(s => s.el).join('')}<text x="90" y="86" text-anchor="middle" font-size="11" fill="#666666">รายรับรวม</text><text x="90" y="105" text-anchor="middle" font-size="14" font-weight="700" fill="#39345c">${fmtBaht(totalInc)}</text></svg><div style="flex:1; min-width:175px; display:flex; flex-direction:column; gap:8px;">${segs.map(s => `<div style="display:flex; justify-content:space-between; align-items:center; padding:7px 10px; border-radius:10px; background:${s.bg}; border:1px solid ${s.color}44;"><span style="font-size:0.8rem; font-weight:600; color:#333042;"><span class="chart-dot" style="background:${s.color};"></span>${escHtml(s.short)}</span><strong style="font-size:0.84rem; color:${s.color};">${s.pct}% (${fmtBaht(s.inc)})</strong></div>`).join('')}</div></div>`;
}
function syncWaterfallFromLedger() { const totalInc = ledger.filter(x => x.type === 'income').reduce((a, b) => a + b.amount, 0); wfTotalRev.value = totalInc; calcWaterfall(); showToast('ดึงยอดรายรับรวมจากสมุดบัญชีแล้ว (' + fmtBaht(totalInc) + ')'); }

function calcProgressivePersonalTax(netIncome) {
  const brackets = [
    { label: '0 – 150,000', min: 0, max: 150000, rate: 0 },
    { label: '150,001 – 300,000', min: 150000, max: 300000, rate: 0.05 },
    { label: '300,001 – 500,000', min: 300000, max: 500000, rate: 0.10 },
    { label: '500,001 – 750,000', min: 500000, max: 750000, rate: 0.15 },
    { label: '750,001 – 1,000,000', min: 750000, max: 1000000, rate: 0.20 },
    { label: '1,000,001 – 2,000,000', min: 1000000, max: 2000000, rate: 0.25 },
    { label: '2,000,001 – 5,000,000', min: 2000000, max: 5000000, rate: 0.30 },
    { label: 'เกิน 5,000,000', min: 5000000, max: Infinity, rate: 0.35 }
  ];
  let totalTax = 0;
  const rows = brackets.map(b => {
    const taxable = Math.max(0, Math.min(netIncome, b.max) - b.min);
    const tax = Math.round(taxable * b.rate);
    totalTax += tax;
    return { ...b, taxable, tax };
  });
  return { totalTax, rows };
}

function syncDualTaxFromLedger() {
  const taxIncMonth = ledger.filter(x => x.type === 'income').reduce((a, b) => a + b.amount, 0);
  const taxExpMonth = ledger.filter(x => x.type === 'expense').reduce((a, b) => a + b.amount, 0);
  taxSimAnnualRev.value = taxIncMonth * 12;
  taxSimAnnualExp.value = taxExpMonth * 12;
  calcDualTax();
  showToast(`ดึงยอดรายรับ-รายจ่ายทั้งหมดครบ 100% × 12 เดือนแล้ว (รายรับ ${fmtBaht(taxIncMonth * 12)} / รายจ่าย ${fmtBaht(taxExpMonth * 12)})`);
}

function calcDualTax() {
  if (!document.getElementById('taxSimAnnualRev')) return;
  const rev = Math.max(0, Number(taxSimAnnualRev.value || 0));
  const actExp = Math.max(0, Number(taxSimAnnualExp.value || 0));
  const ded = Math.max(0, Number(taxSimDeductions.value || 0));
  const pExpMode = taxPersonalExpMode.value;
  const pExp = pExpMode === 'flat60' ? Math.round(rev * 0.60) : (pExpMode === 'flat30' ? Math.round(rev * 0.30) : actExp);
  const pNet = Math.max(0, rev - pExp - ded);
  const pCalc = calcProgressivePersonalTax(pNet);
  const pEff = rev > 0 ? ((pCalc.totalTax / rev) * 100).toFixed(2) : '0.00';

  taxPersonalEffRate.textContent = `ภาษีแท้จริง ${pEff}% ของรายได้`;
  taxPersonalSummary.innerHTML = `
    <div style="font-size:0.82rem; display:flex; flex-direction:column; gap:4px;">
      <div style="display:flex; justify-content:space-between;"><span>รายได้ทั้งปี:</span><strong>${fmtBaht(rev)}</strong></div>
      <div style="display:flex; justify-content:space-between;"><span>หักค่าใช้จ่าย (${pExpMode === 'actual' ? 'ตามจริง' : pExpMode === 'flat60' ? 'เหมา 60%' : 'เหมา 30%'}):</span><strong style="color:var(--red);">-${fmtBaht(pExp)}</strong></div>
      <div style="display:flex; justify-content:space-between;"><span>หักค่าลดหย่อน:</span><strong style="color:var(--red);">-${fmtBaht(ded)}</strong></div>
      <div style="display:flex; justify-content:space-between; border-top:1px dashed #e5d8c8; padding-top:4px;"><span>เงินได้สุทธิที่ต้องเสียภาษี:</span><strong>${fmtBaht(pNet)}</strong></div>
      <div style="display:flex; justify-content:space-between; background:#fff3e0; padding:8px 10px; border-radius:10px; margin-top:4px;"><strong>ภาษีบุคคลธรรมดาที่ต้องจ่าย/ปี:</strong><strong style="font-size:1.15rem; color:var(--orange);">${fmtBaht(pCalc.totalTax)}</strong></div>
    </div>`;
  taxPersonalBracketsTable.innerHTML = `<thead><tr><th>ขั้นเงินได้สุทธิ (บาท)</th><th>อัตรา</th><th>ภาษีขั้นนี้</th></tr></thead><tbody>${pCalc.rows.filter(r => r.taxable > 0 || r.min === 0).map(r => `<tr><td>${r.label}</td><td>${Math.round(r.rate * 100)}%</td><td style="font-weight:700;">${fmtBaht(r.tax)}</td></tr>`).join('')}</tbody>`;

  // Corporate Tax (SME vs General) + Director Salary Tax
  const dirSalYear = Math.max(0, Number(taxDirectorSalary.value || 0)) * 12;
  const corpProfit = Math.max(0, rev - actExp - dirSalYear);
  const cMode = taxCorpMode.value;
  let cRows = [], corpTax = 0;
  if (cMode === 'sme') {
    const b1 = Math.min(corpProfit, 300000);
    const b2 = Math.max(0, Math.min(corpProfit, 3000000) - 300000);
    const b3 = Math.max(0, corpProfit - 3000000);
    cRows = [
      { label: '0 – 300,000 (SME ยกเว้น)', rate: '0%', amt: b1, tax: 0 },
      { label: '300,001 – 3,000,000 (SME)', rate: '15%', amt: b2, tax: Math.round(b2 * 0.15) },
      { label: 'เกิน 3,000,000', rate: '20%', amt: b3, tax: Math.round(b3 * 0.20) }
    ];
    corpTax = cRows.reduce((a, b) => a + b.tax, 0);
  } else {
    corpTax = Math.round(corpProfit * 0.20);
    cRows = [{ label: 'กำไรสุทธิทั้งหมด (นิติบุคคลทั่วไป)', rate: '20%', amt: corpProfit, tax: corpTax }];
  }
  const dirTaxable = Math.max(0, dirSalYear - Math.min(100000, Math.round(dirSalYear * 0.5)) - ded);
  const dirPersonalTax = calcProgressivePersonalTax(dirTaxable).totalTax;
  const totalCorpScenarioTax = corpTax + dirPersonalTax;
  const cEff = rev > 0 ? ((totalCorpScenarioTax / rev) * 100).toFixed(2) : '0.00';

  taxCorpEffRate.textContent = `ภาษีรวมแท้จริง ${cEff}% ของรายได้`;
  taxCorpSummary.innerHTML = `
    <div style="font-size:0.82rem; display:flex; flex-direction:column; gap:4px;">
      <div style="display:flex; justify-content:space-between;"><span>รายได้นิติบุคคลทั้งปี:</span><strong>${fmtBaht(rev)}</strong></div>
      <div style="display:flex; justify-content:space-between;"><span>หักค่าใช้จ่ายจริง + เงินเดือนกรรมการ (${fmtBaht(dirSalYear)}):</span><strong style="color:var(--red);">-${fmtBaht(actExp + dirSalYear)}</strong></div>
      <div style="display:flex; justify-content:space-between; border-top:1px dashed #d5daf0; padding-top:4px;"><span>กำไรสุทธิทางภาษีนิติบุคคล:</span><strong>${fmtBaht(corpProfit)}</strong></div>
      <div style="display:flex; justify-content:space-between;"><span>ภาษีนิติบุคคล (${fmtBaht(corpTax)}) + ภาษีเงินเดือนกรรมการ (${fmtBaht(dirPersonalTax)}):</span><strong>${fmtBaht(totalCorpScenarioTax)}</strong></div>
      <div style="display:flex; justify-content:space-between; background:#eef0fb; padding:8px 10px; border-radius:10px; margin-top:4px;"><strong>ภาระภาษีรวมแบบนิติบุคคล/ปี:</strong><strong style="font-size:1.15rem; color:var(--blue-deep);">${fmtBaht(totalCorpScenarioTax)}</strong></div>
    </div>`;
  taxCorpBracketsTable.innerHTML = `<thead><tr><th>ขั้นกำไรสุทธิ (บาท)</th><th>อัตรา</th><th>ภาษีนิติบุคคล</th></tr></thead><tbody>${cRows.map(r => `<tr><td>${r.label}</td><td>${r.rate}</td><td style="font-weight:700;">${fmtBaht(r.tax)}</td></tr>`).join('')}</tbody>`;

  const diff = pCalc.totalTax - totalCorpScenarioTax;
  dualTaxRecommendation.innerHTML = diff > 0
    ? `<div style="background:#ecfdf5; border:1.5px solid #6ee7b7; border-radius:12px; padding:12px 14px; font-size:0.84rem; color:#065f46;"><strong>คำแนะนำอัตโนมัติ:</strong> ที่ระดับรายได้นี้ <strong>จดเป็นนิติบุคคล (SME) ประหยัดภาษีมากกว่าบุคคลธรรมดา ${fmtBaht(diff)} / ปี</strong> (จุดคุ้มทุนโดยทั่วไปเมื่อกำไรสุทธิเกิน ~750,000 บาท/ปี ที่อัตราบุคคลธรรมดาเริ่มแตะ 20% ขึ้นไป)</div>`
    : `<div style="background:#fff7ed; border:1.5px solid #fed7aa; border-radius:12px; padding:12px 14px; font-size:0.84rem; color:#9a3412;"><strong>คำแนะนำอัตโนมัติ:</strong> ที่ระดับรายได้นี้ <strong>ยื่นแบบบุคคลธรรมดาประหยัดกว่านิติบุคคลอยู่ ${fmtBaht(Math.abs(diff))} / ปี</strong> (และยังไม่มีค่าทำบัญชีรายเดือนของนิติบุคคล — เหมาะจะเปลี่ยนเป็นนิติบุคคลเมื่อกำไรสุทธิเริ่มเกิน 750,000–1,000,000 บ./ปี)</div>`;

  // Audit-ready breakdown: ALL Bank Transfer + Counter Cash (with Receipt) included 100% transparently
  const bankInc = ledger.filter(x => x.type === 'income' && !x.method.includes('เงินสด')).reduce((a, b) => a + b.amount, 0);
  const cashReceiptInc = ledger.filter(x => x.type === 'income' && x.method.includes('เงินสด')).reduce((a, b) => a + b.amount, 0);
  taxCashVsBankSummary.innerHTML = `<div style="background:#f3fcf8; border:1.5px solid #a7f3d0; border-radius:12px; padding:11px 14px; display:flex; justify-content:space-between; flex-wrap:wrap; gap:10px; font-size:0.8rem;">
    <span>รับโอนผ่านบัญชีธนาคารเดือนนี้: <strong style="color:var(--blue-deep);">${fmtBaht(bankInc)}</strong></span>
    <span>รับเงินสดหน้าเคาน์เตอร์ (ออกใบเสร็จครบ): <strong style="color:var(--orange);">${fmtBaht(cashReceiptInc)}</strong></span>
    <span>รายรับรวมยื่นภาษีครบ 100% (พร้อมตรวจสอบบัญชี): <strong style="color:var(--green);">${fmtBaht(bankInc + cashReceiptInc)}</strong></span>
  </div>`;
}

// Teaching Sheets Stock & Sales Manager
function renderSheetsTable() {
  if (!document.getElementById('teachingSheetsTable')) return;
  const f = sheetTrackFilter ? sheetTrackFilter.value : 'all';
  const rows = f === 'all' ? teachingSheets : teachingSheets.filter(s => s.track === f);
  const totalStock = teachingSheets.reduce((a, b) => a + b.stock, 0);
  const totalSold = teachingSheets.reduce((a, b) => a + b.sold, 0);
  const totalRev = teachingSheets.reduce((a, b) => a + b.sold * b.price, 0);
  const totalProfit = teachingSheets.reduce((a, b) => a + b.sold * (b.price - b.cost), 0);
  sheetKpiCards.innerHTML = `
    <div class="card"><div class="card-body"><div style="font-size:0.76rem; color:var(--gray-muted);">จำนวนรายการชีทเรียน</div><div style="font-size:1.5rem; font-weight:700; color:var(--blue-deep);">${teachingSheets.length} เล่ม</div></div></div>
    <div class="card"><div class="card-body"><div style="font-size:0.76rem; color:var(--gray-muted);">สต็อกชีทคงเหลือรวม</div><div style="font-size:1.5rem; font-weight:700; color:var(--orange);">${totalStock} เล่ม</div></div></div>
    <div class="card"><div class="card-body"><div style="font-size:0.76rem; color:var(--gray-muted);">ขายให้นักเรียนไปแล้ว</div><div style="font-size:1.5rem; font-weight:700; color:var(--green);">${totalSold} เล่ม</div></div></div>
    <div class="card"><div class="card-body"><div style="font-size:0.76rem; color:var(--gray-muted);">กำไรสุทธิจากชีทเรียน</div><div style="font-size:1.5rem; font-weight:700; color:var(--green);">${fmtBaht(totalProfit)}</div><div style="font-size:0.7rem; color:var(--gray-muted);">ยอดขายรวม ${fmtBaht(totalRev)}</div></div></div>`;

  teachingSheetsTable.innerHTML = `<thead><tr><th>รหัส / ชื่อชีทเรียน</th><th>สาย / ชั้น</th><th>หน้า</th><th>ต้นทุน / ขาย</th><th>กำไร/เล่ม</th><th>คงเหลือ</th><th>ขายแล้ว</th><th>จัดการสต็อก &amp; ขาย</th></tr></thead>
  <tbody>${rows.map(s => `<tr>
    <td><strong>${escHtml(s.id)}</strong> • ${escHtml(s.name)}<div><span class="badge b-gray" style="font-size:0.68rem;">${escHtml(s.status)}</span></div></td>
    <td><span class="badge b-blue">${escHtml(s.track)}</span></td>
    <td>${s.pages} น.</td>
    <td>${fmtBaht(s.cost)} / <strong style="color:var(--green);">${fmtBaht(s.price)}</strong></td>
    <td style="color:var(--green); font-weight:700;">+${fmtBaht(s.price - s.cost)}</td>
    <td><span class="badge ${s.stock <= 0 ? 'b-red' : (s.stock <= 10 ? 'b-yellow' : 'b-orange')}">${s.stock <= 0 ? 'ชีทหมดแล้ว (0)' : s.stock + ' เล่ม'}</span></td>
    <td><strong>${s.sold} เล่ม</strong></td>
    <td><div class="stock-inline-ctrl"><input type="number" id="shtQty_${s.id}" class="form-control stock-inline-input" value="15" min="1" title="ระบุจำนวนเล่มที่รับพิมพ์เพิ่ม" /><button class="btn btn-sm btn-outline" onclick="adjustSheetStockCustom('${s.id}')">+ รับพิมพ์</button><button class="btn btn-sm btn-green" onclick="sellSheetToStudent('${s.id}')" ${s.stock <= 0 ? 'disabled style="opacity:0.55;"' : ''}>ขาย 1 เล่ม</button></div></td>
  </tr>`).join('')}</tbody>`;

  sheetHistoryList.innerHTML = sheetHistory.map(h => `<div style="border:1px solid #e6e7ef; border-radius:10px; padding:9px 12px; background:#fff; font-size:0.8rem; display:flex; justify-content:space-between; flex-wrap:wrap; gap:6px;">
    <div><span class="badge b-green">${escHtml(h.action)}</span> <strong style="margin-left:4px;">${escHtml(h.detail)}</strong></div>
    <span style="font-size:0.73rem; color:var(--gray-muted);">${escHtml(h.actor)} • ${h.time}</span>
  </div>`).join('');
}

function addTeachingSheet() {
  const name = shtName.value.trim(); if (!name) return showToast('กรุณากรอกชื่อเล่มชีทเรียน');
  const id = 'SHT-' + String(teachingSheets.length + 1).padStart(2, '0');
  const item = { id, name, track: shtTrack.value, pages: Number(shtPages.value || 60), cost: Number(shtCost.value || 40), price: Number(shtPrice.value || 150), stock: Number(shtStock.value || 20), sold: 0, status: 'พร้อมจำหน่าย' };
  teachingSheets.unshift(item);
  sheetHistory.unshift({ id: 'SHH' + Date.now(), time: nowStamp(), action: 'เพิ่มชีทเรียนใหม่', detail: `${id} ${name} (สต็อก ${item.stock} เล่ม • ขาย ${fmtBaht(item.price)})`, actor: 'ผู้บริหาร' });
  logAudit('ผู้บริหาร', 'หนังสือ/ออเดอร์', `เพิ่มชีทเรียน ${id}`, '-', `${name} (${fmtBaht(item.price)}/เล่ม)`);
  shtName.value = ''; renderSheetsTable(); showToast(`เพิ่ม "${name}" เข้าคลังชีทเรียนแล้ว`);
}
function adjustSheetStockCustom(id) {
  const inp = document.getElementById('shtQty_' + id);
  const delta = Math.max(1, Number(inp ? inp.value : 1));
  adjustSheetStock(id, delta);
}
function adjustSheetStock(id, delta) {
  const s = teachingSheets.find(x => x.id === id); if (!s) return;
  const oldSt = s.stock; s.stock = Math.max(0, s.stock + delta);
  sheetHistory.unshift({ id: 'SHH' + Date.now(), time: nowStamp(), action: 'รับเข้าสต็อกจากโรงพิมพ์', detail: `${s.name} (+${delta} เล่ม • คงเหลือ ${s.stock} เล่ม)`, actor: 'ผู้บริหาร' });
  logAudit('ผู้บริหาร', 'หนังสือ/ออเดอร์', `อัปเดตสต็อกชีท ${s.id}`, `คงเหลือ ${oldSt} เล่ม`, `คงเหลือ ${s.stock} เล่ม`);
  renderSheetsTable(); showToast(`รับเข้าชีท "${s.name}" +${delta} เล่ม (คงเหลือ ${s.stock} เล่ม)`);
}
function sellSheetToStudent(id) {
  const s = teachingSheets.find(x => x.id === id); if (!s) return;
  if (s.stock <= 0) return showToast('สต็อกชีทเล่มนี้หมดแล้ว กรุณากดรับพิมพ์เพิ่ม');
  s.stock--; s.sold++;
  ledger.unshift({ id: 'TX' + Date.now(), date: nowStamp().slice(0, 10), type: 'income', bizCat: 'book', taxTag: 'book_sales', title: `ขายชีทเรียน: ${s.name} (1 เล่ม)`, amount: s.price, method: 'PromptPay / โอนเงิน', billImg: '' });
  sheetHistory.unshift({ id: 'SHH' + Date.now(), time: nowStamp(), action: 'เบิกขายให้นักเรียน', detail: `${s.name} (×1 เล่ม • +${fmtBaht(s.price)} • คงเหลือ ${s.stock})`, actor: 'ผู้บริหาร' });
  logAudit('ผู้บริหาร', 'สลิป/การเงิน', `ขายชีทเรียน ${s.id}`, `ขายแล้ว ${s.sold - 1} เล่ม`, `ขายแล้ว ${s.sold} เล่ม (+${fmtBaht(s.price)})`);
  pushAdminNotification('sheet', `ขายชีทเรียน ${s.id}: ${s.name}`, `เบิกขาย 1 เล่ม (+${fmtBaht(s.price)}) • สต็อกคงเหลือ ${s.stock} เล่ม`, 'books');
  renderExecPortal(); showToast(`บันทึกขาย "${s.name}" (+${fmtBaht(s.price)}) และตัดสต็อกเรียบร้อย!`);
}

function renderExecOnsiteVisibilityCard() {
  const isActive = homepageCms.onsitePublicActive !== false;
  const badge = document.getElementById('execOnsiteStatusBadge');
  const desc = document.getElementById('execOnsiteStatusDesc');
  const btn = document.getElementById('execOnsiteToggleBtn');
  const card = document.getElementById('execOnsiteControlCard');
  const pill = document.getElementById('execTopOnsitePill');

  if (badge) {
    badge.className = 'badge ' + (isActive ? 'b-green' : 'b-red');
    badge.innerHTML = isActive
      ? '<i data-lucide="check-circle-2"></i> Active — แสดงคอร์สสดบนหน้าเว็บ'
      : '<i data-lucide="eye-off"></i> Non-Active — ซ่อนคอร์สสดจากหน้าเว็บ (สมัครผ่าน Admin เท่านั้น)';
  }
  if (desc) {
    desc.textContent = isActive
      ? 'ขณะนี้หน้าเว็บหลักแสดงแท็บ "เรียนสด On-site", ตารางค่าเรียนสด และอนุญาตให้นักเรียนกดสมัครคอร์สสดผ่านหน้าจอเว็บได้ตามปกติ'
      : 'ขณะนี้ปิดการแสดงคอร์สเรียนสดบนหน้าเว็บหลักและหน้าสมัครเรียนแล้ว — เด็กที่สนใจจะทักสอบถามและให้แอดมินกดสมัครเพิ่มเข้าเรียนโดยตรงในระบบแอดมินแทน';
  }
  if (btn) {
    btn.className = 'btn btn-sm ' + (isActive ? 'btn-red' : 'btn-green');
    btn.innerHTML = isActive
      ? '<i data-lucide="power-off"></i> ตั้งเป็น Non-Active (ซ่อนคอร์สสดจากหน้าเว็บ)'
      : '<i data-lucide="power"></i> เปิดเป็น Active (นำคอร์สสดกลับมาแสดงบนเว็บ)';
  }
  if (card) {
    card.style.borderColor = isActive ? '#bbf7d0' : '#fca5a5';
    card.style.background = isActive
      ? 'linear-gradient(135deg,#f0fdf4,#ffffff)'
      : 'linear-gradient(135deg,#fef2f2,#ffffff)';
  }
  if (pill) {
    pill.style.borderColor = isActive ? '#86efac' : '#fca5a5';
    pill.style.color = isActive ? '#065f46' : '#991b1b';
    pill.style.background = isActive ? '#f0fdf4' : '#fef2f2';
    pill.innerHTML = isActive
      ? '<i data-lucide="school"></i> คอร์สสดหน้าเว็บ: Active'
      : '<i data-lucide="eye-off"></i> คอร์สสดหน้าเว็บ: Non-Active';
  }
}

function toggleOnsitePublicActive() {
  const prev = homepageCms.onsitePublicActive !== false;
  homepageCms.onsitePublicActive = !prev;
  if (typeof persistHomepageCms === 'function') persistHomepageCms();
  if (typeof applyOnsitePublicVisibility === 'function') applyOnsitePublicVisibility();
  renderExecOnsiteVisibilityCard();
  if (typeof renderAdminOnsiteStatusBanner === 'function') renderAdminOnsiteStatusBanner();
  logAudit(
    'ผู้บริหาร',
    'คอร์ส/ราคา',
    'เปลี่ยนสถานะการแสดงผลคอร์สเรียนสด (On-site) บนหน้าเว็บ',
    prev ? 'Active (แสดงบนหน้าเว็บ)' : 'Non-Active (ซ่อนจากหน้าเว็บ)',
    homepageCms.onsitePublicActive ? 'Active (แสดงบนหน้าเว็บ)' : 'Non-Active (ซ่อนจากหน้าเว็บ — สมัครผ่าน Admin โดยตรง)'
  );
  renderAuditLogs();
  refreshIcons();
  showToast(
    homepageCms.onsitePublicActive
      ? 'เปิด Active คอร์สเรียนสดบนหน้าเว็บหลักเรียบร้อยแล้ว!'
      : 'ตั้งค่าคอร์สเรียนสดเป็น Non-Active แล้ว (ซ่อนจากหน้าเว็บหลัก — สมัครเข้าเรียนผ่านแอดมินโดยตรง)'
  );
}

function renderExecPortal() {
  renderExecOnsiteVisibilityCard();
  renderExecChannelSummaryAndCharts(); calcWaterfall(); calcDualTax(); renderTaxTagsTab();
  renderSheetsTable(); if (typeof renderCurriculumTracker === 'function') renderCurriculumTracker(); renderExecPayroll(); renderLedgerTable(); renderParentFeedbackLists();
  renderAuditLogs(); renderGoogleCalendar('execGcalContainer', false); refreshIcons();
}
function calcWaterfall() {
  const rev = Number(wfTotalRev.value || 0), fixed = Number(wfRent.value || 0) + Number(wfUtility.value || 0), afterFixed = Math.max(0, rev - fixed);
  let taxRate = rev > 150000 ? 0.20 : rev > 100000 ? 0.15 : rev > 50000 ? 0.10 : 0.05;
  const taxAmt = Math.round(afterFixed * taxRate), savAmt = Math.round(afterFixed * 0.20), freeAmt = Math.max(0, afterFixed - taxAmt - savAmt), freePct = Math.round((1 - taxRate - 0.20) * 100);
  wfHeroRev.textContent = fmtBaht(rev); wfP1.textContent = fmtBaht(fixed); wfAfterFixed.textContent = 'คงเหลือหลังฟิกซ์คอส: ' + fmtBaht(afterFixed);
  wfTaxRateBadge.textContent = `กระเป๋าที่ 2 • กันภาษี ${(taxRate * 100).toFixed(1)}%`; wfP2.textContent = fmtBaht(taxAmt);
  wfP3.textContent = fmtBaht(savAmt); wfFreePctBadge.textContent = `กระเป๋าที่ 4 • ${freePct}.0%`; wfP4.textContent = fmtBaht(freeAmt);
  const curSav = Math.min(72000, 27600 + savAmt), pct = Math.min(100, Math.round(curSav / 72000 * 100));
  wfSavProgressText.textContent = `สะสมรวมเดือนนี้ ${fmtBaht(curSav)} / ฿72,000 (${pct}%)`; wfSavProgressBar.style.width = pct + '%';
}
function renderTaxTagsTab() {
  const tags = [
    { key: 'onsite', name: 'ติว On-site (onsite_tuition)', badge: 'b-orange', cardClass: 'ch-onsite', vat: 'ยกเว้น VAT 7% ตลอดไป', note: 'แยกคิดรายจ่ายติวเตอร์ On-site ชัดเจน' },
    { key: 'book', name: 'ขายหนังสือ & ชีทเรียน (book_sales)', badge: 'b-green', cardClass: 'ch-book', vat: 'ยกเว้น VAT 7% ตลอดไป', note: 'เลือกหักเหมา 60% หรือหักต้นทุนพิมพ์/ส่งตามจริง' },
    { key: 'online', name: 'ติว Online / ราชการ / วิศวะ (online_course)', badge: 'b-blue', cardClass: 'ch-online', vat: 'นับเกณฑ์ VAT 1.8 ล้าน/ปี', note: 'แจ้งเตือนแยกเฉพาะยอดออนไลน์สะสมทั้งปี' }
  ];
  taxTagSummaryCards.innerHTML = tags.map(t => { const sum = ledger.filter(x => x.type === 'income' && x.bizCat === t.key && !x.method.includes('Manual')).reduce((a, b) => a + b.amount, 0); return `<div class="card ${t.cardClass}"><div class="card-body"><span class="badge ${t.badge}">${t.vat}</span><h4 style="margin:8px 0 4px; font-size:0.95rem;">${t.name}</h4><div style="font-size:1.5rem; font-weight:700; color:${bizCatMeta[t.key].color};">${fmtBaht(sum)}</div><div style="font-size:0.78rem; color:var(--gray-muted); margin-top:4px;">${t.note}</div></div></div>`; }).join('');
  const simAnn = Number(simOnlineAnnual.value || 0), pct = Math.min(100, Math.round(simAnn / 1800000 * 100));
  onlineVatBadge.textContent = `สะสมปีนี้ ${fmtBaht(simAnn)} / ฿1,800,000 (${pct}%)`;
  onlineVatBar.style.width = pct + '%'; onlineVatBar.style.background = simAnn >= 1600000 ? 'var(--red)' : simAnn >= 1200000 ? 'var(--orange)' : 'var(--blue)';
  onlineVatAlertMsg.innerHTML = simAnn >= 1800000 ? `<div style="background:var(--red-bg); border:1.5px solid var(--red-soft); border-radius:12px; padding:12px; font-size:0.84rem; color:#991b1b;"><strong>แจ้งเตือนด่วน:</strong> ยอดขายสะสมเฉพาะคอร์สออนไลน์แตะ 1,800,000 บาทแล้ว! ต้องเตรียมจด VAT 7%</div>` : `<div style="background:var(--blue-bg); border:1.5px solid var(--blue-soft); border-radius:12px; padding:12px; font-size:0.84rem; color:var(--blue-deep);"><strong>สถานะปกติ:</strong> ยอดขายสะสมเฉพาะคอร์สออนไลน์ยังเหลือช่องว่างอีก <strong>${fmtBaht(1800000 - simAnn)}</strong> ก่อนถึงเกณฑ์ VAT 1.8 ล้านบาท/ปี</div>`;
}
function renderExecPayroll() {
  adjTutorId.innerHTML = tutors.map(t => `<option value="${t.id}">${escHtml(t.nick)} (${escHtml(t.full)})</option>`).join('');
  absRoomId.innerHTML = onsiteRooms.map(rm => { const t = tutors.find(x => x.id === rm.tutorId), cnt = students.filter(s => s.status === 'active' && s.roomId === rm.id).length; return `<option value="${rm.id}">${escHtml(rm.label)} — ${t ? escHtml(t.nick) : '-'} (${cnt} คน)</option>`; }).join('');
  tutorCoursePayrollTable.innerHTML = `<thead><tr><th>ห้องเรียน On-site</th><th>ติวเตอร์</th><th>นักเรียน</th><th>เหมา/ห้อง</th><th>โบนัสเกินเกณฑ์</th><th>เพิ่ม/หักพิเศษ</th><th>สุทธิ</th><th>จัดการ</th></tr></thead>
  <tbody>${onsiteRooms.map(rm => {
    const t = tutors.find(x => x.id === rm.tutorId) || { id: '', nick: '-', basePay: 3000, threshold: 4, bonusPerHead: 250 };
    const cnt = students.filter(s => s.status === 'active' && s.roomId === rm.id).length, ex = Math.max(0, cnt - t.threshold), bonus = ex * t.bonusPerHead;
    const isFirstRoomOfTutor = onsiteRooms.findIndex(r => r.tutorId === t.id) === onsiteRooms.indexOf(rm);
    const adjNet = isFirstRoomOfTutor ? tutorAdjustments.filter(a => a.tutorId === t.id).reduce((s, a) => s + (a.kind === 'add' ? a.amount : -a.amount), 0) : 0;
    const tot = Math.max(0, t.basePay + bonus + adjNet);
    return `<tr><td><strong>${escHtml(rm.label)}</strong></td><td>${escHtml(t.nick)}</td><td><span class="badge b-orange">${cnt} คน</span></td><td>${fmtBaht(t.basePay)}</td><td style="color:var(--orange); font-weight:600;">+${fmtBaht(bonus)}</td><td style="font-weight:600; color:${adjNet >= 0 ? 'var(--green)' : 'var(--red)'};">${isFirstRoomOfTutor ? (adjNet >= 0 ? '+' : '-') + fmtBaht(Math.abs(adjNet)) : '-'}</td><td><strong>${fmtBaht(tot)}</strong></td><td><div style="display:flex; gap:5px; flex-wrap:wrap;"><button class="btn btn-sm btn-yellow" onclick="openEditTutorRateModal('${t.id}')">แก้ไขอัตรา</button><button class="btn btn-sm btn-blue" onclick="generateTutorContractPDF('${t.id}')">สัญญา PDF</button><button class="btn btn-sm btn-orange" onclick="postTutorPay('${rm.label.replace(/'/g, "\\'")}','${t.nick.replace(/'/g, "\\'")}',${tot})">ลงรายจ่าย On-site</button></div></td></tr>`;
  }).join('')}</tbody>`;
  tutorAdjustmentsTable.innerHTML = `<thead><tr><th>วันที่</th><th>ติวเตอร์</th><th>ประเภท</th><th>วิชา / คอร์ส</th><th>รายละเอียด</th><th>จำนวนเงิน</th><th>ลบ</th></tr></thead><tbody>${tutorAdjustments.map((a, i) => { const t = tutors.find(x => x.id === a.tutorId); return `<tr><td>${fmtThaiYMD(a.date)}</td><td><strong>${t ? escHtml(t.nick) : '-'}</strong></td><td><span class="badge ${a.kind === 'add' ? 'b-green' : 'b-red'}">${a.kind === 'add' ? '+ เพิ่มสอนเสริม' : '- หักขาด/ลา'}</span></td><td>${escHtml(a.subject)}</td><td style="font-size:0.78rem; color:var(--gray-muted);">${escHtml(a.note)}</td><td style="font-weight:700; color:${a.kind === 'add' ? 'var(--green)' : 'var(--red)'};">${a.kind === 'add' ? '+' : '-'}${fmtBaht(a.amount)}</td><td><button class="btn btn-sm btn-outline" onclick="removeTutorAdjustment(${i})">ลบ</button></td></tr>`; }).join('')}</tbody>`;
  tutorAbsenceCreditsTable.innerHTML = `<thead><tr><th>วันที่ลา</th><th>ห้องเรียน / ติวเตอร์</th><th>รูปแบบ</th><th>นักเรียนที่ได้รับสิทธิ์</th><th>ยอดรวม</th><th>หมายเหตุ</th></tr></thead><tbody>${tutorAbsenceCredits.map(c => `<tr><td>${fmtThaiYMD(c.date)}</td><td><strong>${escHtml(c.roomLabel)}</strong><div style="font-size:0.75rem; color:var(--gray-muted);">${escHtml(c.tutorNick)}</div></td><td><span class="badge ${c.actionType === 'refund_bill' ? 'b-red' : 'b-orange'}">${c.actionType === 'refund_bill' ? 'คืนเงินรายบิล' : 'ลดค่าเรียนเดือนถัดไป'}</span></td><td style="font-size:0.78rem;">${c.affectedNames.join(', ')} (${c.affectedNames.length} คน × ${fmtBaht(c.amountPerStu)})</td><td style="font-weight:700; color:var(--red);">${fmtBaht(c.totalAmount)}</td><td style="font-size:0.78rem;">${escHtml(c.reason)}</td></tr>`).join('')}</tbody>`;
}
function openEditTutorRateModal(tid) { const t = tutors.find(x => x.id === tid); if (!t) return; etrTutorId.value = t.id; etrTutorName.textContent = `${t.nick} (${t.full})`; etrBasePay.value = t.basePay; etrThreshold.value = t.threshold; etrBonusPerHead.value = t.bonusPerHead; editTutorRateModal.classList.add('open'); }
function saveTutorRateEdit() { const t = tutors.find(x => x.id === etrTutorId.value); if (!t) return; const oldStr = `เหมา ${fmtBaht(t.basePay)} • เกิน ${t.threshold} คน +${fmtBaht(t.bonusPerHead)}`; t.basePay = Number(etrBasePay.value || 0); t.threshold = Number(etrThreshold.value || 4); t.bonusPerHead = Number(etrBonusPerHead.value || 0); logAudit('ผู้บริหาร', 'ติวเตอร์/ค่าตอบแทน', `แก้ไขอัตราค่าตอบแทน ${t.nick}`, oldStr, `เหมา ${fmtBaht(t.basePay)} • เกิน ${t.threshold} คน +${fmtBaht(t.bonusPerHead)}`); closeModal('editTutorRateModal'); renderExecPortal(); showToast(`อัปเดตอัตราค่าตอบแทน ${t.nick} แล้ว`); }
function addTutorAdjustment() { const amt = Number(adjAmount.value || 0); if (!adjSubject.value.trim() || amt <= 0) return showToast('กรุณากรอกวิชา/คอร์สและจำนวนเงิน'); const t = tutors.find(x => x.id === adjTutorId.value); tutorAdjustments.unshift({ id: 'ADJ' + Date.now(), tutorId: adjTutorId.value, kind: adjKind.value, date: adjDate.value, subject: adjSubject.value.trim(), note: adjNote.value.trim() || '-', amount: amt }); logAudit('ผู้บริหาร', 'ติวเตอร์/ค่าตอบแทน', `${adjKind.value === 'add' ? 'เพิ่มค่าสอนเสริม' : 'หักค่าลา'} ${t ? t.nick : ''}`, '-', `${adjSubject.value.trim()} (${adjKind.value === 'add' ? '+' : '-'}${fmtBaht(amt)})`); adjSubject.value = ''; adjNote.value = ''; adjAmount.value = ''; renderExecPortal(); showToast('บันทึกรายการเพิ่ม/หักค่าตอบแทนพิเศษแล้ว'); }
function removeTutorAdjustment(i) { const removed = tutorAdjustments.splice(i, 1)[0]; logAudit('ผู้บริหาร', 'ติวเตอร์/ค่าตอบแทน', 'ลบรายการปรับค่าตอบแทนพิเศษ', `${removed.subject} (${fmtBaht(removed.amount)})`, 'ลบแล้ว'); renderExecPortal(); showToast('ลบรายการปรับพิเศษแล้ว'); }
function processTutorAbsenceCredit() { const rm = onsiteRooms.find(r => r.id === absRoomId.value); if (!rm) return; const t = tutors.find(x => x.id === rm.tutorId), stus = students.filter(s => s.status === 'active' && s.roomId === rm.id), amtPer = Number(absAmountPerStu.value || 0); if (amtPer <= 0 || !stus.length) return showToast('กรุณาระบุยอดเงินและห้องที่มีนักเรียน'); const total = amtPer * stus.length; const rec = { id: 'CRD' + Date.now(), roomId: rm.id, roomLabel: rm.label, tutorNick: t ? t.nick : '-', date: absDate.value, actionType: absActionType.value, amountPerStu: amtPer, affectedStudents: stus.map(s => s.id), affectedNames: stus.map(s => s.nick), totalAmount: total, reason: absReason.value.trim() || 'ติวเตอร์ขาด/ลาสอน', applied: false }; tutorAbsenceCredits.unshift(rec); if (rec.actionType === 'refund_bill') ledger.unshift({ id: 'TX' + Date.now(), date: rec.date, type: 'expense', bizCat: 'onsite', taxTag: 'expense_onsite', title: `คืนเงินรายบิลกรณี ${rec.tutorNick} ลา (${rm.label} • ${stus.length} คน)`, amount: total, method: 'PromptPay / โอนเงิน', billImg: '' }); logAudit('ผู้บริหาร', 'สลิป/การเงิน', `บันทึกชดเชยติวเตอร์ลา (${rm.label})`, '-', `${rec.actionType === 'refund_bill' ? 'คืนเงินรายบิล' : 'หักส่วนลดเดือนถัดไป'} ${stus.length} คน รวม ${fmtBaht(total)}`); absReason.value = ''; renderExecPortal(); showToast(`บันทึกสิทธิ์ให้ ${stus.length} คน รวม ${fmtBaht(total)} แล้ว`); }
function postTutorPay(rm, nick, tot) { ledger.unshift({ id: 'TX' + Date.now(), date: nowStamp().slice(0, 10), type: 'expense', bizCat: 'onsite', taxTag: 'expense_onsite', title: `ค่าตอบแทนติวเตอร์ On-site: ${nick} (${rm})`, amount: tot, method: 'PromptPay / โอนเงิน', billImg: '' }); logAudit('ผู้บริหาร', 'สลิป/การเงิน', `ลงรายจ่ายค่าตอบแทน ${nick}`, '-', `-${fmtBaht(tot)} (หมวด On-site)`); renderExecPortal(); showToast(`บันทึกค่าตอบแทน ${nick} ลงรายจ่ายหมวด On-site แล้ว`); }

function addLedgerEntry() {
  if (!txTitle.value.trim() || Number(txAmount.value) <= 0) return showToast('กรอกรายละเอียดและจำนวนเงิน');
  const bizCat = txBizCat.value;
  const tag = txType.value === 'income' ? bizCatMeta[bizCat].taxTag : 'expense_' + bizCat;
  const fin = img => {
    const id = 'TX' + Date.now().toString().slice(-4);
    ledger.unshift({ id, date: nowStamp().slice(0, 10), type: txType.value, bizCat, taxTag: tag, title: txTitle.value.trim(), amount: Number(txAmount.value), method: txMethod.value, billImg: img });
    accountingEditHistory.unshift({ id: 'AE' + Date.now(), time: nowStamp(), actor: 'ผู้บริหาร', txId: id, reason: 'บันทึกรายการใหม่', oldVal: '-', newVal: `${txTitle.value.trim()} (${fmtBaht(txAmount.value)} • ${txMethod.value})` });
    logAudit('ผู้บริหาร', 'สลิป/การเงิน', `บันทึกรายการ${txType.value === 'income' ? 'รายรับ' : 'รายจ่าย'} (${bizCatMeta[bizCat].short})`, '-', `${txTitle.value.trim()} (${fmtBaht(txAmount.value)})`);
    txTitle.value = ''; txAmount.value = ''; txBillFile.value = ''; renderExecPortal(); showToast('บันทึกรายการลงสมุดบัญชีครบถ้วนและเก็บประวัติแล้ว');
  };
  if (txBillFile.files && txBillFile.files[0]) { const r = new FileReader(); r.onload = e => fin(e.target.result); r.readAsDataURL(txBillFile.files[0]); } else fin('');
}
function openEditLedgerModal(txId) {
  const x = ledger.find(t => t.id === txId); if (!x) return;
  elId.value = x.id; elType.value = x.type; elBizCat.value = x.bizCat; elTitle.value = x.title; elAmount.value = x.amount;
  elMethod.value = ['PromptPay / โอนผ่านบัญชีธนาคาร', 'รับชำระเงินสดหน้าเคาน์เตอร์ (ออกใบเสร็จ)', 'บัตรเครดิต / QR ร้านค้า'].includes(x.method) ? x.method : 'PromptPay / โอนผ่านบัญชีธนาคาร';
  elReason.value = ''; editLedgerModal.classList.add('open'); refreshIcons();
}
function saveEditedLedgerEntry() {
  const x = ledger.find(t => t.id === elId.value); if (!x) return;
  const reason = elReason.value.trim(); if (!reason) return showToast('กรุณาระบุเหตุผลในการแก้ไขรายการบัญชี');
  const oldStr = `${x.title} • ${fmtBaht(x.amount)} (${x.method})`;
  x.type = elType.value; x.bizCat = elBizCat.value; x.title = elTitle.value.trim() || x.title; x.amount = Number(elAmount.value || 0); x.method = elMethod.value;
  x.taxTag = x.type === 'income' ? bizCatMeta[x.bizCat].taxTag : 'expense_' + x.bizCat;
  const newStr = `${x.title} • ${fmtBaht(x.amount)} (${x.method})`;
  accountingEditHistory.unshift({ id: 'AE' + Date.now(), time: nowStamp(), actor: 'ผู้บริหาร', txId: x.id, reason, oldVal: oldStr, newVal: newStr });
  logAudit('ผู้บริหาร', 'สลิป/การเงิน', `แก้ไขรายการบัญชี ${x.id} (${reason})`, oldStr, newStr);
  closeModal('editLedgerModal'); renderExecPortal(); showToast(`แก้ไขรายการ ${x.id} และบันทึกประวัติย้อนหลังเรียบร้อย!`);
}
function renderLedgerTable() {
  const f = ledgerFilter.value, tf = ledgerTypeFilter ? ledgerTypeFilter.value : 'all';
  const rows = ledger.filter(x => (f === 'all' || x.bizCat === f) && (tf === 'all' || x.type === tf));
  ledgerTable.innerHTML = `<thead><tr><th>วันที่</th><th>หมวดธุรกิจ</th><th>รายการ</th><th>ช่องทางชำระเงิน</th><th>จำนวนเงิน</th><th>บิล / แก้ไข</th></tr></thead><tbody>${rows.map(x => {
    const m = bizCatMeta[x.bizCat] || bizCatMeta.general;
    const isCash = x.method.includes('เงินสด');
    return `<tr><td>${fmtThaiYMD(x.date)}</td><td><span class="badge ${m.badge}">${m.short}</span></td><td>${escHtml(x.title)}</td><td style="font-size:0.75rem;"><span class="badge ${isCash ? 'b-orange' : 'b-gray'}">${escHtml(x.method)}</span></td><td style="font-weight:700; color:${x.type === 'income' ? m.color : 'var(--red)'};">${x.type === 'income' ? '+' : '-'}${fmtBaht(x.amount)}</td><td><div style="display:flex; gap:4px;">${x.billImg ? `<button class="btn btn-sm btn-outline" onclick="previewBill('${x.id}')">บิล</button>` : ''}<button class="btn btn-sm btn-yellow" onclick="openEditLedgerModal('${x.id}')">แก้ไข</button></div></td></tr>`;
  }).join('')}</tbody>`;
  if (document.getElementById('accountingEditHistoryList')) {
    accountingEditHistoryList.innerHTML = accountingEditHistory.map(h => `<div style="border:1px solid #e6e7ef; border-radius:10px; padding:10px 12px; background:#fff; font-size:0.8rem;">
      <div style="display:flex; justify-content:space-between; flex-wrap:wrap; gap:6px;"><div><span class="badge b-blue">${escHtml(h.txId)}</span> <strong style="margin-left:4px;">เหตุผล: ${escHtml(h.reason)}</strong></div><span style="font-size:0.72rem; color:var(--gray-muted);">${escHtml(h.actor)} • ${h.time}</span></div>
      <div class="audit-diff"><span class="audit-old">เดิม: ${escHtml(h.oldVal)}</span><span>→</span><span class="audit-new">ใหม่: ${escHtml(h.newVal)}</span></div>
    </div>`).join('');
  }
}
function previewBill(id) { const x = ledger.find(t => t.id === id); if (!x) return; billModalTitle.textContent = x.title; billModalBody.innerHTML = `<img src="${x.billImg}" style="max-width:100%; border-radius:12px;"/>`; billModal.classList.add('open'); }
function exportLedgerCSV() { const c = "Date,Type,Category,TaxTag,Title,Method,Amount\n" + ledger.map(x => `${x.date},${x.type},${x.bizCat},${x.taxTag},"${x.title}","${x.method}",${x.amount}`).join("\n"); const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob(["\uFEFF" + c], { type: "text/csv" })); a.download = 'reanchill_ledger.csv'; a.click(); }
