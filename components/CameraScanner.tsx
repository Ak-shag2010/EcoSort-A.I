
import React, { useRef, useEffect, useState, useCallback } from 'react';
import { Camera, RefreshCcw, ScanLine, AlertCircle, Upload } from 'lucide-react';

interface CameraScannerProps {
  onCapture: (base64: string) => void;
  isProcessing: boolean;
}

const CameraScanner: React.FC<CameraScannerProps> = ({ onCapture, isProcessing }) => {
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [error, setError] = useState<string | null>(null);
  const [stream, setStream] = useState<MediaStream | null>(null);

  const startCamera = useCallback(async () => {
    try {
      setError(null);
      const mediaStream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: 'environment' },
        audio: false
      });
      setStream(mediaStream);
      if (videoRef.current) {
        videoRef.current.srcObject = mediaStream;
      }
    } catch (err) {
      setError("Camera access denied. Please enable camera permissions.");
      console.error(err);
    }
  }, []);

  useEffect(() => {
    startCamera();
    return () => {
      stream?.getTracks().forEach(track => track.stop());
    };
  }, []);

  const captureFrame = () => {
    if (!videoRef.current || !canvasRef.current || isProcessing) return;

    const context = canvasRef.current.getContext('2d');
    if (!context) return;

    // Set canvas dimensions to match video
    canvasRef.current.width = videoRef.current.videoWidth;
    canvasRef.current.height = videoRef.current.videoHeight;
    
    // Draw current video frame to canvas
    context.drawImage(videoRef.current, 0, 0, canvasRef.current.width, canvasRef.current.height);
    
    // Convert to base64
    const base64 = canvasRef.current.toDataURL('image/jpeg', 0.8).split(',')[1];
    onCapture(base64);
  };

  const handleFileUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file || isProcessing) return;

    const reader = new FileReader();
    reader.onloadend = () => {
      const base64String = reader.result as string;
      const base64 = base64String.split(',')[1];
      onCapture(base64);
      // Reset input value to allow same file upload
      if (fileInputRef.current) fileInputRef.current.value = '';
    };
    reader.readAsDataURL(file);
  };

  const triggerFileUpload = () => {
    fileInputRef.current?.click();
  };

  return (
    <div className="relative w-full max-w-2xl mx-auto overflow-hidden rounded-2xl bg-zinc-900 border border-zinc-800 shadow-2xl group">
      {error ? (
        <div className="flex flex-col items-center justify-center aspect-video p-8 text-center bg-zinc-900">
          <AlertCircle className="w-12 h-12 text-red-500 mb-4" />
          <p className="text-zinc-300 mb-4">{error}</p>
          <div className="flex gap-3">
            <button 
              onClick={startCamera}
              className="px-4 py-2 bg-zinc-800 hover:bg-zinc-700 rounded-lg flex items-center gap-2 transition-colors text-sm font-medium"
            >
              <RefreshCcw className="w-4 h-4" /> Retry Camera
            </button>
            <button 
              onClick={triggerFileUpload}
              className="px-4 py-2 bg-emerald-600 hover:bg-emerald-500 text-white rounded-lg flex items-center gap-2 transition-colors text-sm font-medium"
            >
              <Upload className="w-4 h-4" /> Upload Instead
            </button>
          </div>
        </div>
      ) : (
        <>
          <video 
            ref={videoRef} 
            autoPlay 
            playsInline 
            className="w-full aspect-video object-cover"
          />
          <canvas ref={canvasRef} className="hidden" />
          
          <input 
            type="file" 
            ref={fileInputRef} 
            className="hidden" 
            accept="image/*" 
            onChange={handleFileUpload}
          />

          {/* Overlay scanning effect */}
          <div className="absolute inset-0 pointer-events-none border-[1px] border-emerald-500/20 m-4 rounded-xl">
             <div className="absolute top-0 left-0 w-8 h-8 border-t-2 border-l-2 border-emerald-500"></div>
             <div className="absolute top-0 right-0 w-8 h-8 border-t-2 border-r-2 border-emerald-500"></div>
             <div className="absolute bottom-0 left-0 w-8 h-8 border-b-2 border-l-2 border-emerald-500"></div>
             <div className="absolute bottom-0 right-0 w-8 h-8 border-b-2 border-r-2 border-emerald-500"></div>
             
             {isProcessing && (
               <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-transparent via-emerald-500 to-transparent animate-scan" />
             )}
          </div>

          <div className="absolute bottom-6 left-1/2 -translate-x-1/2 flex items-center gap-3 w-full justify-center px-4">
            <button
              onClick={captureFrame}
              disabled={isProcessing}
              className={`flex-1 max-w-[240px] flex items-center justify-center gap-2 px-6 py-4 rounded-full font-semibold shadow-xl transition-all ${
                isProcessing 
                ? 'bg-zinc-800 text-zinc-500 cursor-not-allowed' 
                : 'bg-emerald-600 hover:bg-emerald-500 text-white active:scale-95'
              }`}
            >
              {isProcessing ? (
                <RefreshCcw className="w-5 h-5 animate-spin" />
              ) : (
                <ScanLine className="w-5 h-5" />
              )}
              {isProcessing ? 'Analyzing...' : 'Identify E-Waste'}
            </button>

            <button
              onClick={triggerFileUpload}
              disabled={isProcessing}
              className={`p-4 rounded-full font-semibold shadow-xl transition-all ${
                isProcessing 
                ? 'bg-zinc-800 text-zinc-500 cursor-not-allowed' 
                : 'bg-zinc-800 hover:bg-zinc-700 text-white active:scale-95'
              }`}
              title="Upload Image"
            >
              <Upload className="w-5 h-5" />
            </button>
          </div>

          <div className="absolute top-4 right-4 px-3 py-1 bg-black/60 backdrop-blur-md rounded-full text-xs font-medium text-emerald-400 flex items-center gap-1.5 border border-emerald-500/30">
            <div className={`w-2 h-2 rounded-full bg-emerald-500 ${isProcessing ? 'animate-pulse' : ''}`} />
            Live Camera Feed
          </div>
        </>
      )}
      
      <style>{`
        @keyframes scan {
          0% { top: 0; }
          100% { top: 100%; }
        }
        .animate-scan {
          animation: scan 2s linear infinite;
        }
      `}</style>
    </div>
  );
};

export default CameraScanner;
