"use client";

import React, { useState, useEffect } from "react";
import { createClient } from "@/lib/supabase/client";
import { uploadImage } from "@/lib/uploadImage";
import { useToast } from "@/components/Toast";
import { Plus, Trash2, Upload, Sparkles, AlertCircle, RefreshCw } from "lucide-react";
import Image from "next/image";

interface GalleryPhoto {
  id: string;
  url: string;
  caption: string;
  category: string;
  display_order: number;
}

const COMMON_CATEGORIES = ["Vibes", "Beverages", "Food", "Events", "Celebrations"];

export default function AdminGalleryPage() {
  const { showToast } = useToast();
  const [photos, setPhotos] = useState<GalleryPhoto[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  // Form States
  const [caption, setCaption] = useState("");
  const [category, setCategory] = useState("Vibes");
  const [customCategory, setCustomCategory] = useState("");
  const [displayOrder, setDisplayOrder] = useState("0");
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [previewURL, setPreviewURL] = useState("");
  const [showAddForm, setShowAddForm] = useState(false);
  const [isSaving, setIsSaving] = useState(false);

  const supabase = createClient();

  const fetchPhotos = async () => {
    setIsLoading(true);
    try {
      const { data, error } = await supabase
        .from("gallery_photos")
        .select("*")
        .order("display_order", { ascending: true });

      if (error) throw error;
      setPhotos(data || []);
    } catch (e: any) {
      console.error(e);
      showToast(e.message || "Failed to load gallery photos.", "error");
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchPhotos();
  }, []);

  const handleResetForm = () => {
    setCaption("");
    setCategory("Vibes");
    setCustomCategory("");
    setDisplayOrder("0");
    setSelectedFile(null);
    setPreviewURL("");
    setShowAddForm(false);
  };

  const handleSavePhoto = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedFile && !previewURL) {
      showToast("Please select a media photo to upload.", "error");
      return;
    }

    setIsSaving(true);
    try {
      let finalImgURL = previewURL;

      if (selectedFile) {
        showToast("Uploading media asset...", "info");
        finalImgURL = await uploadImage(selectedFile, "gallery");
      }

      const finalCategory = category === "custom" ? customCategory.trim().charAt(0).toUpperCase() + customCategory.trim().slice(1) : category;

      if (!finalCategory) {
        showToast("Please specify a category.", "error");
        setIsSaving(false);
        return;
      }

      const payload = {
        url: finalImgURL,
        caption: caption.trim(),
        category: finalCategory,
        display_order: parseInt(displayOrder) || 0,
      };

      const { error } = await supabase.from("gallery_photos").insert(payload);
      if (error) throw error;

      showToast("Gallery photo published successfully.", "success");
      handleResetForm();
      fetchPhotos();
    } catch (e: any) {
      console.error(e);
      showToast(e.message || "Failed to save photo.", "error");
    } finally {
      setIsSaving(false);
    }
  };

  const handleDeletePhoto = async (photo: GalleryPhoto) => {
    if (!confirm("Are you sure you want to permanently delete this photo from the gallery?")) return;

    try {
      // 1. Delete from database
      const { error: dbError } = await supabase.from("gallery_photos").delete().eq("id", photo.id);
      if (dbError) throw dbError;

      // 2. Try to parse filename out of Supabase public URL and delete from storage
      // Format: .../storage/v1/object/public/bruhaus-media/gallery/12345-name.jpg
      if (photo.url.includes("bruhaus-media")) {
        const parts = photo.url.split("bruhaus-media/");
        if (parts.length > 1) {
          const filePath = parts[1];
          const { error: storageError } = await supabase.storage
            .from("bruhaus-media")
            .remove([filePath]);
          
          if (storageError) {
            console.warn("Storage deletion warning:", storageError);
          }
        }
      }

      showToast("Photo deleted successfully.", "info");
      fetchPhotos();
    } catch (e: any) {
      console.error(e);
      showToast(e.message || "Failed to delete photo.", "error");
    }
  };

  return (
    <div className="flex flex-col gap-10">
      {/* Header Banner */}
      <div className="flex flex-col gap-2">
        <span className="text-[10px] tracking-widest uppercase font-bold text-forest-light flex items-center gap-2">
          <Sparkles size={12} className="text-forest-light animate-pulse" /> Roastery Database
        </span>
        <h1 className="font-serif text-3xl md:text-4xl text-cream font-bold leading-tight">
          Vibes Gallery Admin
        </h1>
        <p className="text-xs text-cream/50 leading-relaxed font-light">
          Manage the visual archive of Uji matcha sessions, roastery interior details, and upscale speakeasy moments.
        </p>
      </div>

      {isLoading ? (
        <div className="flex flex-col gap-4">
          <div className="h-12 bg-white/5 rounded animate-pulse" />
          <div className="h-64 bg-white/5 rounded animate-pulse" />
        </div>
      ) : (
        <div className="flex flex-col gap-6">
          <div className="flex justify-between items-center border-b border-white/5 pb-4">
            <h3 className="font-serif text-sm font-semibold text-cream">Visual Catalog ({photos.length} photos)</h3>
            <button
              onClick={() => {
                if (showAddForm) {
                  handleResetForm();
                } else {
                  setShowAddForm(true);
                }
              }}
              className="px-4 py-2 rounded bg-forest/20 border border-forest-light/30 hover:bg-forest/35 text-forest-light text-xs font-bold transition-all flex items-center gap-1.5 cursor-none"
            >
              <Plus size={14} /> {showAddForm ? "Close Editor" : "Upload New Photo"}
            </button>
          </div>

          {/* Upload Form */}
          {showAddForm && (
            <form onSubmit={handleSavePhoto} className="glass-panel p-6 rounded-xl border border-white/5 shadow-xl flex flex-col gap-4 text-xs">
              <h4 className="font-serif text-xs font-semibold text-forest-light uppercase tracking-wider mb-2 border-b border-white/5 pb-2">
                Publish a New Vibe Photo
              </h4>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {/* Left Form Elements */}
                <div className="flex flex-col gap-4">
                  <div className="flex flex-col gap-1.5">
                    <label className="text-[9px] uppercase tracking-widest text-cream/40 font-bold">Caption Description *</label>
                    <input
                      type="text"
                      required
                      value={caption}
                      onChange={(e) => setCaption(e.target.value)}
                      placeholder="E.g. Slow pour double espresso shot at sunset..."
                      className="bg-dark border border-white/10 px-4 py-2.5 text-xs text-cream rounded focus:outline-none focus:border-forest-light transition-colors"
                    />
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div className="flex flex-col gap-1.5">
                      <label className="text-[9px] uppercase tracking-widest text-cream/40 font-bold">Category Group *</label>
                      <select
                        value={category}
                        onChange={(e) => setCategory(e.target.value)}
                        className="bg-dark border border-white/10 px-4 py-2.5 text-xs text-cream rounded focus:outline-none focus:border-forest-light transition-colors"
                      >
                        {COMMON_CATEGORIES.map((c) => (
                          <option key={c} value={c}>{c}</option>
                        ))}
                        <option value="custom">Custom Category...</option>
                      </select>
                    </div>

                    <div className="flex flex-col gap-1.5">
                      <label className="text-[9px] uppercase tracking-widest text-cream/40 font-bold">Display Order Sorting *</label>
                      <input
                        type="number"
                        required
                        value={displayOrder}
                        onChange={(e) => setDisplayOrder(e.target.value)}
                        className="bg-dark border border-white/10 px-4 py-2.5 text-xs text-cream rounded focus:outline-none focus:border-forest-light transition-colors"
                      />
                    </div>
                  </div>

                  {category === "custom" && (
                    <div className="flex flex-col gap-1.5">
                      <label className="text-[9px] uppercase tracking-widest text-cream/40 font-bold">Custom Category Name *</label>
                      <input
                        type="text"
                        required
                        value={customCategory}
                        onChange={(e) => setCustomCategory(e.target.value)}
                        placeholder="E.g. interior, ritual"
                        className="bg-dark border border-white/10 px-4 py-2.5 text-xs text-cream rounded focus:outline-none focus:border-forest-light transition-colors"
                      />
                    </div>
                  )}
                </div>

                {/* Right Media Selector */}
                <div className="flex flex-col gap-2 p-4 bg-white/5 rounded-lg border border-white/5 justify-center items-center min-h-[180px] relative">
                  {previewURL ? (
                    <div className="relative w-full h-44 rounded overflow-hidden border border-white/10 bg-dark">
                      <Image src={previewURL} alt="Gallery Preview" fill className="object-cover" />
                      <button
                        type="button"
                        onClick={() => {
                          setSelectedFile(null);
                          setPreviewURL("");
                        }}
                        className="absolute top-2 right-2 bg-dark/80 hover:bg-red-950/80 text-cream/70 hover:text-red-400 p-1.5 rounded-full transition-colors border border-white/10 cursor-none"
                      >
                        <Trash2 size={12} />
                      </button>
                    </div>
                  ) : (
                    <div className="flex flex-col items-center gap-3 py-6">
                      <div className="p-3 bg-white/5 rounded-full border border-white/10 text-forest-light animate-pulse">
                        <Upload size={20} />
                      </div>
                      <div className="text-center">
                        <input
                          type="file"
                          accept="image/*"
                          required
                          id="gallery-file-picker"
                          onChange={(e) => {
                            if (e.target.files && e.target.files[0]) {
                              setSelectedFile(e.target.files[0]);
                              setPreviewURL(URL.createObjectURL(e.target.files[0]));
                            }
                          }}
                          className="hidden"
                        />
                        <label
                          htmlFor="gallery-file-picker"
                          className="px-4 py-2 bg-forest hover:bg-forest-light text-cream border border-forest-light/30 font-bold uppercase text-[9px] tracking-widest rounded cursor-none transition-all duration-200"
                        >
                          Select Image File
                        </label>
                        <p className="text-[8px] text-cream/30 mt-2">Accepts PNG/JPEG images up to 5MB. Pre-processes cleanly.</p>
                      </div>
                    </div>
                  )}
                </div>
              </div>

              {/* Actions */}
              <div className="flex justify-end gap-3 mt-4 border-t border-white/5 pt-4">
                <button
                  type="button"
                  onClick={handleResetForm}
                  className="px-5 py-2 glass-panel hover:bg-white/5 border border-white/10 text-cream font-bold uppercase text-[9px] tracking-wider rounded"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isSaving}
                  className="px-6 py-2 bg-forest hover:bg-forest-light disabled:bg-forest/50 disabled:cursor-not-allowed text-cream border border-forest-light/30 font-bold uppercase text-[9px] tracking-wider rounded flex items-center gap-2"
                >
                  {isSaving ? (
                    <>
                      <RefreshCw size={10} className="animate-spin" />
                      <span>Uploading Vibe...</span>
                    </>
                  ) : (
                    "Publish to Gallery"
                  )}
                </button>
              </div>
            </form>
          )}

          {/* Grid list of images */}
          {photos.length === 0 ? (
            <div className="flex flex-col items-center justify-center p-16 bg-white/5 rounded-xl border border-white/5 gap-3">
              <AlertCircle size={28} className="text-cream/30" />
              <p className="text-xs text-cream/50 italic font-light">No vibe photos uploaded to catalog. Upload one above.</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
              {photos.map((photo) => (
                <div
                  key={photo.id}
                  className="glass-panel rounded-xl border border-white/5 overflow-hidden flex flex-col justify-between group shadow-lg hover:border-forest-light/20 transition-all duration-300"
                >
                  {/* Image frame */}
                  <div className="relative w-full h-44 bg-dark border-b border-white/5 overflow-hidden">
                    <Image
                      src={photo.url}
                      alt={photo.caption}
                      fill
                      className="object-cover group-hover:scale-102 transition-transform duration-500 brightness-95"
                    />
                    <span className="absolute top-2.5 left-2.5 bg-dark-pure/80 backdrop-blur-md px-2.5 py-1 text-[8px] uppercase tracking-widest text-emerald-400 rounded font-semibold border border-white/5">
                      {photo.category}
                    </span>
                  </div>

                  {/* Body details */}
                  <div className="p-4 flex flex-col gap-3 justify-between flex-grow">
                    <div className="flex flex-col gap-1">
                      <p className="text-[10px] text-cream/80 font-light leading-relaxed line-clamp-2 min-h-[30px]" title={photo.caption}>
                        {photo.caption || <span className="italic text-cream/30">No caption provided.</span>}
                      </p>
                      <span className="text-[8px] font-mono text-cream/35">Sort display order: {photo.display_order}</span>
                    </div>

                    <div className="flex justify-end pt-2 border-t border-white/5">
                      <button
                        onClick={() => handleDeletePhoto(photo)}
                        className="px-2.5 py-1.5 bg-red-950/20 hover:bg-red-950/40 text-red-400 border border-red-500/10 hover:border-red-500/20 rounded text-[9px] uppercase tracking-wider font-semibold transition-all flex items-center gap-1 cursor-none"
                      >
                        <Trash2 size={10} /> Delete Photo
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
