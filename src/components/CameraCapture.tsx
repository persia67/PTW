import React, { useRef, useState, useCallback } from 'react';
import { Camera, X, Check, RefreshCw, Upload } from 'lucide-react';

interface CameraCaptureProps {
  onCapture: (dataUrl: string) => void;
  onCancel: () => void;
}

export default function CameraCapture({ onCapture, onCancel }: CameraCaptureProps) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [stream, setStream] = useState<MediaStream | null>(null);
  const [capturedImage, setCapturedImage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const stopCamera = useCallback(() => {
    if (stream) {
      stream.getTracks().forEach(track => track.stop());
      setStream(null);
    }
  }, [stream]);

  const startCamera = useCallback(async () => {
    if (typeof window === 'undefined' || !navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
      setError('مرورگر شما از دسترسی مستقیم به دوربین پشتیبانی نمی‌کند. می‌توانید فایل تصویر آپلود کنید.');
      return;
    }

    try {
      setError(null);

      // Check for available video devices first if enumerateDevices is available
      if (navigator.mediaDevices.enumerateDevices) {
        try {
          const devices = await navigator.mediaDevices.enumerateDevices();
          const hasVideoInput = devices.some(device => device.kind === 'videoinput');
          if (!hasVideoInput) {
            setError('دوربین سخت‌افزاری متصل به دستگاه یافت نشد. لطفاً فایل تصویر را آپلود کنید.');
            return;
          }
        } catch {
          // Ignore enumeration errors and fallback to getUserMedia
        }
      }

      let mediaStream: MediaStream;
      try {
        // Try back camera first
        mediaStream = await navigator.mediaDevices.getUserMedia({
          video: { facingMode: 'environment' }
        });
      } catch {
        // Fallback to any available video device
        mediaStream = await navigator.mediaDevices.getUserMedia({
          video: true
        });
      }

      setStream(mediaStream);
      if (videoRef.current) {
        videoRef.current.srcObject = mediaStream;
      }
    } catch (err: any) {
      console.warn('Camera access handled:', err?.name || err);
      const isNotFound = err?.name === 'NotFoundError' || err?.name === 'DevicesNotFoundError' || err?.message?.includes('Requested device not found');
      const isDenied = err?.name === 'NotAllowedError' || err?.name === 'PermissionDeniedError';
      
      if (isNotFound) {
        setError('هیچ دوربین سخت‌افزاری متصل به سیستم یافت نشد. لطفاً فایل تصویر را از دستگاه خود آپلود کنید.');
      } else if (isDenied) {
        setError('دسترسی به دوربین مسدود شده است. لطفاً مجوز دسترسی را در مرورگر فعال کنید یا فایل آپلود کنید.');
      } else {
        setError('امکان اتصال به دوربین وجود ندارد. لطفاً فایل تصویر را از دستگاه خود انتخاب کنید.');
      }
    }
  }, []);

  // Initialize camera on mount
  React.useEffect(() => {
    startCamera();
    return () => {
      stopCamera();
    };
  }, [startCamera, stopCamera]);

  const takePhoto = () => {
    if (videoRef.current && canvasRef.current) {
      const video = videoRef.current;
      const canvas = canvasRef.current;
      
      canvas.width = video.videoWidth || 640;
      canvas.height = video.videoHeight || 480;
      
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

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (event) => {
        if (event.target?.result) {
          setCapturedImage(event.target.result as string);
          setError(null);
          stopCamera();
        }
      };
      reader.readAsDataURL(file);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 backdrop-blur-sm p-4">
      <div className="bg-[#141417] border border-white/10 p-6 w-full max-w-lg flex flex-col max-h-screen shadow-2xl">
        <div className="flex justify-between items-center mb-4 border-b border-white/10 pb-3">
          <h3 className="text-lg font-bold text-white uppercase tracking-tight font-vazir">ثبت تصویر پیوست</h3>
          <button onClick={() => { stopCamera(); onCancel(); }} className="p-1.5 hover:bg-white/10 text-white border border-white/10 transition-colors cursor-pointer">
            <X className="w-5 h-5" />
          </button>
        </div>

        {error ? (
          <div className="mb-6 space-y-4 text-center">
            <div className="bg-[#ff4d00]/10 border border-[#ff4d00] text-[#ff4d00] p-4 font-mono text-xs font-bold leading-relaxed">
              {error}
            </div>
            <div className="p-6 border border-dashed border-white/20 bg-[#0c0c0e] flex flex-col items-center justify-center gap-3">
              <Upload className="w-8 h-8 text-white/50" />
              <p className="text-xs text-white/80 font-bold">انتخاب عکس از گالری یا سیستم</p>
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="btn-primary px-5 py-2.5 text-xs font-black cursor-pointer"
              >
                انتخاب فایل تصویر
              </button>
            </div>
          </div>
        ) : (
          <div className="relative bg-black border border-white/10 overflow-hidden aspect-[4/3] flex items-center justify-center mb-6">
            {!capturedImage ? (
              <video
                ref={videoRef}
                autoPlay
                playsInline
                className="absolute inset-0 w-full h-full object-cover"
              />
            ) : (
              <img src={capturedImage} alt="Captured" className="absolute inset-0 w-full h-full object-contain bg-[#0c0c0e]" />
            )}
            <canvas ref={canvasRef} className="hidden" />
          </div>
        )}

        <input
          type="file"
          ref={fileInputRef}
          accept="image/*"
          onChange={handleFileUpload}
          className="hidden"
        />

        <div className="flex justify-center gap-3 mt-auto">
          {!capturedImage ? (
            <>
              {!error && (
                <button
                  onClick={takePhoto}
                  className="btn-primary flex items-center gap-2 px-6 py-3.5 text-xs font-black tracking-wider cursor-pointer"
                >
                  <Camera className="w-4 h-4" /> گرفتن عکس
                </button>
              )}
              <button
                onClick={() => fileInputRef.current?.click()}
                className="btn-outline flex items-center gap-2 px-5 py-3.5 text-xs font-bold tracking-wider cursor-pointer"
              >
                <Upload className="w-4 h-4" /> آپلود فایل
              </button>
            </>
          ) : (
            <>
              <button
                onClick={retakePhoto}
                className="btn-outline flex items-center gap-2 px-5 py-3.5 text-xs font-bold tracking-wider cursor-pointer"
              >
                <RefreshCw className="w-4 h-4" /> تکرار / تغییر عکس
              </button>
              <button
                onClick={savePhoto}
                className="btn-primary flex items-center gap-2 px-6 py-3.5 text-xs font-black tracking-wider cursor-pointer"
              >
                <Check className="w-4 h-4" /> تایید و ثبت عکس
              </button>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
