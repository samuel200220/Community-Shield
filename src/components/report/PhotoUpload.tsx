"use client";
// ============================================================
// Composant — Upload de photo (optionnel)
// ============================================================
import { useState, useRef } from "react";
import { Camera, Upload, X, Image as ImageIcon } from "lucide-react";
import { ref, uploadBytes, getDownloadURL } from "firebase/storage";
import { storage } from "@/lib/firebase/client";
import { compressImage, generateId } from "@/lib/utils";
import { cn } from "@/lib/utils";

interface PhotoUploadProps {
  value: string | null;
  onChange: (url: string | null) => void;
}

export function PhotoUpload({ value, onChange }: PhotoUploadProps) {
  const [uploading, setUploading] = useState(false);
  const [preview, setPreview] = useState<string | null>(value);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFile = async (file: File) => {
    if (!file.type.startsWith("image/")) return;

    setUploading(true);
    try {
      // Compression avant upload
      const compressed = await compressImage(file);
      const filename = `reports/${generateId()}.jpg`;
      const storageRef = ref(storage, filename);

      await uploadBytes(storageRef, compressed);
      const url = await getDownloadURL(storageRef);

      setPreview(url);
      onChange(url);
    } catch {
      // Erreur silencieuse — la photo est optionnelle
    } finally {
      setUploading(false);
    }
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) handleFile(file);
  };

  const removePhoto = () => {
    setPreview(null);
    onChange(null);
    if (fileInputRef.current) fileInputRef.current.value = "";
  };

  return (
    <div>
      <input
        ref={fileInputRef}
        type="file"
        accept="image/*"
        capture="environment"
        onChange={handleInputChange}
        className="hidden"
        aria-label="Sélectionner une photo"
      />

      {preview ? (
        /* Aperçu de la photo */
        <div className="relative rounded-2xl overflow-hidden border-2 border-gray-200">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={preview}
            alt="Photo du signalement"
            className="w-full h-48 object-cover"
          />
          <button
            type="button"
            onClick={removePhoto}
            className="absolute top-2 right-2 w-8 h-8 bg-black/60 rounded-full flex items-center justify-center text-white hover:bg-black/80 transition-colors cursor-pointer"
            aria-label="Supprimer la photo"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      ) : (
        /* Zone de dépôt */
        <div className="grid grid-cols-2 gap-3">
          <button
            type="button"
            onClick={() => {
              if (fileInputRef.current) {
                fileInputRef.current.setAttribute("capture", "environment");
                fileInputRef.current.click();
              }
            }}
            disabled={uploading}
            className={cn(
              "flex flex-col items-center gap-2 p-5 rounded-2xl border-2 border-dashed border-gray-300",
              "hover:border-blue-400 hover:bg-blue-50 transition-colors cursor-pointer",
              uploading && "opacity-50 cursor-not-allowed"
            )}
          >
            <Camera className="w-6 h-6 text-gray-400" />
            <span className="text-sm text-gray-600 font-medium">Prendre une photo</span>
          </button>

          <button
            type="button"
            onClick={() => {
              if (fileInputRef.current) {
                fileInputRef.current.removeAttribute("capture");
                fileInputRef.current.click();
              }
            }}
            disabled={uploading}
            className={cn(
              "flex flex-col items-center gap-2 p-5 rounded-2xl border-2 border-dashed border-gray-300",
              "hover:border-blue-400 hover:bg-blue-50 transition-colors cursor-pointer",
              uploading && "opacity-50 cursor-not-allowed"
            )}
          >
            {uploading ? (
              <>
                <div className="w-6 h-6 border-2 border-blue-500 border-t-transparent rounded-full animate-spin" />
                <span className="text-sm text-gray-600">Upload...</span>
              </>
            ) : (
              <>
                <Upload className="w-6 h-6 text-gray-400" />
                <span className="text-sm text-gray-600 font-medium">Galerie</span>
              </>
            )}
          </button>
        </div>
      )}

      <p className="mt-2 text-xs text-gray-400 flex items-center gap-1">
        <ImageIcon className="w-3 h-3" />
        Photo optionnelle — compressée automatiquement
      </p>
    </div>
  );
}
