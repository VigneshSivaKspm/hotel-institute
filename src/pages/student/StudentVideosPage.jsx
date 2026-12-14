import { useState } from 'react';
import { CheckCircle2, MonitorPlay, Play } from 'lucide-react';
import { useErpStore } from '../../store/useErpStore';
import { useToast } from '../../context/ToastContext';
import { useDocumentTitle } from '../../hooks/useDocumentTitle';
import { PageHeader } from '../../components/PageHeader';
import { ModalDialog } from '../../components/ModalDialog';

export function StudentVideosPage() {
  useDocumentTitle('Video Lessons');
  const { core, setVideoLessonProgress } = useErpStore();
  const { showToast } = useToast();

  const videos = core?.videoLessons || [];
  const progressMap = core?.videoProgress || {};
  const [activeVideo, setActiveVideo] = useState(null);
  const [activeChapter, setActiveChapter] = useState(0);

  const markProgress = (vid, pct) => {
    setVideoLessonProgress(vid.id, pct);
    showToast(`Saved watch progress (${pct}%) for "${vid.title}"`, 'success');
  };

  return (
    <div className="space-y-5">
      <PageHeader
        title="Hospitality Demonstration Video Lessons"
        subtitle="Watch culinary, F&B silver service, PMS check-in, housekeeping, and night audit training walkthroughs."
        badge={`${videos.length} Lessons`}
      />

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {videos.map((v) => {
          const pct = progressMap[v.id] || 0;
          return (
            <div key={v.id} className="rounded-xl border border-slate-200 bg-white overflow-hidden shadow-2xs flex flex-col justify-between">
              <div>
                <div className="bg-navy-900 p-4 text-white flex items-center justify-between">
                  <span className="rounded bg-gold-500 px-2 py-0.5 text-[10px] font-bold text-navy-950">{v.category}</span>
                  <span className="font-mono text-[11px] text-blue-200">{v.duration}</span>
                </div>
                <div className="p-4 space-y-2">
                  <h2 className="text-sm font-bold text-navy-900 leading-snug">{v.title}</h2>
                  <p className="text-[11px] font-medium text-slate-500">{v.facultyName}</p>
                  <p className="text-xs text-slate-600 line-clamp-2">{v.description}</p>
                  <div className="pt-2">
                    <div className="flex items-center justify-between text-[10px] font-semibold text-slate-500 mb-1">
                      <span>Completion</span>
                      <span>{pct}%</span>
                    </div>
                    <div className="h-1.5 w-full rounded-full bg-slate-100 overflow-hidden">
                      <div className="h-full bg-emerald-600 rounded-full" style={{ width: `${pct}%` }} />
                    </div>
                  </div>
                </div>
              </div>
              <div className="border-t border-slate-100 px-4 py-2.5 bg-slate-50 flex items-center justify-between">
                <button
                  type="button"
                  onClick={() => {
                    setActiveVideo(v);
                    setActiveChapter(0);
                  }}
                  className="inline-flex items-center gap-1.5 rounded-lg bg-navy-900 px-3 py-1.5 text-xs font-semibold text-white hover:bg-navy-800"
                >
                  <Play className="w-3.5 h-3.5" /> Watch Lesson
                </button>
                {pct === 100 && (
                  <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-emerald-700">
                    <CheckCircle2 className="w-3.5 h-3.5" /> Completed
                  </span>
                )}
              </div>
            </div>
          );
        })}
      </div>

      <ModalDialog
        open={Boolean(activeVideo)}
        onClose={() => setActiveVideo(null)}
        title={activeVideo?.title}
        subtitle={`${activeVideo?.category} • ${activeVideo?.facultyName} • Duration: ${activeVideo?.duration}`}
        size="xl"
      >
        {activeVideo && (
          <div className="space-y-4">
            {/* Interactive Demonstration Player Viewport */}
            <div className="rounded-xl bg-navy-950 text-white p-6 aspect-video flex flex-col justify-between border border-navy-800">
              <div className="flex items-center justify-between text-xs text-blue-200">
                <span className="flex items-center gap-1.5 font-semibold"><MonitorPlay className="w-4 h-4 text-gold-400" /> Interactive Lab Demonstration Player</span>
                <span className="font-mono">{activeVideo.duration}</span>
              </div>
              <div className="text-center space-y-2 max-w-lg mx-auto">
                <span className="inline-block rounded-full bg-gold-500/20 border border-gold-400/40 px-3 py-1 text-[11px] font-bold text-gold-400">
                  Chapter {activeChapter + 1}: {activeVideo.chapters[activeChapter]}
                </span>
                <h3 className="text-lg font-bold">{activeVideo.title}</h3>
                <p className="text-xs text-slate-300">{activeVideo.description}</p>
              </div>
              <div className="flex flex-wrap items-center justify-between gap-2 pt-4 border-t border-white/10">
                <div className="flex flex-wrap gap-1.5">
                  {activeVideo.chapters.map((ch, idx) => (
                    <button
                      key={ch}
                      type="button"
                      onClick={() => setActiveChapter(idx)}
                      className={`rounded-md px-2.5 py-1 text-[11px] font-semibold ${
                        activeChapter === idx ? 'bg-gold-500 text-navy-950' : 'bg-white/10 text-slate-200 hover:bg-white/20'
                      }`}
                    >
                      {idx + 1}. {ch}
                    </button>
                  ))}
                </div>
                <button
                  type="button"
                  onClick={() => markProgress(activeVideo, 100)}
                  className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-emerald-500"
                >
                  <CheckCircle2 className="w-3.5 h-3.5" /> Mark Lesson Completed
                </button>
              </div>
            </div>
          </div>
        )}
      </ModalDialog>
    </div>
  );
}
