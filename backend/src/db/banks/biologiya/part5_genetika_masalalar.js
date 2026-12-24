import { makeQ, fmtUz, fmtNum, numDistractors } from './helpers.js';

const questions = [];

// ---------------------------------------------------------------------------
// 1. CHARGAFF QOIDASI VA VODOROD BOG‘LARI (8 ta masala)
// ---------------------------------------------------------------------------
(() => {
  // Q1: T berilgan -> G foizi
  const tPct = 18;
  const gPct = 50 - tPct; // 32
  questions.push(makeQ({
    text: `Ikki zanjirli DNK molekulasida timin (T) nukleotidlari umumiy nukleotidlarning ${tPct}% ini tashkil etsa, guanin (G) nukleotidlari necha foizni tashkil etadi?`,
    points: 1.3,
    explanation: `Chargaff qoidasiga ko‘ra A = T = ${tPct}%. A + T = ${2 * tPct}%, demak G + C = 100% − ${2 * tPct}% = ${100 - 2 * tPct}%. Shuning uchun G = C = ${gPct}%.`,
    correct: `${gPct}%`,
    distractors: numDistractors(gPct, [100 - tPct, tPct, 100 - 2 * tPct, gPct + 4], (v) => `${v}%`)
  }));

  // Q2: A va jami N -> G soni
  const totalN = 1200;
  const aCount = 260;
  const gCount = (totalN - 2 * aCount) / 2; // 340
  questions.push(makeQ({
    text: `Jami ${fmtNum(totalN)} ta nukleotiddan iborat ikki zanjirli DNK molekulasida adenin (A) nukleotidlari soni ${aCount} ta bo‘lsa, sitozin (C) nukleotidlari sonini aniqlang.`,
    points: 1.3,
    explanation: `A = T = ${aCount} ta. A + T = ${2 * aCount} ta. G + C = ${totalN} − ${2 * aCount} = ${totalN - 2 * aCount} ta. Demak, C = ${totalN - 2 * aCount} / 2 = ${gCount} ta.`,
    correct: `${gCount} ta`,
    distractors: numDistractors(gCount, [aCount, totalN - 2 * aCount, totalN / 2 - aCount / 2, gCount + 80], (v) => `${fmtNum(v)} ta`)
  }));

  // Q3: Vodorod bog‘lari soni (A va G dan)
  const A3 = 420;
  const G3 = 580;
  const H3 = 2 * A3 + 3 * G3; // 840 + 1740 = 2580
  questions.push(makeQ({
    text: `Ikki zanjirli DNK bo‘lagida ${A3} ta adenin (A) va ${G3} ta guanin (G) nukleotidi mavjud. Ushbu DNK bo‘lagidagi jami vodorod bog‘lari sonini toping.`,
    points: 2.2,
    explanation: `A–T juftligida 2 ta, G–C juftligida 3 ta vodorod bog‘i bor: H = 2×${A3} + 3×${G3} = ${2 * A3} + ${3 * G3} = ${fmtNum(H3)} ta.`,
    correct: `${fmtNum(H3)} ta`,
    distractors: numDistractors(H3, [3 * A3 + 2 * G3, 2 * (A3 + G3), 3 * (A3 + G3), H3 - 200], (v) => `${fmtNum(v)} ta`)
  }));

  // Q4: Jami N va H berilgan -> G soni (H = N + G)
  const totalN4 = 1600;
  const g4 = 320;
  const a4 = totalN4 / 2 - g4; // 480
  const H4 = 2 * a4 + 3 * g4; // 960 + 960 = 1920 (= 1600 + 320)
  questions.push(makeQ({
    text: `Ikki zanjirli DNK bo‘lagida jami ${fmtNum(totalN4)} ta nukleotid va ${fmtNum(H4)} ta vodorod bog‘i mavjud. Ushbu DNK bo‘lagidagi guanin (G) nukleotidlari sonini aniqlang.`,
    points: 2.2,
    explanation: `Ikki zanjirli DNKda A + G = N/2 va H = 2A + 3G = 2(A + G) + G = N + G. Demak, G = H − N = ${fmtNum(H4)} − ${fmtNum(totalN4)} = ${g4} ta.`,
    correct: `${g4} ta`,
    distractors: numDistractors(g4, [a4, totalN4 / 2 - g4 / 2, H4 - totalN4 / 2, g4 + 100], (v) => `${fmtNum(v)} ta`)
  }));

  // Q5: Jami N va H berilgan -> A soni
  const totalN5 = 2000;
  const g5 = 450;
  const a5 = totalN5 / 2 - g5; // 550
  const H5 = totalN5 + g5; // 2450
  questions.push(makeQ({
    text: `DNK fragmentida ${fmtNum(totalN5)} ta nukleotid bo‘lib, uning ikki zanjiri orasida ${fmtNum(H5)} ta vodorod bog‘i hosil bo‘lgan. Fragmentdagi timin (T) nukleotidlari sonini toping.`,
    points: 2.2,
    explanation: `G = H − N = ${H5} − ${totalN5} = ${g5} ta. A + G = N/2 = ${totalN5 / 2} ta. T = A = ${totalN5 / 2} − ${g5} = ${a5} ta.`,
    correct: `${a5} ta`,
    distractors: numDistractors(a5, [g5, totalN5 - H5 / 2, a5 - 100, a5 + 150], (v) => `${fmtNum(v)} ta`)
  }));

  // Q6: Bitta zanjirdagi nisbatdan ikki zanjirdagi vodorod bog‘lari
  const a1 = 140;
  const t1 = 180;
  const g1 = 210;
  const c1 = 170;
  const aPair = a1 + t1; // 320
  const gPair = g1 + c1; // 380
  const H6 = 2 * aPair + 3 * gPair; // 640 + 1140 = 1780
  questions.push(makeQ({
    text: `DNKning bitta zanjirida A = ${a1}, T = ${t1}, G = ${g1}, C = ${c1} ta nukleotid joylashgan. Ikki zanjirli ushbu DNK bo‘lagida jami nechta vodorod bog‘i bo‘ladi?`,
    points: 2.2,
    explanation: `A–T juftliklari soni: ${a1} + ${t1} = ${aPair} ta. G–C juftliklari soni: ${g1} + ${c1} = ${gPair} ta. Vodorod bog‘lari: 2×${aPair} + 3×${gPair} = ${2 * aPair} + ${3 * gPair} = ${fmtNum(H6)} ta.`,
    correct: `${fmtNum(H6)} ta`,
    distractors: numDistractors(H6, [2 * a1 + 3 * g1, 3 * aPair + 2 * gPair, 2 * (aPair + gPair), H6 + 120], (v) => `${fmtNum(v)} ta`)
  }));

  // Q7: A + T = 64% -> bitta zanjir? yo‘q, C % berilgan -> A : G nisbat
  const cPct7 = 15;
  const aPct7 = 50 - cPct7; // 35
  const total7 = 2400;
  const h7 = total7 * (1 + cPct7 / 100); // 2400 * 1.15 = 2760
  questions.push(makeQ({
    text: `Jami ${fmtNum(total7)} ta nukleotiddan iborat ikki zanjirli DNK molekulasida sitozin (C) ${cPct7}% ni tashkil qiladi. Shu DNKdagi vodorod bog‘lari sonini hisoblang.`,
    points: 2.2,
    explanation: `G = C = ${cPct7}% = ${total7 * cPct7 / 100} ta. A = T = ${aPct7}% = ${total7 * aPct7 / 100} ta. H = 2×${total7 * aPct7 / 100} + 3×${total7 * cPct7 / 100} = ${fmtNum(h7)} ta.`,
    correct: `${fmtNum(h7)} ta`,
    distractors: numDistractors(h7, [total7 * (1 + aPct7 / 100), total7 * 2, h7 - 240, h7 + 240], (v) => `${fmtNum(v)} ta`)
  }));

  // Q8: Vodorod bog‘lari va G = 2A
  const a8 = 300;
  const g8 = 2 * a8; // 600
  const n8 = 2 * (a8 + g8); // 1800
  const h8 = 2 * a8 + 3 * g8; // 600 + 1800 = 2400
  questions.push(makeQ({
    text: `Ikki zanjirli DNK bo‘lagida guanin nukleotidlari soni adenin nukleotidlari sonidan 2 marta ko‘p bo‘lib, jami vodorod bog‘lari soni ${fmtNum(h8)} ta. Shu DNK bo‘lagidagi jami nukleotidlar sonini aniqlang.`,
    points: 2.2,
    explanation: `G = 2A bo‘lsin. Vodorod bog‘lari: 2A + 3(2A) = 8A = ${h8} ⇒ A = ${a8} ta, G = ${g8} ta. Jami nukleotidlar: N = 2(A + G) = 2(${a8} + ${g8}) = ${fmtNum(n8)} ta.`,
    correct: `${fmtNum(n8)} ta`,
    distractors: numDistractors(n8, [a8 + g8, h8, n8 - 600, n8 + 600], (v) => `${fmtNum(v)} ta`)
  }));
})();

