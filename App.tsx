
import React, { useState, useEffect, useMemo, useRef } from 'react';
import { 
  Plus, 
  Search, 
  Grid, 
  ArrowRight, 
  ChevronLeft, 
  X, 
  Play, 
  Paperclip, 
  Trash2, 
  Download, 
  FileArchive, 
  Upload, 
  Check, 
  ClipboardCopy, 
  Activity, 
  Sparkles, 
  Globe, 
  Smartphone, 
  AlertCircle, 
  FileCode, 
  Layers, 
  Settings, 
  Shield, 
  Key, 
  Info, 
  Zap, 
  MessageSquare, 
  Users, 
  Wallet, 
  CloudUpload, 
  Image as ImageIcon, 
  Command, 
  ExternalLink, 
  FileUp, 
  Code as CodeIcon, 
  Monitor, 
  FileJson,
  Coins
} from 'lucide-react';
import JSZip from 'jszip';
import saveAs from 'file-saver';
import { Project, Message, ViewTab, TelegramUser, DashboardView, Template, ProjectAsset } from './types';
import { TEMPLATES } from './data/templates';
import Button from './components/Button';
import ProjectCard from './components/ProjectCard';
import TemplateCard from './components/TemplateCard';
import ChatInterface from './components/ChatInterface';
import PreviewFrame from './components/PreviewFrame';
import { RocketIcon } from './components/Icons';
import { generateStreamingAppContent } from './services/geminiService';
import * as telegram from './services/telegramService';

const STORAGE_KEY = 'edis_projects';
const ACTIVE_ID_KEY = 'edis_active_id';
const TG_TOKEN_KEY = 'edis_tg_bot_token';
const BALANCE_KEY = 'edis_balance';
const INITIAL_BALANCE = 1000000;
const COST_PER_GEN = 30000;
const COST_PER_DEPLOY = 50000;

