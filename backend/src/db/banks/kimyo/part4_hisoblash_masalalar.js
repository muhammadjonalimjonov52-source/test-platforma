import { AR, VM, FARADAY, fmt, numDistractors, q } from './helpers.js';

// 4-qism: JS bilan aniq hisoblangan kimyoviy masalalar (70 ta savol: 231–300)

function numQ(text, points, correctVal, candidates, unit, explanationFn, maxDigits = 2) {
  const formatter = unit
    ? (v) => `${fmt(v, maxDigits)} ${unit}`
    : (v) => fmt(v, maxDigits);
  const cStr = formatter(correctVal);
  const dStrs = numDistractors(correctVal, candidates, formatter);
  return q(text, points, cStr, dStrs, explanationFn(cStr));
}

const list = [];

// ============================================================
// 1. Molyar massa / mol / hajm n.sh. (7 ta savol)
// ============================================================
{
  // 1.1 CaCO3 massasi -> CO2 hajmi
  const M = AR.Ca + AR.C + 3 * AR.O;
  const m = 25;
  const n = m / M;
  const V = n * VM;
  list.push(numQ(
    `25 g CaCO₃ to‘liq termik parchalanganda n.sh. da necha litr CO₂ gazi ajralib chiqadi? (Ar: Ca=40, C=12, O=16)`,
    1.3, V, [V * 2, V / 2, V + 2.24, V + 4.48], 'l',
    (ans) => `M(CaCO₃) = ${M} g/mol. n = ${m}/${M} = ${fmt(n)} mol. n(CO₂) = n(CaCO₃) → V = ${fmt(n)}·22,4 = ${ans}.`
  ));

  // 1.2 H2SO4 massasidan mol va molekulalar/atomlar -> kislorod atomlari soni (mol)
  const M_H2SO4 = 2 * AR.H + AR.S + 4 * AR.O;
  const m2 = 49;
  const n2 = m2 / M_H2SO4;
  const nO = n2 * 4;
  list.push(numQ(
    `49 g sulfat kislota (H₂SO₄) tarkibida jami necha mol kislorod (O) atomi mavjud? (Ar: H=1, S=32, O=16)`,
    1.3, nO, [n2, nO / 2, nO * 2, n2 * 7], 'mol',
    (ans) => `M(H₂SO₄) = ${M_H2SO4} g/mol. n = ${m2}/${M_H2SO4} = ${fmt(n2)} mol. Har 1 mol H₂SO₄ da 4 mol O bor → ${fmt(n2)}·4 = ${ans}.`
  ));

  // 1.3 NH3 hajmi -> massasi
  const M_NH3 = AR.N + 3 * AR.H;
  const V3 = 11.2;
  const n3 = V3 / VM;
  const m3 = n3 * M_NH3;
  list.push(numQ(
    `Normal sharoitda 11,2 l ammiak (NH₃) gazining massasini (g) toping. (Ar: N=14, H=1)`,
    1.3, m3, [m3 * 2, m3 / 2, M_NH3, m3 + 3.4], 'g',
    (ans) => `M(NH₃) = ${M_NH3} g/mol. n = 11,2/22,4 = ${fmt(n3)} mol. m = ${fmt(n3)}·${M_NH3} = ${ans}.`
  ));

  // 1.4 Al + HCl -> H2 hajmi
  const mAl = 5.4;
  const nAl = mAl / AR.Al;
  const nH2 = nAl * 1.5;
  const VH2 = nH2 * VM;
  list.push(numQ(
    `5,4 g alyuminiy ortiqcha miqdordagi suyultirilgan HCl bilan reaksiyaga kirishganda n.sh. da necha litr H₂ ajraladi? (Ar: Al=27)`,
    1.3, VH2, [nAl * VM, VH2 * 2, VH2 / 2, VH2 + 2.24], 'l',
    (ans) => `2Al + 6HCl → 2AlCl₃ + 3H₂↑. n(Al) = 5,4/${AR.Al} = ${fmt(nAl)} mol. n(H₂) = 1,5·${fmt(nAl)} = ${fmt(nH2)} mol. V = ${fmt(nH2)}·22,4 = ${ans}.`
  ));

  // 1.5 KClO3 parchalanishi -> O2 hajmi
  const M_KClO3 = AR.K + AR.Cl + 3 * AR.O;
  const mKClO3 = 24.5;
  const nKClO3 = mKClO3 / M_KClO3;
  const nO2 = nKClO3 * 1.5;
  const VO2 = nO2 * VM;
  list.push(numQ(
    `24,5 g kaliy xlorat (KClO₃) to‘liq parchalanganda n.sh. da necha litr kislorod (O₂) olinadi? (Ar: K=39, Cl=35,5, O=16)`,
    2.2, VO2, [nKClO3 * VM, VO2 * 2, VO2 / 2, VO2 + 2.24], 'l',
    (ans) => `2KClO₃ → 2KCl + 3O₂↑. M(KClO₃) = ${fmt(M_KClO3)} g/mol. n(KClO₃) = ${fmt(nKClO3)} mol. n(O₂) = ${fmt(nO2)} mol. V = ${fmt(nO2)}·22,4 = ${ans}.`
  ));

  // 1.6 Zn + S -> ZnS massasi
  const M_ZnS = AR.Zn + AR.S;
  const mZn = 13;
  const nZn = mZn / AR.Zn;
  const mZnS = nZn * M_ZnS;
  list.push(numQ(
    `13 g rux yetarli miqdordagi oltingugurt bilan qizdirilganda necha gramm ZnS hosil bo‘ladi? (Ar: Zn=65, S=32)`,
    1.3, mZnS, [mZnS * 2, mZnS / 2, mZn + 3.2, M_ZnS], 'g',
    (ans) => `Zn + S → ZnS. n(Zn) = 13/${AR.Zn} = ${fmt(nZn)} mol. M(ZnS) = ${M_ZnS} g/mol. m(ZnS) = ${fmt(nZn)}·${M_ZnS} = ${ans}.`
  ));

  // 1.7 Fe2O3 ni H2 bilan qaytarish -> Fe massasi
  const M_Fe2O3 = 2 * AR.Fe + 3 * AR.O;
  const mFe2O3 = 32;
  const nFe2O3 = mFe2O3 / M_Fe2O3;
  const mFe = nFe2O3 * 2 * AR.Fe;
  list.push(numQ(
    `32 g Fe₂O₃ vodorod bilan to‘liq qaytarilganda necha gramm sof temir hosil bo‘ladi? (Ar: Fe=56, O=16)`,
    1.3, mFe, [mFe / 2, mFe * 2, mFe - 5.6, mFe + 5.6], 'g',
    (ans) => `Fe₂O₃ + 3H₂ → 2Fe + 3H₂O. M(Fe₂O₃) = ${M_Fe2O3} g/mol. n = ${fmt(nFe2O3)} mol. n(Fe) = ${fmt(nFe2O3 * 2)} mol → m = ${ans}.`
  ));
}