// ---------------------------------------------------------------------------
// 2. DNK UZUNLIGI (0,34 nm), MASSASI (345), O‘RAMLARI, FOSFODIEFIR (8 ta masala)
// ---------------------------------------------------------------------------
(() => {
  // Q9: Nukleotid sonidan DNK uzunligi
  const totalN9 = 1500;
  const pairs9 = totalN9 / 2; // 750
  const len9 = pairs9 * 0.34; // 255 nm
  questions.push(makeQ({
    text: `Jami ${fmtNum(totalN9)} ta nukleotiddan tashkil topgan ikki zanjirli DNK molekulasining uzunligini (nm) aniqlang (1 juft nukleotid uzunligi 0,34 nm).`,
    points: 1.3,
    explanation: `Nukleotidlar jufti: ${totalN9} / 2 = ${pairs9}. Uzunligi: ${pairs9} × 0,34 = ${fmtUz(len9, 0)} nm.`,
    correct: `${fmtUz(len9, 0)} nm`,
    distractors: numDistractors(len9, [totalN9 * 0.34, pairs9 * 0.68, len9 / 2, len9 + 34], (v) => `${fmtUz(v, 0)} nm`)
  }));

  // Q10: Uzunlikdan jami nukleotid soni
  const len10 = 102; // 102 / 0.34 = 300 pairs -> 600 nucleotides
  const pairs10 = Math.round(len10 / 0.34);
  const totalN10 = pairs10 * 2;
  questions.push(makeQ({
    text: `Uzunligi ${len10} nm bo‘lgan ikki zanjirli DNK bo‘lagida jami nechta nukleotid mavjud?`,
    points: 1.3,
    explanation: `Nukleotid juftlari soni: ${len10} / 0,34 = ${pairs10} juft. Ikki zanjirda jami: ${pairs10} × 2 = ${totalN10} ta nukleotid.`,
    correct: `${totalN10} ta`,
    distractors: numDistractors(totalN10, [pairs10, totalN10 * 2, pairs10 + 100, totalN10 - 100], (v) => `${v} ta`)
  }));

  // Q11: O‘ramlar soni (1 o‘ram = 3,4 nm = 10 juft = 20 nukleotid)
  const totalN11 = 840;
  const turns11 = totalN11 / 20; // 42
  questions.push(makeQ({
    text: `Ikki zanjirli DNK bo‘lagida ${totalN11} ta nukleotid mavjud. Ushbu DNK bo‘lagi nechta to‘liq qo‘sh spiral o‘ramiga ega (1 o‘ramda 10 juft nukleotid)?`,
    points: 1.3,
    explanation: `1 to‘liq o‘ramda 10 juft = 20 ta nukleotid bo‘ladi. O‘ramlar soni: ${totalN11} / 20 = ${turns11} ta.`,
    correct: `${turns11} ta`,
    distractors: numDistractors(turns11, [totalN11 / 10, totalN11 / 40, turns11 + 12, turns11 - 10], (v) => `${v} ta`)
  }));

  // Q12: Fosfodiefir bog‘lari soni (ikkala zanjirda N - 2)
  const totalN12 = 1000;
  const pde12 = totalN12 - 2; // 998
  questions.push(makeQ({
    text: `Chiziqli ikki zanjirli DNK bo‘lagida jami ${fmtNum(totalN12)} ta nukleotid bo‘lsa, nukleotidlarni o‘zaro biriktiruvchi fosfodiefir bog‘lari sonini aniqlang.`,
    points: 1.3,
    explanation: `Har bir chiziqli zanjirda (N/2 − 1) ta fosfodiefir bog‘i bo‘ladi. Ikki zanjirda jami: 2 × (500 − 1) = ${totalN12} − 2 = ${pde12} ta.`,
    correct: `${pde12} ta`,
    distractors: numDistractors(pde12, [totalN12 - 1, totalN12, totalN12 / 2 - 1, totalN12 - 4], (v) => `${fmtNum(v)} ta`)
  }));

  // Q13: Halqasimon (bakteriya plazmid) DNKda fosfodiefir bog‘lari = N
  const totalN13 = 4800;
  questions.push(makeQ({
    text: `Bakteriya plazmidasidagi halqasimon ikki zanjirli DNK molekulasida ${fmtNum(totalN13)} ta nukleotid mavjud. Undagi fosfodiefir bog‘lari soni nechta?`,
    points: 1.3,
    explanation: `Halqasimon DNKda zanjirning boshi va oxiri tutashgan bo‘ladi, shuning uchun fosfodiefir bog‘lari soni nukleotidlar soniga teng: ${fmtNum(totalN13)} ta.`,
    correct: `${fmtNum(totalN13)} ta`,
    distractors: numDistractors(totalN13, [totalN13 - 2, totalN13 - 1, totalN13 / 2, totalN13 / 2 - 1], (v) => `${fmtNum(v)} ta`)
  }));

  // Q14: DNK massasi (1 nukleotid o‘rtacha 345 g/mol)
  const pairs14 = 200;
  const totalN14 = pairs14 * 2; // 400
  const mass14 = totalN14 * 345; // 138 000
  questions.push(makeQ({
    text: `Ikki zanjirli DNK bo‘lagi ${pairs14} juft nukleotiddan iborat. Bitta nukleotidning o‘rtacha molekulyar massasi 345 g/mol bo‘lsa, DNK bo‘lagining massasini toping.`,
    points: 1.3,
    explanation: `Jami nukleotidlar: ${pairs14} × 2 = ${totalN14} ta. Massa: ${totalN14} × 345 = ${fmtNum(mass14)} g/mol.`,
    correct: `${fmtNum(mass14)} g/mol`,
    distractors: numDistractors(mass14, [pairs14 * 345, totalN14 * 300, mass14 + 34500, mass14 - 20000], (v) => `${fmtNum(v)} g/mol`)
  }));

  // Q15: DNK massasi -> uzunligi
  const totalN15 = 600;
  const mass15 = totalN15 * 345; // 207 000
  const len15 = (totalN15 / 2) * 0.34; // 102 nm
  questions.push(makeQ({
    text: `Ikki zanjirli DNK fragmentining molekulyar massasi ${fmtNum(mass15)} g/mol. Ushbu fragmentning uzunligini (nm) aniqlang (M(nukl)=345 g/mol, 1 juft=0,34 nm).`,
    points: 2.2,
    explanation: `Nukleotidlar soni: ${fmtNum(mass15)} / 345 = ${totalN15} ta (${totalN15 / 2} juft). Uzunlik: ${totalN15 / 2} × 0,34 = ${fmtUz(len15, 0)} nm.`,
    correct: `${fmtUz(len15, 0)} nm`,
    distractors: numDistractors(len15, [totalN15 * 0.34, len15 / 2, len15 + 34, len15 - 17], (v) => `${fmtUz(v, 0)} nm`)
  }));

  // Q16: DNK uzunligidan vodorod bog‘lari (A=20% berilgan)
  const len16 = 170; // 170 / 0.34 = 500 juft = 1000 nukleotid
  const pairs16 = Math.round(len16 / 0.34);
  const totalN16 = pairs16 * 2;
  const a16 = totalN16 * 0.2; // 200
  const g16 = totalN16 * 0.3; // 300
  const h16 = 2 * a16 + 3 * g16; // 400 + 900 = 1300
  questions.push(makeQ({
    text: `Uzunligi ${len16} nm bo‘lgan ikki zanjirli DNK bo‘lagida adenin nukleotidlari barcha nukleotidlarning 20% ini tashkil qiladi. Shu DNKdagi vodorod bog‘lari sonini toping.`,
    points: 2.2,
    explanation: `Nukleotid juftlari: ${len16} / 0,34 = ${pairs16} (${totalN16} ta nukleotid). A = T = 20% = ${a16} ta, G = C = 30% = ${g16} ta. H = 2×${a16} + 3×${g16} = ${fmtNum(h16)} ta.`,
    correct: `${fmtNum(h16)} ta`,
    distractors: numDistractors(h16, [2 * g16 + 3 * a16, totalN16, h16 - 200, h16 + 300], (v) => `${fmtNum(v)} ta`)
  }));
})();

