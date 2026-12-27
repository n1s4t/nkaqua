"use client";
import SafeImage from "@/app/components/SafeImage";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import { CATEGORIES, categoryLabel, subcategoryLabel } from "@/app/data/categories";
import { inventoryResults, productSlug } from "@/lib/inventory";
import { uploadMultipleImages } from "@/lib/uploadImage";
import { MAX_IMAGE_BYTES, MAX_UPLOAD_BYTES, MAX_UPLOAD_FILES } from "@/lib/security";
import Link from "next/link";
import {
  Plus,
  Pencil,
  Trash2,
  X,
  Package,
  ExternalLink,
  Loader2,
  Image as ImageIcon,
  RefreshCw,
  LogOut,
} from "lucide-react";

type Product = {
  id: string;
  name: string;
  slug: string;
  price: number;
  description: string;
  image_urls: string[];
  category?: string;
  subcategory?: string;
  created_at?: string;
};

export default function AdminDashboard({ initialProducts, children }: { initialProducts: Product[]; children?: React.ReactNode }) {
  const router = useRouter();
  const supabase = createClient();
  const [products, setProducts] = useState<Product[]>(initialProducts);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [fetching, setFetching] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("");
  const [sort, setSort] = useState("newest");
  const [uploading, setUploading] = useState(false);
  const [uploadError, setUploadError] = useState("");
  const [customSlug, setCustomSlug] = useState(false);
  const busy = loading || uploading || fetching;

  const handleLogout = async () => {
    await supabase.auth.signOut();
    router.replace('/auth/login');
    router.refresh();
  };

  const [form, setForm] = useState({
    name: "",
    slug: "",
    price: "",
    description: "",
    imageUrls: [] as string[],
    category: "",
    subcategory: "",
  });

  const fetchProducts = async () => {
    setFetching(true);
    setError(null);
    try {
      const { data, error } = await supabase
        .from("products")
        .select("*")
        .order("created_at", { ascending: false });
      if (error) throw error;
      setProducts(data ?? []);
    } catch {
      setError("Refresh failed. Showing the last loaded products. Try again.");
    } finally {
      setFetching(false);
    }
  };

  const [imageUrl, setImageUrl] = useState("");
  const upload = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(event.target.files ?? []);
    event.target.value = "";
    if (!files.length || busy) return;
    setUploadError("");
    if (files.length > MAX_UPLOAD_FILES || files.some(file => !["image/jpeg", "image/webp", "image/png"].includes(file.type) || file.size > MAX_IMAGE_BYTES) ||
        files.reduce((bytes, file) => bytes + file.size, 0) > MAX_UPLOAD_BYTES - 4096) {
      setUploadError("Choose up to three JPEG, PNG or WebP images, at most 2 MB each and under 3 MB combined.");
      return;
    }
    setUploading(true);
    try {
      const urls = await uploadMultipleImages(files);
      setForm(prev => ({ ...prev, imageUrls: [...prev.imageUrls, ...urls] }));
    } catch {
      setUploadError("Upload failed. Check file size and your connection, then try again.");
    } finally { setUploading(false); }
  };

  const addImageUrl = () => {
    const raw = imageUrl.trim();
    if (!raw) return;
    setUploadError("");
    try {
      const url = new URL(raw);
      if (url.protocol !== 'https:' || !url.hostname.includes('.')) throw new Error();
      setForm(prev => ({...prev, imageUrls: [...prev.imageUrls, url.toString()]}));
      setImageUrl("");
      setError(null);
    } catch {
      setUploadError('Enter a valid HTTPS image URL.');
    }
  };
  const removeImage = (index: number) => {
    setForm((prev) => ({
      ...prev,
      imageUrls: prev.imageUrls.filter((_, i) => i !== index),
    }));
  };

  const handlePriceChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    let rawValue = e.target.value;
    rawValue = rawValue.replace(/[^0-9.]/g, "");
    const parts = rawValue.split(".");
    if (parts.length > 2) {
      rawValue = parts[0] + "." + parts.slice(1).join("");
    }
    setForm({ ...form, price: rawValue });
  };

  const refreshCatalogCache = async () => {
    try {
      const response = await fetch("/api/catalog/invalidate", { method: "POST" });
      return response.ok;
    } catch {
      return false;
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (busy || !form.imageUrls.length) return;
    if (imageUrl.trim()) { setUploadError("Add or clear the pending image URL before saving."); return; }
    if (products.some(item => item.id !== editingId && item.slug === form.slug)) {
      setError("This URL slug is taken. Choose another one.");
      document.getElementById("product-slug")?.focus();
      return;
    }
    setLoading(true);
    setError(null);
    setSuccess(null);

    try {
      const priceNumber = parseFloat(form.price);
      if (!Number.isFinite(priceNumber) || priceNumber < 0) {
        throw new Error("Please enter a valid price");
      }

      const productData = {
        name: form.name.trim(),
        slug: form.slug,
        price: priceNumber,
        description: form.description,
        image_urls: form.imageUrls,
        category: form.category,
        subcategory: form.subcategory,
      };

      if (editingId) {
        const { error } = await supabase
          .from("products")
          .update(productData)
          .eq("id", editingId).select("id").single();
        if (error) throw error;
        setSuccess("Product updated successfully!");
      } else {
        const { error } = await supabase.from("products").insert([productData]);
        if (error) throw error;
        setSuccess("Product published successfully!");
      }

      const refreshed = await refreshCatalogCache();
      setForm({ name: "", slug: "", price: "", description: "", imageUrls: [], category: "", subcategory: "" });
      setCustomSlug(false);
      setUploadError("");
      setEditingId(null);
      await fetchProducts();
      if (!refreshed) setError("Product saved. Public cache refresh failed; changes may take up to a minute to appear.");
    } catch (err: unknown) {
      setError((err instanceof Error ? err.message : "") || "Failed to save product");
    } finally {
      setLoading(false);
      setTimeout(() => setSuccess(null), 3000);
    }
  };

  const startEdit = (product: Product) => {
    if (busy) return;
    if ((editingId || form.name || form.price || form.description || form.imageUrls.length || imageUrl) && !confirm("Replace the current form with this product?")) return;
    setImageUrl("");
    setUploadError("");
    setError(null);
    setEditingId(product.id);
    setForm({
      name: product.name,
      slug: product.slug,
      price: product.price.toString(),
      description: product.description,
      imageUrls: product.image_urls || [],
      category: product.category || "",
      subcategory: product.subcategory || "",
    });
    document.getElementById("editor")?.scrollIntoView();
    document.getElementById("product-name")?.focus({ preventScroll: true });
  };

  const deleteProduct = async ({ id, name }: Product) => {
    if (busy || !confirm(`Delete “${name}”? This cannot be undone.`)) return;
    setLoading(true);
    try {
      const { error } = await supabase.from("products").delete().eq("id", id).select("id").single();
      if (error) throw error;
      const refreshed = await refreshCatalogCache();
      await fetchProducts();
      if (editingId === id) cancelEdit();
      setSuccess("Product deleted.");
      if (!refreshed) setError("Product deleted. Public cache refresh failed; changes may take up to a minute to appear.");
      setTimeout(() => setSuccess(null), 3000);
    } catch (err: unknown) {
      alert("Delete failed: " + (err instanceof Error ? err.message : "Please retry"));
    } finally { setLoading(false); }
  };

  const cancelEdit = () => {
    setCustomSlug(false);
    setUploadError("");
    setImageUrl("");
    setEditingId(null);
    setForm({ name: "", slug: "", price: "", description: "", imageUrls: [], category: "", subcategory: "" });
    setError(null);
  };

  const visible = inventoryResults(products, search, category, sort);
  const missing = products.filter(product => !product.image_urls?.length).length;
  const control = "h-11 min-w-0 rounded-lg border border-control-border bg-bg-soft px-3 text-base text-foreground";

  return (
    <div className="min-h-screen bg-[var(--bg)] py-8 px-4 md:py-12">
      <div className="max-w-7xl mx-auto">
        <div className="mb-6 flex flex-wrap items-center justify-between gap-2">
          <div>
            <h1 className="text-3xl sm:text-4xl font-bold text-foreground tracking-tight">
              Aqua<span className="text-[var(--accent)]">Manager</span>
            </h1>
            <p className="text-muted mt-1">Product management</p>
          </div>
          <button
            onClick={handleLogout}
            className="flex items-center gap-2 text-sm text-muted hover:text-danger transition"
          >
            <LogOut className="h-4 w-4" />
            Logout
          </button>
        </div>

        {children}
        <nav aria-label="Inventory shortcuts" className="mb-5 flex flex-wrap items-center gap-3">
          <a href="#inventory" className="inline-flex min-h-11 items-center gap-2 rounded-lg bg-primary px-4 font-medium text-on-primary"><Package size={18} /> Products ({products.length})</a>
          <a href="#inventory" onClick={() => { setSearch(""); setCategory("missing"); }} className="inline-flex min-h-11 items-center gap-2 rounded-lg border border-border bg-surface px-4"><ImageIcon size={18} /> Missing photos ({missing})</a>
          <button disabled={busy} onClick={fetchProducts} className="inline-flex min-h-11 items-center gap-2 px-2 text-accent"><RefreshCw size={16} /> Refresh</button>
        </nav>

        {/* Messages */}
        {success && (
          <div role="status" className="bg-success/10 border border-success/20 text-success px-4 py-3 rounded-xl mb-6 text-sm">
            {success}
          </div>
        )}
        {error && (
          <div role="alert" className="bg-danger/10 border border-danger/20 text-danger px-4 py-3 rounded-xl mb-6 text-sm">
            {error}
          </div>
        )}

        {/* Form + Product List */}
        <div className="grid lg:grid-cols-5 gap-8">
          <div id="editor" className="min-w-0 scroll-mt-24 lg:col-span-2">
            <div className="glass-card overflow-hidden">
              <div className="bg-primary px-6 py-4">
                <h2 className="text-white font-semibold text-lg flex items-center gap-2">
                  {editingId ? <Pencil className="h-5 w-5" /> : <Plus className="h-5 w-5" />}
                  {editingId ? "Edit Product" : "Add New Product"}
                </h2>
              </div>
              <form onSubmit={handleSubmit} className="p-4 sm:p-6"><fieldset className="min-w-0 space-y-5" disabled={busy}>
                <div>
                  <label htmlFor="product-name" className="block text-sm font-medium text-muted mb-1">Name</label>
                  <input id="product-name"
                    type="text"
                    value={form.name}
                    onChange={(e) => setForm({ ...form, name: e.target.value, slug: editingId || customSlug ? form.slug : productSlug(e.target.value) })}
                    className="w-full px-4 py-2 bg-[var(--input-bg)] border border-control-border rounded-xl focus:ring-2 focus:ring-[var(--accent)] focus:border-transparent outline-none transition text-foreground placeholder:text-dim"
                    required
                  />
                </div>
                <div>
                  <label htmlFor="product-price" className="block text-sm font-medium text-muted mb-1">Price (&#2547;)</label>
                  <input id="product-price"
                    type="text"
                    inputMode="decimal"
                    value={form.price}
                    onChange={handlePriceChange}
                    className="w-full px-4 py-2 bg-[var(--input-bg)] border border-control-border rounded-xl focus:ring-2 focus:ring-[var(--accent)] focus:border-transparent outline-none transition text-foreground placeholder:text-dim"
                    required
                  />
                </div>
                <div>
                  <label htmlFor="product-slug" className="block text-sm font-medium text-muted mb-1">URL Slug</label>
                  <input id="product-slug"
                    type="text"
                    value={form.slug}
                    maxLength={160} pattern="[a-z0-9]+(-[a-z0-9]+)*" title="Use lowercase letters, numbers and single hyphens"
                    onChange={(e) => { setCustomSlug(true); setForm({ ...form, slug: e.target.value }); }}
                    className="w-full px-4 py-2 bg-[var(--input-bg)] border border-control-border rounded-xl focus:ring-2 focus:ring-[var(--accent)] focus:border-transparent outline-none transition text-foreground placeholder:text-dim"
                    required
                  />
                </div>

                <div>
                  <label htmlFor="product-category" className="block text-sm font-medium text-muted mb-1">Category</label>
                  <select id="product-category"
                    value={form.category}
                    onChange={(e) =>
                      setForm({
                        ...form,
                        category: e.target.value,
                        subcategory: "",
                      })
                    }
                    className="w-full px-4 py-2 bg-[var(--input-bg)] border border-control-border rounded-xl focus:ring-2 focus:ring-[var(--accent)] focus:border-transparent outline-none transition text-foreground"
                    required
                  >
                    <option value="" className="bg-[var(--bg-soft)] text-foreground">Select category</option>
                    {Object.keys(CATEGORIES).map((cat) => (
                      <option key={cat} value={cat} className="bg-[var(--bg-soft)] text-foreground">
                        {categoryLabel(cat)}
                      </option>
                    ))}
                  </select>
                </div>

                {form.category && (
                  <div>
                    <label htmlFor="product-subcategory" className="block text-sm font-medium text-muted mb-1">Subcategory</label>
                    <select id="product-subcategory"
                    value={form.subcategory}
                      onChange={(e) => setForm({ ...form, subcategory: e.target.value })}
                      className="w-full px-4 py-2 bg-[var(--input-bg)] border border-control-border rounded-xl focus:ring-2 focus:ring-[var(--accent)] focus:border-transparent outline-none transition text-foreground"
                      required
                    >
                      <option value="" className="bg-[var(--bg-soft)] text-foreground">Select subcategory</option>
                      {CATEGORIES[form.category]?.map((sub) => (
                        <option key={sub} value={sub} className="bg-[var(--bg-soft)] text-foreground">
                          {subcategoryLabel(sub)}
                        </option>
                      ))}
                    </select>
                  </div>
                )}

                <div>
                  <label htmlFor="photo-files" className="block text-sm font-medium text-muted">Upload photos</label>
                  <input id="photo-files" type="file" multiple accept="image/jpeg,image/png,image/webp" className="mt-2 block w-full text-sm file:mr-2 file:rounded-lg file:bg-primary file:px-3 file:py-3 file:text-on-primary" onChange={upload} />
                  <p className="mt-2 mb-3 text-xs text-muted">JPEG, PNG or WebP · Up to 3 files, 2 MB each, under 3 MB combined. Uploads go to storage immediately.</p>
                  {uploading && <p role="status">Uploading photos…</p>}
                  {uploadError && <p role="alert" className="text-danger">{uploadError}</p>}
                  <label htmlFor="image-url" className="block text-sm font-medium text-muted mb-1">Image URL</label>
                  <div className="flex gap-2">
                    <input id="image-url" type="text" inputMode="url" value={imageUrl}
                      onChange={event => setImageUrl(event.target.value)}
                      onKeyDown={event => { if (event.key === 'Enter') { event.preventDefault(); addImageUrl(); } }}
                      placeholder="https://example.com/fish.jpg"
                      className="min-w-0 flex-1 px-4 py-2 bg-[var(--input-bg)] border border-control-border rounded-xl text-foreground outline-none focus:ring-2 focus:ring-[var(--accent)]" />
                    <button type="button" onClick={addImageUrl} disabled={!imageUrl.trim()}
                      className="px-4 py-2 rounded-xl bg-primary text-on-primary disabled:opacity-50">Add</button>
                  </div>
                  {form.imageUrls.length > 0 && (
                    <div className="mt-4 grid grid-cols-2 sm:grid-cols-3 gap-3">
                      {form.imageUrls.map((url, idx) => (
                        <div key={idx} className="relative group">
                          <SafeImage
                            src={url}
                            alt={`preview ${idx}`}
                            className="h-20 w-full object-cover rounded-lg border border-[var(--border)]"
                          />
                          <button
                            type="button"
                            aria-label={`Remove image ${idx + 1}`}
                            onClick={() => removeImage(idx)}
                            className="absolute top-0 right-0 grid size-9 place-items-center bg-danger-solid text-on-primary rounded-full p-1 hover:bg-danger-solid-hover shadow-md transition"
                          >
                            <X className="h-4 w-4" />
                          </button>
                          {idx === 0 ? <span className="block py-3 text-center text-xs text-muted">Cover</span> :
                            <button type="button" className="min-h-11 w-full text-sm text-accent" onClick={() => setForm(prev => ({ ...prev, imageUrls: [url, ...prev.imageUrls.filter((_, i) => i !== idx)] }))}>Make cover</button>}
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                <div>
                  <label htmlFor="product-description" className="block text-sm font-medium text-muted mb-1">Description</label>
                  <textarea id="product-description"
                    value={form.description}
                    onChange={(e) => setForm({ ...form, description: e.target.value })}
                    rows={4}
                    className="w-full px-4 py-2 bg-[var(--input-bg)] border border-control-border rounded-xl focus:ring-2 focus:ring-[var(--accent)] focus:border-transparent outline-none transition resize-none text-foreground placeholder:text-dim"
                    required
                  />
                </div>

                {!form.imageUrls.length && <p className="text-sm text-muted">Add a photo or an image URL to enable saving.</p>}
                {error && <p className="text-sm text-danger">{error}</p>}
                <div className="flex gap-3 pt-2">
                  {editingId && (
                    <button
                      type="button"
                      onClick={cancelEdit}
                      className="flex-1 px-4 py-2 border border-[var(--border)] rounded-xl text-muted hover:bg-[var(--text)]/5 transition"
                    >
                      Cancel
                    </button>
                  )}
                  <button
                    type="submit"
                    disabled={loading || form.imageUrls.length === 0}
                    className="flex-1 bg-primary hover:bg-primary-hover text-on-primary py-2 rounded-xl font-medium transition disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
                  >
                    {loading ? (
                      <Loader2 className="h-4 w-4 animate-spin" />
                    ) : editingId ? (
                      "Update Product"
                    ) : (
                      "Publish Product"
                    )}
                  </button>
                </div>
              </fieldset></form>
            </div>
          </div>

          <div id="inventory" className="min-w-0 scroll-mt-24 lg:col-span-3">
            <div className="glass-card overflow-hidden">
              <div className="px-6 py-4 border-b border-[var(--text)]/10 flex justify-between items-center">
                <h2 className="font-semibold text-foreground flex items-center gap-2">
                  <Package className="h-5 w-5 text-[var(--accent)]" />
                  Products ({visible.length} of {products.length})
                </h2>
              </div>
              <div className="grid gap-3 border-b border-border p-4 sm:grid-cols-2">
                <input type="search" aria-label="Search inventory" placeholder="Search by name or slug" className={control + " sm:col-span-2"} value={search} onChange={e => setSearch(e.target.value)} />
                <select aria-label="Filter inventory" className={control} value={category} onChange={e => setCategory(e.target.value)}>
                  <option value="">All categories</option>
                  <option value="missing">Missing photos</option>
                  {Object.keys(CATEGORIES).map(key => <option key={key} value={key}>{categoryLabel(key)}</option>)}
                </select>
                <select aria-label="Sort inventory" className={control} value={sort} onChange={e => setSort(e.target.value)}>
                  <option value="newest">Newest first</option><option value="name">Name A–Z</option>
                  <option value="low">Price low to high</option><option value="high">Price high to low</option>
                </select>
                <a href="#editor" className="min-h-11 py-2 text-accent lg:hidden">{editingId ? "Return to editor" : "Add product"}</a>
                {(search || category || sort !== "newest") && <button className="min-h-11 text-left text-accent" onClick={() => { setCategory(""); setSearch(""); setSort("newest"); }}>Reset filters</button>}
              </div>
              {fetching ? (
                <div className="p-12 text-center text-muted">
                  <Loader2 className="h-8 w-8 mx-auto mb-3 text-[var(--accent)] animate-spin" />
                  <p>Loading products...</p>
                </div>
              ) : products.length === 0 ? (
                <div className="p-12 text-center">
                  {error ? (
                    <div className="space-y-3">
                      <ImageIcon className="h-12 w-12 mx-auto mb-3 text-dim opacity-50" />
                      <p className="text-muted font-medium">Unable to load products</p>
                      <button
                        onClick={fetchProducts}
                        className="inline-flex items-center gap-2 bg-primary hover:bg-primary-hover text-white px-4 py-2 rounded-xl text-sm font-medium transition"
                      >
                        Retry
                      </button>
                    </div>
                  ) : (
                    <>
                      <ImageIcon className="h-12 w-12 mx-auto mb-3 text-dim opacity-50" />
                      <p className="text-dim">No products yet. Add your first one!</p>
                    </>
                  )}
                </div>
              ) : (
                <div className="divide-y divide-[var(--text)]/5">
                  {!visible.length && <p role="status" className="p-6 text-muted">No matches. Try another name or reset the filters.</p>}
                  {visible.map((product) => (
                    <div
                      key={product.id}
                      className="p-4 hover:bg-[var(--text)]/5 transition group flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                    >
                      <div className="flex min-w-0 items-center gap-4">
                        <div className="h-16 w-16 rounded-xl bg-[var(--bg-soft)] overflow-hidden flex-shrink-0 border border-[var(--border)]">
                          <SafeImage
                            src={product.image_urls?.[0] || "/placeholder.svg"}
                            alt={product.name}
                            className="h-full w-full object-cover"
                          />
                        </div>
                        <div className="min-w-0 [overflow-wrap:anywhere]">
                          <h3 className="font-medium text-foreground">{product.name}</h3>
                          <p className="text-sm text-[var(--accent)] font-semibold">
                            &#2547;{product.price.toLocaleString()}
                          </p>
                          <p className="text-xs text-dim">/{product.slug}</p>
                          {product.category && (
                            <p className="text-xs text-muted mt-0.5">
                              {categoryLabel(product.category)}
                              {product.subcategory && ` › ${subcategoryLabel(product.subcategory)}`}
                            </p>
                          )}
                          {product.image_urls && product.image_urls.length > 1 && (
                            <p className="text-xs text-dim mt-0.5">
                              +{product.image_urls.length - 1} more image(s)
                            </p>
                          )}
                        </div>
                      </div>
                      <div className="flex shrink-0 items-center gap-1 sm:ml-auto">
                        <Link className="grid size-11 place-items-center text-accent" aria-label={`View ${product.name} in shop`} target="_blank" rel="noopener noreferrer" prefetch={false} href={`/shop/${product.slug}`}><ExternalLink size={17} /></Link>
                        <button
                          aria-label={`Edit ${product.name}`}
                          disabled={busy} onClick={() => startEdit(product)}
                          className="grid size-11 place-items-center text-muted hover:text-[var(--accent)] transition rounded-full hover:bg-[var(--text)]/5"
                        >
                          <Pencil className="h-4 w-4" />
                        </button>
                        <button
                          aria-label={`Delete ${product.name}`}
                          disabled={busy} onClick={() => deleteProduct(product)}
                          className="grid size-11 place-items-center text-muted hover:text-danger transition rounded-full hover:bg-[var(--text)]/5"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}


