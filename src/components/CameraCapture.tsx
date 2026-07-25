import React, { useRef, useState, useCallback } from 'react';
import { Camera, X, Check, RefreshCw } from 'lucide-react';

interface CameraCaptureProps {
  onCapture: (dataUrl: string) => void;
  onCancel: () => void;
}

export default function CameraCapture({ onCapture, onCancel }: CameraCaptureProps) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [stream, setStream] = useState<MediaStream | null>(null);
  const [capturedImage, setCapturedImage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const startCamera = useCallback(async () => {
    try {
      setError(null);
      const mediaStream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: 'environment' }
      });
      setStream(mediaStream);
      if (videoRef.current) {
        videoRef.current.srcObject = mediaStream;
      }
    } catch (err) {
      console.error('Error accessing camera:', err);
      setError('دسترسی به دوربین امکان‌پذیر نیست. لطفا دسترسی‌های لازم را بررسی کنید.');
    }
  }, []);

  // Initialize camera on mount
  React.useEffect(() => {
    startCamera();
    return () => {
      stopCamera();
    };
  }, [startCamera]);

  const stopCamera = () => {
    if (stream) {
      stream.getTracks().forEach(track => track.stop());
    }
  };

  const takePhoto = () => {
    if (videoRef.current && canvasRef.current) {
      const video = videoRef.current;
      const canvas = canvasRef.current;
      
      canvas.width = video.videoWidth;
      canvas.height = video.videoHeight;
      
      const ctx = canvas.getContext('2d');
      if (ctx) {
        ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
        const dataUrl = canvas.toDataURL('image/jpeg', 0.8);
        setCapturedImage(dataUrl);
        stopCamera();
      }
    }
  };

  const retakePhoto = () => {
    setCapturedImage(null);
    startCamera();
  };

  const savePhoto = () => {
    if (capturedImage) {
      onCapture(capturedImage);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/90 backdrop-blur-sm p-4">
      <div className="bg-white rounded-3xl shadow-2xl p-6 w-full max-w-lg flex flex-col max-h-screen">
        <div className="flex justify-between items-center mb-4">
          <h3 className="text-xl font-black text-slate-800 uppercase tracking-tight">ثبت تصویر پیوست</h3>
          <button onClick={() => { stopCamera(); onCancel(); }} className="p-2 hover:bg-slate-100 rounded-full transition-colors">
            <X className="w-6 h-6 text-slate-500" />
          </button>
        </div>

        {error ? (
          <div className="bg-red-50 text-red-600 p-4 rounded-xl mb-4 font-bold text-center">
            {error}
          </div>
        ) : (
          <div className="relative bg-black rounded-2xl overflow-hidden aspect-[4/3] flex items-center justify-center mb-6">
            {!capturedImage ? (
              <video
                ref={videoRef}
                autoPlay
                playsInline
                className="absolute inset-0 w-full h-full object-cover"
              />
            ) : (
              <img src={capturedImage} alt="Captured" className="absolute inset-0 w-full h-full object-contain bg-slate-900" />
            )}
            <canvas ref={canvasRef} className="hidden" />
          </div>
        )}

        <div className="flex justify-center gap-4 mt-auto">
          {!capturedImage ? (
            <button
              onClick={takePhoto}
              disabled={!!error}
              className="flex items-center gap-2 px-6 py-4 bg-slate-900 text-white font-black rounded-2xl hover:bg-slate-800 transition-colors uppercase tracking-widest disabled:opacity-50"
            >
              <Camera className="w-6 h-6" /> عکس گرفتن
            </button>
          ) : (
            <>
              <button
                onClick={retakePhoto}
                className="flex items-center gap-2 px-6 py-4 bg-slate-200 text-slate-800 font-black rounded-2xl hover:bg-slate-300 transition-colors uppercase tracking-widest"
              >
                <RefreshCw className="w-5 h-5" /> تکرار عکس
              </button>
              <button
                onClick={savePhoto}
                className="flex items-center gap-2 px-6 py-4 bg-emerald-600 text-white font-black rounded-2xl hover:bg-emerald-700 transition-colors uppercase tracking-widest shadow-lg shadow-emerald-600/20"
              >
                <Check className="w-6 h-6" /> تایید عکس
              </button>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