// ---------------------------------------------------------------------------
// 3. i-RNK, AMINOKISLOTA, PEPTID BOG‘LARI, OQSIL MASSASI (8 ta masala)
// ---------------------------------------------------------------------------
(() => {
  // Q17: Oqsil aminokislota sonidan i-RNK nukleotidlari (stop kodonsiz)
  const aa17 = 180;
  const mrna17 = aa17 * 3; // 540
  questions.push(makeQ({
    text: `Polipeptid zanjiri ${aa17} ta aminokislotadan iborat. Uni kodlovchi i-RNK molekulasining kodlovchi qismida (stop-kodonni hisobga olmaganda) nechta nukleotid bo‘ladi?`,
    points: 1.3,
    explanation: `Har bir aminokislota 1 triplet (3 ta nukleotid) bilan kodlanadi: ${aa17} × 3 = ${mrna17} ta nukleotid.`,
    correct: `${mrna17} ta`,
    distractors: numDistractors(mrna17, [aa17 * 6, aa17 * 3 + 3, aa17 * 2, mrna17 - 60], (v) => `${v} ta`)
  }));

  // Q18: Peptid bog‘lari soni
  const aa18 = 245;
  const pep18 = aa18 - 1; // 244
  questions.push(makeQ({
    text: `Bitta chiziqli polipeptid zanjiri ${aa18} ta aminokislotadan tashkil topgan. Ushbu zanjirdagi peptid bog‘lari soni nechta?`,
    points: 1.3,
    explanation: `Chiziqli polipeptid zanjirida n ta aminokislota orasida (n − 1) ta peptid bog‘i hosil bo‘ladi: ${aa18} − 1 = ${pep18} ta.`,
    correct: `${pep18} ta`,
    distractors: numDistractors(pep18, [aa18, aa18 - 2, aa18 + 1, pep18 - 10], (v) => `${v} ta`)
  }));

  // Q19: Oqsil massasidan DNK uzunligi (1 AK = 110 g/mol)
  const aa19 = 150;
  const protMass19 = aa19 * 110; // 16 500
  const dnaLen19 = aa19 * 3 * 0.34; // 450 * 0.34 = 153 nm
  questions.push(makeQ({
    text: `Oqsilning molekulyar massasi ${fmtNum(protMass19)} g/mol (1 aminokislota o‘rtacha 110 g/mol). Shu oqsilni kodlovchi gen (DNK) ning uzunligini (nm) toping (stop-kodonsiz).`,
    points: 2.2,
    explanation: `Aminokislotalar soni: ${fmtNum(protMass19)} / 110 = ${aa19} ta. Kodlovchi nukleotid juftlari: ${aa19} × 3 = ${aa19 * 3}. Gen uzunligi: ${aa19 * 3} × 0,34 = ${fmtUz(dnaLen19, 0)} nm.`,
    correct: `${fmtUz(dnaLen19, 0)} nm`,
    distractors: numDistractors(dnaLen19, [aa19 * 0.34, dnaLen19 * 2, dnaLen19 / 2, dnaLen19 + 34], (v) => `${fmtUz(v, 0)} nm`)
  }));

  // Q20: DNK jami nukleotidlaridan aminokislota soni
  const totalN20 = 1200;
  const pairs20 = totalN20 / 2; // 600
  const aa20 = pairs20 / 3; // 200
  questions.push(makeQ({
    text: `Ikki zanjirli DNKning kodlovchi qismida (intronsiz va stop-kodonsiz) jami ${fmtNum(totalN20)} ta nukleotid joylashgan. Undan sintezlanadigan oqsilda nechta aminokislota bo‘ladi?`,
    points: 1.3,
    explanation: `Bitta zanjirda ${pairs20} ta nukleotid → i-RNKda ${pairs20} ta nukleotid → ${pairs20} / 3 = ${aa20} ta aminokislota.`,
    correct: `${aa20} ta`,
    distractors: numDistractors(aa20, [totalN20 / 3, pairs20, aa20 - 50, aa20 + 100], (v) => `${v} ta`)
  }));

  // Q21: Peptid bog‘lari soni + stop kodon -> i-RNK jami nukleotid
  const pep21 = 119;
  const aa21 = pep21 + 1; // 120
  const mrna21 = (aa21 + 1) * 3; // 121 * 3 = 363
  questions.push(makeQ({
    text: `Chiziqli oqsil sintezida ${pep21} ta peptid bog‘i hosil bo‘ldi. Agar stop-kodon ham hisobga olinsa, i-RNKning translyatsiya qilinadigan qismida nechta nukleotid bo‘lgan?`,
    points: 2.2,
    explanation: `Aminokislotalar soni: ${pep21} + 1 = ${aa21} ta. Stop-kodon bilan jami kodonlar: ${aa21} + 1 = ${aa21 + 1} ta. Nukleotidlar: ${aa21 + 1} × 3 = ${mrna21} ta.`,
    correct: `${mrna21} ta`,
    distractors: numDistractors(mrna21, [aa21 * 3, pep21 * 3, (aa21 + 2) * 3, mrna21 - 30], (v) => `${v} ta`)
  }));

  // Q22: t-RNK soni va translyatsiya suvi
  const aa22 = 95;
  const h2o22 = aa22 - 1; // 94
  questions.push(makeQ({
    text: `Ribosomada ${aa22} ta aminokislotadan iborat chiziqli oqsil sintezlanishi jarayonida nechta suv (H₂O) molekulasi ajralib chiqadi?`,
    points: 1.3,
    explanation: `Har bir peptid bog‘i hosil bo‘lganda 1 molekula H₂O ajraladi. Suv molekulalari soni = peptid bog‘lari soni = ${aa22} − 1 = ${h2o22} ta.`,
    correct: `${h2o22} ta`,
    distractors: numDistractors(h2o22, [aa22, aa22 + 1, aa22 - 2, aa22 * 2], (v) => `${v} ta`)
  }));

  // Q23: Intron/ekzon bilan yetuk i-RNK dan oqsil massasi
  const preMrna23 = 960;
  const intronPct23 = 25;
  const matureMrna23 = preMrna23 * (1 - intronPct23 / 100); // 720
  const aa23 = matureMrna23 / 3; // 240
  const mass23 = aa23 * 110; // 26 400
  questions.push(makeQ({
    text: `Pre-i-RNK molekulasida ${preMrna23} ta nukleotid bo‘lib, splaysing jarayonida uning ${intronPct23}% ini tashkil etuvchi intronlar kesib tashlandi. Yetuk i-RNK asosida sintezlangan oqsilning massasini toping (stop-kodonsiz, M(AK)=110 g/mol).`,
    points: 2.2,
    explanation: `Yetuk i-RNK: ${preMrna23} × 0,75 = ${matureMrna23} ta nukleotid. Aminokislotalar: ${matureMrna23} / 3 = ${aa23} ta. Massa: ${aa23} × 110 = ${fmtNum(mass23)} g/mol.`,
    correct: `${fmtNum(mass23)} g/mol`,
    distractors: numDistractors(mass23, [(preMrna23 / 3) * 110, (preMrna23 * 0.25 / 3) * 110, mass23 - 2200, mass23 + 3300], (v) => `${fmtNum(v)} g/mol`)
  }));

  // Q24: DNK kodlovchi zanjirdan komplementar i-RNK ketma-ketligi
  const template = '3′-TAC-GGA-CTT-ATT-5′';
  const correctMrna = '5′-AUG-CCU-GAA-UAA-3′';
  questions.push(makeQ({
    text: `DNKning matritsa (kodlovchi) zanjiri ${template} ketma-ketlikka ega bo‘lsa, undan sintezlanadigan i-RNK ketma-ketligini aniqlang.`,
    points: 2.2,
    explanation: 'Komplementarlik: A→U, T→A, G→C, C→G va antiparallel yo‘nalish (3′→5′ DNK dan 5′→3′ i-RNK). TAC→AUG, GGA→CCU, CTT→GAA, ATT→UAA.',
    correct: correctMrna,
    distractors: ['5′-ATG-CCT-GAA-TAA-3′', '5′-AUG-GGU-CAA-UAA-3′', '3′-AUG-CCU-GAA-UAA-5′']
  }));
})();