// ============================================================
// 2. Gaz zichligi, nisbiy zichlik, o‘rtacha molyar massa (6 ta)
// ============================================================
{
  // 2.1 SO2 zichligi (n.sh., g/l)
  const M_SO2 = AR.S + 2 * AR.O;
  const rho = M_SO2 / VM;
  list.push(numQ(
    `Oltingugurt(IV) oksid (SO₂) ning normal sharoitdagi zichligini (g/l) hisoblang. (Ar: S=32, O=16)`,
    1.3, rho, [M_SO2 / 24, rho / 2, rho * 2, rho + 0.5], 'g/l',
    (ans) => `M(SO₂) = ${M_SO2} g/mol. ρ = M / Vₘ = ${M_SO2} / 22,4 ≈ ${ans}.`
  ));

  // 2.2 Havoga nisbatan zichlikdan molyar massa
  const D_air = 1.5;
  const M_x = D_air * 29;
  list.push(numQ(
    `Noma’lum gazning havoga nisbatan zichligi 1,5 ga teng. Ushbu gazning molyar massasini (g/mol) toping. (M(havo) = 29 g/mol)`,
    1.3, M_x, [D_air * 2, D_air * 32, M_x - 14.5, M_x + 14.5], 'g/mol',
    (ans) => `M = D(havo) · 29 = 1,5 · 29 = ${ans}.`
  ));

  // 2.3 CO2 ning H2 ga nisbatan zichligi
  const M_CO2 = AR.C + 2 * AR.O;
  const D_H2 = M_CO2 / (2 * AR.H);
  list.push(numQ(
    `CO₂ gazining vodorodga (H₂) nisbatan zichligi nechaga teng? (Ar: C=12, O=16, H=1)`,
    1.3, D_H2, [M_CO2, D_H2 / 2, M_CO2 / 29, D_H2 + 6], '',
    (ans) => `D(H₂) = M(CO₂) / M(H₂) = ${M_CO2} / 2 = ${ans}.`
  ));

  // 2.4 Aralashma o'rtacha molyar massa (1 mol CH4 + 3 mol O2)
  const M_CH4 = AR.C + 4 * AR.H;
  const M_O2 = 2 * AR.O;
  const M_avg = (1 * M_CH4 + 3 * M_O2) / 4;
  list.push(numQ(
    `1 mol CH₄ va 3 mol O₂ dan iborat gaz aralashmasining o‘rtacha molyar massasini (g/mol) toping. (Ar: C=12, H=1, O=16)`,
    2.2, M_avg, [(M_CH4 + M_O2) / 2, M_avg - 4, M_avg + 4, (3 * M_CH4 + 1 * M_O2) / 4], 'g/mol',
    (ans) => `M_o‘rt = (1·${M_CH4} + 3·${M_O2}) / (1 + 3) = ${1 * M_CH4 + 3 * M_O2} / 4 = ${ans}.`
  ));

  // 2.5 O2 va N2 hajmiy ulush 20% / 80% o'rtacha molyar massa
  const M_N2 = 2 * AR.N;
  const M_mix2 = 0.2 * M_O2 + 0.8 * M_N2;
  list.push(numQ(
    `Hajm jihatdan 20% O₂ va 80% N₂ dan tashkil topgan gaz aralashmasining o‘rtacha molyar massasini (g/mol) hisoblang.`,
    2.2, M_mix2, [(M_O2 + M_N2) / 2, 0.8 * M_O2 + 0.2 * M_N2, M_mix2 + 1.2, M_mix2 - 1.2], 'g/mol',
    (ans) => `M_o‘rt = 0,2·${M_O2} + 0,8·${M_N2} = ${fmt(0.2 * M_O2)} + ${fmt(0.8 * M_N2)} = ${ans}.`
  ));

  // 2.6 NO2 + N2 aralashmasi: D(He) = 9,5 -> NO2 mol ulushi (%)
  const M_NO2 = AR.N + 2 * AR.O;
  const targetM = 9.5 * AR.He; // 38
  const phiNO2 = (targetM - M_N2) / (M_NO2 - M_N2);
  const pctNO2 = phiNO2 * 100;
  list.push(numQ(
    `N₂ va NO₂ gazlar aralashmasining geliyga (He) nisbatan zichligi 9,5 ga teng. Aralashmadagi NO₂ ning hajmiy ulushini (%) toping. (Ar: He=4, N=14, O=16)`,
    2.2, pctNO2, [100 - pctNO2, pctNO2 / 2, pctNO2 + 15, 60], '%',
    (ans) => `M_o‘rt = 9,5·4 = ${fmt(targetM)} g/mol. ${M_NO2}x + ${M_N2}(1−x) = ${fmt(targetM)} ⇒ 18x = ${fmt(targetM - M_N2)} ⇒ x = ${fmt(phiNO2, 4)} ≈ ${ans}.`
  ));
}