const App: React.FC = () => {
  const [projects, setProjects] = useState<Project[]>([]);
  const [balance, setBalance] = useState<number>(() => {
    const saved = localStorage.getItem(BALANCE_KEY);
    return saved ? parseInt(saved, 10) : INITIAL_BALANCE;
  });
  const [tgUsers, setTgUsers] = useState<Record<number, TelegramUser>>({});
  const [activeProjectId, setActiveProjectId] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<ViewTab>('Chat');
  const [dashboardView, setDashboardView] = useState<DashboardView>('projects');
  const [searchTerm, setSearchTerm] = useState('');
  const [prompt, setPrompt] = useState('');
  const [isGenerating, setIsGenerating] = useState(false);
  const [isProcessingFile, setIsProcessingFile] = useState(false);
  const [tempTgToken, setTempTgToken] = useState(localStorage.getItem(TG_TOKEN_KEY) || '');
  const lastUpdateIdRef = useRef<number>(0);
  
  const fileInputRef = useRef<HTMLInputElement>(null);
  const heroFileInputRef = useRef<HTMLInputElement>(null);

  const activeProject = useMemo(() => 
    projects.find(p => p.id === activeProjectId) || null
  , [projects, activeProjectId]);

  useEffect(() => {
    const savedProjects = localStorage.getItem(STORAGE_KEY);
    const savedActiveId = localStorage.getItem(ACTIVE_ID_KEY);
    if (savedProjects) {
      try { setProjects(JSON.parse(savedProjects)); } catch (e) { console.error(e); }
    }
    if (savedActiveId) setActiveProjectId(savedActiveId);
  }, []);

  useEffect(() => { localStorage.setItem(STORAGE_KEY, JSON.stringify(projects)); }, [projects]);
  useEffect(() => { if (activeProjectId) localStorage.setItem(ACTIVE_ID_KEY, activeProjectId); }, [activeProjectId]);
  useEffect(() => { localStorage.setItem(BALANCE_KEY, balance.toString()); }, [balance]);

  const processFile = async (file: File | Blob, fileName: string): Promise<string> => {
    try {
      if (fileName.toLowerCase().endsWith('.zip')) {
        const zip = new JSZip();
        const content = await zip.loadAsync(file);
        let extractedData = `--- ZIP SOURCE: ${fileName} ---\n\n`;
        const files = Object.entries(content.files).filter(([name, f]) => !(f as any).dir);
        for (const [name, f] of files.slice(0, 5)) {
           if (name.endsWith('.html') || name.endsWith('.css') || name.endsWith('.js') || name.endsWith('.tsx')) {
             extractedData += `FILE: ${name}\n${await (f as any).async('text')}\n\n`;
           }
        }
        return extractedData || "No code found in ZIP.";
      } else return await (file as File).text();
    } catch (err) { return "Error reading file."; }
  };

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (balance < COST_PER_GEN) {
      alert("Insufficient credits to clone this site.");
      return;
    }

    setIsProcessingFile(true);
    try {
      const code = await processFile(file, file.name);
      const clonePrompt = `CLONE THIS SITE:\n\n${code}\n\nBuild this as a React + Tailwind app.`;
      await createProject(clonePrompt, undefined, 'website', [], `Clone: ${file.name.split('.')[0]}`);
      setActiveTab('Preview');
    } finally {
      setIsProcessingFile(false);
      if (e.target) e.target.value = '';
    }
  };

  const generateProjectZip = async (project: Project): Promise<Blob> => {
    const zip = new JSZip();
    const cleanCode = project.code.replace(/```(?:tsx|jsx|javascript|typescript)?\n([\s\S]*?)```/, '$1').trim();
    
    // Virtual file structure
    zip.file("src/App.tsx", cleanCode || "// No code generated yet");
    zip.file("public/index.html", `<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>${project.name}</title>
    <script src="https://cdn.tailwindcss.com"></script>
</head>
<body class="bg-black text-white">
    <div id="root"></div>
</body>
</html>`);
    
    zip.file("package.json", JSON.stringify({
      name: project.id,
      version: "1.0.0",
      dependencies: {
        "react": "^18.2.0",
        "react-dom": "^18.2.0",
        "lucide-react": "^0.300.0"
      }
    }, null, 2));

    zip.file("README.md", `# ${project.name}\n\nGenerated by Edis AI.\n\n## Prompt:\n${project.description}`);

    return await zip.generateAsync({ type: "blob" });
  };

  const handleExportZip = async (project: Project) => {
    const blob = await generateProjectZip(project);
    saveAs(blob, `${project.name.replace(/[^a-z0-9]/gi, '_')}.zip`);
  };

  const handleExportFile = (project: Project) => {
    const cleanCode = project.code.replace(/```(?:tsx|jsx|javascript|typescript)?\n([\s\S]*?)```/, '$1').trim();
    const blob = new Blob([cleanCode], { type: 'text/plain;charset=utf-8' });
    saveAs(blob, `App.tsx`);
  };

  const createProject = async (initialPrompt?: string, telegramChatId?: number, projectType: 'website' | 'webapp' = 'website', assets: ProjectAsset[] = [], customName?: string) => {
    if (initialPrompt && balance < COST_PER_GEN) {
      alert("Insufficient credits to generate a new project.");
      return;
    }

    const newId = Math.random().toString(36).substr(2, 9);
    const newProject: Project = {
      id: newId,
      name: customName || (initialPrompt ? (initialPrompt.length > 30 ? initialPrompt.slice(0, 30) + '...' : initialPrompt) : 'New Project'),
      description: initialPrompt || '',
      createdAt: Date.now(),
      updatedAt: Date.now(),
      messages: [],
      code: '',
      framework: 'React',
      status: 'idle',
      telegramChatId,
      projectType
    };
    setProjects(prev => [newProject, ...prev]);
    setActiveProjectId(newId);
    setDashboardView('projects');
    if (initialPrompt) await handleSendMessage(initialPrompt, newId);
  };

  const handleSendMessage = async (content: string, targetId?: string) => {
    const id = targetId || activeProjectId;
    if (!id) return;

    if (balance < COST_PER_GEN) {
      alert("Insufficient credits for generation.");
      return;
    }

    // Deduct balance
    setBalance(prev => prev - COST_PER_GEN);

    const userMessage: Message = { id: Date.now().toString(), role: 'user', content, timestamp: Date.now() };
    setProjects(prev => prev.map(p => p.id === id ? { ...p, messages: [...p.messages, userMessage], status: 'generating' } : p));
    setIsGenerating(true);
    try {
      let fullResponse = '';
      const assistantMessageId = (Date.now() + 1).toString();
      const currentProject = projects.find(p => p.id === id) || projects[0];
      const history = (currentProject?.messages || []).map(m => ({ role: m.role === 'assistant' ? 'model' : m.role, parts: [{ text: m.content }] }));

      await generateStreamingAppContent(content, history, (chunk) => {
        fullResponse += chunk;
        setProjects(latest => latest.map(p => {
          if (p.id === id) {
            const assistantMsgIdx = p.messages.findIndex(m => m.id === assistantMessageId);
            const assistantMessage: Message = { id: assistantMessageId, role: 'assistant', content: fullResponse, timestamp: Date.now() };
            let updatedMessages = [...p.messages];
            if (assistantMsgIdx >= 0) updatedMessages[assistantMsgIdx] = assistantMessage;
            else updatedMessages.push(assistantMessage);
            return { ...p, messages: updatedMessages, code: fullResponse };
          }
          return p;
        }));
      });
      setProjects(latest => latest.map(p => p.id === id ? { ...p, status: 'completed' } : p));
    } catch (error) { console.error(error); }
    finally { setIsGenerating(false); }
  };

  const updateProjectCode = (newCode: string) => {
    if (!activeProjectId) return;
    setProjects(prev => prev.map(p => p.id === activeProjectId ? { ...p, code: newCode, updatedAt: Date.now() } : p));
  };

  // Telegram Integration Polling
  useEffect(() => {
    if (!telegram.hasValidToken()) return;
    let isMounted = true;
    const poll = async () => {
      if (!isMounted) return;
      try {
        const updates = await telegram.getUpdates(lastUpdateIdRef.current);
        for (const update of updates) {
          if (update.update_id > lastUpdateIdRef.current) {
            lastUpdateIdRef.current = update.update_id;
            const chatId = update.message?.chat.id || update.callback_query?.message?.chat.id;
            if (!chatId) continue;

            if (update.callback_query) {
              const data = update.callback_query.data;
              await telegram.answerCallbackQuery(update.callback_query.id);
              
              if (data === 'my_projects') {
                const userProjects = projects.filter(p => p.telegramChatId === chatId).slice(0, 5);
                if (userProjects.length === 0) await telegram.sendMessage(chatId, "📭 You don't have any projects yet.");
                else {
                  let list = "📂 *Your Recent Projects:*\n\n";
                  const inline_keyboard = userProjects.map(p => [
                    { text: `👁 ${p.name.slice(0, 15)}...`, url: `${window.location.origin}${window.location.pathname}?p=${p.id}` },
                    { text: `📤 Export ZIP`, callback_data: `export_zip_${p.id}` }
                  ]);
                  await telegram.sendMessage(chatId, list, { inline_keyboard });
                }
              } else if (data === 'check_balance') {
                await telegram.sendMessage(chatId, `💰 *Your Balance:* ${balance.toLocaleString()} Credits`);
              } else if (data.startsWith('export_zip_')) {
                const pId = data.replace('export_zip_', '');
                const project = projects.find(p => p.id === pId);
                if (project) {
                  await telegram.sendMessage(chatId, "🛠 *Generating ZIP archive...*");
                  const zipBlob = await generateProjectZip(project);
                  await telegram.sendDocument(chatId, zipBlob, `${project.name}.zip`, `📦 Here is your export for *${project.name}*`);
                } else {
                  await telegram.sendMessage(chatId, "❌ Project not found.");
                }
              }
              continue;
            }

            if (update.message?.text?.startsWith('/start')) {
              await telegram.sendMessage(chatId, "🚀 *Welcome to Edis AI Bot!*", {
                inline_keyboard: [
                  [{ text: "📂 My Projects", callback_data: "my_projects" }],
                  [{ text: "💰 Balance", callback_data: "check_balance" }]
                ]
              });
            }
          }
        }
      } catch (e) { console.error(e); }
      if (isMounted) setTimeout(poll, 2000);
    };
    poll();
    return () => { isMounted = false; };
  }, [projects, balance]);

  const filteredProjects = projects.filter(p => p.name.toLowerCase().includes(searchTerm.toLowerCase()));

  if (activeProject) {
    return (
      <div className="flex flex-col h-screen bg-[#050505]">
        <header className="flex items-center justify-between px-6 py-3 border-b border-neutral-800 bg-[#0a0a0a] z-20">
          <div className="flex items-center space-x-4">
            <button onClick={() => setActiveProjectId(null)} className="p-2 hover:bg-neutral-800 rounded-xl text-neutral-400 transition-all"><ChevronLeft size={20} /></button>
            <div className="flex flex-col">
              <h1 className="text-sm font-bold text-white max-w-[240px] truncate font-outfit">{activeProject.name}</h1>
              <span className="text-[10px] text-neutral-500 font-mono flex items-center">
                 <div className="w-1.5 h-1.5 rounded-full bg-blue-500 mr-1.5 animate-pulse" />
                 Active Generator Session
              </span>
            </div>
          </div>
          <div className="flex items-center bg-neutral-900 border border-neutral-800 rounded-xl p-1 shadow-inner">
            {[
              { id: 'Chat', icon: MessageSquare },
              { id: 'Preview', icon: Monitor },
              { id: 'Code', icon: CodeIcon },
              { id: 'Integrations', icon: Settings }
            ].map((tab) => (
              <button 
                key={tab.id} 
                onClick={() => setActiveTab(tab.id as any)} 
                className={`flex items-center space-x-2 px-4 py-1.5 rounded-lg text-xs font-bold transition-all ${activeTab === tab.id ? 'bg-neutral-800 text-white shadow-lg' : 'text-neutral-500 hover:text-white'}`}
              >
                <tab.icon size={14} />
                <span>{tab.id}</span>
              </button>
            ))}
          </div>
          <div className="flex items-center space-x-4">
            <div className="hidden lg:flex items-center space-x-2 bg-blue-500/10 border border-blue-500/20 px-3 py-1.5 rounded-xl">
               <Coins size={14} className="text-blue-400" />
               <span className="text-xs font-bold text-blue-200">{balance.toLocaleString()}</span>
            </div>
            <input type="file" ref={fileInputRef} className="hidden" onChange={handleFileUpload} accept=".html,.zip" />
            <Button variant="outline" size="sm" onClick={() => fileInputRef.current?.click()}>
              <FileUp size={14} className="mr-2 text-blue-400" /> Import
            </Button>
            <div className="h-8 w-[1px] bg-neutral-800" />
            <Button variant="primary" size="sm" onClick={() => handleExportZip(activeProject)}>
               <FileArchive size={14} className="mr-2" /> Export ZIP
            </Button>
          </div>
        </header>
        
        <main className="flex-1 flex overflow-hidden">
          <div className={`${activeTab === 'Chat' ? 'flex w-full md:w-[480px]' : activeTab === 'Code' ? 'hidden lg:flex w-[400px]' : 'hidden'} flex-col border-r border-neutral-800 animate-in slide-in-from-left duration-300`}>
            <div className="px-6 py-2 border-b border-neutral-800 flex justify-between items-center bg-[#0d0d0d]">
              <span className="text-[10px] font-bold text-neutral-500 uppercase tracking-widest">Chat Context</span>
              <span className="text-[9px] font-bold text-blue-400 bg-blue-400/10 px-2 py-0.5 rounded">⚡ {COST_PER_GEN.toLocaleString()} / message</span>
            </div>
            <ChatInterface messages={activeProject.messages} onSendMessage={(content) => handleSendMessage(content)} isGenerating={isGenerating} />
          </div>

          <div className="flex-1 p-6 overflow-hidden bg-[#030303] relative">
             {isGenerating && activeTab !== 'Chat' && (
                <div className="absolute top-10 left-10 z-10 px-4 py-2 bg-blue-600 text-white rounded-full flex items-center space-x-3 shadow-2xl animate-bounce">
                  <Activity size={14} className="animate-pulse" />
                  <span className="text-[10px] font-bold uppercase tracking-[0.2em]">Edis is thinking...</span>
                </div>
             )}

             {activeTab === 'Preview' || activeTab === 'Chat' ? (
               <PreviewFrame code={activeProject.code} />
             ) : activeTab === 'Code' ? (
               <div className="w-full h-full flex flex-col md:flex-row gap-6 animate-in zoom-in-95 duration-500">
                  <div className="flex-1 bg-[#0a0a0a] border border-neutral-800 rounded-2xl overflow-hidden flex flex-col shadow-2xl">
                    <div className="flex items-center justify-between px-5 py-3 bg-neutral-900/50 border-b border-neutral-800">
                      <span className="text-[10px] font-bold text-neutral-400 uppercase tracking-widest">Live Editor</span>
                      <div className="flex items-center space-x-2">
                         <button onClick={() => handleExportFile(activeProject)} className="flex items-center space-x-1.5 px-2 py-1 hover:bg-neutral-800 rounded transition-colors text-[9px] font-bold text-neutral-400 uppercase">
                            <FileCode size={12} />
                            <span>Download App.tsx</span>
                         </button>
                         <button onClick={() => handleExportZip(activeProject)} className="flex items-center space-x-1.5 px-2 py-1 hover:bg-neutral-800 rounded transition-colors text-[9px] font-bold text-blue-400 uppercase">
                            <FileArchive size={12} />
                            <span>Download Full ZIP</span>
                         </button>
                      </div>
                    </div>
                    <textarea 
                      value={activeProject.code}
                      onChange={(e) => updateProjectCode(e.target.value)}
                      spellCheck={false}
                      className="flex-1 w-full bg-transparent p-6 text-sm font-mono text-blue-50/70 resize-none focus:outline-none leading-relaxed custom-scrollbar selection:bg-blue-500/30"
                      placeholder="Generator output will appear here..."
                    />
                  </div>
                  <div className="flex-1 h-full hidden md:block">
                    <PreviewFrame code={activeProject.code} />
                  </div>
               </div>
             ) : (
               <div className="max-w-4xl mx-auto py-20 space-y-12">
                 <div className="text-center space-y-2">
                   <h2 className="text-3xl font-bold font-outfit">Project Management</h2>
                   <p className="text-neutral-500 text-sm">Configure your application endpoints and export your data.</p>
                 </div>
                 <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                    <div onClick={() => handleExportZip(activeProject)} className="p-8 bg-neutral-900 border border-neutral-800 rounded-3xl hover:border-blue-500/50 transition-all cursor-pointer group">
                       <FileArchive size={32} className="text-blue-500 mb-4 group-hover:scale-110 transition-transform" />
                       <h4 className="font-bold mb-1">Full Export</h4>
                       <p className="text-[10px] text-neutral-500">Download project as a production-ready ZIP file.</p>
                    </div>
                    <div onClick={() => handleExportFile(activeProject)} className="p-8 bg-neutral-900 border border-neutral-800 rounded-3xl hover:border-indigo-500/50 transition-all cursor-pointer group">
                       <FileCode size={32} className="text-indigo-500 mb-4 group-hover:scale-110 transition-transform" />
                       <h4 className="font-bold mb-1">Source Only</h4>
                       <p className="text-[10px] text-neutral-500">Download the generated App.tsx component.</p>
                    </div>
                    <div className="p-8 bg-neutral-900 border border-neutral-800 rounded-3xl hover:border-green-500/50 transition-all cursor-pointer group opacity-50 cursor-not-allowed">
                       <CloudUpload size={32} className="text-green-500 mb-4" />
                       <h4 className="font-bold mb-1">Cloud Sync</h4>
                       <p className="text-[10px] text-neutral-500">Direct deployment to cloud providers (Coming Soon).</p>
                    </div>
                 </div>
               </div>
             )}
          </div>
        </main>
      </div>
    );
  }

  return (
    <div className="min-h-screen relative flex flex-col">
      {isProcessingFile && (
        <div className="fixed inset-0 bg-black/80 backdrop-blur-md z-[100] flex flex-col items-center justify-center space-y-6">
          <div className="w-20 h-20 border-4 border-blue-500/20 border-t-blue-500 rounded-full animate-spin shadow-[0_0_50px_rgba(59,130,246,0.3)]"></div>
          <h3 className="text-xl font-bold text-white font-outfit tracking-widest">ANALYZING CODEBASE...</h3>
        </div>
      )}

      <header className="flex items-center justify-between px-8 py-8 max-w-7xl mx-auto w-full animate-in fade-in duration-1000">
        <div className="flex items-center space-x-3">
          <div className="w-10 h-10 bg-white text-black rounded-xl flex items-center justify-center shadow-[0_0_20px_rgba(255,255,255,0.4)]">
            <RocketIcon className="w-6 h-6" />
          </div>
          <span className="text-3xl font-bold text-white font-outfit tracking-tighter">edis</span>
          <span className="text-[9px] font-bold text-neutral-600 bg-neutral-900 px-2 py-0.5 rounded border border-neutral-800 uppercase tracking-[0.3em] ml-2">Engine v2.5</span>
        </div>
        <div className="flex items-center bg-neutral-900/50 backdrop-blur-xl rounded-2xl p-1 border border-neutral-800 shadow-2xl">
           {[
             { id: 'projects', label: 'Dashboard', icon: Grid },
             { id: 'templates', label: 'Library', icon: Layers },
             { id: 'integrations', label: 'APIs', icon: Zap }
           ].map((view) => (
             <button key={view.id} onClick={() => setDashboardView(view.id as DashboardView)} className={`flex items-center space-x-2 px-6 py-2.5 rounded-xl text-xs font-bold transition-all ${dashboardView === view.id ? 'bg-white text-black shadow-[0_0_15px_rgba(255,255,255,0.2)]' : 'text-neutral-500 hover:text-white'}`}>
               <view.icon size={14} /> <span>{view.label}</span>
             </button>
           ))}
        </div>
        <div className="flex items-center space-x-3">
          <div className="flex items-center space-x-2 bg-neutral-900 border border-neutral-800 px-4 py-2.5 rounded-2xl">
             <Coins size={16} className="text-blue-400" />
             <span className="text-sm font-bold text-white">{balance.toLocaleString()}</span>
          </div>
          <button onClick={() => setDashboardView('integrations')} className="w-12 h-12 rounded-2xl bg-neutral-900 border border-neutral-800 flex items-center justify-center hover:bg-neutral-800 hover:border-neutral-600 transition-all">
            <Settings size={20} className="text-neutral-400" />
          </button>
        </div>
      </header>

      <main className="flex-1 flex flex-col items-center">
        {dashboardView === 'integrations' ? (
          <div className="w-full max-w-5xl px-8 py-12">
            <h2 className="text-4xl font-bold font-outfit mb-4">Integration Hub</h2>
            <p className="text-neutral-500 mb-12">Connect Edis to your existing tools and deployment pipelines.</p>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
               <div className="p-8 bg-neutral-900/50 border border-neutral-800 rounded-3xl space-y-6">
                  <div className="flex items-center space-x-4">
                    <div className="p-3 bg-blue-600/10 rounded-2xl border border-blue-500/20"><MessageSquare className="text-blue-500" /></div>
                    <h4 className="text-lg font-bold">Telegram Automation</h4>
                  </div>
                  <input type="password" value={tempTgToken} onChange={(e) => setTempTgToken(e.target.value)} placeholder="Bot API Token..." className="w-full bg-black border border-neutral-800 rounded-2xl px-5 py-4 text-sm text-blue-100 font-mono focus:border-blue-500/50 transition-all" />
                  <Button variant="primary" className="w-full" onClick={() => { localStorage.setItem(TG_TOKEN_KEY, tempTgToken); window.location.reload(); }}>Synchronize Bot</Button>
               </div>
               <div className="p-8 bg-neutral-900/50 border border-neutral-800 rounded-3xl flex flex-col items-center justify-center text-center space-y-4">
                  <CloudUpload size={40} className="text-neutral-700" />
                  <p className="text-sm text-neutral-500">More integrations coming soon...</p>
               </div>
            </div>
          </div>
        ) : (
          <div className="w-full max-w-7xl px-8">
            <section className="mt-20 text-center space-y-8 animate-in slide-in-from-bottom duration-700">
              <div className="inline-flex items-center space-x-3 px-4 py-2 rounded-full bg-blue-600/10 border border-blue-500/20 text-xs text-blue-400">
                <Sparkles size={14} className="animate-pulse" />
                <span className="font-bold tracking-widest uppercase">The future of development is here</span>
              </div>
              <h1 className="text-7xl md:text-8xl font-black tracking-tighter font-outfit leading-[0.9]">Architectural<br /><span className="text-neutral-600">Intelligence.</span></h1>
              <p className="text-xl text-neutral-500 max-w-2xl mx-auto font-medium">Build, clone, and deploy pixel-perfect web applications using the world's most advanced AI engine.</p>
              
              <div className="relative max-w-3xl mx-auto pt-8">
                <div className="absolute -inset-2 bg-gradient-to-r from-blue-600 to-indigo-600 rounded-[2.5rem] blur-2xl opacity-10 group-focus-within:opacity-20 transition duration-1000"></div>
                <div className="relative bg-[#0a0a0a] border border-neutral-800 rounded-[2rem] p-3 shadow-2xl ring-1 ring-white/5">
                  <div className="absolute top-6 right-8 z-10">
                     <div className="px-3 py-1 bg-blue-500/10 border border-blue-500/20 rounded-full flex items-center space-x-2">
                        <Zap size={10} className="text-blue-400" />
                        <span className="text-[9px] font-bold text-blue-400 uppercase tracking-widest">Est. Cost: {COST_PER_GEN.toLocaleString()}</span>
                     </div>
                  </div>
                  <textarea 
                    value={prompt} 
                    onChange={(e) => setPrompt(e.target.value)} 
                    placeholder="Describe your vision or paste code to clone..." 
                    className="w-full bg-transparent text-white px-8 py-8 text-xl focus:outline-none resize-none min-h-[160px] placeholder-neutral-800 font-medium" 
                    onKeyDown={(e) => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); if (prompt.trim()) createProject(prompt); } }} 
                  />
                  <div className="flex items-center justify-between px-6 pb-6">
                    <button onClick={() => heroFileInputRef.current?.click()} className="flex items-center space-x-3 px-6 py-3.5 rounded-2xl bg-neutral-900 border border-neutral-800 text-neutral-400 hover:text-white hover:border-neutral-600 transition-all group">
                      <FileUp size={20} className="text-blue-500 group-hover:scale-110 transition-transform" />
                      <div className="flex flex-col items-start">
                        <span className="text-xs font-bold uppercase tracking-widest">Clone Existing Site</span>
                        <span className="text-[9px] text-neutral-600">-{COST_PER_GEN.toLocaleString()} credits</span>
                      </div>
                      <input type="file" ref={heroFileInputRef} className="hidden" onChange={handleFileUpload} accept=".html,.zip" />
                    </button>
                    <button 
                      onClick={() => prompt.trim() && createProject(prompt)} 
                      disabled={!prompt.trim() || isGenerating || balance < COST_PER_GEN} 
                      className={`w-14 h-14 rounded-2xl bg-white text-black flex items-center justify-center hover:scale-105 active:scale-95 transition-all disabled:opacity-20 shadow-[0_0_30px_rgba(255,255,255,0.2)] ${balance < COST_PER_GEN ? 'cursor-not-allowed grayscale' : ''}`}
                    >
                      <ArrowRight size={24} />
                    </button>
                  </div>
                </div>
                {balance < COST_PER_GEN && (
                  <div className="mt-4 flex items-center justify-center space-x-2 text-red-400/80">
                    <AlertCircle size={14} />
                    <span className="text-xs font-medium">Insufficient credits for generation. Check your API settings.</span>
                  </div>
                )}
              </div>
            </section>

            <section className="mt-40 pb-32 border-t border-neutral-900 pt-20">
              <div className="flex justify-between items-end mb-12">
                <div className="space-y-2">
                  <h2 className="text-4xl font-bold font-outfit">{dashboardView === 'projects' ? 'Workspace' : 'Starter Templates'}</h2>
                  <p className="text-neutral-500 text-sm">Review your active generations and experiments.</p>
                </div>
                <div className="relative w-80">
                   <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-neutral-600 w-4 h-4" />
                   <input type="text" placeholder="Search resources..." value={searchTerm} onChange={(e) => setSearchTerm(e.target.value)} className="w-full bg-neutral-900/50 border border-neutral-800 rounded-2xl pl-12 pr-4 py-3 text-sm focus:outline-none focus:border-neutral-600 transition-all" />
                </div>
              </div>
              
              {dashboardView === 'projects' ? (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
                  <div onClick={() => createProject()} className="flex flex-col items-center justify-center p-8 bg-neutral-900/20 border-2 border-dashed border-neutral-800 rounded-3xl cursor-pointer hover:border-neutral-600 hover:bg-neutral-900/40 group transition-all h-[220px]">
                     <div className="w-12 h-12 rounded-2xl bg-neutral-900 border border-neutral-800 flex items-center justify-center mb-4 group-hover:border-neutral-700 transition-colors">
                        <Plus className="text-neutral-500 group-hover:text-white transition-colors" size={24} />
                     </div>
                     <span className="text-[10px] font-bold text-neutral-600 group-hover:text-neutral-300 uppercase tracking-[0.2em]">Create From Prompt</span>
                  </div>
                  {filteredProjects.map(p => <ProjectCard key={p.id} project={p} onClick={setActiveProjectId} />)}
                </div>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8">
                  {TEMPLATES.filter(t => t.name.toLowerCase().includes(searchTerm.toLowerCase())).map(t => (
                    <div key={t.id} className="relative">
                       <TemplateCard template={t} onSelect={(template) => createProject(template.prompt)} />
                       <div className="absolute top-4 right-4 z-10 pointer-events-none">
                          <div className="px-2 py-0.5 bg-black/40 backdrop-blur-md border border-white/10 rounded text-[9px] font-bold text-blue-400">
                             ⚡ {COST_PER_GEN.toLocaleString()}
                          </div>
                       </div>
                    </div>
                  ))}
                </div>
              )}
            </section>
          </div>
        )}
      </main>

      <footer className="py-20 border-t border-neutral-900/50 text-center opacity-40 hover:opacity-100 transition-opacity">
        <p className="text-[10px] font-bold text-neutral-600 uppercase tracking-[0.5em]">Edis Architecture © 2026. All Rights Reserved.</p>
      </footer>
    </div>
  );
};

export default App;