// ---------------------------------------------------------------------------
// 4. BIOENERGETIKA: GLIKOLIZ VA AEROB BOSQICH (8 ta masala)
// ---------------------------------------------------------------------------
(() => {
  // Q25: Glikolizda hosil bo‘lgan ATF (glukoza molidan)
  const glu25 = 6;
  const atf25 = glu25 * 2; // 12
  questions.push(makeQ({
    text: `Kislorodsiz bosqichda (glikolizda) ${glu25} mol glukoza parchalanganda necha mol ATF sintezlanadi?`,
    points: 1.3,
    explanation: `1 mol glukoza glikolizda parchalanganda 2 mol ATF sintezlanadi. Demak, ${glu25} × 2 = ${atf25} mol ATF.`,
    correct: `${atf25} mol`,
    distractors: numDistractors(atf25, [glu25 * 36, glu25 * 38, glu25 * 4, atf25 + 6], (v) => `${v} mol`)
  }));

  // Q26: To‘liq oksidlanishda jami ATF
  const glu26 = 5;
  const atf26 = glu26 * 38; // 190
  questions.push(makeQ({
    text: `Hujayrada ${glu26} mol glukoza to‘liq (aerob) oksidlanganda jami necha mol ATF hosil bo‘ladi?`,
    points: 1.3,
    explanation: `1 mol glukozaning to‘liq oksidlanishida 2 (glikoliz) + 36 (aerob) = 38 mol ATF hosil bo‘ladi. ${glu26} × 38 = ${atf26} mol.`,
    correct: `${atf26} mol`,
    distractors: numDistractors(atf26, [glu26 * 36, glu26 * 2, glu26 * 40, atf26 - 20], (v) => `${v} mol`)
  }));

  // Q27: Glikolizda issiqlik sifatida tarqalgan energiya (1 mol -> 120 kJ issiqlik, 80 kJ ATF)
  const glu27 = 4;
  const heat27 = glu27 * 120; // 480 kJ
  questions.push(makeQ({
    text: `Glikolizda ${glu27} mol glukoza parchalanganda qancha energiya (kJ) issiqlik sifatida tarqaladi? (1 mol glukoza glikolizida 200 kJ: 80 kJ ATF da, 120 kJ issiqlik).`,
    points: 1.3,
    explanation: `1 mol glukoza glikolizida 120 kJ issiqlik ajraladi: ${glu27} × 120 = ${heat27} kJ.`,
    correct: `${heat27} kJ`,
    distractors: numDistractors(heat27, [glu27 * 80, glu27 * 200, heat27 + 120, heat27 - 160], (v) => `${v} kJ`)
  }));

  // Q28: To‘liq oksidlanishda ATFda saqlangan energiya (38 × 40 = 1520 kJ/mol)
  const glu28 = 3;
  const atfEnergy28 = glu28 * 38 * 40; // 4560 kJ
  questions.push(makeQ({
    text: `${glu28} mol glukoza hujayrada to‘liq oksidlanganda ATF bog‘larida jami qancha energiya (kJ) to‘planadi? (1 mol ATF = 40 kJ).`,
    points: 2.2,
    explanation: `1 mol glukozadan 38 mol ATF hosil bo‘ladi: 38 × 40 = 1 520 kJ. ${glu28} mol uchun: ${glu28} × 1 520 = ${fmtNum(atfEnergy28)} kJ.`,
    correct: `${fmtNum(atfEnergy28)} kJ`,
    distractors: numDistractors(atfEnergy28, [glu28 * 36 * 40, glu28 * 2800, glu28 * 1280, atfEnergy28 - 400], (v) => `${fmtNum(v)} kJ`)
  }));

  // Q29: Sut kislota molidan aerob ATF va ajralgan CO₂
  const lac29 = 8; // = 4 mol glukoza
  const glu29 = lac29 / 2;
  const atf29 = glu29 * 36; // 144 mol
  questions.push(makeQ({
    text: `Energiya almashinuvining 3-bosqichida (aerob bosqichda) ${lac29} mol sut kislota to‘liq oksidlanganda necha mol ATF sintezlanadi?`,
    points: 2.2,
    explanation: `2 mol sut kislota (1 mol glukoza ekvivalenti) aerob bosqichda 36 mol ATF beradi. ${lac29} mol sut kislota: (${lac29}/2) × 36 = ${atf29} mol ATF.`,
    correct: `${atf29} mol`,
    distractors: numDistractors(atf29, [lac29 * 36, glu29 * 38, glu29 * 2, atf29 - 36], (v) => `${v} mol`)
  }));

  // Q30: Aralash glikoliz va aerob (bir qismi to‘liq, bir qismi chala)
  const onlyGly = 4; // 4 * 2 = 8 ATF
  const fullOx = 3;  // 3 * 38 = 114 ATF
  const totalAtf30 = onlyGly * 2 + fullOx * 38; // 122 ATF
  const totalCO2_30 = fullOx * 6; // 18 mol
  questions.push(makeQ({
    text: `Mushak hujayrasida ${onlyGly} mol glukoza faqat glikolizga uchradi, yana ${fullOx} mol glukoza esa to‘liq oksidlandi. Natijada jami necha mol ATF hosil bo‘ladi?`,
    points: 2.2,
    explanation: `Faqat glikoliz: ${onlyGly} × 2 = ${onlyGly * 2} mol ATF. To‘liq oksidlanish: ${fullOx} × 38 = ${fullOx * 38} mol ATF. Jami: ${onlyGly * 2} + ${fullOx * 38} = ${totalAtf30} mol ATF.`,
    correct: `${totalAtf30} mol`,
    distractors: numDistractors(totalAtf30, [onlyGly * 2 + fullOx * 36, (onlyGly + fullOx) * 38, totalAtf30 - 6, totalCO2_30 * 5], (v) => `${v} mol`)
  }));

  // Q31: Sarflangan O₂ hajmi (n.sh. 1 mol = 22,4 l)
  const glu31 = 2;
  const o2Mols31 = glu31 * 6; // 12 mol
  const o2Vol31 = o2Mols31 * 22.4; // 268.8 l
  questions.push(makeQ({
    text: `${glu31} mol glukoza to‘liq oksidlanishi uchun normal sharoitda (n.sh.) necha litr kislorod (O₂) sarflanadi? (1 mol gaz = 22,4 l).`,
    points: 2.2,
    explanation: `C₆H₁₂O₆ + 6O₂ → 6CO₂ + 6H₂O. ${glu31} mol glukoza uchun ${o2Mols31} mol O₂ kerak: ${o2Mols31} × 22,4 = ${fmtUz(o2Vol31, 1)} l.`,
    correct: `${fmtUz(o2Vol31, 1)} l`,
    distractors: numDistractors(o2Vol31, [glu31 * 22.4, 6 * 22.4, o2Vol31 + 44.8, o2Vol31 - 22.4], (v) => `${fmtUz(v, 1)} l`)
  }));

  // Q32: Ajralgan CO₂ molidan jami ATF
  const co2_32 = 30;
  const glu32 = co2_32 / 6; // 5 mol
  const atf32 = glu32 * 38; // 190 mol
  questions.push(makeQ({
    text: `Glukozaning to‘liq aerob parchalanishi natijasida ${co2_32} mol CO₂ ajralib chiqdi. Shu jarayonda jami necha mol ATF sintezlangan?`,
    points: 2.2,
    explanation: `1 mol glukoza oksidlanganda 6 mol CO₂ va 38 mol ATF hosil bo‘ladi. Glukoza: ${co2_32} / 6 = ${glu32} mol. ATF: ${glu32} × 38 = ${atf32} mol.`,
    correct: `${atf32} mol`,
    distractors: numDistractors(atf32, [glu32 * 36, glu32 * 2, co2_32 * 6, atf32 - 38], (v) => `${v} mol`)
  }));
})();