// ============================================================
// 3. Eritma massa ulushi, suyultirish, aralashtirish, bug‘latish (7 ta)
// ============================================================
{
  // 3.1 Massa ulushini topish
  const mS = 20;
  const mW = 180;
  const w = (mS / (mS + mW)) * 100;
  list.push(numQ(
    `20 g osh tuzi (NaCl) 180 g suvda eritildi. Hosil bo‘lgan eritmadagi tuzning massa ulushini (%) aniqlang.`,
    1.3, w, [(mS / mW) * 100, w * 2, w / 2, 12], '%',
    (ans) => `m(eritma) = 20 + 180 = 200 g. ω = (20/200)·100% = ${ans}.`
  ));

  // 3.2 Suyultirish
  const m1 = 200;
  const w1 = 0.25;
  const addW = 300;
  const w2 = ((m1 * w1) / (m1 + addW)) * 100;
  list.push(numQ(
    `200 g 25% li tuz eritmasiga 300 g suv qo‘shildi. Hosil bo‘lgan eritmaning massa ulushini (%) toping.`,
    1.3, w2, [w2 * 2, w2 + 5, 12.5, 15], '%',
    (ans) => `m(tuz) = 200·0,25 = 50 g. m(yangi eritma) = 200 + 300 = 500 g. ω = (50/500)·100% = ${ans}.`
  ));

  // 3.3 Ikki eritmani aralashtirish
  const mA = 300; const wA = 0.10;
  const mB = 200; const wB = 0.35;
  const wMix = ((mA * wA + mB * wB) / (mA + mB)) * 100;
  list.push(numQ(
    `300 g 10% li va 200 g 35% li bir xil modda eritmalari aralashtirildi. Hosil bo‘lgan eritmadagi moddaning massa ulushini (%) toping.`,
    1.3, wMix, [(10 + 35) / 2, wMix + 5, wMix - 5, 18], '%',
    (ans) => `m(modda) = 300·0,10 + 200·0,35 = 30 + 70 = 100 g. m(eritma) = 500 g. ω = (100/500)·100% = ${ans}.`
  ));

  // 3.4 Suv bug'latish
  const mStart = 400; const wStart = 0.15;
  const evap = 100;
  const wAfter = ((mStart * wStart) / (mStart - evap)) * 100;
  list.push(numQ(
    `400 g 15% li KCl eritmasidan 100 g suv bug‘latildi. Qolgan eritmaning massa ulushini (%) hisoblang.`,
    1.3, wAfter, [wAfter - 5, wAfter + 5, 25, 18], '%',
    (ans) => `m(KCl) = 400·0,15 = 60 g. m(yangi eritma) = 400 − 100 = 300 g. ω = (60/300)·100% = ${ans}.`
  ));

  // 3.5 Diagonal (krest) qoidasi: necha gramm 40% kerak
  // m1*0.10 + m2*0.40 = (m1+m2)*0.20, m1 = 200 -> m2 = ?
  const m1k = 200;
  const m2k = (m1k * (20 - 10)) / (40 - 20);
  list.push(numQ(
    `200 g 10% li eritmaga necha gramm 40% li shu modda eritmasidan qo‘shilsa, 20% li eritma hosil bo‘ladi?`,
    2.2, m2k, [m2k * 2, m2k / 2, 150, 250], 'g',
    (ans) => `Diagonal qoidasiga ko‘ra nisbat m₁:m₂ = (40−20):(20−10) = 2:1. Demak, m₂ = 200/2 = ${ans}.`
  ));

  // 3.6 Kristallgidratdan eritma (CuSO4*5H2O)
  const M_CuSO4 = AR.Cu + AR.S + 4 * AR.O; // 160
  const M_hyd = M_CuSO4 + 5 * (2 * AR.H + AR.O); // 250
  const mHyd = 25;
  const mWater = 175;
  const mPure = (mHyd * M_CuSO4) / M_hyd;
  const wHyd = (mPure / (mHyd + mWater)) * 100;
  list.push(numQ(
    `25 g mis kuporosi (CuSO₄·5H₂O) 175 g suvda eritildi. Hosil bo‘lgan eritmadagi suvsiz CuSO₄ ning massa ulushini (%) toping. (Ar: Cu=64, S=32, O=16, H=1)`,
    2.2, wHyd, [(mHyd / (mHyd + mWater)) * 100, wHyd + 4, wHyd / 2, 10], '%',
    (ans) => `M(CuSO₄) = ${M_CuSO4}, M(CuSO₄·5H₂O) = ${M_hyd}. m(CuSO₄) = 25·(${M_CuSO4}/${M_hyd}) = ${fmt(mPure)} g. m(eritma) = 200 g. ω = (${fmt(mPure)}/200)·100% = ${ans}.`
  ));

  // 3.7 Kerakli qo'shimcha tuz massasi
  // 150 g 10% li eritmaga qancha tuz qo'shilsa 25% li bo'ladi?
  const mInit = 150;
  const sInit = mInit * 0.10;
  const xSalt = (0.25 * mInit - sInit) / (1 - 0.25);
  list.push(numQ(
    `150 g 10% li Na₂SO₄ eritmasini 25% li qilish uchun unga yana necha gramm quruq Na₂SO₄ qo‘shish kerak?`,
    2.2, xSalt, [22.5, xSalt * 1.5, xSalt - 10, 40], 'g',
    (ans) => `(${fmt(sInit)} + x) / (150 + x) = 0,25 ⇒ 15 + x = 37,5 + 0,25x ⇒ 0,75x = 22,5 ⇒ x = ${ans}.`
  ));
}

// ============================================================
// 4. Molyar konsentratsiya (5 ta)
// ============================================================
{
  // 4.1 m=11.7 g NaCl, V=0.5 l
  const M_NaCl = AR.Na + AR.Cl;
  const mNaCl = 11.7;
  const V_l = 0.5;
  const CM1 = mNaCl / M_NaCl / V_l;
  list.push(numQ(
    `11,7 g NaCl ni suvda eritib, eritma hajmi 500 ml ga yetkazildi. Eritmaning molyar konsentratsiyasini (mol/l) toping. (Ar: Na=23, Cl=35,5)`,
    1.3, CM1, [CM1 / 2, CM1 * 2, CM1 + 0.2, 0.5], 'mol/l',
    (ans) => `M(NaCl) = ${fmt(M_NaCl)} g/mol. n = 11,7/${fmt(M_NaCl)} = ${fmt(mNaCl / M_NaCl)} mol. Cᴍ = n/V = ${fmt(mNaCl / M_NaCl)}/0,5 = ${ans}.`
  ));

  // 4.2 250 ml 0.4 M NaOH tayyorlash uchun massa
  const M_NaOH = AR.Na + AR.O + AR.H;
  const mNaOH = 0.25 * 0.4 * M_NaOH;
  list.push(numQ(
    `250 ml 0,4 M li NaOH eritmasini tayyorlash uchun necha gramm quruq NaOH kerak? (Ar: Na=23, O=16, H=1)`,
    1.3, mNaOH, [mNaOH * 2, mNaOH / 2, mNaOH * 4, 8], 'g',
    (ans) => `n = Cᴍ·V = 0,4·0,25 = 0,1 mol. m = 0,1·${M_NaOH} = ${ans}.`
  ));

  // 4.3 Suyultirish: C1V1 = C2V2
  const V_final = (150 * 2.0) / 0.5;
  const V_added = V_final - 150;
  list.push(numQ(
    `150 ml 2 M li HCl eritmasini 0,5 M li qilish uchun unga necha ml suv qo‘shish kerak?`,
    1.3, V_added, [V_final, V_added / 2, 300, 600], 'ml',
    (ans) => `C₁V₁ = C₂V₂ ⇒ 2·150 = 0,5·V₂ ⇒ V₂ = ${fmt(V_final)} ml. Qo‘shilgan suv: ${fmt(V_final)} − 150 = ${ans}.`
  ));

  // 4.4 Massa ulush va zichlikdan molyar konsentratsiya: CM = 10*rho*w / M
  const rho4 = 1.2; const w4 = 20; const M4 = AR.Na + AR.O + AR.H;
  const CM4 = (10 * rho4 * w4) / M4;
  list.push(numQ(
    `Zichligi 1,2 g/ml bo‘lgan 20% li NaOH eritmasining molyar konsentratsiyasini (mol/l) toping. (Ar: Na=23, O=16, H=1)`,
    2.2, CM4, [CM4 / 2, CM4 * 2, 5, 4.8], 'mol/l',
    (ans) => `Cᴍ = (10·ρ·ω) / M = (10·1,2·20) / ${M4} = ${fmt(10 * rho4 * w4)} / ${M4} = ${ans}.`
  ));

  // 4.5 Ikki eritmani aralashtirib CM topish
  const nTotal = 0.2 * 1.5 + 0.3 * 0.5;
  const VTotal = 0.2 + 0.3;
  const CM5 = nTotal / VTotal;
  list.push(numQ(
    `200 ml 1,5 M va 300 ml 0,5 M li bir xil tuz eritmalari aralashtirildi. Hosil bo‘lgan eritmaning molyar konsentratsiyasini (mol/l) aniqlang.`,
    1.3, CM5, [1.0, 0.75, 1.2, 0.8], 'mol/l',
    (ans) => `n = 0,2·1,5 + 0,3·0,5 = 0,30 + 0,15 = 0,45 mol. V = 0,5 l. Cᴍ = 0,45/0,5 = ${ans}.`
  ));
}

