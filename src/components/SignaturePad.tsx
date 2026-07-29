import React, { useRef, useState, useEffect } from 'react';
import { Upload, PenTool, Check, RefreshCw } from 'lucide-react';

interface SignaturePadProps {
  title?: string;
  onSave: (dataUrl: string) => void;
  onCancel: () => void;
}

export default function SignaturePad({ title = 'ثبت و تایید امضای دیجیتال', onSave, onCancel }: SignaturePadProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [mode, setMode] = useState<'DRAW' | 'UPLOAD'>('DRAW');
  const [uploadedImage, setUploadedImage] = useState<string | null>(null);
  const [isDrawing, setIsDrawing] = useState(false);

  useEffect(() => {
    if (mode === 'DRAW') {
      const canvas = canvasRef.current;
      if (!canvas) return;
      const ctx = canvas.getContext('2d');
      if (!ctx) return;
      
      // Fill background with white
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(0, 0, canvas.width, canvas.height);
    }
  }, [mode]);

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
    } else {
      if (!uploadedImage) {
        alert('لطفا ابتدا فایل تصویری امضا را انتخاب کنید.');
        return;
      }
      onSave(uploadedImage);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm p-4 dir-rtl">
      <div className="bg-[#141417] border border-white/10 p-6 w-full max-w-lg shadow-2xl rounded-sm">
        <h3 className="text-lg font-bold text-white mb-1 tracking-tight font-vazir flex items-center gap-2">
          {title}
        </h3>
        <p className="text-xs text-[#00e5ff] font-mono font-bold mb-4">// انتخاب روش رسم یا بارگذاری فایل رسمی امضا</p>

        {/* Mode Tabs */}
        <div className="flex border-b border-white/10 mb-4 text-xs font-bold">
          <button
            onClick={() => setMode('DRAW')}
            className={`px-4 py-2 border-b-2 font-vazir flex items-center gap-1.5 cursor-pointer ${
              mode === 'DRAW' ? 'border-[#00e5ff] text-[#00e5ff]' : 'border-transparent text-white/60 hover:text-white'
            }`}
          >
            <PenTool className="w-4 h-4" /> رسم دستی با قلم/موس
          </button>
          <button
            onClick={() => setMode('UPLOAD')}
            className={`px-4 py-2 border-b-2 font-vazir flex items-center gap-1.5 cursor-pointer ${
              mode === 'UPLOAD' ? 'border-[#00e5ff] text-[#00e5ff]' : 'border-transparent text-white/60 hover:text-white'
            }`}
          >
            <Upload className="w-4 h-4" /> آپلود تصویر امضا (PNG/JPG)
          </button>
        </div>

        {mode === 'DRAW' ? (
          <div className="border border-white/20 overflow-hidden bg-white touch-none rounded-xs">
            <canvas
              ref={canvasRef}
              width={600}
              height={300}
              className="w-full h-[200px] cursor-crosshair"
              onMouseDown={startDrawing}
              onMouseMove={draw}
              onMouseUp={stopDrawing}
              onMouseLeave={stopDrawing}
              onTouchStart={startDrawing}
              onTouchMove={draw}
              onTouchEnd={stopDrawing}
            />
          </div>
        ) : (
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
                  className="text-xs text-[#00e5ff] hover:underline flex items-center justify-center gap-1 mx-auto font-vazir"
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
            پاکسازی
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
