
import React, { useState, useEffect, useRef } from 'react';

interface PreviewFrameProps {
  code: string;
}

const PreviewFrame: React.FC<PreviewFrameProps> = ({ code }) => {
  const [debouncedCode, setDebouncedCode] = useState(code);
  const iframeRef = useRef<HTMLIFrameElement>(null);

  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedCode(code);
    }, 400); // Slightly longer debounce for better stability during typing
    return () => clearTimeout(timer);
  }, [code]);

  const extractCode = (str: string) => {
    if (!str) return '';
    const fullMatch = str.match(/```(?:jsx|tsx|javascript|typescript)?\n([\s\S]*?)```/);
    if (fullMatch) return fullMatch[1];
    const partialMatch = str.match(/```(?:jsx|tsx|javascript|typescript)?\n([\s\S]*)$/);
    if (partialMatch) return partialMatch[1];
    if (!str.includes('```')) return str;
    return '';
  };

  const processedCode = extractCode(debouncedCode);

  const srcDoc = `
    <!DOCTYPE html>
    <html lang="en">
      <head>
        <meta charset="UTF-8">
        <meta name="viewport" content="width=device-width, initial-scale=1.0">
        <script src="https://unpkg.com/react@18/umd/react.production.min.js"></script>
        <script src="https://unpkg.com/react-dom@18/umd/react-dom.production.min.js"></script>
        <script src="https://unpkg.com/@babel/standalone/babel.min.js"></script>
        <script src="https://cdn.tailwindcss.com"></script>
        <script src="https://unpkg.com/lucide@latest"></script>
        <link href="https://fonts.googleapis.com/css2?family=Outfit:wght@400;500;600;700&family=Inter:wght@400;500;600&display=swap" rel="stylesheet">
        <style>
          * { box-sizing: border-box; }
          body { 
            background: #000; 
            color: #fff; 
            margin: 0; 
            padding: 0; 
            font-family: 'Inter', sans-serif; 
            overflow-x: hidden;
            min-height: 100vh;
          }
          #preview-root { min-height: 100vh; }
          ::-webkit-scrollbar { width: 6px; }
          ::-webkit-scrollbar-track { background: transparent; }
          ::-webkit-scrollbar-thumb { background: #333; border-radius: 10px; }
          ::-webkit-scrollbar-thumb:hover { background: #444; }
        </style>
        <script>
          tailwind.config = {
            theme: {
              extend: {
                fontFamily: {
                  sans: ['Inter', 'sans-serif'],
                  outfit: ['Outfit', 'sans-serif'],
                },
                animation: {
                  'spin-slow': 'spin 3s linear infinite',
                }
              }
            }
          }
        </script>
      </head>
      <body>
        <div id="preview-root"></div>
        <script type="text/babel">
          // Mocking React and Lucide globally for the sandbox
          const { useState, useEffect, useMemo, useRef, useCallback, createContext, useContext } = React;
          
          // Helper to create proxy for Lucide icons
          const LucideProxy = new Proxy({}, {
            get: (target, prop) => {
              return (props) => {
                const Icon = lucide[prop];
                if (!Icon) return <span className="text-xs text-red-500">[Icon: {prop}]</span>;
                // Simple wrapper to use Lucide in React
                const iconRef = useRef();
                useEffect(() => {
                  if (iconRef.current) {
                    lucide.createIcons({
                      icons: { [prop]: Icon },
                      nameAttr: 'data-lucide',
                      attrs: props
                    });
                  }
                }, [props]);
                return <i data-lucide={prop.toLowerCase().replace(/([a-z])([A-Z])/g, '$1-$2')} ref={iconRef} {...props} />;
              };
            }
          });

          // Inject dependencies into global scope for the AI code
          window.useState = useState;
          window.useEffect = useEffect;
          window.useMemo = useMemo;
          window.useRef = useRef;
          window.Lucide = LucideProxy;

          try {
            // Clean code for execution
            let executableCode = \`${processedCode.replace(/`/g, '\\`').replace(/\$/g, '\\$')}\`;
            
            // Format handling
            executableCode = executableCode
              .replace(/import.*from.*;/g, '') // Remove imports
              .replace(/export\\s+default\\s+function/g, 'function')
              .replace(/export\\s+default/g, 'const App =');

            // If no App component is defined, try to wrap the last expression
            if (!executableCode.includes('App')) {
               executableCode = 'const App = () => { ' + executableCode + ' }';
            }

            // Evaluation context
            const codeToRun = executableCode + '\\n\\nif (typeof App !== "undefined") { ReactDOM.createRoot(document.getElementById("preview-root")).render(<App />); }';
            
            eval(Babel.transform(codeToRun, { presets: ['react'] }).code);
          } catch (err) {
            document.getElementById('preview-root').innerHTML = \`
              <div class="p-8 h-screen flex items-center justify-center">
                <div class="max-w-md w-full p-6 rounded-2xl bg-red-500/10 border border-red-500/20">
                  <h3 class="text-red-500 font-bold text-lg mb-2">Build Error</h3>
                  <div class="p-4 bg-black/40 rounded-xl font-mono text-xs text-red-400/80 overflow-auto max-h-[300px]">
                    \${err.message}
                  </div>
                  <button onclick="window.location.reload()" class="mt-4 w-full py-2 bg-red-500 text-white rounded-xl text-sm font-bold hover:bg-red-600 transition-colors">
                    Retry Build
                  </button>
                </div>
              </div>
            \`;
          }
        </script>
      </body>
    </html>
  `;

  return (
    <div className="w-full h-full bg-[#050505] rounded-2xl overflow-hidden border border-neutral-800 shadow-2xl relative group">
      {processedCode ? (
        <iframe
          ref={iframeRef}
          key={processedCode.length}
          title="Generator Preview"
          srcDoc={srcDoc}
          className="w-full h-full border-none"
          sandbox="allow-scripts"
        />
      ) : (
        <div className="w-full h-full flex flex-col items-center justify-center text-neutral-600 space-y-6">
          <div className="relative">
             <div className="w-16 h-16 rounded-full border-2 border-dashed border-neutral-800 animate-spin-slow" />
             <div className="absolute inset-0 m-auto w-4 h-4 bg-blue-500 rounded-full animate-pulse shadow-[0_0_15px_rgba(59,130,246,0.5)]" />
          </div>
          <div className="text-center">
            <p className="text-xs font-bold uppercase tracking-[0.2em] text-neutral-500 mb-1">Architecting</p>
            <p className="text-[10px] text-neutral-700 font-medium">Ready for input...</p>
          </div>
        </div>
      )}
      
      {/* HUD Overlay */}
      <div className="absolute top-4 right-4 flex items-center space-x-3 pointer-events-none opacity-0 group-hover:opacity-100 transition-opacity duration-300">
         <div className="px-3 py-1.5 bg-black/60 backdrop-blur-xl border border-white/10 rounded-full flex items-center space-x-2">
            <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse shadow-[0_0_8px_rgba(34,197,94,0.5)]" />
            <span className="text-[9px] font-bold text-neutral-300 uppercase tracking-widest">Live Engine</span>
         </div>
      </div>
    </div>
  );
};

export default PreviewFrame;
