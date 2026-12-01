/* PharmaDuck — الكيمياء الدوائية: data for the «تدريب» tab (chem-train.js).
   rs = molecules used by the «R أو S؟» trainer. Their R/S values are in medchem-data.js (field rs, made by scripts/cip.py and
   checked against the PubChem 2D wedges). The penicillin nucleus is 2S:5R:6R and the cephalosporins 6R:7R (slides). */
window.PD_MED_TRAIN = {
  rs: ['benzylpenicillin', 'methicillin', 'oxacillin', 'cloxacillin', 'ampicillin', 'amoxicillin', 'pivampicillin', 'ticarcillin', 'piperacillin',
    'clavulanic-acid', 'sulbactam', 'tazobactam', 'cefalexin', 'cefadroxil', 'cephalothin', 'cefazolin', 'cefaclor', 'cefoxitin', 'cefuroxime',
    'cefotaxime', 'ceftriaxone', 'imipenem', 'meropenem', 'levofloxacin', 'moxifloxacin', 'ethambutol', 'chloramphenicol', 'linezolid']
};
