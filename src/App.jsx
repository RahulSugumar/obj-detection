import { useState, useRef } from 'react';
import axios from 'axios';
import { Upload, Image as ImageIcon, Loader2, Scan, CheckCircle2, AlertCircle } from 'lucide-react';

function App() {
  const [selectedFile, setSelectedFile] = useState(null);
  const [previewUrl, setPreviewUrl] = useState(null);
  const [resultImage, setResultImage] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const fileInputRef = useRef(null);

  const handleFileChange = (event) => {
    const file = event.target.files[0];
    if (file) {
      setSelectedFile(file);
      setPreviewUrl(URL.createObjectURL(file));
      setResultImage(null);
      setError(null);
    }
  };

  const handleDragOver = (e) => {
    e.preventDefault();
    e.stopPropagation();
  };

  const handleDrop = (e) => {
    e.preventDefault();
    e.stopPropagation();
    const file = e.dataTransfer.files[0];
    if (file && file.type.startsWith('image/')) {
      setSelectedFile(file);
      setPreviewUrl(URL.createObjectURL(file));
      setResultImage(null);
      setError(null);
    }
  };

  const handleUpload = async () => {
    if (!selectedFile) return;

    setLoading(true);
    setError(null);

    const formData = new FormData();
    formData.append('file', selectedFile);

    try {
      // Assuming backend runs on port 8000
      const response = await axios.post('http://localhost:8000/detect', formData, {
        responseType: 'blob', // Important for receiving image data
        headers: {
          'Content-Type': 'multipart/form-data',
        },
      });

      const imageUrl = URL.createObjectURL(response.data);
      setResultImage(imageUrl);
    } catch (err) {
      console.error("Upload error:", err);
      setError("Failed to process image. Make sure the backend is running.");
      // Fallback for demo if backend fails (REMOVE in production)
      // setError("Backend not connected. (Ensure 'uvicorn backend.main:app --reload' is running)");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-transparent text-slate-100 flex flex-col font-sans selection:bg-indigo-500/30">

      {/* Header */}
      <header className="py-6 px-8 border-b border-white/5 bg-slate-900/30 backdrop-blur-md sticky top-0 z-50 transition-all duration-300">
        <div className="max-w-6xl mx-auto flex items-center gap-3">
          <div className="p-2.5 bg-gradient-to-br from-indigo-600 to-violet-600 rounded-xl shadow-lg shadow-indigo-500/20 ring-1 ring-white/10">
            <Scan className="w-6 h-6 text-white" />
          </div>
          <h1 className="text-2xl font-bold bg-gradient-to-r from-indigo-300 via-white to-cyan-300 bg-clip-text text-transparent tracking-tight">
            Object<span className="font-light text-indigo-200">Detect</span> Pro
          </h1>
        </div>
      </header>

      <main className="flex-grow flex flex-col items-center justify-center p-6 relative overflow-hidden">

        {/* Background Gradients */}
        <div className="absolute top-0 left-1/4 w-96 h-96 bg-indigo-600/20 rounded-full blur-[100px] -z-10 animate-pulse" />
        <div className="absolute bottom-0 right-1/4 w-96 h-96 bg-cyan-600/10 rounded-full blur-[100px] -z-10 animate-pulse delay-700" />

        <div className="w-full max-w-5xl grid lg:grid-cols-2 gap-12 items-start mt-8">

          {/* Upload Section */}
          <div className="space-y-8">
            <div className="text-center lg:text-left space-y-3">
              <h2 className="text-4xl font-bold text-white tracking-tight">Visualize Intelligence</h2>
              <p className="text-slate-400 text-lg font-light leading-relaxed">
                Drag and drop your image to instantly detect objects with our advanced YOLOv8 engine.
              </p>
            </div>

            <div
              className={`
                        border-2 border-dashed rounded-3xl p-10 flex flex-col items-center justify-center gap-4 transition-all duration-300
                        ${selectedFile
                  ? 'border-indigo-500/50 bg-indigo-500/10 text-indigo-300 shadow-[0_0_30px_-5px_rgba(99,102,241,0.2)]'
                  : 'border-slate-700/50 hover:border-indigo-400/50 hover:bg-slate-900/30 text-slate-500 hover:shadow-lg hover:shadow-indigo-500/5'
                }
                        cursor-pointer h-96 relative group overflow-hidden backdrop-blur-sm
                    `}
              onDragOver={handleDragOver}
              onDrop={handleDrop}
              onClick={() => fileInputRef.current.click()}
            >
              <input
                type="file"
                ref={fileInputRef}
                onChange={handleFileChange}
                className="hidden"
                accept="image/*"
              />

              {previewUrl ? (
                <img
                  src={previewUrl}
                  alt="Preview"
                  className="absolute inset-0 w-full h-full object-cover opacity-60 group-hover:opacity-50 transition-all duration-500 group-hover:scale-105"
                />
              ) : null}

              <div className="z-10 flex flex-col items-center gap-4 p-8 bg-slate-950/70 backdrop-blur-md rounded-2xl border border-white/5 shadow-2xl transition-transform duration-300 group-hover:scale-105">
                {selectedFile ? (
                  <>
                    <div className="p-3 bg-emerald-500/10 rounded-full ring-1 ring-emerald-500/30">
                      <CheckCircle2 className="w-8 h-8 text-emerald-400" />
                    </div>
                    <div className="text-center">
                      <span className="block text-emerald-100 font-medium truncate max-w-[200px] mb-1">{selectedFile.name}</span>
                      <span className="text-xs text-emerald-400/80 uppercase tracking-widest font-semibold">Ready to Process</span>
                    </div>
                  </>
                ) : (
                  <>
                    <div className="p-4 bg-indigo-500/10 rounded-full ring-1 ring-indigo-500/30 group-hover:bg-indigo-500/20 transition-colors">
                      <Upload className="w-8 h-8 text-indigo-400 group-hover:scale-110 transition-transform duration-300" />
                    </div>
                    <div className="text-center space-y-1">
                      <span className="block font-medium text-xl text-slate-200">Click or Drag Image</span>
                      <span className="block text-sm text-slate-500 font-light">Supports JPG, PNG, WEBP</span>
                    </div>
                  </>
                )}
              </div>
            </div>

            <button
              onClick={handleUpload}
              disabled={!selectedFile || loading}
              className={`
                        w-full py-4 rounded-xl font-bold text-lg shadow-lg flex items-center justify-center gap-3 transition-all duration-300 overflow-hidden relative
                        ${!selectedFile
                  ? 'bg-slate-800/50 text-slate-600 cursor-not-allowed border border-white/5'
                  : loading
                    ? 'bg-indigo-600/80 cursor-wait'
                    : 'bg-gradient-to-r from-indigo-600 to-violet-600 hover:from-indigo-500 hover:to-violet-500 text-white shadow-indigo-500/30 transform hover:-translate-y-1 hover:shadow-2xl ring-1 ring-white/20'
                }
                    `}
            >
              {loading ? (
                <>
                  <Loader2 className="w-6 h-6 animate-spin" />
                  <span className="tracking-wide">PROCESSING...</span>
                </>
              ) : (
                <>
                  <Scan className="w-6 h-6" />
                  <span className="tracking-wide">RUN DETECTION</span>
                </>
              )}
            </button>

            {error && (
              <div className="p-4 bg-red-950/30 border border-red-500/30 rounded-xl flex items-center gap-3 text-red-200 shadow-lg backdrop-blur-sm animate-in fade-in slide-in-from-top-2">
                <AlertCircle className="w-5 h-5 shrink-0" />
                <span className="text-sm font-medium">{error}</span>
              </div>
            )}
          </div>

          {/* Result Section */}
          <div className="h-full min-h-[500px] bg-slate-900/40 border border-white/10 rounded-3xl p-3 relative shadow-2xl shadow-black/50 flex flex-col backdrop-blur-sm lg:mt-0 mt-8 group">
            <div className="absolute top-6 left-6 z-10 px-3 py-1 bg-black/40 backdrop-blur-xl text-[10px] font-bold tracking-widest uppercase rounded-full border border-white/10 text-slate-400 group-hover:border-indigo-500/30 transition-colors">
              Inference Output
            </div>

            <div className="flex-grow flex items-center justify-center bg-slate-950/50 rounded-2xl border border-white/5 overflow-hidden relative shadow-inner">
              {resultImage ? (
                <img
                  src={resultImage}
                  alt="Detection Result"
                  className="w-full h-full object-contain max-h-[600px] animate-in fade-in zoom-in duration-500"
                />
              ) : (
                <div className="text-center space-y-6 opacity-20 group-hover:opacity-30 transition-opacity duration-500">
                  <ImageIcon className="w-32 h-32 mx-auto" strokeWidth={1} />
                  <p className="font-mono text-sm tracking-widest uppercase">Waiting for input stream...</p>
                </div>
              )}
            </div>

            {/* Status Bar */}
            <div className="mt-3 h-12 flex items-center px-5 gap-4 text-xs font-mono text-slate-500 border-t border-white/5 bg-white/[0.02] rounded-b-xl">
              <div className="flex items-center gap-2.5">
                <span className={`relative flex h-2.5 w-2.5`}>
                  <span className={`animate-ping absolute inline-flex h-full w-full rounded-full opacity-75 ${loading ? 'bg-yellow-400' : resultImage ? 'bg-emerald-400' : 'bg-slate-500'}`}></span>
                  <span className={`relative inline-flex rounded-full h-2.5 w-2.5 ${loading ? 'bg-yellow-500' : resultImage ? 'bg-emerald-500' : 'bg-slate-600'}`}></span>
                </span>
                <span className="tracking-widest font-semibold">{loading ? 'PROCESSING' : resultImage ? 'COMPLETED' : 'SYSTEM IDLE'}</span>
              </div>
            </div>
          </div>

        </div>
      </main>
    </div>
  );
}

export default App;
