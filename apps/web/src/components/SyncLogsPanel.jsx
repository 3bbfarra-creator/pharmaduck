import React, { useState, useEffect, useCallback } from 'react';
import { m as motion } from 'framer-motion';   // m = motion without its features; LazyMotion in App.jsx loads them after the page shows
import { ScrollText, RefreshCw, AlertTriangle, CheckCircle2, Clock } from 'lucide-react';
import { logsApi } from '@/services/logsApi';
import { googleSheetsService } from '@/services/googleSheetsService';

const statusIcon = (status = '') => {
  const s = status.toLowerCase();
  if (s.includes('فشل') || s.includes('error') || s.includes('fail')) {
    return <AlertTriangle size={14} className="text-destructive shrink-0" />;
  }
  if (s.includes('نجاح') || s.includes('success')) {
    return <CheckCircle2 size={14} className="text-green-500 shrink-0" />;
  }
  return <Clock size={14} className="text-muted-foreground shrink-0" />;
};

const SyncLogsPanel = () => {
  const [logs, setLogs] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);
  const [isRefreshing, setIsRefreshing] = useState(false);

  const configured = googleSheetsService.isConfigured();

  const load = useCallback(async (force = false) => {
    if (!configured) {
      setIsLoading(false);
      return;
    }
    force ? setIsRefreshing(true) : setIsLoading(true);
    setError(null);
    try {
      const data = await logsApi.fetchLogs(force);
      setLogs(Array.isArray(data) ? data.slice(0, 20) : []);
    } catch (err) {
      setError(err.message || 'فشل جلب سجلات المزامنة');
    } finally {
      setIsLoading(false);
      setIsRefreshing(false);
    }
  }, [configured]);

  useEffect(() => { load(false); }, [load]);

  if (!configured) {
    return (
      <div className="bg-card/80 backdrop-blur border border-border/50 p-6 rounded-2xl">
        <div className="flex items-center gap-3 mb-2">
          <ScrollText className="text-primary" size={20} />
          <h3 className="text-lg font-bold text-card-foreground">سجل المزامنة (logs)</h3>
        </div>
        <p className="text-sm text-muted-foreground">
          لم يتم ضبط معرّف جدول Google Sheets (VITE_GOOGLE_SHEET_ID) بعد في
          <code className="mx-1 px-1.5 py-0.5 bg-muted/40 rounded text-primary">apps/web/.env</code>
          — بعد ضبطه ستظهر هنا آخر سجلات البناء/الفحص/المزامنة من تبويب "logs".
        </p>
      </div>
    );
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      className="bg-card/80 backdrop-blur border border-border/50 p-6 rounded-2xl"
    >
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-3">
          <ScrollText className="text-primary" size={20} />
          <h3 className="text-lg font-bold text-card-foreground">سجل المزامنة (logs)</h3>
        </div>
        <button
          onClick={() => load(true)}
          disabled={isRefreshing}
          className="flex items-center gap-2 text-xs px-3 py-1.5 bg-secondary/50 hover:bg-secondary rounded-lg transition-colors disabled:opacity-50"
        >
          <RefreshCw size={12} className={isRefreshing ? 'animate-spin' : ''} />
          تحديث
        </button>
      </div>

      {isLoading ? (
        <div className="flex items-center justify-center py-8 text-muted-foreground text-sm gap-2">
          <RefreshCw size={14} className="animate-spin" /> جارٍ التحميل...
        </div>
      ) : error ? (
        <p className="text-sm text-destructive">{error}</p>
      ) : logs.length === 0 ? (
        <p className="text-sm text-muted-foreground">لا توجد سجلات حتى الآن.</p>
      ) : (
        <ul className="space-y-2 max-h-80 overflow-y-auto hide-scrollbar">
          {logs.map((log, idx) => (
            <li key={idx} className="flex items-start gap-2 text-xs border-b border-border/30 pb-2 last:border-0">
              {statusIcon(log.status)}
              <div className="min-w-0 flex-1">
                <div className="flex items-center gap-2 flex-wrap">
                  <span className="font-bold text-card-foreground">{log.operation}</span>
                  <span className="text-muted-foreground">{log.status}</span>
                  <span className="text-muted-foreground/70">{log.timestamp}</span>
                </div>
                {log.details && <p className="text-muted-foreground mt-0.5 break-words">{log.details}</p>}
                {log.error_message && <p className="text-destructive mt-0.5 break-words">{log.error_message}</p>}
              </div>
            </li>
          ))}
        </ul>
      )}
    </motion.div>
  );
};

export default SyncLogsPanel;
