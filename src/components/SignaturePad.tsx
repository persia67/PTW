import React, { useRef, useState, useEffect, useCallback } from 'react';
import { Upload, PenTool, Camera, Check, RefreshCw, Sparkles, SwitchCamera, AlertCircle } from 'lucide-react';

interface SignaturePadProps {
  title?: string;
  onSave: (dataUrl: string) => void;
  onCancel: () => void;
}

export default function SignaturePad({ title = 'ثبت و تایید امضای دیجیتال', onSave, onCancel }: SignaturePadProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);

  const [mode, setMode] = useState<'DRAW' | 'CAMERA' | 'UPLOAD'>('DRAW');
  const [uploadedImage, setUploadedImage] = useState<string | null>(null);
  const [isDrawing, setIsDrawing] = useState(false);

  // Camera Scan state
  const [cameraStream, setCameraStream] = useState<MediaStream | null>(null);
  const [facingMode, setFacingMode] = useState<'environment' | 'user'>('environment');
  const [scannedImage, setScannedImage] = useState<string | null>(null);
  const [processedSignature, setProcessedSignature] = useState<string | null>(null);
  const [autoEnhance, setAutoEnhance] = useState(true);
  const [threshold, setThreshold] = useState(195);
  const [cameraError, setCameraError] = useState<string | null>(null);

  const stopCamera = useCallback(() => {
    if (cameraStream) {
      cameraStream.getTracks().forEach(track => track.stop());
      setCameraStream(null);
    }
  }, [cameraStream]);

  const startCamera = useCallback(async () => {
    if (typeof window === 'undefined' || !navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
      setCameraError('مرورگر شما از دسترسی مستقیم به دوربین پشتیبانی نمی‌کند. می‌توانید از تب «بارگذاری فایل» استفاده کنید.');
      return;
    }

    try {
      setCameraError(null);

      if (navigator.mediaDevices.enumerateDevices) {
        try {
          const devices = await navigator.mediaDevices.enumerateDevices();
          const hasVideoInput = devices.some(device => device.kind === 'videoinput');
          if (!hasVideoInput) {
            setCameraError('دوربین سخت‌افزاری متصل به دستگاه یافت نشد. می‌توانید از تب «بارگذاری فایل» یا «رسم دستی» استفاده کنید.');
            return;
          }
        } catch {
          // Ignore enumeration errors
        }
      }

      let mediaStream: MediaStream;
      try {
        mediaStream = await navigator.mediaDevices.getUserMedia({
          video: { facingMode: facingMode, width: { ideal: 1280 }, height: { ideal: 720 } }
        });
      } catch {
        mediaStream = await navigator.mediaDevices.getUserMedia({ video: true });
      }

      setCameraStream(mediaStream);
      if (videoRef.current) {
        videoRef.current.srcObject = mediaStream;
      }
    } catch (err: any) {
      console.warn('Camera access handled:', err?.name || err);
      const isNotFound = err?.name === 'NotFoundError' || err?.name === 'DevicesNotFoundError' || err?.message?.includes('Requested device not found');
      const isDenied = err?.name === 'NotAllowedError' || err?.name === 'PermissionDeniedError';

      if (isNotFound) {
        setCameraError('هیچ دوربینی متصل به دستگاه یافت نشد. لطفاً از تب «بارگذاری فایل» یا «رسم دستی» استفاده نمایید.');
      } else if (isDenied) {
        setCameraError('دسترسی به دوربین توسط مرورگر مسدود شده است. لطفاً مجوز را فعال کرده یا فایل بارگذاری کنید.');
      } else {
        setCameraError('دسترسی به دوربین با خطا مواجه شد.');
      }
    }
  }, [facingMode]);

  // Handle mode switches & camera cleanup
  useEffect(() => {
    if (mode === 'CAMERA') {
      startCamera();
    } else {
      stopCamera();
    }

    if (mode === 'DRAW') {
      const canvas = canvasRef.current;
      if (!canvas) return;
      const ctx = canvas.getContext('2d');
      if (!ctx) return;
      
      // Fill background with white
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(0, 0, canvas.width, canvas.height);
    }

    return () => {
      stopCamera();
    };
  }, [mode, startCamera, stopCamera]);

  // Process camera scan to extract dark signature lines and turn white paper transparent or high-contrast
  const processImageThreshold = useCallback((sourceDataUrl: string, threshVal: number) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => {
      const canvas = document.createElement('canvas');
      canvas.width = img.width;
      canvas.height = img.height;
      const ctx = canvas.getContext('2d');
      if (!ctx) return;

      ctx.drawImage(img, 0, 0);
      const imgData = ctx.getImageData(0, 0, canvas.width, canvas.height);
      const data = imgData.data;

      for (let i = 0; i < data.length; i += 4) {
        const r = data[i];
        const g = data[i + 1];
        const b = data[i + 2];
        const brightness = (r * 0.299 + g * 0.587 + b * 0.114);

        if (brightness > threshVal) {
          // Transparent background for crisp overlay
          data[i + 3] = 0;
        } else {
          // Dark ink signature
          data[i] = 15;
          data[i + 1] = 23;
          data[i + 2] = 42;
          data[i + 3] = 255;
        }
      }

      ctx.putImageData(imgData, 0, 0);
      setProcessedSignature(canvas.toDataURL('image/png'));
    };
    img.src = sourceDataUrl;
  }, []);

  useEffect(() => {
    if (scannedImage && autoEnhance) {
      processImageThreshold(scannedImage, threshold);
    } else if (scannedImage && !autoEnhance) {
      setProcessedSignature(scannedImage);
    }
  }, [scannedImage, autoEnhance, threshold, processImageThreshold]);

  const takeCameraPhoto = () => {
    if (!videoRef.current) return;
    const video = videoRef.current;
    const canvas = document.createElement('canvas');
    canvas.width = video.videoWidth || 800;
    canvas.height = video.videoHeight || 600;

    const ctx = canvas.getContext('2d');
    if (ctx) {
      ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
      const rawUrl = canvas.toDataURL('image/png');
      setScannedImage(rawUrl);
      stopCamera();
    }
  };

  const retakeCameraPhoto = () => {
    setScannedImage(null);
    setProcessedSignature(null);
    startCamera();
  };

  const getCoordinates = (e: React.MouseEvent<HTMLCanvasElement> | React.TouchEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    if (!canvas) return { x: 0, y: 0 };
    const rect = canvas.getBoundingClientRect();
    
    const scaleX = canvas.width / rect.width;
    const scaleY = canvas.height / rect.height;

    let clientX, clientY;
    if ('touches' in e) {
      clientX = e.touches[0].clientX;
      clientY = e.touches[0].clientY;
    } else {
      clientX = (e as React.MouseEvent).clientX;
      clientY = (e as React.MouseEvent).clientY;
    }

    return {
      x: (clientX - rect.left) * scaleX,
      y: (clientY - rect.top) * scaleY
    };
  };

  const startDrawing = (e: React.MouseEvent<HTMLCanvasElement> | React.TouchEvent<HTMLCanvasElement>) => {
    e.preventDefault();
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const { x, y } = getCoordinates(e);

    ctx.lineWidth = 3;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.strokeStyle = '#0f172a';

    ctx.beginPath();
    ctx.moveTo(x, y);
    setIsDrawing(true);
  };

  const draw = (e: React.MouseEvent<HTMLCanvasElement> | React.TouchEvent<HTMLCanvasElement>) => {
    e.preventDefault();
    if (!isDrawing) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const { x, y } = getCoordinates(e);

    ctx.lineTo(x, y);
    ctx.stroke();
  };

  const stopDrawing = () => {
    setIsDrawing(false);
  };

  const clear = () => {
    if (mode === 'DRAW') {
      const canvas = canvasRef.current;
      if (!canvas) return;
      const ctx = canvas.getContext('2d');
      if (!ctx) return;
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(0, 0, canvas.width, canvas.height);
    } else if (mode === 'CAMERA') {
      setScannedImage(null);
      setProcessedSignature(null);
      startCamera();
    } else {
      setUploadedImage(null);
    }
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (event) => {
        const result = event.target?.result as string;
        setUploadedImage(result);
      };
      reader.readAsDataURL(file);
    }
  };

  const save = () => {
    if (mode === 'DRAW') {
      const canvas = canvasRef.current;
      if (!canvas) return;
      onSave(canvas.toDataURL('image/png'));
    } else if (mode === 'CAMERA') {
      const finalSig = processedSignature || scannedImage;
      if (!finalSig) {
        alert('لطفا ابتدا تصویر امضا را با دوربین اسکن کنید.');
        return;
      }
      onSave(finalSig);
    } else {
      if (!uploadedImage) {
        alert('لطفا ابتدا فایل تصویری امضا را انتخاب کنید.');
        return;
      }
      onSave(uploadedImage);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/85 backdrop-blur-sm p-4 dir-rtl">
      <div className="bg-[#141417] border border-white/10 p-5 md:p-6 w-full max-w-xl shadow-2xl rounded-sm max-h-[92vh] overflow-y-auto">
        <h3 className="text-base md:text-lg font-bold text-white mb-1 tracking-tight font-vazir flex items-center gap-2">
          {title}
        </h3>
        <p className="text-xs text-[#00e5ff] font-mono font-bold mb-4">// روش ثبت امضای رسمی: رسم دستی، اسکن هوشمند با دوربین یا بارگذاری فایل</p>

        {/* Mode Tabs */}
        <div className="flex border-b border-white/10 mb-4 text-xs font-bold overflow-x-auto">
          <button
            onClick={() => setMode('DRAW')}
            className={`px-3 py-2 border-b-2 font-vazir flex items-center gap-1.5 cursor-pointer whitespace-nowrap ${
              mode === 'DRAW' ? 'border-[#00e5ff] text-[#00e5ff]' : 'border-transparent text-white/60 hover:text-white'
            }`}
          >
            <PenTool className="w-4 h-4" /> رسم دستی با موس / لمس
          </button>
          <button
            onClick={() => setMode('CAMERA')}
            className={`px-3 py-2 border-b-2 font-vazir flex items-center gap-1.5 cursor-pointer whitespace-nowrap ${
              mode === 'CAMERA' ? 'border-[#00e5ff] text-[#00e5ff] bg-[#00e5ff]/10' : 'border-transparent text-white/60 hover:text-white'
            }`}
          >
            <Camera className="w-4 h-4 text-[#00e5ff]" /> 📷 اسکن با دوربین کاغذ امضا
          </button>
          <button
            onClick={() => setMode('UPLOAD')}
            className={`px-3 py-2 border-b-2 font-vazir flex items-center gap-1.5 cursor-pointer whitespace-nowrap ${
              mode === 'UPLOAD' ? 'border-[#00e5ff] text-[#00e5ff]' : 'border-transparent text-white/60 hover:text-white'
            }`}
          >
            <Upload className="w-4 h-4" /> بارگذاری فایل (PNG/JPG)
          </button>
        </div>

        {/* DRAW MODE */}
        {mode === 'DRAW' && (
          <div className="border border-white/20 overflow-hidden bg-white touch-none rounded-xs">
            <canvas
              ref={canvasRef}
              width={600}
              height={300}
              className="w-full h-[210px] cursor-crosshair"
              onMouseDown={startDrawing}
              onMouseMove={draw}
              onMouseUp={stopDrawing}
              onMouseLeave={stopDrawing}
              onTouchStart={startDrawing}
              onTouchMove={draw}
              onTouchEnd={stopDrawing}
            />
          </div>
        )}

        {/* CAMERA SCAN MODE */}
        {mode === 'CAMERA' && (
          <div className="space-y-3">
            {!scannedImage ? (
              <div className="relative border border-white/20 rounded bg-black overflow-hidden flex flex-col items-center justify-center min-h-[260px]">
                {cameraError ? (
                  <div className="p-6 text-center space-y-3">
                    <AlertCircle className="w-10 h-10 text-[#ff4d00] mx-auto" />
                    <p className="text-xs text-[#ff4d00] font-bold font-vazir">{cameraError}</p>
                    <p className="text-[0.7rem] text-white/60 font-vazir">
                      می‌توانید از تب «بارگذاری فایل» یا «رسم دستی» تصویر امضای خود را ثبت کنید.
                    </p>
                    <div className="flex justify-center gap-2 pt-2">
                      <button
                        type="button"
                        onClick={() => setMode('UPLOAD')}
                        className="px-3.5 py-1.5 bg-[#00e5ff] text-black text-xs font-bold rounded cursor-pointer font-vazir"
                      >
                        بارگذاری فایل
                      </button>
                      <button
                        type="button"
                        onClick={() => setMode('DRAW')}
                        className="px-3.5 py-1.5 bg-white/10 hover:bg-white/20 text-white text-xs font-bold rounded cursor-pointer font-vazir"
                      >
                        رسم دستی
                      </button>
                    </div>
                  </div>
                ) : (
                  <>
                    <video
                      ref={videoRef}
                      autoPlay
                      playsInline
                      className="w-full h-[260px] object-cover"
                    />
                    
                    {/* Frame Alignment Overlay */}
                    <div className="absolute inset-0 pointer-events-none border-2 border-dashed border-[#00e5ff]/60 m-6 rounded flex items-center justify-center">
                      <div className="bg-black/60 px-3 py-1 text-[0.7rem] text-[#00e5ff] font-vazir font-bold rounded">
                        کادر تنظیم امضای دستی روی کاغذ
                      </div>
                    </div>

                    <div className="absolute top-2 left-2 flex gap-2">
                      <button
                        type="button"
                        onClick={() => setFacingMode(prev => prev === 'environment' ? 'user' : 'environment')}
                        className="bg-black/70 hover:bg-black text-white p-2 rounded-full border border-white/20 transition-colors"
                        title="تغییر دوربین"
                      >
                        <SwitchCamera className="w-4 h-4" />
                      </button>
                    </div>

                    <div className="p-3 bg-[#141417] w-full border-t border-white/10 flex items-center justify-between">
                      <span className="text-[0.7rem] text-white/70 font-vazir">
                        امضای دستی روی کاغذ را جلوی دوربین قرار دهید.
                      </span>
                      <button
                        type="button"
                        onClick={takeCameraPhoto}
                        className="px-4 py-2 bg-[#00e5ff] text-black text-xs font-black rounded cursor-pointer hover:bg-[#00c8e0] flex items-center gap-1.5 font-vazir"
                      >
                        <Camera className="w-4 h-4" /> عکاسی و اسکن امضا
                      </button>
                    </div>
                  </>
                )}
              </div>
            ) : (
              <div className="space-y-3 bg-white/5 border border-white/10 p-3 rounded">
                <div className="text-xs font-bold text-white font-vazir flex items-center justify-between border-b border-white/10 pb-2">
                  <span className="flex items-center gap-1.5 text-[#00e5ff]">
                    <Sparkles className="w-4 h-4" /> پیش‌نمایش امضای اسکن‌شده
                  </span>
                  <button
                    type="button"
                    onClick={retakeCameraPhoto}
                    className="text-xs text-white/70 hover:text-white flex items-center gap-1 font-vazir cursor-pointer"
                  >
                    <RefreshCw className="w-3.5 h-3.5" /> اسکن مجدد
                  </button>
                </div>

                <div className="p-3 bg-white rounded border border-gray-300 flex items-center justify-center h-[180px] overflow-hidden">
                  <img
                    src={processedSignature || scannedImage}
                    alt="Scanned Signature"
                    className="max-h-[160px] max-w-full object-contain"
                  />
                </div>

                {/* Filter Controls */}
                <div className="p-2.5 bg-[#0c0c0e] border border-white/10 rounded space-y-2">
                  <label className="flex items-center gap-2 cursor-pointer text-xs text-white font-vazir">
                    <input
                      type="checkbox"
                      checked={autoEnhance}
                      onChange={(e) => setAutoEnhance(e.target.checked)}
                      className="accent-[#00e5ff] w-4 h-4"
                    />
                    <span className="font-bold">شفاف‌سازی هوشمند و حذف پس‌زمینه کاغذ سفید (Digital Ink Clean)</span>
                  </label>

                  {autoEnhance && (
                    <div className="flex items-center gap-3 pt-1">
                      <span className="text-[0.65rem] font-mono text-white/60">حساسیت حذف کاغذ:</span>
                      <input
                        type="range"
                        min="120"
                        max="240"
                        value={threshold}
                        onChange={(e) => setThreshold(Number(e.target.value))}
                        className="w-full accent-[#00e5ff] cursor-pointer"
                      />
                      <span className="text-[0.65rem] font-mono text-[#00e5ff] font-bold">{threshold}</span>
                    </div>
                  )}
                </div>
              </div>
            )}
          </div>
        )}

        {/* UPLOAD FILE MODE */}
        {mode === 'UPLOAD' && (
          <div className="border border-dashed border-white/25 p-6 bg-white/5 rounded-xs text-center space-y-4">
            <input
              type="file"
              ref={fileInputRef}
              onChange={handleFileUpload}
              accept="image/png, image/jpeg, image/jpg"
              className="hidden"
            />
            {uploadedImage ? (
              <div className="space-y-3">
                <div className="p-2 bg-white rounded flex items-center justify-center max-h-[160px] overflow-hidden border border-white/20">
                  <img src={uploadedImage} alt="Uploaded signature" className="max-h-[140px] object-contain" />
                </div>
                <button
                  onClick={() => fileInputRef.current?.click()}
                  className="text-xs text-[#00e5ff] hover:underline flex items-center justify-center gap-1 mx-auto font-vazir cursor-pointer"
                >
                  <RefreshCw className="w-3.5 h-3.5" /> تعویض تصویر امضا
                </button>
              </div>
            ) : (
              <div className="py-6 space-y-3">
                <Upload className="w-10 h-10 text-white/40 mx-auto" />
                <div>
                  <p className="text-xs font-bold text-white font-vazir">تصویر امضای رسمی اسکن‌شده خود را بارگذاری کنید</p>
                  <p className="text-[0.65rem] text-white/50 font-mono mt-1">فرمت‌های مجاز: PNG شفاف یا JPG (حداکثر ۵ مگابایت)</p>
                </div>
                <button
                  onClick={() => fileInputRef.current?.click()}
                  className="px-4 py-2 bg-[#00e5ff] text-black font-bold text-xs rounded-xs cursor-pointer hover:bg-[#00c8e0] transition-colors font-vazir"
                >
                  انتخاب فایل امضا
                </button>
              </div>
            )}
          </div>
        )}

        <div className="flex justify-between mt-6 gap-3">
          <button 
            onClick={clear} 
            className="btn-outline px-4 py-2.5 text-xs font-bold tracking-wider cursor-pointer font-vazir"
          >
            پاکسازی / مجدد
          </button>
          <div className="flex gap-2.5">
            <button 
              onClick={onCancel} 
              className="btn-outline px-4 py-2.5 text-xs font-bold tracking-wider cursor-pointer font-vazir"
            >
              انصراف
            </button>
            <button 
              onClick={save} 
              className="btn-primary px-5 py-2.5 text-xs font-black tracking-wider cursor-pointer font-vazir flex items-center gap-1.5"
            >
              <Check className="w-4 h-4" /> تایید و ثبت امضا
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