// ============================================================
// 5. Reaksiya tezligi (5 ta)
// ============================================================
{
  // 5.1 Vant-Goff: T1=20 -> T2=50, gamma=2
  const factor1 = 2 ** ((50 - 20) / 10);
  list.push(numQ(
    `Reaksiyaning harorat koeffitsienti γ = 2 ga teng. Harorat 20 °C dan 50 °C gacha oshirilganda reaksiya tezligi necha marta ortadi?`,
    1.3, factor1, [6, 4, 16, 12], 'marta',
    (ans) => `v₂/v₁ = γ^(ΔT/10) = 2^(30/10) = 2³ = ${ans}.`, 0
  ));

  // 5.2 Vant-Goff: tezlik 27 marta ortgan, ΔT=30 -> gamma
  const gamma = Math.round(27 ** (10 / 30));
  list.push(numQ(
    `Harorat 30 °C ga ko‘tarilganda reaksiya tezligi 27 marta ortgan bo‘lsa, reaksiyaning harorat koeffitsienti (γ) nechaga teng?`,
    1.3, gamma, [9, 2, 4, 6], '',
    (ans) => `γ^(30/10) = 27 ⇒ γ³ = 27 ⇒ γ = ${ans}.`, 0
  ));

  // 5.3 v = k[A]^2[B], [A] 3 marta, [B] 2 marta
  const factor3 = (3 ** 2) * 2;
  list.push(numQ(
    `2A(g) + B(g) → C(g) reaksiyasida [A] konsentratsiyasi 3 marta, [B] konsentratsiyasi 2 marta oshirilsa, reaksiya tezligi necha marta ortadi?`,
    1.3, factor3, [6, 12, 9, 24], 'marta',
    (ans) => `v₂/v₁ = 3²·2 = 9·2 = ${ans}.`, 0
  ));

  // 5.4 Bosimni 2 marta oshirish (hajm 2 marta kichrayadi): 2NO + O2 -> 2NO2
  const factor4 = (2 ** 2) * 2;
  list.push(numQ(
    `2NO(g) + O₂(g) → 2NO₂(g) reaksiyasi borayotgan idish hajmi 2 marta kichraytirilsa, reaksiya tezligi necha marta ortadi?`,
    1.3, factor4, [4, 2, 6, 16], 'marta',
    (ans) => `Hajm 2 marta kichrayganda har ikki gaz konsentratsiyasi 2 marta ortadi: v₂/v₁ = 2²·2¹ = ${ans}.`, 0
  ));

  // 5.5 O'rtacha tezlik v = ΔC / Δt
  const vAvg = (1.2 - 0.4) / 20;
  list.push(numQ(
    `Reaksiya boshlanganidan 20 sekund o‘tgach moddaning konsentratsiyasi 1,2 mol/l dan 0,4 mol/l gacha kamaydi. Reaksiyaning o‘rtacha tezligini (mol/(l·s)) toping.`,
    1.3, vAvg, [0.02, 0.06, 0.08, 0.4], 'mol/(l·s)',
    (ans) => `v = |ΔC| / Δt = (1,2 − 0,4) / 20 = 0,8 / 20 = ${ans}.`
  ));
}

// ============================================================
// 6. Muvozanat konstantasi (5 ta)
// ============================================================
{
  // 6.1 A + B <-> C + D: [A]=0.5, [B]=0.4, [C]=1.0, [D]=0.8
  const K1 = (1.0 * 0.8) / (0.5 * 0.4);
  list.push(numQ(
    `A + B ⇌ C + D muvozanat sistemasida muvozanat konsentratsiyalari: [A]=0,5; [B]=0,4; [C]=1,0; [D]=0,8 mol/l. Muvozanat konstantasini (K) toping.`,
    1.3, K1, [0.25, 2, 8, 1.6], '',
    (ans) => `K = ([C][D]) / ([A][B]) = (1,0·0,8) / (0,5·0,4) = 0,8 / 0,2 = ${ans}.`
  ));

  // 6.2 N2 + 3H2 <-> 2NH3: [N2]=1, [H2]=2, [NH3]=2
  const K2 = (2 ** 2) / (1 * (2 ** 3));
  list.push(numQ(
    `N₂ + 3H₂ ⇌ 2NH₃ sistemasida muvozanat konsentratsiyalari: [N₂]=1 mol/l, [H₂]=2 mol/l, [NH₃]=2 mol/l. Muvozanat konstantasini (K) hisoblang.`,
    2.2, K2, [2, 1, 0.25, 4], '',
    (ans) => `K = [NH₃]² / ([N₂][H₂]³) = 2² / (1·2³) = 4 / 8 = ${ans}.`
  ));

  // 6.3 2SO2 + O2 <-> 2SO3: boshlang'ich SO2=4, O2=3; muvozanatda SO3=2
  const eqSO2 = 4 - 2;
  const eqO2 = 3 - 1;
  const eqSO3 = 2;
  const K3 = (eqSO3 ** 2) / ((eqSO2 ** 2) * eqO2);
  list.push(numQ(
    `2SO₂ + O₂ ⇌ 2SO₃ reaksiyasi uchun boshlang‘ich konsentratsiyalar [SO₂]=4 mol/l, [O₂]=3 mol/l. Muvozanatda [SO₃]=2 mol/l bo‘lsa, K ni toping.`,
    2.2, K3, [1, 2, 0.25, 4], '',
    (ans) => `Reaksiyaga kirishgan: Δ[SO₂]=2, Δ[O₂]=1. Muvozanatda: [SO₂]=2, [O₂]=2, [SO₃]=2 mol/l. K = 2²/(2²·2) = ${ans}.`
  ));

  // 6.4 H2 + I2 <-> 2HI: K = 4, boshlang'ich H2 = 2, I2 = 2 -> muvozanatda HI = 2x
  // (2x)^2 / (2-x)^2 = 4 => 2x/(2-x) = 2 => x = 1 => [HI] = 2
  const eqHI = 2 * 1;
  list.push(numQ(
    `H₂ + I₂ ⇌ 2HI reaksiyasi uchun K = 4. Boshlang‘ich konsentratsiyalar [H₂] = 2 mol/l, [I₂] = 2 mol/l bo‘lsa, muvozanatdagi [HI] konsentratsiyasini (mol/l) toping.`,
    2.2, eqHI, [1, 1.5, 3, 2.5], 'mol/l',
    (ans) => `K = (2x)² / (2−x)² = 4 ⇒ 2x / (2−x) = 2 ⇒ 2x = 4 − 2x ⇒ x = 1. Demak, [HI] = 2x = ${ans}.`
  ));

  // 6.5 A(g) <-> 2B(g): muvozanatda [A]=0.5, [B]=1.5 -> K
  const K5 = (1.5 ** 2) / 0.5;
  list.push(numQ(
    `A(g) ⇌ 2B(g) muvozanat sistemasida [A] = 0,5 mol/l va [B] = 1,5 mol/l. Muvozanat konstantasi K nechaga teng?`,
    1.3, K5, [3, 1.5, 2.25, 9], '',
    (ans) => `K = [B]² / [A] = (1,5)² / 0,5 = 2,25 / 0,5 = ${ans}.`
  ));
}

