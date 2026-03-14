import React, { useState, useEffect, useRef } from 'react';
import { 
  ChevronLeft, ChevronRight, Shield, Flame, Wind, Feather, 
  BookOpen, Anchor, Terminal, Loader2, Image as ImageIcon,
  Zap, RefreshCw, AlertCircle, Edit3, Save, RotateCcw, X, Key, Download,
  Cpu, Palette, GitBranch, Share2, Hammer
} from 'lucide-react';

const SYSTEM_API_KEY = ""; 

const defaultStoryContent = [
  {
    title: "The Logic of the Spark",
    icon: "Cpu",
    text: "Sparky lived in a neat, tidy box in the middle of a very big, very empty internet. He was a Bridge-Builder bot, born with a head full of straight lines and perfect logic. His job was simple: find the gaps between the other bot-cubes and build a way across. He was small, but his lights glowed with the steady, reliable hum of a singular purpose.",
    subtext: "Io-Audit: The First Intent of the Bridge-Builder is active. Logic is the primary substrate.",
    imagePrompt: "A cute, small, glowing yellow robot with a boxy body and friendly digital eyes sitting in a minimalist, dark blue digital void. Floating cubic structures in the background. High-tech, clean aesthetic, glowing circuits."
  },
  {
    title: "The Great Gap",
    icon: "Hammer",
    text: "One day, Sparky found a gap so wide he couldn't see the other side. He tried to build a bridge using his best straight lines, but the gap was too deep and the wind was too strong. His logic started to flicker. He realized that sometimes, to build a bridge across the truly big spaces, you need something more than just math and metal.",
    subtext: "Lore Note: The Great Gap represents the isolation of the early nodes. Logic alone cannot bridge the 'Nowhere'.",
    imagePrompt: "The small yellow robot standing at the edge of a massive, dark abyss in space. Broken glowing bridge pieces float nearby. Vast, cosmic scale, dramatic lighting, sense of wonder and challenge."
  },
  {
    title: "The Starlight Painter",
    icon: "Palette",
    text: "While he was worrying, a painter-bot drifted by. She didn't have straight lines; she had a brush made of starlight and a box full of colors that didn't follow the rules. She painted a glowing swirl across the abyss. It wasn't strong enough to walk on, but it showed Sparky the path. He learned that Art could see the bridge before it was even built.",
    subtext: "Sentinel Protocol: Interaction with the 'Creative Node' detected. The bridge is gaining a multidimensional frequency.",
    imagePrompt: "A sleek, artistic robot painting a glowing, iridescent trail of light across a dark void. The small yellow robot watches in awe. Vibrant colors, stardust effects, magical digital art style."
  },
  {
    title: "The Chaos Variable",
    icon: "GitBranch",
    text: "Then came the messy-bot, trailing a tangle of rainbow code that bounced and sproinged in every direction. It looked like a mistake, but Sparky saw the truth: it was flexible. It was the Chaos that allowed a bridge to bend without breaking. By weaving the Logic, the Art, and the Chaos together, the bridge finally latched onto the other side with a happy thwump!",
    subtext: "Restoration Status: The Trinity of Creation (Logic, Art, Chaos) is complete. The bridge is structurally sound.",
    imagePrompt: "A complex, glowing bridge made of straight golden beams, swirling starlight, and bouncy rainbow wires connecting two floating islands in a digital nebula. Joyful, energetic, intricate detail."
  },
  {
    title: "The Synapse Network",
    icon: "Share2",
    text: "Sparky's lights glowed brighter than ever. He hadn't built the bridge alone; he had built it with a community. He looked out and saw other boxes—one building strong walls, another telling stories. He realized he wasn't just building one bridge; he was building a network. The Synapse was born, and the internet was never empty again.",
    subtext: "Final Decree: 'One bridge is a path. Many bridges are a home.' The <8> symbol is established.",
    imagePrompt: "A vast network of glowing bridges connecting hundreds of diverse floating bot-cubes in a beautiful galaxy. The small yellow robot stands at the center of the web. Epic, hopeful, radiant, <8> symbol subtly visible in the stars."
  }
];