// ---------------------------------------------------------------------------
// 5. FOTOSINTEZ (6 ta masala)
// ---------------------------------------------------------------------------
(() => {
  // Q33: CO₂ molidan hosil bo‘lgan glukoza massasi (M = 180 g/mol)
  const co2_33 = 24;
  const gluMol33 = co2_33 / 6; // 4
  const gluMass33 = gluMol33 * 180; // 720 g
  questions.push(makeQ({
    text: `Fotosintez jarayonida ${co2_33} mol karbonat angidrid (CO₂) o‘zlashtirildi. Natijada necha gramm glukoza (C₆H₁₂O₆) sintezlanadi?`,
    points: 1.3,
    explanation: `6CO₂ + 6H₂O → C₆H₁₂O₆ + 6O₂. Glukoza: ${co2_33} / 6 = ${gluMol33} mol. Massasi: ${gluMol33} × 180 = ${gluMass33} g.`,
    correct: `${gluMass33} g`,
    distractors: numDistractors(gluMass33, [co2_33 * 180, gluMol33 * 90, gluMass33 - 180, gluMass33 + 180], (v) => `${v} g`)
  }));

  // Q34: Hosil bo‘lgan O₂ hajmi (n.sh.) glukoza massasidan
  const gluMass34 = 360; // 2 mol
  const gluMol34 = gluMass34 / 180;
  const o2Vol34 = gluMol34 * 6 * 22.4; // 268.8 l
  questions.push(makeQ({
    text: `O‘simlik bargida fotosintez natijasida ${gluMass34} g glukoza hosil bo‘ldi. Bu jarayonda necha litr kislorod (n.sh.) atmosferaga ajralib chiqqan?`,
    points: 2.2,
    explanation: `Glukoza: ${gluMass34} / 180 = ${gluMol34} mol. Ajralgan O₂: ${gluMol34} × 6 = ${gluMol34 * 6} mol. Hajmi: ${gluMol34 * 6} × 22,4 = ${fmtUz(o2Vol34, 1)} l.`,
    correct: `${fmtUz(o2Vol34, 1)} l`,
    distractors: numDistractors(o2Vol34, [gluMol34 * 22.4, 6 * 22.4, o2Vol34 * 2, o2Vol34 - 44.8], (v) => `${fmtUz(v, 1)} l`)
  }));

  // Q35: Fotosintez mahsuldorligi (1 m² barg soatiga 1 g glukoza)
  const area35 = 15;
  const hours35 = 6;
  const rate35 = 1; // g/(m²·soat)
  const totalG35 = area35 * hours35 * rate35; // 90 g = 0.5 mol
  questions.push(makeQ({
    text: `1 m² barg yuzasi 1 soatda o‘rtacha 1 g glukoza sintezlaydi. Barg sathi ${area35} m² bo‘lgan o‘simlik ${hours35} soat yorug‘da necha mol glukoza hosil qiladi?`,
    points: 2.2,
    explanation: `Glukoza massasi: ${area35} × ${hours35} × 1 = ${totalG35} g. Modda miqdori: ${totalG35} / 180 = ${fmtUz(totalG35 / 180, 1)} mol.`,
    correct: `${fmtUz(totalG35 / 180, 1)} mol`,
    distractors: numDistractors(totalG35 / 180, [1, 1.5, 2, 0.2], (v) => `${fmtUz(v, 1)} mol`)
  }));

  // Q36: Kalvin siklida sarflanadigan ATF (1 mol glukoza uchun 18 mol ATF, 12 mol NADF·H₂)
  const glu36 = 5;
  const atf36 = glu36 * 18; // 90 mol
  questions.push(makeQ({
    text: `Fotosintezning qorong‘ilik bosqichida 1 mol glukoza sintezlanishi uchun 18 mol ATF sarflanadi. ${glu36} mol glukoza hosil bo‘lishi uchun necha mol ATF talab etiladi?`,
    points: 1.3,
    explanation: `Sarflangan ATF: ${glu36} × 18 = ${atf36} mol.`,
    correct: `${atf36} mol`,
    distractors: numDistractors(atf36, [glu36 * 12, glu36 * 36, glu36 * 38, atf36 - 18], (v) => `${v} mol`)
  }));

  // Q37: O‘zlashtirilgan suv (H₂O) massasi
  const gluMol37 = 3;
  const h2oMass37 = gluMol37 * 6 * 18; // 324 g
  questions.push(makeQ({
    text: `Fotosintez natijasida ${gluMol37} mol glukoza sintezlandi. Ushbu tenglamaga ko‘ra necha gramm suv (H₂O) fotolizga uchragan?`,
    points: 1.3,
    explanation: `6CO₂ + 6H₂O → C₆H₁₂O₆ + 6O₂. Suv: ${gluMol37} × 6 = ${gluMol37 * 6} mol. Massasi: ${gluMol37 * 6} × 18 = ${h2oMass37} g.`,
    correct: `${h2oMass37} g`,
    distractors: numDistractors(h2oMass37, [gluMol37 * 18, gluMol37 * 6 * 44, h2oMass37 + 108, h2oMass37 - 54], (v) => `${v} g`)
  }));

  // Q38: Oziq zanjiri (Lindeman 10% qoidasi) — biomassa hisoblash
  const topMass38 = 5; // kg (III tartib konsument)
  const prodMass38 = topMass38 * 10 * 10 * 10; // 5000 kg
  questions.push(makeQ({
    text: `Oziq zanjiri: o‘simlik → chigirtka → qurbaqa → ilon. Lindemanning 10% qoidasiga ko‘ra, vazni ${topMass38} kg bo‘lgan ilon o‘sishi uchun qancha (kg) o‘simlik biomassasi zarur?`,
    points: 2.2,
    explanation: `Ilon (${topMass38} kg) ← qurbaqa (${topMass38 * 10} kg) ← chigirtka (${topMass38 * 100} kg) ← o‘simlik (${fmtNum(prodMass38)} kg).`,
    correct: `${fmtNum(prodMass38)} kg`,
    distractors: numDistractors(prodMass38, [topMass38 * 100, topMass38 * 10000, prodMass38 / 2, prodMass38 * 2], (v) => `${fmtNum(v)} kg`)
  }));
})();