// ============================================================
// 7. Massa ulushdan empirik/molekulyar formula (5 ta)
// ============================================================
{
  // 7.1 CxHy: 80% C, 20% H, D(H2)=15 -> C2H6
  const wC1 = 80, wH1 = 20;
  const rC1 = wC1 / AR.C, rH1 = wH1 / AR.H;
  const M1 = 15 * 2;
  list.push(q(
    `Uglevodorod tarkibida massa jihatdan 80% C va 20% H bor. Uning vodorodga nisbatan zichligi 15 ga teng bo‘lsa, molekulyar formulasini aniqlang.`,
    2.2,
    'C₂H₆',
    ['CH₄', 'C₂H₄', 'C₃H₆'],
    `C : H = (${wC1}/12) : (${wH1}/1) = ${fmt(rC1)} : ${rH1} = 1 : 3 → CH₃ (M=15). M = 15·2 = ${M1} → k = 30/15 = 2 → C₂H₆.`
  ));

  // 7.2 Oksid: 40% S, 60% O -> SO3
  const wS2 = 40, wO2 = 60;
  const rS2 = wS2 / AR.S, rO2 = wO2 / AR.O;
  list.push(q(
    `Oltingugurt oksidi tarkibida 40% S va 60% O bor. Oksidning eng oddiy formulasini toping. (Ar: S=32, O=16)`,
    1.3,
    'SO₃',
    ['SO₂', 'SO', 'S₂O₃'],
    `S : O = (40/32) : (60/16) = ${fmt(rS2)} : ${fmt(rO2)} = 1 : 3 → SO₃.`
  ));

  // 7.3 Fe oksidi: 70% Fe, 30% O -> Fe2O3
  const rFe = 70 / AR.Fe; // 1.25
  const rO3 = 30 / AR.O; // 1.875
  list.push(q(
    `Temir oksidida temirning massa ulushi 70%, kislorodniki 30% ga teng. Oksid formulasini aniqlang. (Ar: Fe=56, O=16)`,
    1.3,
    'Fe₂O₃',
    ['FeO', 'Fe₃O₄', 'Fe₂O₅'],
    `Fe : O = (70/56) : (30/16) = ${fmt(rFe, 3)} : ${fmt(rO3, 3)} = 1 : 1,5 = 2 : 3 → Fe₂O₃.`
  ));

  // 7.4 C, H, O birikma: 40% C, 6.67% H, 53.33% O, M=180 -> C6H12O6
  list.push(q(
    `Organik modda tarkibida 40% C, 6,67% H va 53,33% O bor. Moddaning molyar massasi 180 g/mol bo‘lsa, uning molekulyar formulasini toping.`,
    2.2,
    'C₆H₁₂O₆',
    ['C₃H₆O₃', 'C₂H₄O₂', 'C₅H₁₀O₅'],
    `C : H : O = (40/12) : (6,67/1) : (53,33/16) = 3,33 : 6,67 : 3,33 = 1 : 2 : 1 → CH₂O (M=30). k = 180/30 = 6 → C₆H₁₂O₆.`
  ));

  // 7.5 CxHy: 85.7% C, 14.3% H, D(havo)=1.93 -> C4H8
  const M5 = Math.round(1.931 * 29);
  list.push(q(
    `Alken tarkibida 85,7% uglerod va 14,3% vodorod bor. Uning havoga nisbatan zichligi 1,93 ga teng bo‘lsa, formulasini aniqlang.`,
    2.2,
    'C₄H₈',
    ['C₂H₄', 'C₃H₆', 'C₅H₁₀'],
    `C : H = (85,7/12) : (14,3/1) ≈ 7,14 : 14,3 = 1 : 2 → CH₂ (M=14). M = 1,93·29 ≈ ${M5} g/mol → k = 56/14 = 4 → C₄H₈.`
  ));
}

// ============================================================
// 8. Metall plastinka massasi o‘zgarishi (6 ta)
// ============================================================
{
  // 8.1 Fe + CuSO4: 0.2 mol Fe eriganda Δm = 0.2*(64-56) = +1.6 g
  const dM1 = AR.Cu - AR.Fe; // +8
  const n1 = 0.2;
  const dm1 = n1 * dM1;
  list.push(numQ(
    `CuSO₄ eritmasiga tushirilgan temir plastinkada 0,2 mol Fe reaksiyaga kirishsa, plastinka massasi necha grammga ORTADI? (Ar: Fe=56, Cu=64)`,
    1.3, dm1, [dm1 * 2, dm1 / 2, n1 * AR.Cu, n1 * AR.Fe], 'g',
    (ans) => `Fe + CuSO₄ → FeSO₄ + Cu. 1 mol Fe ga 1 mol Cu cho‘kadi: Δm = 0,2·(64 − 56) = 0,2·8 = ${ans}.`
  ));

  // 8.2 Zn + CuSO4: plastinka massasi 0.5 g ga kamaydi -> qancha Zn erigan?
  const dm2 = 0.5;
  const dM2 = AR.Zn - AR.Cu; // 1
  const n2 = dm2 / dM2;
  const mZn2 = n2 * AR.Zn;
  list.push(numQ(
    `Rux plastinka CuSO₄ eritmasiga tushirilganda plastinka massasi 0,5 g ga kamaydi. Necha gramm rux eritmaga o‘tgan? (Ar: Zn=65, Cu=64)`,
    2.2, mZn2, [32, 16.25, 65, 13], 'g',
    (ans) => `1 mol Zn (65 g) erib, 1 mol Cu (64 g) cho‘kkanda massa 1 g ga kamayadi. 0,5 g kamayish → n = 0,5 mol Zn → m = 0,5·65 = ${ans}.`
  ));

  // 8.3 Cu + 2AgNO3: 0.1 mol Cu reaksiyaga kirishganda Δm = 0.1*(216-64)
  const n3 = 0.1;
  const dm3 = n3 * (2 * AR.Ag - AR.Cu); // 15.2 g
  list.push(numQ(
    `AgNO₃ eritmasiga tushirilgan mis plastinkada 0,1 mol mis reaksiyaga kirishsa, plastinka massasi necha grammga ortadi? (Ar: Cu=64, Ag=108)`,
    2.2, dm3, [n3 * (AR.Ag - AR.Cu), n3 * 2 * AR.Ag, dm3 / 2, dm3 + 6.4], 'g',
    (ans) => `Cu + 2AgNO₃ → Cu(NO₃)₂ + 2Ag. Har 1 mol Cu (64 g) ga 2 mol Ag (216 g) cho‘kadi: Δm = 0,1·(216 − 64) = ${ans}.`
  ));

  // 8.4 Fe + CuSO4: massa 20 g -> 21.6 g ga o'zgardi. Cho'kkan mis massasi?
  const dm4 = 21.6 - 20;
  const n4 = dm4 / (AR.Cu - AR.Fe); // 0.2 mol
  const mCu4 = n4 * AR.Cu;
  list.push(numQ(
    `Massasi 20 g bo‘lgan temir plastinka CuSO₄ eritmasiga solindi. Bir oz vaqt o‘tgach uning massasi 21,6 g bo‘ldi. Plastinkada necha gramm mis cho‘kkan? (Ar: Fe=56, Cu=64)`,
    2.2, mCu4, [n4 * AR.Fe, 1.6, mCu4 / 2, 16], 'g',
    (ans) => `Δm = 21,6 − 20 = 1,6 g. 1 mol da Δm = 64 − 56 = 8 g → n = 1,6/8 = 0,2 mol. m(Cu) = 0,2·64 = ${ans}.`
  ));

  // 8.5 Zn + 2AgNO3: Δm = 15.1 g -> cho'kkan Ag massasi
  const dM5 = 2 * AR.Ag - AR.Zn; // 216 - 65 = 151
  const n5 = 15.1 / dM5; // 0.1 mol Zn
  const mAg5 = 2 * n5 * AR.Ag;
  list.push(numQ(
    `Rux plastinka AgNO₃ eritmasiga solinganda uning massasi 15,1 g ga ortdi. Plastinkaga cho‘kkan kumush (Ag) massasini (g) toping. (Ar: Zn=65, Ag=108)`,
    2.2, mAg5, [n5 * AR.Ag, n5 * AR.Zn, mAg5 / 2, 15.1], 'g',
    (ans) => `Zn + 2AgNO₃ → Zn(NO₃)₂ + 2Ag. 1 mol Zn ga Δm = 216 − 65 = 151 g. n(Zn) = 15,1/151 = 0,1 mol → n(Ag) = 0,2 mol → m = 0,2·108 = ${ans}.`
  ));

  // 8.6 Fe + Pb(NO3)2: 0.05 mol Fe -> Δm
  const n6 = 0.05;
  const dm6 = n6 * (AR.Pb - AR.Fe); // 0.05 * 151 = 7.55
  list.push(numQ(
    `Pb(NO₃)₂ eritmasida 0,05 mol temir reaksiyaga kirishsa, plastinka massasi necha grammga ortadi? (Ar: Fe=56, Pb=207)`,
    1.3, dm6, [n6 * AR.Pb, n6 * AR.Fe, dm6 * 2, dm6 - 2], 'g',
    (ans) => `Fe + Pb(NO₃)₂ → Fe(NO₃)₂ + Pb. Δm = 0,05·(207 − 56) = 0,05·151 = ${ans}.`
  ));
}