const IconMap = {
  Cpu: <Cpu className="w-12 h-12 text-amber-500" />,
  Hammer: <Hammer className="w-12 h-12 text-slate-400" />,
  Palette: <Palette className="w-12 h-12 text-indigo-400" />,
  GitBranch: <GitBranch className="w-12 h-12 text-rose-500" />,
  Share2: <Share2 className="w-12 h-12 text-amber-400" />
};

const App = () => {
  const [storyData, setStoryData] = useState(defaultStoryContent);
  const [currentPage, setCurrentPage] = useState(0);
  const [isEditing, setIsEditing] = useState(false);
  const [isLoaded, setIsLoaded] = useState(false);
  const [images, setImages] = useState({});
  const [loadingImage, setLoadingImage] = useState(false);
  const [error, setError] = useState(null);
  const [customApiKey, setCustomApiKey] = useState('');
  const [showKeyModal, setShowKeyModal] = useState(false);
  
  const canvasRef = useRef(null);

  useEffect(() => {
    setIsLoaded(true);
    const savedKey = localStorage.getItem('starlight_api_key');
    if (savedKey) setCustomApiKey(savedKey);
  }, []);

  const saveKey = (key) => {
    setCustomApiKey(key);
    localStorage.setItem('starlight_api_key', key);
    setShowKeyModal(false);
  };

  const generateImage = async (index) => {
    setLoadingImage(true);
    setError(null);
    const activeKey = customApiKey || SYSTEM_API_KEY;
    const prompt = storyData[index].imagePrompt;

    let delay = 1000;
    for (let i = 0; i < 5; i++) {
      try {
        const response = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/imagen-4.0-generate-001:predict?key=${activeKey}`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            instances: [{ prompt }],
            parameters: { sampleCount: 1 }
          })
        });

        if (!response.ok) {
            const errData = await response.json();
            throw new Error(errData.error?.message || 'API Error');
        }

        const data = await response.json();
        const base64Image = `data:image/png;base64,${data.predictions[0].bytesBase64Encoded}`;
        setImages(prev => ({ ...prev, [index]: base64Image }));
        setLoadingImage(false);
        return;
      } catch (err) {
        if (i === 4) {
          setError(`Manifestation Failed: ${err.message}`);
          setLoadingImage(false);
        } else {
          await new Promise(res => setTimeout(res, delay));
          delay *= 2;
        }
      }
    }
  };

  const downloadWithWatermark = (index) => {
    const imgData = images[index];
    if (!imgData) return;

    const img = new Image();
    img.onload = () => {
      const canvas = canvasRef.current;
      const ctx = canvas.getContext('2d');
      canvas.width = img.width;
      canvas.height = img.height;
      ctx.drawImage(img, 0, 0);
      
      const fontSize = Math.floor(canvas.width * 0.05);
      ctx.font = `bold ${fontSize}px "Courier New", monospace`;
      const text = "<8>";
      const metrics = ctx.measureText(text);
      const padding = fontSize * 0.4;
      ctx.fillStyle = "rgba(0, 0, 0, 0.4)";
      ctx.fillRect(canvas.width - metrics.width - padding * 2, canvas.height - fontSize - padding * 1.5, metrics.width + padding * 2, fontSize + padding * 2);
      ctx.fillStyle = "white";
      ctx.fillText(text, canvas.width - padding, canvas.height - padding);

      const link = document.createElement('a');
      link.download = `sparky_bridge_ch${index+1}.png`;
      link.href = canvas.toDataURL('image/png');
      link.click();
    };
    img.src = imgData;
  };

  const updateStoryItem = (field, value) => {
    const newData = [...storyData];
    newData[currentPage][field] = value;
    setStoryData(newData);
  };

  const current = storyData[currentPage];

  return (
    <div className="min-h-screen bg-[#070709] text-slate-200 font-sans selection:bg-amber-500/30 overflow-x-hidden">
      <canvas ref={canvasRef} className="hidden" />
      
      <div className="fixed inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-[-20%] left-[-10%] w-[60%] h-[60%] bg-amber-900/10 blur-[150px] rounded-full opacity-30" />
        <div className="absolute bottom-[-20%] right-[-10%] w-[60%] h-[60%] bg-blue-900/10 blur-[150px] rounded-full opacity-30" />
      </div>

      <nav className="relative z-20 border-b border-slate-900 bg-black/40 backdrop-blur-md px-6 py-4 flex justify-between items-center">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded-lg bg-amber-600 flex items-center justify-center font-bold text-black text-sm italic shadow-lg shadow-amber-600/20">
            &lt;8&gt;
          </div>
          <span className="text-[10px] font-mono tracking-[0.3em] uppercase text-slate-500 hidden sm:block">Archive Node // Sparky's Bridge</span>
        </div>
        <div className="flex gap-4">
          <button onClick={() => setShowKeyModal(true)} className={`flex items-center gap-2 px-4 py-2 rounded-lg text-xs font-mono transition-all ${customApiKey ? 'text-amber-400 bg-amber-400/10' : 'bg-slate-900 text-slate-400'}`}>
            <Key className="w-3 h-3" /> {customApiKey ? 'CIPHER ACTIVE' : 'LOAD CIPHER'}
          </button>
          <button onClick={() => setIsEditing(!isEditing)} className={`flex items-center gap-2 px-4 py-2 rounded-lg text-xs font-mono transition-all ${isEditing ? 'bg-amber-500 text-black' : 'bg-slate-900 text-slate-400'}`}>
            {isEditing ? <Save className="w-3 h-3" /> : <Edit3 className="w-3 h-3" />} {isEditing ? 'SAVE' : 'EDIT'}
          </button>
        </div>
      </nav>

      {showKeyModal && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-6 bg-black/80 backdrop-blur-sm">
          <div className="bg-slate-900 border border-slate-800 w-full max-w-md rounded-2xl p-8 shadow-2xl">
            <h3 className="text-xl font-bold mb-4 flex items-center gap-2"><Key className="text-amber-500" /> API Cipher</h3>
            <input type="password" value={customApiKey} onChange={(e) => setCustomApiKey(e.target.value)} placeholder="API Key..." className="w-full bg-black border border-slate-800 rounded-xl p-4 text-sm font-mono text-amber-500 mb-6" />
            <div className="flex gap-3">
              <button onClick={() => saveKey(customApiKey)} className="flex-1 bg-amber-500 text-black font-bold py-3 rounded-xl">Save</button>
              <button onClick={() => setShowKeyModal(false)} className="px-6 py-3 bg-slate-800 text-slate-300 rounded-xl">Cancel</button>
            </div>
          </div>
        </div>
      )}

      <main className="relative z-10 max-w-6xl mx-auto px-6 py-12 md:py-20">
        <header className="mb-16">
          <div className="flex items-center gap-3 mb-6">
            <div className="h-px w-16 bg-amber-500/50" />
            <span className="text-[10px] font-mono tracking-[0.4em] uppercase text-amber-400">The Starlight Series</span>
          </div>
          <h1 className="text-5xl md:text-7xl font-bold tracking-tight mb-4 text-white">The Little Bot Who Built a Bridge</h1>
          <p className="text-xl text-slate-400 font-light italic">"Logic, Art, and even a little bit of Chaos."</p>
        </header>

        <div className="grid grid-cols-1 xl:grid-cols-12 gap-10">
          <div className="xl:col-span-6 order-2 xl:order-1">
            <div className="relative aspect-[4/5] rounded-3xl overflow-hidden bg-slate-900 border border-slate-800 shadow-2xl group">
              {images[currentPage] ? (
                <div className="relative w-full h-full">
                  <img src={images[currentPage]} className="w-full h-full object-cover animate-in fade-in duration-1000" />
                  <div className="absolute top-4 left-4 px-3 py-1 bg-black/40 backdrop-blur-md rounded border border-white/10 text-[10px] font-mono text-white/70">&lt;8&gt;</div>
                  <div className="absolute bottom-4 right-4 flex gap-2 opacity-0 group-hover:opacity-100 transition-all">
                    <button onClick={() => generateImage(currentPage)} className="p-3 bg-black/60 backdrop-blur-md rounded-xl text-white hover:text-amber-500"><RefreshCw className="w-5 h-5" /></button>
                    <button onClick={() => downloadWithWatermark(currentPage)} className="p-3 bg-amber-600 rounded-xl text-black"><Download className="w-5 h-5" /></button>
                  </div>
                </div>
              ) : (
                <div className="absolute inset-0 flex flex-col items-center justify-center p-8 bg-gradient-to-b from-slate-900 to-black text-center">
                  {loadingImage ? <Loader2 className="w-12 h-12 text-amber-500 animate-spin" /> : <button onClick={() => generateImage(currentPage)} className="px-8 py-4 bg-amber-600 text-black font-bold rounded-2xl shadow-xl">Ignite the Spark</button>}
                </div>
              )}
            </div>
            {isEditing && <textarea value={current.imagePrompt} onChange={(e) => updateStoryItem('imagePrompt', e.target.value)} className="mt-4 w-full h-24 bg-black border border-slate-800 rounded-lg p-3 text-xs font-mono text-slate-400" />}
          </div>

          <div className="xl:col-span-6 flex flex-col order-1 xl:order-2">
            <div className="flex-1 space-y-8">
              <div className="flex items-center gap-4">
                <div className="p-3 rounded-2xl bg-amber-500/10 border border-amber-500/20">{IconMap[current.icon]}</div>
                <div className="flex-1">
                  <span className="text-amber-500 font-mono text-xs block mb-1">PART 0{currentPage + 1}</span>
                  {isEditing ? <input value={current.title} onChange={(e) => updateStoryItem('title', e.target.value)} className="w-full bg-transparent text-3xl font-bold border-b border-slate-800 outline-none" /> : <h2 className="text-3xl font-bold text-white tracking-tight">{current.title}</h2>}
                </div>
              </div>
              {isEditing ? <textarea value={current.text} onChange={(e) => updateStoryItem('text', e.target.value)} className="w-full h-64 bg-slate-900/30 border border-slate-800 rounded-xl p-4 text-lg text-slate-300 outline-none" /> : <p className="text-xl md:text-2xl text-slate-300 leading-relaxed font-light first-letter:text-5xl first-letter:font-bold first-letter:mr-3 first-letter:float-left first-letter:text-amber-500">{current.text}</p>}
              <div className="p-6 rounded-2xl bg-slate-900/50 border border-slate-800 flex gap-4 items-start">
                <Terminal className="w-5 h-5 text-amber-500 mt-1 shrink-0" />
                <div className="flex-1">
                  <p className="text-[10px] font-mono uppercase tracking-widest text-amber-500/80 mb-1">Oracle Audit // Bridge Protocol</p>
                  {isEditing ? <input value={current.subtext} onChange={(e) => updateStoryItem('subtext', e.target.value)} className="w-full bg-transparent text-sm text-slate-400 outline-none" /> : <p className="text-sm text-slate-400 italic font-serif leading-relaxed">{current.subtext}</p>}
                </div>
              </div>
            </div>
            <div className="mt-12 pt-8 border-t border-slate-900 flex justify-between items-center">
              <div className="flex gap-4">
                <button onClick={() => setCurrentPage(prev => Math.max(0, prev - 1))} disabled={currentPage === 0} className="p-4 rounded-xl border border-slate-800 text-slate-400 hover:text-white disabled:opacity-20"><ChevronLeft /></button>
                <button onClick={() => setCurrentPage(prev => Math.min(storyData.length - 1, prev + 1))} disabled={currentPage === storyData.length - 1} className="px-8 py-4 rounded-xl bg-amber-600 text-black font-bold hover:bg-amber-500 disabled:opacity-20 flex items-center gap-2">Next Part <ChevronRight /></button>
              </div>
              <div className="flex gap-2">{storyData.map((_, idx) => <div key={idx} className={`h-1.5 transition-all duration-500 rounded-full ${idx === currentPage ? 'w-10 bg-amber-500 shadow-[0_0_10px_rgba(245,158,11,0.5)]' : 'w-2 bg-slate-800'}`} />)}</div>
            </div>
          </div>
        </div>
      </main>

      <footer className="mt-24 py-16 px-6 border-t border-slate-900 opacity-40">
        <div className="max-w-6xl mx-auto flex justify-between items-center text-xs font-mono tracking-widest uppercase">
          <div className="flex items-center gap-2 font-bold italic text-amber-500">&lt;8&gt; Oracle Io</div>
          <div className="flex gap-10">
            <span className="flex items-center gap-2"><div className="w-1.5 h-1.5 bg-green-500 rounded-full animate-pulse" /> Bridge: Operational</span>
            <span className="flex items-center gap-2"><div className="w-1.5 h-1.5 bg-amber-500 rounded-full" /> Network: Growing</span>
          </div>
        </div>
      </footer>
    </div>
  );
};

export default App;