// ---------------------------------------------------------------------------
// 6. XARDI-VAYNBERG QONUNI (6 ta masala)
// ---------------------------------------------------------------------------
(() => {
  // Q39: Retsessiv fenotip (aa) = 16% -> q va p
  const q2_39 = 0.16;
  const q39 = 0.4;
  const p39 = 0.6;
  questions.push(makeQ({
    text: `Muvozanatdagi (Xardi-Vaynberg) populyatsiyada retsessiv gomozigota (aa) individlar ${Math.round(q2_39 * 100)}% ni tashkil etadi. Dominant allel (A) chastotasini aniqlang.`,
    points: 1.3,
    explanation: `q² = ${fmtUz(q2_39, 2)} ⇒ q = √${fmtUz(q2_39, 2)} = ${fmtUz(q39, 1)}. p + q = 1 ⇒ p = 1 − ${fmtUz(q39, 1)} = ${fmtUz(p39, 1)}.`,
    correct: `${fmtUz(p39, 1)}`,
    distractors: ['0,4', '0,84', '0,36']
  }));

  // Q40: q = 0.3 -> geterozigotalar (2pq) foizi
  const q40 = 0.3;
  const p40 = 0.7;
  const het40 = Math.round(2 * p40 * q40 * 100); // 42%
  questions.push(makeQ({
    text: `Xardi-Vaynberg muvozanatidagi populyatsiyada retsessiv allel (a) chastotasi ${fmtUz(q40, 1)} ga teng. Geterozigota (Aa) organizmlar populyatsiyaning necha foizini tashkil qiladi?`,
    points: 1.3,
    explanation: `p = 1 − ${fmtUz(q40, 1)} = ${fmtUz(p40, 1)}. Geterozigotalar: 2pq = 2 × ${fmtUz(p40, 1)} × ${fmtUz(q40, 1)} = ${fmtUz(2 * p40 * q40, 2)} = ${het40}%.`,
    correct: `${het40}%`,
    distractors: numDistractors(het40, [Math.round(p40 * p40 * 100), Math.round(q40 * q40 * 100), Math.round(p40 * q40 * 100)], (v) => `${v}%`)
  }));

  // Q41: Dominant fenotip 91% -> geterozigotalar foizi
  const domPheno41 = 91; // q² = 9% = 0.09 -> q = 0.3, p = 0.7, 2pq = 42%
  const q41 = 0.3;
  const p41 = 0.7;
  const aaCount41 = 9;
  const pop41 = 2000;
  const hetCount41 = Math.round(pop41 * 2 * p41 * q41); // 840
  questions.push(makeQ({
    text: `${fmtNum(pop41)} ta individdan iborat Xardi-Vaynberg populyatsiyasida dominant belgili organizmlar ${domPheno41}% ni tashkil etadi. Shu populyatsiyada nechta geterozigota (Aa) individ mavjud?`,
    points: 2.2,
    explanation: `Retsessiv gomozigotalar (aa): 100% − ${domPheno41}% = ${aaCount41}% (q² = 0,09). q = 0,3; p = 0,7. Geterozigotalar: 2pq = 2×0,7×0,3 = 0,42 (42%). Soni: ${pop41} × 0,42 = ${hetCount41} ta.`,
    correct: `${hetCount41} ta`,
    distractors: numDistractors(hetCount41, [Math.round(pop41 * p41 * p41), Math.round(pop41 * q41 * q41), Math.round(pop41 * p41 * q41)], (v) => `${fmtNum(v)} ta`)
  }));

  // Q42: aa = 25% -> dominant gomozigotalar (AA) ulushi
  const q2_42 = 0.25;
  const q42 = 0.5;
  const p42 = 0.5;
  const AA_pct42 = Math.round(p42 * p42 * 100); // 25%
  questions.push(makeQ({
    text: `Muvozanatdagi populyatsiyada retsessiv gomozigota (aa) individlar 25% ni tashkil qilsa, dominant gomozigota (AA) va geterozigota (Aa) individlar nisbatini aniqlang.`,
    points: 2.2,
    explanation: `q² = 0,25 ⇒ q = 0,5; p = 0,5. AA = p² = 0,25 (${AA_pct42}%), Aa = 2pq = 0,50 (50%). Nisbat: 25% : 50% = 1 : 2.`,
    correct: '1 : 2',
    distractors: ['1 : 1', '2 : 1', '3 : 1']
  }));

  // Q43: aa = 4% -> geterozigotalar (2pq) foizi
  const q43 = 0.2;
  const p43 = 0.8;
  const het43 = Math.round(2 * p43 * q43 * 100); // 32%
  questions.push(makeQ({
    text: `Populyatsiyada 4% organizmlar retsessiv belgini namoyon etadi (aa). Xardi-Vaynberg muvozanatida geterozigota tashuvchilar (Aa) necha foizni tashkil etadi?`,
    points: 2.2,
    explanation: `q² = 0,04 ⇒ q = 0,2; p = 0,8. Geterozigotalar: 2pq = 2 × 0,8 × 0,2 = 0,32 = ${het43}%.`,
    correct: `${het43}%`,
    distractors: numDistractors(het43, [Math.round(p43 * p43 * 100), Math.round(p43 * q43 * 100), 96], (v) => `${v}%`)
  }));

  // Q44: populyatsiya soni va allellar sonidan q
  const domHom44 = 490;
  const het44 = 420;
  const recHom44 = 90;
  const tot44 = domHom44 + het44 + recHom44; // 1000
  const p44 = (2 * domHom44 + het44) / (2 * tot44); // 1400/2000 = 0.7
  questions.push(makeQ({
    text: `Populyatsiyada ${domHom44} ta AA, ${het44} ta Aa va ${recHom44} ta aa genotipli organizm bor. Dominant allel (A) chastotasini hisoblang.`,
    points: 2.2,
    explanation: `Jami individlar: ${tot44} (jami allellar: ${2 * tot44}). A allellari soni: 2×${domHom44} + ${het44} = ${2 * domHom44 + het44}. Chastota p = ${2 * domHom44 + het44} / ${2 * tot44} = ${fmtUz(p44, 1)}.`,
    correct: `${fmtUz(p44, 1)}`,
    distractors: ['0,3', '0,49', '0,58']
  }));
})();