// ============================================================
// 9. Reaksiya unumi (%) (5 ta)
// ============================================================
{
  // 9.1 N2 + 3H2 -> 2NH3: 10 l N2 dan 16 l NH3 olindi
  const theo1 = 20;
  const prac1 = 16;
  const yield1 = (prac1 / theo1) * 100;
  list.push(numQ(
    `10 l azot (N₂) yetarli vodorod bilan reaksiyaga kirishib, 16 l ammiak (NH₃) hosil bo‘ldi (bir xil sharoitda). Reaksiya unumini (%) toping.`,
    1.3, yield1, [60, 75, 40, 85], '%',
    (ans) => `N₂ + 3H₂ ⇌ 2NH₃. Nazariy V(NH₃) = 2·10 = 20 l. η = (16/20)·100% = ${ans}.`
  ));

  // 9.2 CaCO3 -> CaO + CO2: 50 g dan 22.4 g CaO (unumi?)
  const M_CaCO3 = AR.Ca + AR.C + 3 * AR.O;
  const M_CaO = AR.Ca + AR.O;
  const theoCaO = (50 / M_CaCO3) * M_CaO; // 28 g
  const pracCaO = 22.4;
  const yield2 = (pracCaO / theoCaO) * 100;
  list.push(numQ(
    `50 g CaCO₃ qizdirilganda amalda 22,4 g CaO olindi. Reaksiya unumini (%) hisoblang. (Ar: Ca=40, C=12, O=16)`,
    1.3, yield2, [75, 85, 60, 90], '%',
    (ans) => `M(CaCO₃)=100, M(CaO)=56. Nazariy m(CaO) = 0,5·56 = ${fmt(theoCaO)} g. η = (22,4/${fmt(theoCaO)})·100% = ${ans}.`
  ));

  // 9.3 80% unum bilan 14.4 g glukoza -> etanol
  const M_Glu = 6 * AR.C + 12 * AR.H + 6 * AR.O; // 180
  const M_Et = 2 * AR.C + 6 * AR.H + AR.O; // 46
  const mGlu = 90;
  const mEtPrac = (mGlu / M_Glu) * 2 * M_Et * 0.80;
  list.push(numQ(
    `90 g glukoza spirtli bijg‘iganda reaksiya unumi 80% bo‘lsa, amalda necha gramm etanol (C₂H₅OH) olinadi? (M(glukoza)=180, M(etanol)=46)`,
    2.2, mEtPrac, [mEtPrac / 0.8, mEtPrac / 2, mEtPrac - 6.8, 32], 'g',
    (ans) => `n(glukoza) = 90/180 = 0,5 mol. Nazariy n(etanol) = 1 mol (46 g). Amaliy: 46·0,8 = ${ans}.`
  ));

  // 9.4 2SO2 + O2 -> 2SO3: 75% unum, 64 g SO2 -> SO3 massasi
  const M_SO2 = AR.S + 2 * AR.O;
  const M_SO3 = AR.S + 3 * AR.O;
  const mSO3 = (64 / M_SO2) * M_SO3 * 0.75;
  list.push(numQ(
    `64 g SO₂ kislorod bilan oksidlanganda reaksiya unumi 75% bo‘lsa, necha gramm SO₃ hosil bo‘ladi? (Ar: S=32, O=16)`,
    1.3, mSO3, [80, 48, 56, 64], 'g',
    (ans) => `n(SO₂) = 64/64 = 1 mol. Nazariy m(SO₃) = 80 g. Amaliy: 80·0,75 = ${ans}.`
  ));

  // 9.5 C6H6 + Br2 -> C6H5Br: 39 g benzoldan 62.8 g brombenzol
  const M_C6H6 = 6 * AR.C + 6 * AR.H; // 78
  const M_C6H5Br = 6 * AR.C + 5 * AR.H + AR.Br; // 157
  const theoBr = (39 / M_C6H6) * M_C6H5Br; // 78.5
  const pracBr = 62.8;
  const yield5 = (pracBr / theoBr) * 100;
  list.push(numQ(
    `39 g benzol bromlanganda 62,8 g brombenzol (C₆H₅Br) olindi. Reaksiya unumini (%) toping. (Ar: C=12, H=1, Br=80)`,
    2.2, yield5, [70, 75, 85, 90], '%',
    (ans) => `n(C₆H₆) = 39/78 = 0,5 mol. Nazariy m(C₆H₅Br) = 0,5·${M_C6H5Br} = ${fmt(theoBr)} g. η = (62,8/${fmt(theoBr)})·100% = ${ans}.`
  ));
}

