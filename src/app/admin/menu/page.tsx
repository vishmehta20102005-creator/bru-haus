"use client";

import React, { useState, useEffect } from "react";
import { createClient } from "@/lib/supabase/client";
import { uploadImage } from "@/lib/uploadImage";
import { useToast } from "@/components/Toast";
import { Plus, Edit2, Trash2, Check, X, Upload, Sparkles, AlertCircle } from "lucide-react";
import Image from "next/image";

interface Category {
  id: string;
  name: string;
  display_order: number;
}

interface MenuItem {
  id: string;
  category_id: string;
  name: string;
  price: number;
  description: string;
  image_url: string;
  is_available: boolean;
  is_featured: boolean;
  display_order: number;
  ingredients: string;
  allergens: string;
}

export default function AdminMenuPage() {
  const { showToast } = useToast();
  const [categories, setCategories] = useState<Category[]>([]);
  const [menuItems, setMenuItems] = useState<MenuItem[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  // Form States - Category
  const [editingCategory, setEditingCategory] = useState<Category | null>(null);
  const [catName, setCatName] = useState("");
  const [catOrder, setCatOrder] = useState("0");
  const [showAddCat, setShowAddCat] = useState(false);

  // Form States - Menu Item
  const [editingItem, setEditingItem] = useState<MenuItem | null>(null);
  const [itemTitle, setItemTitle] = useState("");
  const [itemCategoryId, setItemCategoryId] = useState("");
  const [itemPrice, setItemPrice] = useState("");
  const [itemDesc, setItemDesc] = useState("");
  const [itemOrigin, setItemOrigin] = useState("");
  const [itemOrder, setItemOrder] = useState("0");
  const [itemTastingNotes, setItemTastingNotes] = useState("");
  const [itemIngredients, setItemIngredients] = useState("");
  const [itemAllergens, setItemAllergens] = useState("");
  const [itemAvailable, setItemAvailable] = useState(true);
  const [itemFeatured, setItemFeatured] = useState(false);
  const [itemFile, setItemFile] = useState<File | null>(null);
  const [itemImageURL, setItemImageURL] = useState("");
  const [showAddItem, setShowAddItem] = useState(false);
  const [isSavingItem, setIsSavingItem] = useState(false);

  const supabase = createClient();

  const fetchData = async () => {
    setIsLoading(true);
    try {
      // Parallel fetches
      const [catRes, itemRes] = await Promise.all([
        supabase.from("menu_categories").select("*").order("display_order", { ascending: true }),
        supabase.from("menu_items").select("*").order("display_order", { ascending: true }),
      ]);

      if (catRes.error) throw catRes.error;
      if (itemRes.error) throw itemRes.error;

      setCategories(catRes.data || []);
      setMenuItems(itemRes.data || []);
    } catch (e: any) {
      console.error(e);
      showToast(e.message || "Failed to load menu details.", "error");
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  // CATEGORY CRUD
  const handleSaveCategory = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!catName) return;

    try {
      if (editingCategory) {
        // Edit
        const { error } = await supabase
          .from("menu_categories")
          .update({ name: catName, display_order: parseInt(catOrder) || 0 })
          .eq("id", editingCategory.id);
        if (error) throw error;
        showToast("Category updated successfully.", "success");
      } else {
        // Create
        const { error } = await supabase
          .from("menu_categories")
          .insert({ name: catName, display_order: parseInt(catOrder) || 0 });
        if (error) throw error;
        showToast("Category created successfully.", "success");
      }
      setCatName("");
      setCatOrder("0");
      setEditingCategory(null);
      setShowAddCat(false);
      fetchData();
    } catch (e: any) {
      showToast(e.message || "Failed to save category.", "error");
    }
  };

  const handleDeleteCategory = async (id: string) => {
    if (!confirm("Delete this category? Items attached will remain in the database under no category.")) return;
    try {
      const { error } = await supabase.from("menu_categories").delete().eq("id", id);
      if (error) throw error;
      showToast("Category deleted.", "info");
      fetchData();
    } catch (e: any) {
      showToast(e.message || "Failed to delete category.", "error");
    }
  };

  // MENU ITEM CRUD
  const handleSaveItem = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!itemTitle || !itemCategoryId || !itemPrice) {
      showToast("Please fill in required fields.", "error");
      return;
    }

    setIsSavingItem(true);
    try {
      let finalImgURL = itemImageURL;

      // Handle image upload if selected
      if (itemFile) {
        showToast("Uploading media asset...", "info");
        finalImgURL = await uploadImage(itemFile, "menu");
      }

      const itemPayload = {
        category_id: itemCategoryId,
        name: itemTitle,
        price: parseInt(itemPrice) || 0,
        description: itemDesc,
        image_url: finalImgURL,
        is_available: itemAvailable,
        is_featured: itemFeatured,
        display_order: parseInt(itemOrder) || 0,
        ingredients: itemIngredients.trim(),
        allergens: itemAllergens.trim(),
      };

      if (editingItem) {
        // Edit
        const { error } = await supabase
          .from("menu_items")
          .update(itemPayload)
          .eq("id", editingItem.id);
        if (error) throw error;
        showToast("Menu item updated.", "success");
      } else {
        // Create
        const { error } = await supabase
          .from("menu_items")
          .insert(itemPayload);
        if (error) throw error;
        showToast("Menu item created.", "success");
      }

      handleResetItemForm();
      fetchData();
    } catch (e: any) {
      console.error(e);
      showToast(e.message || "Failed to save item.", "error");
    } finally {
      setIsSavingItem(false);
    }
  };

  const handleToggleAvailable = async (item: MenuItem) => {
    try {
      const { error } = await supabase
        .from("menu_items")
        .update({ is_available: !item.is_available })
        .eq("id", item.id);
      if (error) throw error;
      showToast(`${item.name} available status toggled.`, "success");
      fetchData();
    } catch (e: any) {
      showToast(e.message || "Failed to toggle status.", "error");
    }
  };

  const handleToggleFeatured = async (item: MenuItem) => {
    try {
      const { error } = await supabase
        .from("menu_items")
        .update({ is_featured: !item.is_featured })
        .eq("id", item.id);
      if (error) throw error;
      showToast(`${item.name} featured status toggled.`, "success");
      fetchData();
    } catch (e: any) {
      showToast(e.message || "Failed to toggle status.", "error");
    }
  };

  const handleDeleteItem = async (id: string) => {
    if (!confirm("Delete this item permanently?")) return;
    try {
      const { error } = await supabase.from("menu_items").delete().eq("id", id);
      if (error) throw error;
      showToast("Item deleted.", "info");
      fetchData();
    } catch (e: any) {
      showToast(e.message || "Failed to delete item.", "error");
    }
  };

  const handleEditItemTrigger = (item: MenuItem) => {
    setEditingItem(item);
    setItemTitle(item.name);
    setItemCategoryId(item.category_id);
    setItemPrice(String(item.price));
    setItemDesc(item.description);
    setItemOrigin("");
    setItemOrder(String(item.display_order));
    setItemTastingNotes("");
    setItemIngredients(item.ingredients || "");
    setItemAllergens(item.allergens || "");
    setItemAvailable(item.is_available);
    setItemFeatured(item.is_featured);
    setItemImageURL(item.image_url || "");
    setShowAddItem(true);
  };

  const handleResetItemForm = () => {
    setEditingItem(null);
    setItemTitle("");
    setItemCategoryId("");
    setItemPrice("");
    setItemDesc("");
    setItemOrigin("");
    setItemOrder("0");
    setItemTastingNotes("");
    setItemIngredients("");
    setItemAllergens("");
    setItemAvailable(true);
    setItemFeatured(false);
    setItemFile(null);
    setItemImageURL("");
    setShowAddItem(false);
  };

  return (
    <div className="flex flex-col gap-10">
      {/* 1. Header Banner */}
      <div className="flex flex-col gap-2">
        <span className="text-[10px] tracking-widest uppercase font-bold text-forest-light flex items-center gap-2">
          <Sparkles size={12} className="text-forest-light animate-pulse" /> Roastery Database
        </span>
        <h1 className="font-serif text-3xl md:text-4xl text-cream font-bold leading-tight">
          Menu Catalog Management
        </h1>
        <p className="text-xs text-cream/50 leading-relaxed font-light">
          Create, edit, and organize categories and flipping cards cataloged on the public sensory Menu.
        </p>
      </div>

      {isLoading ? (
        <div className="flex flex-col gap-4">
          <div className="h-10 bg-white/5 rounded animate-pulse" />
          <div className="h-64 bg-white/5 rounded animate-pulse" />
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
          
          {/* Left panel - Categories */}
          <div className="lg:col-span-4 flex flex-col gap-6">
            <div className="glass-panel p-6 rounded-xl border border-white/5 shadow-xl flex flex-col gap-4">
              <div className="flex justify-between items-center border-b border-white/5 pb-3">
                <h3 className="font-serif text-sm font-semibold text-cream">Menu Categories</h3>
                <button
                  onClick={() => {
                    setEditingCategory(null);
                    setCatName("");
                    setCatOrder("0");
                    setShowAddCat(!showAddCat);
                  }}
                  className="p-1 rounded bg-forest/20 border border-forest-light/30 hover:bg-forest/35 text-forest-light text-xs font-bold transition-all flex items-center gap-1 cursor-none"
                >
                  <Plus size={12} /> {showAddCat ? "Close" : "Add"}
                </button>
              </div>

              {showAddCat && (
                <form onSubmit={handleSaveCategory} className="flex flex-col gap-3 p-3 bg-white/5 rounded border border-white/5">
                  <div className="flex flex-col gap-1">
                    <label className="text-[8px] uppercase tracking-wider text-cream/40 font-bold">Category Name</label>
                    <input
                      type="text"
                      required
                      value={catName}
                      onChange={(e) => setCatName(e.target.value)}
                      placeholder="E.g. Matcha Lab, Food"
                      className="bg-dark border border-white/10 px-3 py-1.5 text-xs text-cream rounded focus:outline-none focus:border-forest-light transition-colors"
                    />
                  </div>
                  <div className="flex flex-col gap-1">
                    <label className="text-[8px] uppercase tracking-wider text-cream/40 font-bold">Display Order (Sorting)</label>
                    <input
                      type="number"
                      required
                      value={catOrder}
                      onChange={(e) => setCatOrder(e.target.value)}
                      className="bg-dark border border-white/10 px-3 py-1.5 text-xs text-cream rounded focus:outline-none focus:border-forest-light transition-colors"
                    />
                  </div>
                  <button type="submit" className="w-full py-2 bg-forest hover:bg-forest-light text-cream font-bold text-[10px] tracking-widest uppercase transition-all duration-200 border border-forest-light/30 rounded">
                    {editingCategory ? "Update Category" : "Create Category"}
                  </button>
                </form>
              )}

              {categories.length === 0 ? (
                <p className="text-[10px] text-cream/30 italic text-center py-6">No categories found. Create one to begin.</p>
              ) : (
                <div className="flex flex-col gap-2">
                  {categories.map((cat) => (
                    <div key={cat.id} className="flex justify-between items-center p-2.5 rounded bg-white/5 border border-white/5 text-xs">
                      <div>
                        <span className="font-semibold text-cream">{cat.name}</span>
                        <span className="text-[9px] text-cream/40 block">Order: {cat.display_order}</span>
                      </div>
                      <div className="flex gap-1.5">
                        <button
                          onClick={() => {
                            setEditingCategory(cat);
                            setCatName(cat.name);
                            setCatOrder(String(cat.display_order));
                            setShowAddCat(true);
                          }}
                          className="p-1 hover:text-forest-light text-cream/50 transition-colors"
                        >
                          <Edit2 size={12} />
                        </button>
                        <button
                          onClick={() => handleDeleteCategory(cat.id)}
                          className="p-1 hover:text-red-400 text-cream/50 transition-colors"
                        >
                          <Trash2 size={12} />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* Right Panel - Menu Items */}
          <div className="lg:col-span-8 flex flex-col gap-6">
            <div className="glass-panel p-6 rounded-xl border border-white/5 shadow-xl flex flex-col gap-4">
              <div className="flex justify-between items-center border-b border-white/5 pb-3">
                <h3 className="font-serif text-sm font-semibold text-cream">Menu Items Catalog</h3>
                <button
                  onClick={() => {
                    if (showAddItem) {
                      handleResetItemForm();
                    } else {
                      setShowAddItem(true);
                    }
                  }}
                  className="p-1.5 rounded bg-forest/20 border border-forest-light/30 hover:bg-forest/35 text-forest-light text-xs font-bold transition-all flex items-center gap-1 cursor-none"
                >
                  <Plus size={12} /> {showAddItem ? "Close Editor" : "Add Menu Item"}
                </button>
              </div>

              {/* Menu Item Form Editor */}
              {showAddItem && (
                <form onSubmit={handleSaveItem} className="flex flex-col gap-4 p-5 bg-white/5 rounded-lg border border-white/5 text-xs">
                  <h4 className="font-serif text-xs font-semibold text-forest-light uppercase tracking-wider mb-2 border-b border-white/5 pb-1">
                    {editingItem ? `Editing: ${editingItem.name}` : "Create New Menu Item"}
                  </h4>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="flex flex-col gap-1.5">
                      <label className="text-[9px] uppercase tracking-widest text-cream/40 font-bold">Item Title *</label>
                      <input
                        type="text"
                        required
                        value={itemTitle}
                        onChange={(e) => setItemTitle(e.target.value)}
                        placeholder="E.g. Matcha Latte"
                        className="bg-dark border border-white/10 px-4 py-2 text-xs text-cream rounded focus:outline-none focus:border-forest-light transition-colors"
                      />
                    </div>

                    <div className="flex flex-col gap-1.5">
                      <label className="text-[9px] uppercase tracking-widest text-cream/40 font-bold">Category *</label>
                      <select
                        required
                        value={itemCategoryId}
                        onChange={(e) => setItemCategoryId(e.target.value)}
                        className="bg-dark border border-white/10 px-4 py-2.5 text-xs text-cream rounded focus:outline-none focus:border-forest-light transition-colors"
                      >
                        <option value="">Select Category</option>
                        {categories.map((cat) => (
                           <option key={cat.id} value={cat.id}>{cat.name}</option>
                        ))}
                      </select>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    <div className="flex flex-col gap-1.5">
                      <label className="text-[9px] uppercase tracking-widest text-cream/40 font-bold">Price (INR) *</label>
                      <input
                        type="number"
                        required
                        value={itemPrice}
                        onChange={(e) => setItemPrice(e.target.value)}
                        placeholder="E.g. 360"
                        className="bg-dark border border-white/10 px-4 py-2 text-xs text-cream rounded focus:outline-none focus:border-forest-light transition-colors"
                      />
                    </div>

                    <div className="flex flex-col gap-1.5">
                      <label className="text-[9px] uppercase tracking-widest text-cream/40 font-bold">Display Sorting Order *</label>
                      <input
                        type="number"
                        required
                        value={itemOrder}
                        onChange={(e) => setItemOrder(e.target.value)}
                        className="bg-dark border border-white/10 px-4 py-2 text-xs text-cream rounded focus:outline-none focus:border-forest-light transition-colors"
                      />
                    </div>
                  </div>

                  <div className="flex flex-col gap-1.5">
                    <label className="text-[9px] uppercase tracking-widest text-cream/40 font-bold">Catalog Description *</label>
                    <textarea
                      required
                      rows={2}
                      value={itemDesc}
                      onChange={(e) => setItemDesc(e.target.value)}
                      placeholder="Describe the coffee blends or confectionery layering notes..."
                      className="bg-dark border border-white/10 px-4 py-2 text-xs text-cream rounded focus:outline-none focus:border-forest-light transition-colors resize-none"
                    />
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="flex flex-col gap-1.5">
                      <label className="text-[9px] uppercase tracking-widest text-cream/40 font-bold">Ingredients (comma-separated)</label>
                      <input
                        type="text"
                        value={itemIngredients}
                        onChange={(e) => setItemIngredients(e.target.value)}
                        placeholder="E.g. Cinnamon, Orange, Cold Brew, Ginger Ale"
                        className="bg-dark border border-white/10 px-4 py-2 text-xs text-cream rounded focus:outline-none focus:border-forest-light transition-colors"
                      />
                    </div>
                    <div className="flex flex-col gap-1.5">
                      <label className="text-[9px] uppercase tracking-widest text-cream/40 font-bold">Allergens (comma-separated)</label>
                      <input
                        type="text"
                        value={itemAllergens}
                        onChange={(e) => setItemAllergens(e.target.value)}
                        placeholder="E.g. Dairy, Gluten, Nuts"
                        className="bg-dark border border-white/10 px-4 py-2 text-xs text-cream rounded focus:outline-none focus:border-forest-light transition-colors"
                      />
                    </div>
                  </div>

                  {/* Image uploads */}
                  <div className="flex flex-col gap-2 p-4 bg-white/5 rounded border border-white/5">
                    <label className="text-[9px] uppercase tracking-widest text-cream/40 font-bold flex items-center gap-1.5">
                      <Upload size={10} className="text-forest-light" /> Media Catalog Photo
                    </label>
                    <div className="flex items-center gap-4">
                      {itemImageURL && (
                        <div className="relative w-16 h-16 rounded overflow-hidden border border-white/10 bg-dark">
                          <Image src={itemImageURL} alt="Menu Preview" fill className="object-cover" />
                        </div>
                      )}
                      <div className="flex-grow">
                        <input
                          type="file"
                          accept="image/*"
                          onChange={(e) => {
                            if (e.target.files && e.target.files[0]) {
                              setItemFile(e.target.files[0]);
                              setItemImageURL(URL.createObjectURL(e.target.files[0]));
                            }
                          }}
                          className="text-xs text-cream/60"
                        />
                        <p className="text-[8px] text-cream/30 mt-1">Accepts PNG/JPEG images up to 5MB. Uploaded to Storage bucket.</p>
                      </div>
                    </div>
                  </div>

                  {/* Toggles */}
                  <div className="flex gap-8 p-1">
                    <label className="flex items-center gap-2 text-xs text-cream/80 cursor-none">
                      <input
                        type="checkbox"
                        checked={itemAvailable}
                        onChange={(e) => setItemAvailable(e.target.checked)}
                        className="accent-forest-light cursor-none"
                      />
                      <span>Item Available in Stock</span>
                    </label>
                    <label className="flex items-center gap-2 text-xs text-cream/80 cursor-none">
                      <input
                        type="checkbox"
                        checked={itemFeatured}
                        onChange={(e) => setItemFeatured(e.target.checked)}
                        className="accent-forest-light cursor-none"
                      />
                      <span>Promote to Featured</span>
                    </label>
                  </div>

                  {/* Actions */}
                  <div className="flex justify-end gap-3 mt-2 border-t border-white/5 pt-4">
                    <button
                      type="button"
                      onClick={handleResetItemForm}
                      className="px-5 py-2 glass-panel hover:bg-white/5 border border-white/10 text-cream font-bold uppercase text-[9px] tracking-wider rounded"
                    >
                      Cancel
                    </button>
                    <button
                      type="submit"
                      disabled={isSavingItem}
                      className="px-6 py-2 bg-forest hover:bg-forest-light disabled:bg-forest/50 disabled:cursor-not-allowed text-cream font-bold uppercase text-[9px] tracking-wider border border-forest-light/30 rounded"
                    >
                      {isSavingItem ? "Saving Item..." : "Save Catalog Item"}
                    </button>
                  </div>
                </form>
              )}

              {/* Items List Table */}
              {menuItems.length === 0 ? (
                <div className="flex flex-col items-center justify-center p-12 bg-white/5 rounded border border-white/5 gap-2">
                  <AlertCircle size={24} className="text-cream/30" />
                  <p className="text-[11px] text-cream/50 italic">No items cataloged yet. Add custom entries above.</p>
                </div>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs border-collapse">
                    <thead>
                      <tr className="border-b border-white/10 text-cream/40 font-semibold text-[10px] uppercase tracking-wider">
                        <th className="py-3 px-2">Image</th>
                        <th className="py-3 px-2">Title</th>
                        <th className="py-3 px-2">Category</th>
                        <th className="py-3 px-2">Price</th>
                        <th className="py-3 px-2">Available</th>
                        <th className="py-3 px-2">Featured</th>
                        <th className="py-3 px-2 text-right">Actions</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-white/5">
                      {menuItems.map((item) => {
                        const cat = categories.find((c) => c.id === item.category_id);
                        return (
                          <tr key={item.id} className="hover:bg-white/[2%] transition-colors">
                            <td className="py-3 px-2">
                              {item.image_url ? (
                                <div className="relative w-10 h-10 rounded border border-white/10 overflow-hidden bg-dark">
                                  <Image src={item.image_url} alt={item.name} fill className="object-cover" />
                                </div>
                              ) : (
                                <span className="text-[8px] text-cream/20">None</span>
                              )}
                            </td>
                            <td className="py-3 px-2 font-semibold text-cream">{item.name}</td>
                            <td className="py-3 px-2 text-cream/60">{cat ? cat.name : <span className="text-red-400 text-[10px]">None</span>}</td>
                            <td className="py-3 px-2 font-mono text-emerald-400">₹{item.price}</td>
                            <td className="py-3 px-2">
                              <button
                                onClick={() => handleToggleAvailable(item)}
                                className={`p-1.5 rounded-full transition-colors cursor-none ${
                                  item.is_available
                                    ? "bg-green-950/40 border border-green-500/20 text-green-400"
                                    : "bg-red-950/40 border border-red-500/20 text-red-400"
                                }`}
                              >
                                {item.is_available ? <Check size={10} /> : <X size={10} />}
                              </button>
                            </td>
                            <td className="py-3 px-2">
                              <button
                                onClick={() => handleToggleFeatured(item)}
                                className={`p-1.5 rounded-full transition-colors cursor-none ${
                                  item.is_featured
                                    ? "bg-forest-dark/40 border border-forest-light/30 text-emerald-400"
                                    : "bg-white/5 border border-white/10 text-cream/30"
                                }`}
                              >
                                {item.is_featured ? <Check size={10} /> : <X size={10} />}
                              </button>
                            </td>
                            <td className="py-3 px-2 text-right">
                              <div className="flex gap-2 justify-end">
                                <button
                                  onClick={() => handleEditItemTrigger(item)}
                                  className="p-1.5 hover:text-forest-light text-cream/40 transition-colors"
                                >
                                  <Edit2 size={12} />
                                </button>
                                <button
                                  onClick={() => handleDeleteItem(item.id)}
                                  className="p-1.5 hover:text-red-400 text-cream/40 transition-colors"
                                >
                                  <Trash2 size={12} />
                                </button>
                              </div>
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          </div>

        </div>
      )}
    </div>
  );
}
