import React, { useState, useRef } from 'react';
import { UploadCloud, Camera, Image as ImageIcon, Loader2 } from 'lucide-react';

interface ImageUploaderProps {
  onImageSelected: (file: File, base64: string) => void;
  isLoading: boolean;
}

const ImageUploader: React.FC<ImageUploaderProps> = ({ onImageSelected, isLoading }) => {
  const [dragActive, setDragActive] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  const handleDrag = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === "dragenter" || e.type === "dragover") {
      setDragActive(true);
    } else if (e.type === "dragleave") {
      setDragActive(false);
    }
  };

  const processFile = (file: File) => {
    if (!file.type.startsWith('image/')) {
      alert("Please upload an image file");
      return;
    }

    const reader = new FileReader();
    reader.onloadend = () => {
      const base64String = reader.result as string;
      onImageSelected(file, base64String);
    };
    reader.readAsDataURL(file);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      processFile(e.dataTransfer.files[0]);
    }
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    e.preventDefault();
    if (e.target.files && e.target.files[0]) {
      processFile(e.target.files[0]);
    }
  };

  return (
    <div 
      className={`relative group border-2 border-dashed rounded-2xl transition-all duration-300 ease-in-out
        ${dragActive 
          ? 'border-blue-500 bg-blue-50/50 scale-[1.01]' 
          : 'border-slate-300 bg-white hover:border-slate-400 hover:bg-slate-50'
        }
        ${isLoading ? 'opacity-50 pointer-events-none' : 'cursor-pointer'}
        h-80 flex flex-col items-center justify-center p-6 text-center`}
      onDragEnter={handleDrag}
      onDragLeave={handleDrag}
      onDragOver={handleDrag}
      onDrop={handleDrop}
      onClick={() => inputRef.current?.click()}
    >
      <input 
        ref={inputRef}
        type="file" 
        className="hidden" 
        accept="image/*"
        onChange={handleChange} 
        disabled={isLoading}
      />
      
      {isLoading ? (
        <div className="flex flex-col items-center space-y-4">
          <div className="relative">
            <div className="w-16 h-16 border-4 border-slate-200 border-t-blue-600 rounded-full animate-spin"></div>
            <div className="absolute inset-0 flex items-center justify-center">
              <div className="w-8 h-8 bg-blue-100 rounded-full animate-pulse"></div>
            </div>
          </div>
          <p className="text-lg font-medium text-slate-600 animate-pulse">Analyzing appliance...</p>
        </div>
      ) : (
        <>
          <div className="mb-6 p-4 bg-blue-50 text-blue-600 rounded-full ring-4 ring-blue-50/50 group-hover:scale-110 transition-transform duration-300">
            <UploadCloud className="w-10 h-10" />
          </div>
          <h3 className="text-xl font-semibold text-slate-900 mb-2">
            Upload Appliance Photo
          </h3>
          <p className="text-slate-500 max-w-xs mx-auto mb-6">
            Drag and drop your image here, or click to browse. Works with photos of fridges, washers, dryers, etc.
          </p>
          <div className="flex gap-3">
             <button className="px-4 py-2 bg-white border border-slate-200 shadow-sm rounded-lg text-sm font-medium text-slate-700 flex items-center gap-2 hover:bg-slate-50">
               <ImageIcon className="w-4 h-4" /> Gallery
             </button>
             <button className="px-4 py-2 bg-blue-600 shadow-sm shadow-blue-200 rounded-lg text-sm font-medium text-white flex items-center gap-2 hover:bg-blue-700">
               <Camera className="w-4 h-4" /> Camera
             </button>
          </div>
        </>
      )}
    </div>
  );
};

export default ImageUploader;
