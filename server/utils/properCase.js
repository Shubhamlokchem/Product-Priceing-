// Proper case for product text: "ADIPIC ACID" → "Adipic Acid", "1,6-HEXANEDIOL" → "1,6-Hexanediol",
// "25KG BAG" → "25kg Bag". Short codes stay in capitals (BASF, USA, MEG, IPA, LR …); numbers / % are untouched.
const KEEP_CAPS = new Set([
 // countries / regions
 'USA','UK','UAE','EU','KSA','PRC','ROK',
 // companies
 'BASF','KH','LG','SK','SKC','INEOS','SNF','DSM','BP','GACL','GNFC','RIL','IOCL','HPCL','BPCL','ONGC','MRPL','OPAL','HPL','NOCIL','SRF','UPL','DCW','DCM','IFFCO','KPL','SABIC','PTT','TPC','CPC','FPCC','LCY',
 // chemical / product short names
 'ISO','PVC','PET','HDPE','LDPE','LLDPE','PP','PE','PS','ABS','EVA','MEG','DEG','TEG','MPG','DPG','PG','EG','IPA','MEK','MIBK','DMF','DMAC','DMSO','THF','EDTA','PEG','PPG',
 'LAB','LABSA','SLES','SLS','DCPD','DEA','MEA','TEA','MDEA','DETA','TETA','AEEA','AEP','NMP','NPG','TMP','MMA','BMA','EHA','HEMA','HPA','BA','VAM','PTA','MDI','TDI',
 'DOP','DBP','DOTP','DINP','BDO','DMC','DEC','MTBE','PGME','PGMEA','BG','BDG','EDC','VCM','SM','CHO','ECH','PAC','STPP','SHMP','SAPP','CMC','HEC','PVA','PVOH','NP','NPE',
 // grades / terms
 'CAS','HSN','FOB','CIF','CFR','EXW','GST','DCS','LR','AR','IP','USP','EP','NF','JP','HPLC','GC','ACS','FCC','AM','PM',
]);
const UNITS_AFTER_NUMBER = new Set(['kg','kgs','g','gm','gms','mt','ml','l','lt','ltr','ltrs','lit','litre','litres','liter','liters','pc','pcs','mm','cm','m','x','nos']);
const properCase = (v) => String(v ?? '').replace(/[A-Za-z][A-Za-z']*/g, (w, at, all) => {
 const up = w.toUpperCase();
 if (KEEP_CAPS.has(up)) return up;
 if (/[0-9]/.test(all[at - 1] || '') && UNITS_AFTER_NUMBER.has(w.toLowerCase())) return w.toLowerCase();   // 25KG → 25kg
 return up.charAt(0) + up.slice(1).toLowerCase();
});

module.exports = { properCase, KEEP_CAPS };