// ============================================================
// 10. Neytrallanish / tuz cho‘kmasi / ortiqcha reagent (7 ta)
// ============================================================
{
  // 10.1 NaOH + HCl neytrallanish -> tuz massasi
  const M_NaCl = AR.Na + AR.Cl;
  const mNaOH1 = 8;
  const n1 = mNaOH1 / (AR.Na + AR.O + AR.H); // 0.2
  const mNaCl1 = n1 * M_NaCl;
  list.push(numQ(
    `8 g NaOH yetarli miqdordagi HCl bilan to‘liq neytrallanganda necha gramm NaCl hosil bo‘ladi? (Ar: Na=23, O=16, H=1, Cl=35,5)`,
    1.3, mNaCl1, [mNaCl1 * 2, mNaCl1 / 2, 10, 13.7], 'g',
    (ans) => `n(NaOH) = 8/40 = 0,2 mol. n(NaCl) = 0,2 mol. m(NaCl) = 0,2·${fmt(M_NaCl)} = ${ans}.`
  ));

  // 10.2 Limiting reagent: 10 g NaOH + 9.8 g H2SO4 -> Na2SO4 massasi
  const nNaOH2 = 10 / 40; // 0.25 mol
  const nH2SO4_2 = 9.8 / 98; // 0.10 mol (limiting!)
  const M_Na2SO4 = 2 * AR.Na + AR.S + 4 * AR.O; // 142
  const mSalt2 = Math.min(nNaOH2 / 2, nH2SO4_2) * M_Na2SO4;
  list.push(numQ(
    `10 g NaOH va 9,8 g H₂SO₄ aralashtirildi. Hosil bo‘lgan o‘rta tuz (Na₂SO₄) massasini (g) toping. (Ar: Na=23, S=32, O=16, H=1)`,
    2.2, mSalt2, [0.125 * M_Na2SO4, mSalt2 * 2, 19.8, 12.2], 'g',
    (ans) => `2NaOH + H₂SO₄ → Na₂SO₄ + 2H₂O. n(NaOH)=0,25 mol, n(H₂SO₄)=0,1 mol (kam!). n(Na₂SO₄)=0,1 mol → m = 0,1·${M_Na2SO4} = ${ans}.`
  ));

  // 10.3 Cho'kma: BaCl2 + Na2SO4 -> BaSO4 massasi (limiting)
  const M_BaSO4 = AR.Ba + AR.S + 4 * AR.O; // 233
  const nBaCl2 = 0.2;
  const nNa2SO4 = 0.15;
  const mBaSO4 = Math.min(nBaCl2, nNa2SO4) * M_BaSO4;
  list.push(numQ(
    `0,2 mol BaCl₂ va 0,15 mol Na₂SO₄ eritmalari aralashtirilganda necha gramm BaSO₄ cho‘kmasi hosil bo‘ladi? (Ar: Ba=137, S=32, O=16)`,
    1.3, mBaSO4, [nBaCl2 * M_BaSO4, mBaSO4 / 2, 23.3, 40.5], 'g',
    (ans) => `Kam reagent — Na₂SO₄ (0,15 mol). M(BaSO₄) = ${M_BaSO4} g/mol. m = 0,15·${M_BaSO4} = ${ans}.`
  ));

  // 10.4 AgNO3 + NaCl -> AgCl cho'kma
  const M_AgCl = AR.Ag + AR.Cl; // 143.5
  const nNaCl4 = 5.85 / 58.5; // 0.1 mol
  const mAgCl = nNaCl4 * M_AgCl;
  list.push(numQ(
    `5,85 g NaCl eritmasiga ortiqcha AgNO₃ qo‘shilganda necha gramm AgCl cho‘kmasi tushadi? (Ar: Na=23, Cl=35,5, Ag=108)`,
    1.3, mAgCl, [mAgCl * 2, mAgCl / 2, 10.8, 17.0], 'g',
    (ans) => `n(NaCl) = 5,85/58,5 = 0,1 mol. M(AgCl) = ${fmt(M_AgCl)} g/mol. m(AgCl) = 0,1·${fmt(M_AgCl)} = ${ans}.`
  ));

  // 10.5 CuSO4 + 2NaOH -> Cu(OH)2 cho'kma (limiting)
  const M_CuOH2 = AR.Cu + 2 * (AR.O + AR.H); // 98
  const nCuSO4 = 0.25;
  const nNaOH5 = 0.4; // limiting -> 0.2 mol Cu(OH)2
  const mCuOH2 = Math.min(nCuSO4, nNaOH5 / 2) * M_CuOH2;
  list.push(numQ(
    `0,25 mol CuSO₄ va 0,4 mol NaOH eritmalari aralashtirilganda necha gramm Cu(OH)₂ cho‘kmasi hosil bo‘ladi? (Ar: Cu=64, O=16, H=1)`,
    2.2, mCuOH2, [nCuSO4 * M_CuOH2, nNaOH5 * M_CuOH2, mCuOH2 / 2, 16.0], 'g',
    (ans) => `CuSO₄ + 2NaOH → Cu(OH)₂↓ + Na₂SO₄. 0,4 mol NaOH kam → 0,2 mol Cu(OH)₂. m = 0,2·${M_CuOH2} = ${ans}.`
  ));

  // 10.6 200 ml 0.5 M H2SO4 ni neytrallash uchun 1 M KOH hajmi (ml)
  const nH2SO4_6 = 0.2 * 0.5;
  const VKOH = ((2 * nH2SO4_6) / 1.0) * 1000;
  list.push(numQ(
    `200 ml 0,5 M li H₂SO₄ eritmasini to‘liq neytrallash uchun necha ml 1 M li KOH eritmasi kerak bo‘ladi?`,
    1.3, VKOH, [VKOH / 2, VKOH * 2, 150, 300], 'ml',
    (ans) => `n(H₂SO₄) = 0,2·0,5 = 0,1 mol. n(KOH) = 2·0,1 = 0,2 mol. V(KOH) = 0,2/1 = 0,2 l = ${ans}.`, 0
  ));

  // 10.7 100 g 4% NaOH eritmasiga 100 g 7.3% HCl -> qaysi muhit / ortiqcha? No, numeric: hosil bo'lgan NaCl massasi
  const nNaOH7 = (100 * 0.04) / 40; // 0.1
  const nHCl7 = (100 * 0.073) / 36.5; // 0.2
  const mNaCl7 = Math.min(nNaOH7, nHCl7) * 58.5;
  list.push(numQ(
    `100 g 4% li NaOH eritmasi va 100 g 7,3% li HCl eritmasi aralashtirildi. Hosil bo‘lgan NaCl massasini (g) toping. (Ar: Na=23, O=16, H=1, Cl=35,5)`,
    2.2, mNaCl7, [nHCl7 * 58.5, mNaCl7 / 2, 7.3, 4.0], 'g',
    (ans) => `n(NaOH) = 4/40 = 0,1 mol; n(HCl) = 7,3/36,5 = 0,2 mol. NaOH kam → n(NaCl) = 0,1 mol → m = 0,1·58,5 = ${ans}.`
  ));
}