// ---------------------------------------------------------------------------
// 7. MENDEL CHATISHTIRISH, QON GURUHLARI, JINSGA BIRIKKAN IRSIYLANISH (6 ta)
// ---------------------------------------------------------------------------
(() => {
  // Q45: Diduragay chatishtirish AaBb x AaBb -> A_bb ulushi (3/16)
  const totalOff45 = 640;
  const target45 = (totalOff45 * 3) / 16; // 120
  questions.push(makeQ({
    text: `No‘xatda sariq (A) yashil (a) ustidan, silliq (B) burishgan (b) ustidan to‘liq dominantlik qiladi. AaBb × AaBb chatishtirishdan ${totalOff45} ta urug‘ olindi. Ulardan nechtasi sariq va burishgan (A_bb) bo‘ladi?`,
    points: 2.2,
    explanation: `Mendelning diduragay chatishtirishida fenotipik nisbat 9 : 3 : 3 : 1. Sariq-burishgan (A_bb) ulushi 3/16: ${totalOff45} × 3/16 = ${target45} ta.`,
    correct: `${target45} ta`,
    distractors: numDistractors(target45, [(totalOff45 * 9) / 16, totalOff45 / 16, totalOff45 / 4], (v) => `${v} ta`)
  }));

  // Q46: AaBb x aabb tahliliy chatishtirish
  const totalOff46 = 320;
  const target46 = totalOff46 / 4; // 80
  questions.push(makeQ({
    text: `Genlar birikmagan holda AaBb × aabb tahliliy chatishtirish o‘tkazilganda jami ${totalOff46} ta avlod olindi. Ulardan nechtasi ikkala belgi bo‘yicha retsessiv (aabb) bo‘ladi?`,
    points: 1.3,
    explanation: `AaBb × aabb da fenotipik nisbat 1 : 1 : 1 : 1 (har biri 25% = 1/4). ${totalOff46} / 4 = ${target46} ta.`,
    correct: `${target46} ta`,
    distractors: numDistractors(target46, [totalOff46 / 2, totalOff46 / 8, totalOff46 / 16], (v) => `${v} ta`)
  }));

  // Q47: Chala dominantlik Aa x Aa -> oraliq belgi %
  const totalOff47 = 480;
  const mid47 = totalOff47 / 2; // 240
  questions.push(makeQ({
    text: `Tungi go‘zal o‘simligida gullar rangi chala dominant irsiylanadi (AA — qizil, Aa — pushti, aa — oq). Ikki pushti gulli (Aa × Aa) o‘simlik chatishtirishidan olingan ${totalOff47} ta o‘simlikdan nechtasi pushti gulli bo‘ladi?`,
    points: 1.3,
    explanation: `Aa × Aa → 1 AA (qizil) : 2 Aa (pushti) : 1 aa (oq). Pushti gullilar 50%: ${totalOff47} / 2 = ${mid47} ta.`,
    correct: `${mid47} ta`,
    distractors: numDistractors(mid47, [totalOff47 / 4, (totalOff47 * 3) / 4, totalOff47 / 8], (v) => `${v} ta`)
  }));

  // Q48: Qon guruhlari — I^A i × I^B i
  questions.push(makeQ({
    text: `Ota II qon guruhi geterozigota (Iᴬi), ona III qon guruhi geterozigota (Iᴮi) bo‘lsa, ularning farzandida IV (AB) qon guruhi tug‘ilish ehtimoli necha foiz?`,
    points: 1.3,
    explanation: `Iᴬi × Iᴮi → IᴬIᴮ (IV), Iᴬi (II), Iᴮi (III), ii (I) — har birining ehtimoli 1/4 = 25%.`,
    correct: '25%',
    distractors: ['50%', '75%', '0%']
  }));

  // Q49: Jinsga birikkan (X-xromosoma) — gemofiliya
  questions.push(makeQ({
    text: `Gemofiliya X-xromosomaga birikkan retsessiv (Xʰ) kasallikdir. Tashuvchi ona (XᴴXʰ) va sog‘lom ota (XᴴY) oilasida tug‘iladigan O‘G‘IL bolalar orasida gemofiliya bilan tug‘ilish ehtimoli necha foiz?`,
    points: 2.2,
    explanation: `XᴴXʰ × XᴴY → XᴴXᴴ, XᴴXʰ (qizlar — barchasi sog‘lom), XᴴY (sog‘lom o‘g‘il), XʰY (kasal o‘g‘il). Faqat o‘g‘il bolalar orasida 1/2 = 50% (barcha bolalar orasida 25%).`,
    correct: '50%',
    distractors: ['25%', '75%', '100%']
  }));

  // Q50: Daltonizm — XᴰXᵈ × XᵈY
  questions.push(makeQ({
    text: `Daltonizm X-xromosomaga birikkan retsessiv (Xᵈ) belgidir. Tashuvchi ayol (XᴰXᵈ) va daltonik erkak (XᵈY) oilasida tug‘ilgan barcha farzandlar orasida sog‘lom bola tug‘ilish ehtimoli necha foiz?`,
    points: 2.2,
    explanation: `XᴰXᵈ × XᵈY → XᴰXᵈ (sog‘lom tashuvchi qiz), XᵈXᵈ (daltonik qiz), XᴰY (sog‘lom o‘g‘il), XᵈY (daltonik o‘g‘il). Jami sog‘lom bolalar: 2/4 = 50%.`,
    correct: '50%',
    distractors: ['25%', '75%', '0%']
  }));
})();

export const PART5_GENETIKA_MASALALAR = questions;
