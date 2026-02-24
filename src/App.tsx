/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { 
  Download, 
  Home, 
  History, 
  Moon, 
  Sun, 
  X, 
  Loader2,
  Play,
  ClipboardPaste,
  CheckCircle2,
  Zap
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

interface TikTokData {
  title: string;
  cover: string;
  video_url: string;
  hd_video_url: string;
  music_url: string;
  author: {
    nickname: string;
    avatar: string;
  };
  stats: {
    play_count: number;
    digg_count: number;
    comment_count: number;
    share_count: number;
  };
}

interface DownloadHistoryItem extends TikTokData {
  id: string;
  timestamp: number;
}

export default function App() {
  const [url, setUrl] = useState('');
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<TikTokData | null>(null);
  const [error, setError] = useState('');
  const [darkMode, setDarkMode] = useState(false);
  const [activeTab, setActiveTab] = useState<'home' | 'downloads'>('home');
  const [history, setHistory] = useState<DownloadHistoryItem[]>([]);
  const [pasted, setPasted] = useState(false);

  useEffect(() => {
    const savedHistory = localStorage.getItem('tiktok_history');
    if (savedHistory) {
      setHistory(JSON.parse(savedHistory));
    }
    
    if (window.matchMedia('(prefers-color-scheme: dark)').matches) {
      setDarkMode(true);
    }
  }, []);

  useEffect(() => {
    localStorage.setItem('tiktok_history', JSON.stringify(history));
  }, [history]);

  const handleFetch = async () => {
    if (!url) return;
    setLoading(true);
    setError('');
    setResult(null);

    try {
      const response = await fetch('/api/fetch-tiktok', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ url }),
      });

      const data = await response.json();

      if (response.ok) {
        setResult(data);
        // Add to history
        const newItem: DownloadHistoryItem = {
          ...data,
          id: Math.random().toString(36).substr(2, 9),
          timestamp: Date.now(),
        };
        setHistory(prev => [newItem, ...prev.slice(0, 19)]); // Keep last 20
      } else {
        setError(data.error || 'Something went wrong');
      }
    } catch (err) {
      setError('Failed to connect to server');
    } finally {
      setLoading(false);
    }
  };

  const handlePaste = async () => {
    try {
      const text = await navigator.clipboard.readText();
      setUrl(text);
      setPasted(true);
      setTimeout(() => setPasted(false), 2000);
    } catch (err) {
      console.error('Failed to read clipboard');
    }
  };

  const downloadFile = (fileUrl: string, filename: string) => {
    const link = document.createElement('a');
    link.href = fileUrl;
    link.download = filename;
    link.target = '_blank';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const clearHistory = () => {
    setHistory([]);
  };

  return (
    <div className={`min-h-screen transition-colors duration-300 ${darkMode ? 'bg-zinc-950 text-white' : 'bg-white text-zinc-900'}`}>
      <main className="max-w-md mx-auto px-6 pt-8 pb-32">
        <div className="flex justify-between items-center mb-8">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 bg-blue-600 rounded-lg flex items-center justify-center">
              <Download size={18} className="text-white" />
            </div>
            <span className="font-bold text-xl tracking-tight">TikSaver</span>
          </div>
          <button 
            onClick={() => setDarkMode(!darkMode)}
            className={`p-2 rounded-full transition-colors ${darkMode ? 'bg-zinc-900 text-yellow-400' : 'bg-zinc-100 text-zinc-600'}`}
          >
            {darkMode ? <Sun size={20} /> : <Moon size={20} />}
          </button>
        </div>

        <AnimatePresence mode="wait">
          {activeTab === 'home' ? (
            <motion.div 
              key="home"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              className="space-y-8"
            >
              <div className="text-center space-y-2">
                <h1 className="text-3xl font-extrabold tracking-tight">
                  TikTok HD Downloader
                </h1>
                <p className={`text-sm ${darkMode ? 'text-zinc-500' : 'text-zinc-400'}`}>
                  Download videos in 4K/HD without watermark
                </p>
              </div>

              <div className="space-y-4">
                <div className="relative">
                  <input
                    type="text"
                    placeholder="Paste the TikTok link here..."
                    value={url}
                    onChange={(e) => setUrl(e.target.value)}
                    className={`w-full pl-6 pr-24 py-5 rounded-3xl text-lg outline-none transition-all border-2 ${
                      darkMode 
                        ? 'bg-zinc-900 border-zinc-800 focus:border-blue-500' 
                        : 'bg-zinc-100 border-transparent focus:border-blue-500'
                    }`}
                  />
                  <div className="absolute right-3 top-1/2 -translate-y-1/2 flex items-center gap-1">
                    {url ? (
                      <button 
                        onClick={() => setUrl('')}
                        className="p-2 rounded-full hover:bg-zinc-200 dark:hover:bg-zinc-700 transition-colors"
                      >
                        <X size={20} />
                      </button>
                    ) : (
                      <button 
                        onClick={handlePaste}
                        className={`flex items-center gap-1 px-3 py-2 rounded-2xl text-sm font-bold transition-all ${
                          pasted 
                            ? 'bg-emerald-500 text-white' 
                            : 'bg-blue-600/10 text-blue-600 hover:bg-blue-600/20'
                        }`}
                      >
                        {pasted ? <CheckCircle2 size={16} /> : <ClipboardPaste size={16} />}
                        {pasted ? 'Pasted' : 'Paste'}
                      </button>
                    )}
                  </div>
                </div>

                <button
                  onClick={handleFetch}
                  disabled={loading || !url}
                  className={`w-full py-5 rounded-3xl text-lg font-bold flex items-center justify-center gap-2 transition-all active:scale-[0.98] ${
                    loading || !url
                      ? 'bg-zinc-300 text-zinc-500 cursor-not-allowed'
                      : 'bg-blue-600 text-white hover:bg-blue-700 shadow-xl shadow-blue-600/20'
                  }`}
                >
                  {loading ? (
                    <Loader2 className="animate-spin" size={24} />
                  ) : (
                    <>
                      <Zap size={20} className="fill-white" />
                      Get Video
                    </>
                  )}
                </button>
              </div>

              {error && (
                <motion.div 
                  initial={{ opacity: 0, y: -10 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="bg-red-500/10 border border-red-500/20 p-4 rounded-2xl text-red-500 text-center text-sm font-medium"
                >
                  {error}
                </motion.div>
              )}

              {result && (
                <motion.div
                  initial={{ opacity: 0, scale: 0.95 }}
                  animate={{ opacity: 1, scale: 1 }}
                  className={`rounded-[2.5rem] overflow-hidden border ${darkMode ? 'bg-zinc-900 border-zinc-800' : 'bg-white border-zinc-100 shadow-2xl'}`}
                >
                  <div className="relative aspect-[9/16] max-h-96 w-full">
                    <img 
                      src={result.cover} 
                      alt="Thumbnail" 
                      className="w-full h-full object-cover"
                      referrerPolicy="no-referrer"
                    />
                    <div className="absolute top-4 right-4">
                      <div className="bg-blue-600 text-white text-[10px] font-black px-3 py-1 rounded-full shadow-lg flex items-center gap-1">
                        <Zap size={10} className="fill-white" />
                        ULTRA HD 4K
                      </div>
                    </div>
                    <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent flex flex-col justify-end p-6">
                      <div className="flex items-center gap-3 mb-3">
                        <img 
                          src={result.author.avatar} 
                          alt={result.author.nickname} 
                          className="w-12 h-12 rounded-full border-2 border-white shadow-lg"
                          referrerPolicy="no-referrer"
                        />
                        <div>
                          <p className="text-white font-bold">@{result.author.nickname}</p>
                          <p className="text-white/60 text-xs">TikTok Creator</p>
                        </div>
                      </div>
                      <p className="text-white/90 text-sm line-clamp-2 font-medium leading-relaxed">{result.title}</p>
                    </div>
                  </div>

                  <div className="p-6 space-y-3">
                    <button
                      onClick={() => downloadFile(result.hd_video_url || result.video_url, `tiktok_hd_${Date.now()}.mp4`)}
                      className="w-full py-4 bg-emerald-600 hover:bg-emerald-700 text-white rounded-2xl font-bold flex items-center justify-center gap-2 transition-all shadow-lg shadow-emerald-600/20 active:scale-[0.98]"
                    >
                      <Download size={20} />
                      Download HD (No Watermark)
                    </button>
                    <button
                      onClick={() => downloadFile(result.video_url, `tiktok_${Date.now()}.mp4`)}
                      className="w-full py-4 bg-zinc-800 hover:bg-zinc-700 text-white rounded-2xl font-bold flex items-center justify-center gap-2 transition-all active:scale-[0.98]"
                    >
                      <Download size={20} />
                      Normal Quality
                    </button>
                    <button
                      onClick={() => downloadFile(result.music_url, `tiktok_audio_${Date.now()}.mp3`)}
                      className="w-full py-4 border-2 border-zinc-200 dark:border-zinc-800 hover:bg-zinc-50 dark:hover:bg-zinc-800 rounded-2xl font-bold flex items-center justify-center gap-2 transition-all active:scale-[0.98]"
                    >
                      <Play size={20} />
                      Download MP3 Audio
                    </button>
                  </div>
                </motion.div>
              )}

              {!result && !loading && (
                <div className={`p-6 rounded-3xl border-2 border-dashed ${darkMode ? 'border-zinc-800 bg-zinc-900/50' : 'border-zinc-100 bg-zinc-50/50'}`}>
                  <h3 className="font-bold mb-2 flex items-center gap-2">
                    <CheckCircle2 size={18} className="text-blue-600" />
                    Features
                  </h3>
                  <ul className="text-sm space-y-2 text-zinc-500">
                    <li className="flex items-center gap-2">• No Watermark</li>
                    <li className="flex items-center gap-2">• HD & 4K Quality Support</li>
                    <li className="flex items-center gap-2">• Fast Download Speed</li>
                    <li className="flex items-center gap-2">• MP3 Audio Extraction</li>
                  </ul>
                </div>
              )}
            </motion.div>
          ) : (
            <motion.div 
              key="downloads"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              className="space-y-6"
            >
              <div className="flex items-center justify-between">
                <h1 className="text-2xl font-bold">History</h1>
                {history.length > 0 && (
                  <button 
                    onClick={clearHistory}
                    className="text-sm text-zinc-500 hover:text-red-500 font-medium transition-colors"
                  >
                    Clear All
                  </button>
                )}
              </div>

              {history.length === 0 ? (
                <div className="flex flex-col items-center justify-center py-20 text-zinc-400">
                  <div className="w-20 h-20 bg-zinc-100 dark:bg-zinc-900 rounded-full flex items-center justify-center mb-4">
                    <History size={32} className="opacity-20" />
                  </div>
                  <p className="font-medium">No history found</p>
                </div>
              ) : (
                <div className="grid gap-4">
                  {history.map((item) => (
                    <div 
                      key={item.id}
                      className={`flex gap-4 p-4 rounded-3xl border transition-all hover:scale-[1.02] ${darkMode ? 'bg-zinc-900 border-zinc-800' : 'bg-white border-zinc-100 shadow-sm'}`}
                    >
                      <div className="w-20 h-24 rounded-2xl overflow-hidden flex-shrink-0 relative shadow-md">
                        <img 
                          src={item.cover} 
                          alt="" 
                          className="w-full h-full object-cover"
                          referrerPolicy="no-referrer"
                        />
                        <div className="absolute inset-0 flex items-center justify-center bg-black/20">
                          <Play size={16} className="text-white fill-white" />
                        </div>
                      </div>
                      <div className="flex flex-col justify-between py-1 flex-grow overflow-hidden">
                        <div>
                          <p className="font-bold text-sm truncate">@{item.author.nickname}</p>
                          <p className={`text-xs line-clamp-2 mt-1 ${darkMode ? 'text-zinc-500' : 'text-zinc-400'}`}>{item.title}</p>
                        </div>
                        <div className="flex gap-2">
                          <button 
                            onClick={() => downloadFile(item.hd_video_url || item.video_url, `tiktok_hd_${item.timestamp}.mp4`)}
                            className="text-[10px] font-black uppercase tracking-wider bg-blue-600 text-white px-3 py-1.5 rounded-xl shadow-lg shadow-blue-600/20"
                          >
                            HD
                          </button>
                          <button 
                            onClick={() => downloadFile(item.music_url, `tiktok_audio_${item.timestamp}.mp3`)}
                            className={`text-[10px] font-black uppercase tracking-wider px-3 py-1.5 rounded-xl ${darkMode ? 'bg-zinc-800 text-zinc-300' : 'bg-zinc-100 text-zinc-600'}`}
                          >
                            MP3
                          </button>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </motion.div>
          )}
        </AnimatePresence>
      </main>

      {/* Bottom Navigation */}
      <nav className={`fixed bottom-0 left-0 right-0 border-t px-12 py-6 flex justify-around items-center backdrop-blur-2xl ${darkMode ? 'bg-zinc-950/90 border-zinc-800' : 'bg-white/90 border-zinc-100'}`}>
        <button 
          onClick={() => setActiveTab('home')}
          className={`flex flex-col items-center gap-1.5 transition-all ${activeTab === 'home' ? 'text-blue-600 scale-110' : 'text-zinc-400 hover:text-zinc-600'}`}
        >
          <Home size={24} className={activeTab === 'home' ? 'fill-blue-600/10' : ''} />
          <span className="text-[10px] font-black uppercase tracking-[0.2em]">Home</span>
        </button>
        <button 
          onClick={() => setActiveTab('downloads')}
          className={`flex flex-col items-center gap-1.5 transition-all ${activeTab === 'downloads' ? 'text-blue-600 scale-110' : 'text-zinc-400 hover:text-zinc-600'}`}
        >
          <History size={24} className={activeTab === 'downloads' ? 'fill-blue-600/10' : ''} />
          <span className="text-[10px] font-black uppercase tracking-[0.2em]">History</span>
        </button>
      </nav>
    </div>
  );
}