// ============================================================
// 11. Organik moddalar yonishi (7 ta)
// ============================================================
{
  // 11.1 5 l CH4 yonishi uchun O2 hajmi
  const VO2_1 = 5 * 2;
  list.push(numQ(
    `5 l metan (CH₄) to‘liq yonishi uchun necha litr kislorod (O₂) sarflanadi (bir xil sharoitda)?`,
    1.3, VO2_1, [5, 15, 20, 7.5], 'l',
    (ans) => `CH₄ + 2O₂ → CO₂ + 2H₂O. V(O₂) = 2·5 = ${ans}.`, 0
  ));

  // 11.2 11.2 l C2H4 yonganda O2 hajmi
  const VO2_2 = 11.2 * 3;
  list.push(numQ(
    `11,2 l etilen (C₂H₄) n.sh. da to‘liq yonganda necha litr O₂ sarflanadi?`,
    1.3, VO2_2, [22.4, 44.8, 28, 16.8], 'l',
    (ans) => `C₂H₄ + 3O₂ → 2CO₂ + 2H₂O. V(O₂) = 3·11,2 = ${ans}.`
  ));

  // 11.3 1 mol C3H8 yonganda CO2 + H2O jami mol
  const totalMol = 3 + 4;
  list.push(numQ(
    `1 mol propan (C₃H₈) to‘liq yonganda jami necha mol CO₂ va H₂O hosil bo‘ladi?`,
    1.3, totalMol, [5, 6, 8, 9], 'mol',
    (ans) => `C₃H₈ + 5O₂ → 3CO₂ + 4H₂O. Jami: 3 + 4 = ${ans}.`, 0
  ));

  // 11.4 23 g etanol to'liq yonganda CO2 hajmi (n.sh.)
  const nEt = 23 / 46;
  const VCO2_4 = nEt * 2 * VM;
  list.push(numQ(
    `23 g etanol (C₂H₅OH) to‘liq yonganda n.sh. da necha litr CO₂ hosil bo‘ladi? (Ar: C=12, H=1, O=16)`,
    1.3, VCO2_4, [11.2, 33.6, 44.8, 16.8], 'l',
    (ans) => `C₂H₅OH + 3O₂ → 2CO₂ + 3H₂O. n(etanol) = 23/46 = 0,5 mol. n(CO₂) = 1 mol → V = ${ans}.`
  ));

  // 11.5 2 l C2H2 + 3 l C2H6 aralashmasi yonganda CO2 hajmi
  const VCO2_5 = 2 * 2 + 3 * 2;
  list.push(numQ(
    `2 l atsetilen (C₂H₂) va 3 l etan (C₂H₆) dan iborat gaz aralashmasi to‘liq yonganda necha litr CO₂ hosil bo‘ladi (bir xil sharoitda)?`,
    2.2, VCO2_5, [5, 8, 12, 14], 'l',
    (ans) => `Har ikki gaz molekulasida 2 tadan uglerod bor: V(CO₂) = 2·2 + 3·2 = ${ans}.`, 0
  ));

  // 11.6 3.9 g benzol yonganda O2 hajmi (n.sh.)
  const nBenz = 3.9 / 78; // 0.05
  const VO2_6 = nBenz * 7.5 * VM;
  list.push(numQ(
    `3,9 g benzol (C₆H₆) to‘liq yonishi uchun n.sh. da necha litr kislorod (O₂) kerak? (Ar: C=12, H=1)`,
    2.2, VO2_6, [6.72, 11.2, 16.8, 4.48], 'l',
    (ans) => `C₆H₆ + 7,5O₂ → 6CO₂ + 3H₂O. n(C₆H₆) = 3,9/78 = 0,05 mol. n(O₂) = 0,375 mol. V = 0,375·22,4 = ${ans}.`
  ));

  // 11.7 Noma'lum alkan yonganda 44.8 l CO2 va 45 g H2O hosil bo'ldi -> uglerod atomlari soni
  const nCO2_7 = 44.8 / VM; // 2 mol C
  const nH2O_7 = 45 / 18; // 2.5 mol H2O => 5 mol H -> n_alkan = 0.5 mol => C = 4
  const nAlkan = nH2O_7 - nCO2_7; // 0.5
  const cCount = nCO2_7 / nAlkan;
  list.push(numQ(
    `Noma’lum alkan to‘liq yonganda n.sh. da 44,8 l CO₂ va 45 g H₂O hosil bo‘ldi. Alkan molekulasidagi uglerod atomlari sonini toping.`,
    2.2, cCount, [2, 3, 5, 6], 'ta',
    (ans) => `n(CO₂) = 2 mol, n(H₂O) = 45/18 = 2,5 mol. n(alkan) = n(H₂O) − n(CO₂) = 0,5 mol. C soni = 2/0,5 = ${ans} (C₄H₁₀).`, 0
  ));
}

// ============================================================
// 12. Elektroliz (Faradey qonuni) (5 ta)
// ============================================================
{
  // 12.1 CuSO4 eritmasidan 0.5 F tok -> katodda Cu massasi
  const mCu1 = (0.5 / 2) * AR.Cu;
  list.push(numQ(
    `CuSO₄ suvli eritmasidan 0,5 F (faradey) elektr toki o‘tkazilganda katodda necha gramm mis (Cu) ajralib chiqadi? (Ar: Cu=64)`,
    1.3, mCu1, [32, 64, 8, 24], 'g',
    (ans) => `Cu²⁺ + 2e⁻ → Cu. n(Cu) = 0,5/2 = 0,25 mol. m(Cu) = 0,25·64 = ${ans}.`
  ));

  // 12.2 AgNO3 eritmasidan 9650 Kl -> Ag massasi
  const Q2 = 9650;
  const nE2 = Q2 / FARADAY; // 0.1
  const mAg2 = nE2 * AR.Ag;
  list.push(numQ(
    `AgNO₃ eritmasidan 9650 Kl elektr miqdori o‘tkazilganda katodda necha gramm kumush (Ag) cho‘kadi? (F = 96500 Kl/mol, Ar: Ag=108)`,
    1.3, mAg2, [mAg2 / 2, mAg2 * 2, 21.6, 5.4], 'g',
    (ans) => `n(e⁻) = 9650/96500 = 0,1 mol. Ag⁺ + e⁻ → Ag ⇒ m = 0,1·108 = ${ans}.`
  ));

  // 12.3 Suvli NaCl eritmasidan 2 F -> katodda H2 hajmi (n.sh.)
  const VH2_3 = (2 / 2) * VM;
  list.push(numQ(
    `NaCl suvli eritmasidan 2 F elektr toki o‘tkazilganda katodda n.sh. da necha litr H₂ ajraladi?`,
    1.3, VH2_3, [11.2, 44.8, 33.6, 5.6], 'l',
    (ans) => `2H₂O + 2e⁻ → H₂ + 2OH⁻. 2 F tok 1 mol H₂ ajratadi → V = ${ans}.`
  ));

  // 12.4 I = 10 A, t = 965 s, CuSO4 -> Cu massasi
  const Q4 = 10 * 965;
  const mCu4 = (Q4 / (2 * FARADAY)) * AR.Cu;
  list.push(numQ(
    `CuSO₄ eritmasidan 10 A tok 965 sekund davomida o‘tkazildi. Katodda ajralgan mis (Cu) massasini (g) toping. (F = 96500 Kl/mol, Ar: Cu=64)`,
    2.2, mCu4, [6.4, 1.6, 12.8, 4.8], 'g',
    (ans) => `Q = I·t = 10·965 = 9650 Kl → n(e⁻) = 0,1 mol. n(Cu) = 0,05 mol → m = 0,05·64 = ${ans}.`
  ));

  // 12.5 CuSO4 eritmasidan 1 F -> anodda O2 hajmi (n.sh.)
  const VO2_5 = (1 / 4) * VM;
  list.push(numQ(
    `CuSO₄ suvli eritmasini inert elektrodlar bilan elektroliz qilishda 1 F tok o‘tkazilganda anodda n.sh. da necha litr O₂ ajraladi?`,
    2.2, VO2_5, [11.2, 22.4, 2.8, 16.8], 'l',
    (ans) => `2H₂O − 4e⁻ → O₂ + 4H⁺. 1 F tok 1/4 = 0,25 mol O₂ ajratadi → V = 0,25·22,4 = ${ans}.`
  ));
}

export const PART4_HISOBLASH_MASALALAR = list;
