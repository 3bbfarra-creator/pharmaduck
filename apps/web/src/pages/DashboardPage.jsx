import React, { useState, useEffect, useCallback, useRef } from 'react';
import { Helmet } from 'react-helmet';
import { m as motion, AnimatePresence } from 'framer-motion';   // m = motion without its features; LazyMotion in App.jsx loads them after the page shows
import { Link, useNavigate } from 'react-router-dom';
import { 
  LayoutDashboard, ChevronRight, RefreshCw, FileText, 
  BookOpen, Calendar, Trash2, AlertCircle, Loader2
} from 'lucide-react';
import { toast } from 'sonner';

import { jsonApiService } from '@/services/jsonApiService';
import { useLocalStats } from '@/hooks/useLocalStats';
import { useLanguage } from '@/hooks/useLanguage';
import { useChickState } from '@/hooks/useChickState';
import RecentFilesCard from '@/components/RecentFilesCard';
import StatsCard from '@/components/StatsCard';
import FilePreviewModal from '@/components/FilePreviewModal';
import AnimatedChick from '@/components/AnimatedChick';
import { FavoritesList } from '@/components/FileCard';
import { Star } from 'lucide-react';
import TutorialButton from '@/components/TutorialButton';
import { downloadFile } from '@/utils/fileActions';
import { inventoryService } from '@/services/inventoryService';
import EditableText from '@/components/EditableText';
import SyncLogsPanel from '@/components/SyncLogsPanel';
import { classifyAndSortFiles } from '@/services/fileClassificationService';
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";

