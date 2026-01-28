"use client";

import { useState, useRef } from "react";
import { Upload, File as FileIcon, X, CheckCircle, AlertCircle, Loader2 } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export default function Home() {
  const [file, setFile] = useState<File | null>(null);
  const [isDragging, setIsDragging] = useState(false);
  const [isUploading, setIsUploading] = useState(false);
  const [uploadStatus, setUploadStatus] = useState<"idle" | "success" | "error">("idle");
  const [errorMessage, setErrorMessage] = useState("");
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      setFile(e.dataTransfer.files[0]);
      setUploadStatus("idle");
    }
  };

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      setFile(e.target.files[0]);
      setUploadStatus("idle");
    }
  };

  const clearFile = () => {
    setFile(null);
    setUploadStatus("idle");
    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  };

  const handleUpload = async () => {
    if (!file) return;

    setIsUploading(true);
    setErrorMessage("");

    // Standard FormData upload
    // Matches the robust backend implementation
    const formData = new FormData();
    formData.append("file", file);

    try {
      const response = await fetch("/api/upload", {
        method: "POST",
        body: formData,
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "Upload failed");
      }

      setUploadStatus("success");
      setTimeout(() => {
        clearFile();
        setUploadStatus("idle");
      }, 3000);
    } catch (error: any) {
      console.error(error);
      setUploadStatus("error");
      setErrorMessage(error.message || "Something went wrong");
    } finally {
      setIsUploading(false);
    }
  };

  return (
    <main className="min-h-screen bg-neutral-950 text-white flex flex-col items-center justify-center p-4 selection:bg-blue-500/30">
      <div className="w-full max-w-xl">
        <div className="mb-8 text-center space-y-2">
          <h1 className="text-4xl font-bold tracking-tight bg-gradient-to-r from-blue-400 to-indigo-500 bg-clip-text text-transparent">
            SecureSend
          </h1>
          <p className="text-neutral-400">Upload your files securely to Telegram</p>
        </div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-neutral-900/50 border border-neutral-800 rounded-3xl p-8 backdrop-blur-xl shadow-2xl shadow-black/50 overflow-hidden relative"
        >
          {/* Background Gradient Blob */}
          <div className="absolute -top-24 -right-24 w-64 h-64 bg-blue-500/10 rounded-full blur-3xl pointer-events-none" />
          <div className="absolute -bottom-24 -left-24 w-64 h-64 bg-indigo-500/10 rounded-full blur-3xl pointer-events-none" />

          <div className="relative z-10 space-y-6">
            <AnimatePresence mode="wait">
              {!file ? (
                <motion.div
                  key="dropzone"
                  initial={{ opacity: 0, scale: 0.95 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.95 }}
                >
                  <div
                    onClick={() => fileInputRef.current?.click()}
                    onDragOver={handleDragOver}
                    onDragLeave={handleDragLeave}
                    onDrop={handleDrop}
                    className={cn(
                      "group relative flex flex-col items-center justify-center w-full h-64 rounded-2xl border-2 border-dashed transition-all duration-300 cursor-pointer overflow-hidden",
                      isDragging
                        ? "border-blue-500 bg-blue-500/10"
                        : "border-neutral-700 hover:border-neutral-600 hover:bg-neutral-800/50"
                    )}
                  >
                    <div className="flex flex-col items-center justify-center pt-5 pb-6 space-y-3 z-10">
                      <div className={cn("p-4 rounded-full transition-colors duration-300", isDragging ? "bg-blue-500/20" : "bg-neutral-800 group-hover:bg-neutral-700")}>
                        <Upload className={cn("w-10 h-10 transition-colors duration-300", isDragging ? "text-blue-400" : "text-neutral-400 group-hover:text-neutral-300")} />
                      </div>
                      <div className="text-center space-y-1">
                        <p className="text-sm text-neutral-300 font-medium">
                          <span className="text-blue-400">Click to upload</span> or drag and drop
                        </p>
                        <p className="text-xs text-neutral-500">
                          Any file up to 50MB
                        </p>
                      </div>
                    </div>
                    <input
                      ref={fileInputRef}
                      type="file"
                      className="hidden"
                      onChange={handleFileSelect}
                    />
                  </div>
                </motion.div>
              ) : (
                <motion.div
                  key="file-preview"
                  initial={{ opacity: 0, scale: 0.95 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.95 }}
                  className="bg-neutral-800/50 rounded-2xl p-6 border border-neutral-700/50 relative group"
                >
                  <div className="flex items-start justify-between gap-4">
                    <div className="flex items-center gap-4 overflow-hidden">
                      <div className="p-3 bg-neutral-700/50 rounded-xl">
                        <FileIcon className="w-8 h-8 text-blue-400" />
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-medium text-white truncate">
                          {file.name}
                        </p>
                        <p className="text-xs text-neutral-400">
                          {(file.size / 1024 / 1024).toFixed(2)} MB
                        </p>
                      </div>
                    </div>
                    <button
                      onClick={clearFile}
                      disabled={isUploading || uploadStatus === 'success'}
                      className="p-1 rounded-full hover:bg-neutral-700 text-neutral-400 hover:text-white transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                      <X className="w-5 h-5" />
                    </button>
                  </div>

                  {uploadStatus === 'error' && (
                    <div className="mt-4 flex items-center gap-2 text-red-400 text-sm bg-red-400/10 p-3 rounded-lg border border-red-400/20">
                      <AlertCircle className="w-4 h-4 shrink-0" />
                      <span>{errorMessage}</span>
                    </div>
                  )}

                  {uploadStatus === 'success' && (
                    <motion.div
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      className="mt-4 flex items-center gap-2 text-green-400 text-sm bg-green-400/10 p-3 rounded-lg border border-green-400/20">
                      <CheckCircle className="w-4 h-4 shrink-0" />
                      <span>File sent to Telegram successfully!</span>
                    </motion.div>
                  )}
                </motion.div>
              )}
            </AnimatePresence>

            <button
              onClick={handleUpload}
              disabled={!file || isUploading || uploadStatus === 'success'}
              className={cn(
                "w-full py-4 px-6 rounded-xl font-medium text-sm transition-all duration-300 transform active:scale-[0.98] flex items-center justify-center gap-2",
                !file
                  ? "bg-neutral-800 text-neutral-500 cursor-not-allowed"
                  : isUploading
                    ? "bg-blue-500/50 text-white cursor-wait"
                    : uploadStatus === 'success'
                      ? "bg-green-500 text-white cursor-default"
                      : "bg-blue-600 hover:bg-blue-500 text-white shadow-lg shadow-blue-500/25"
              )}
            >
              {isUploading ? (
                <>
                  <Loader2 className="w-5 h-5 animate-spin" />
                  Sending...
                </>
              ) : uploadStatus === 'success' ? (
                <>
                  <CheckCircle className="w-5 h-5" />
                  Sent
                </>
              ) : (
                "Send to Telegram"
              )}
            </button>
          </div>
        </motion.div>

        <p className="mt-8 text-center text-xs text-neutral-600">
          Powered by Next.js & Telegram Bot API
        </p>
      </div>
    </main>
  );
}
