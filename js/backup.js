/* ══════════════════════════════════════════════════════════════
   BACKUP
══════════════════════════════════════════════════════════════ */
function exportData() {
  const data = {};
  for (let i = 0; i < localStorage.length; i++) {
    const k = localStorage.key(i);
    if (k && !k.includes('apiKey')) data[k] = DB.get(k);
  }
  const blob = new Blob([JSON.stringify(data, null, 2)], {type:'application/json'});
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url; a.download = `gym_app_backup_${DB.today()}.json`;
  a.click(); URL.revokeObjectURL(url);
  toast('📤 Data exported', 'l');
}

function importData(input) {
  const file = input.files?.[0]; if (!file) return;
  const r = new FileReader();
  r.onload = function(e) {
    try {
      const data = JSON.parse(e.target.result);
      Object.entries(data).forEach(([k,v]) => DB.set(k, v));
      toast('📥 Data imported', 'l');
      buildSheets(); markToday(); refreshNutr();
    } catch(e) { toast('❌ Import failed', 'r'); }
  };
  r.readAsText(file);
}

function clearData() {
  if (!confirm('Delete ALL data? This can’t be undone.')) return;
  const keep = ['goals', 'apiKey', 'theme', 'colorTheme', 'profile'];
  const keys = [];
  for (let i = 0; i < localStorage.length; i++) keys.push(localStorage.key(i));
  keys.forEach(k => { if (!keep.includes(k)) localStorage.removeItem(k); });
  toast('⚠️ Data deleted', 'r');
  closeSettings();
  buildSheets(); markToday(); refreshNutr();
  wktStart = null; clearInterval(wktInterval);
}