const DashboardPage = () => {
  const navigate = useNavigate();
  const { t } = useLanguage();
  const [showChick, setShowChick, trackAction] = useChickState();
  const [isLoading, setIsLoading] = useState(false);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [error, setError] = useState(null);
  const [previewFile, setPreviewFile] = useState(null);
  const [lastUpdate, setLastUpdate] = useState(null);
  const [tutorialBackClicks, setTutorialBackClicks] = useState(0);

  const lightRef = useRef(null);

  const { 
    stats, 
    getStats, 
    removeFile, 
    clearHistory, 
    trackFileView, 
    browsingStats,
    foldersOpened,
    fetchGlobalStats
  } = useLocalStats();

  const pageTitle = t('dashboard.title') || 'Dashboard';

  const tutorialCards = [
    {
      gif: 'https://horizons-cdn.hostinger.com/3fdb4dc5-213f-41ab-aa79-16e2a087466c/1cff5e93aadbc69f3008aa676a87266e.gif',
      text: t('tutorial.dashboard.card1')
    }
  ];

  useEffect(() => {
    getStats();
    fetchApiData();
    fetchGlobalStats();
  }, [getStats, fetchGlobalStats]);

  useEffect(() => {
    let ticking = false;
    const handleLightScroll = () => {
      if (!ticking) {
        window.requestAnimationFrame(() => {
          if (lightRef.current) {
            const scrollY = window.scrollY;
            const yOffset = scrollY * 0.4;
            lightRef.current.style.transform = `translate3d(0, ${yOffset}px, 0)`;
          }
          ticking = false;
        });
        ticking = true;
      }
    };
    
    window.addEventListener('scroll', handleLightScroll, { passive: true });
    handleLightScroll();
    
    return () => window.removeEventListener('scroll', handleLightScroll);
  }, []);

  const handleTutorialBackClick = useCallback(() => {
    setTutorialBackClicks(prev => {
      const newCount = prev + 1;
      inventoryService.trackAction('tutorial_back_clicks', 1);
      return newCount;
    });
  }, []);

  useEffect(() => {
    window.addEventListener('tutorialBackClicked', handleTutorialBackClick);
    return () => window.removeEventListener('tutorialBackClicked', handleTutorialBackClick);
  }, [handleTutorialBackClick]);

  const fetchApiData = async (force = false) => {
    if (force) {
      setIsRefreshing(true);
      if (trackAction) trackAction('refresh_clicks', 1);
    } else {
      setIsLoading(true);
    }
    setError(null);
    
    try {
      await jsonApiService.fetchAllData(force);
      setLastUpdate(new Date().toLocaleTimeString('ar-EG', { hour: '2-digit', minute: '2-digit' }));
      if (force) {
        getStats(); 
        fetchGlobalStats();
        toast.success(t('common.refreshSuccess'));
      }
    } catch (err) {
      setError(t('common.error'));
      if (force) toast.error(t('common.refreshError'));
    } finally {
      setIsLoading(false);
      setIsRefreshing(false);
    }
  };

  const handleDelete = (fileId) => {
    removeFile(fileId);
    toast.success(t('dashboard.deletedSuccess'));
  };

  const handleClearAll = () => {
    if (window.confirm(t('dashboard.clearConfirm'))) {
      clearHistory();
      toast.success(t('dashboard.clearSuccess'));
    }
  };

  const handleView = (file) => {
    trackFileView(file);
    setPreviewFile(file);
  };

  const handleDownload = (file) => {
    trackFileView(file);
    downloadFile(file.downloadLink || file.webViewLink, file.name);
  };

  const handleNavigateToFile = (file) => {
    navigate('/', { state: { navigateToFile: file } });
  };

  const allRecentFiles = stats.viewing_history || [];
  const recentFiles = classifyAndSortFiles(
    allRecentFiles.filter(file => file && (file.name || file.fileName))
  ).slice(0, 8);

  return (
    <>
      <Helmet>
        <title>{pageTitle}</title>
      </Helmet>

      <div className="min-h-screen flex flex-col pt-20 pb-12 select-none relative">
        <div 
          ref={lightRef}
          className="fixed top-[-20vh] left-0 right-0 w-full h-[70vh] pointer-events-none z-0"
          style={{
            background: 'radial-gradient(ellipse 50% 50% at 50% 50%, hsl(var(--primary) / 0.08) 0%, transparent 100%)',
            willChange: 'transform'
          }}
        />

        <main className="flex-1 max-w-7xl mx-auto w-full px-4 sm:px-6 lg:px-8 py-6 sm:py-8 relative z-10">
          
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-8">
            <div>
              <div className="flex items-center gap-2 text-sm text-muted-foreground mb-2">
                <Link to="/" className="hover:text-primary transition-colors">
                  <EditableText contentKey="dashboard_breadcrumb_home" defaultText={t('common.home') || 'Home'} />
                </Link>
                <ChevronRight size={16} />
                <span className="text-primary font-medium">
                  <EditableText contentKey="dashboard_breadcrumb_current" defaultText={t('dashboard.heading') || 'Dashboard'} />
                </span>
              </div>
              <h1 className="text-2xl sm:text-3xl md:text-4xl font-bold text-card-foreground flex items-center gap-3">
                <LayoutDashboard className="text-primary" size={32} />
                <EditableText contentKey="dashboard_page_title" defaultText={t('dashboard.heading') || 'Dashboard'} />
              </h1>
            </div>
            
            <div className="flex items-center gap-3">
              {lastUpdate && (
                <span className="text-xs text-muted-foreground bg-muted/30 px-3 py-1.5 rounded-full">
                  <EditableText contentKey="dashboard_lastUpdate" defaultText={t('common.lastUpdate') || 'Last Update'} /> {lastUpdate}
                </span>
              )}
              <TutorialButton 
                tutorialCards={tutorialCards} 
                className="bg-card border border-border/50" 
                onBackClick={handleTutorialBackClick}
                onBack={handleTutorialBackClick}
                onPrev={handleTutorialBackClick}
              />
              <button 
                onClick={() => fetchApiData(true)}
                disabled={isRefreshing}
                className="flex items-center gap-2 px-4 py-2 bg-card border border-border/50 hover:border-primary/50 text-card-foreground rounded-xl transition-all disabled:opacity-50"
              >
                <RefreshCw size={16} className={isRefreshing ? 'animate-spin' : ''} />
                <EditableText contentKey="dashboard_refresh_btn" defaultText={t('dashboard.refreshData') || 'Refresh Data'} />
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-3 md:gap-6 mb-6 sm:mb-10">
            <div className="dashboard-stat-card bg-card/80 backdrop-blur border border-border/50 p-4 sm:p-6 rounded-2xl">
              <div className="flex items-center gap-4">
                <div className="p-3 bg-primary/10 text-primary rounded-xl">
                  <FileText size={24} />
                </div>
                <div>
                  <p className="text-sm text-muted-foreground font-medium">
                    <EditableText contentKey="dashboard_stat_viewed" defaultText={t('dashboard.viewedFiles') || 'Viewed Files'} />
                  </p>
                  <h3 className="text-xl sm:text-2xl font-bold text-card-foreground mt-1">{stats.total_files_viewed}</h3>
                </div>
              </div>
            </div>
            <div className="dashboard-stat-card bg-card/80 backdrop-blur border border-border/50 p-4 sm:p-6 rounded-2xl">
              <div className="flex items-center gap-4">
                <div className="p-3 bg-secondary/50 text-secondary-foreground rounded-xl">
                  <BookOpen size={24} />
                </div>
                <div className="min-w-0 flex-1">
                  <p className="text-sm text-muted-foreground font-medium">
                    <EditableText contentKey="dashboard_stat_section" defaultText={t('dashboard.mostViewedSection') || 'Most Viewed Section'} />
                  </p>
                  <TooltipProvider delayDuration={300}>
                    <Tooltip>
                      <TooltipTrigger asChild>
                        <h3 className="text-lg font-bold text-card-foreground mt-1 truncate max-w-[140px] cursor-default block">
                          {stats.most_viewed_section || t('common.general')}
                        </h3>
                      </TooltipTrigger>
                      <TooltipContent side="bottom" className="max-w-[300px] break-words">
                        <p>{stats.most_viewed_section || t('common.general')}</p>
                      </TooltipContent>
                    </Tooltip>
                  </TooltipProvider>
                </div>
              </div>
            </div>
            <div className="dashboard-stat-card bg-card/80 backdrop-blur border border-border/50 p-4 sm:p-6 rounded-2xl">
              <div className="flex items-center gap-4">
                <div className="p-3 bg-accent/50 text-accent-foreground rounded-xl">
                  <Calendar size={24} />
                </div>
                <div className="min-w-0 flex-1">
                  <p className="text-sm text-muted-foreground font-medium">
                    <EditableText contentKey="dashboard_stat_semester" defaultText={t('dashboard.mostActiveSemester') || 'Most Active Semester'} />
                  </p>
                  <TooltipProvider delayDuration={300}>
                    <Tooltip>
                      <TooltipTrigger asChild>
                        <h3 className="text-lg font-bold text-card-foreground mt-1 truncate max-w-[140px] cursor-default block">
                          {stats.most_active_class || t('common.general')}
                        </h3>
                      </TooltipTrigger>
                      <TooltipContent side="bottom" className="max-w-[300px] break-words">
                        <p>{stats.most_active_class || t('common.general')}</p>
                      </TooltipContent>
                    </Tooltip>
                  </TooltipProvider>
                </div>
              </div>
            </div>
          </div>

          <div className="mb-10">
            <h2 className="text-xl sm:text-2xl font-bold text-card-foreground mb-4 sm:mb-6 flex items-center gap-2">
              <Star size={22} className="text-primary fill-current" />{t('pd.fav.title')}
            </h2>
            <FavoritesList />
          </div>

          <div className="mb-6 flex items-center justify-between">
            <h2 className="text-xl sm:text-2xl font-bold text-card-foreground">
              <EditableText contentKey="dashboard_history_title" defaultText={t('dashboard.history') || 'History'} />
            </h2>
            {recentFiles.length > 0 && (
              <button 
                onClick={handleClearAll}
                className="flex items-center gap-2 text-sm text-destructive hover:text-destructive/80 transition-colors px-3 py-1.5 rounded-lg hover:bg-destructive/10"
              >
                <Trash2 size={16} />
                <EditableText contentKey="dashboard_clear_btn" defaultText={t('dashboard.clearHistory') || 'Clear History'} />
              </button>
            )}
          </div>

          {isLoading ? (
            <div className="flex flex-col items-center justify-center py-20">
              <Loader2 className="w-10 h-10 text-primary animate-spin mb-4" />
              <p className="text-muted-foreground">
                <EditableText contentKey="dashboard_loading_state" defaultText={t('common.loading') || 'Loading...'} />
              </p>
            </div>
          ) : error ? (
            <div className="flex flex-col items-center justify-center py-20 text-center bg-card border border-border/50 rounded-2xl">
              <AlertCircle className="w-12 h-12 text-destructive mb-4" />
              <p className="text-lg text-card-foreground mb-4">
                {error}
              </p>
              <button 
                onClick={() => fetchApiData(true)}
                className="px-6 py-2 bg-primary text-primary-foreground rounded-lg hover:bg-primary/90 transition-colors"
              >
                <EditableText contentKey="dashboard_retry_btn" defaultText={t('common.retry') || 'Retry'} />
              </button>
            </div>
          ) : recentFiles.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-24 text-center bg-card border border-border/50 rounded-2xl border-dashed">
              <div className="p-4 bg-muted/20 rounded-full mb-4">
                <FileText className="w-10 h-10 text-muted-foreground opacity-50" />
              </div>
              <h3 className="text-xl font-medium text-card-foreground mb-2">
                <EditableText contentKey="dashboard_empty_title" defaultText={t('dashboard.noHistory') || 'No History'} />
              </h3>
              <p className="text-muted-foreground max-w-md">
                <EditableText contentKey="dashboard_empty_desc" defaultText={t('dashboard.noHistoryDesc') || 'You have not viewed any files yet.'} />
              </p>
              <Link 
                to="/"
                className="mt-6 px-6 py-2.5 bg-primary text-primary-foreground rounded-xl hover:bg-primary/90 transition-colors font-medium inline-block"
              >
                <EditableText contentKey="dashboard_browse_btn" defaultText={t('dashboard.browseFiles') || 'Browse Files'} />
              </Link>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4 md:gap-6">
              <AnimatePresence>
                {recentFiles.map((file) => (
                  <RecentFilesCard 
                    key={file.fileId || file.id} 
                    file={file} 
                    onDelete={handleDelete}
                    onView={handleView}
                    onDownload={handleDownload}
                    onNavigate={handleNavigateToFile}
                  />
                ))}
              </AnimatePresence>
            </div>
          )}

          <div className="mt-8 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4 md:gap-6">
            <StatsCard browsingStats={browsingStats} foldersOpened={foldersOpened} />
          </div>

          <div className="mt-8">
            <SyncLogsPanel />
          </div>

        </main>
      </div>

      <FilePreviewModal 
        isOpen={!!previewFile}
        onClose={() => setPreviewFile(null)}
        webViewLink={previewFile?.webViewLink}
        fileName={previewFile?.name}
      />
      
      <AnimatedChick isVisible={showChick} />
    </>
  );
};

export default DashboardPage;