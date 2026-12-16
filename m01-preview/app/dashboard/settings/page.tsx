"use client";

import { useState, useEffect, FormEvent, ChangeEvent } from "react";
import { Card, CardHeader, CardTitle, CardDescription, CardContent, CardFooter } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import { Loader2, CheckCircle, AlertCircle } from "lucide-react";
import { getBusiness, updateBusiness, validateGoogleReviewUrl } from "@/services/business-service";
import type { Business } from "@/types/business";

export default function SettingsPage() {
  const [business, setBusiness] = useState<Business | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [formData, setFormData] = useState({
    name: "",
    category: "",
    google_review_url: "",
  });
  const [errors, setErrors] = useState<Partial<Record<keyof typeof formData, string>>>({});
  const [toast, setToast] = useState<{ type: "success" | "error"; message: string } | null>(null);

  // Load business data on mount
  async function loadBusiness() {
    try {
      const data = await getBusiness("demo-business-001");
      setBusiness(data);
      setFormData({
        name: data.name,
        category: data.category,
        google_review_url: data.google_review_url || "",
      });
    } catch {
      setToast({ type: "error", message: "Gagal memuat data bisnis" });
    } finally {
      setIsLoading(false);
    }
  }

  useEffect(() => {
    (async () => {
      await loadBusiness();
    })();
  }, []);

  // Validate form
  function validateForm(data: typeof formData): Partial<Record<keyof typeof formData, string>> {
    const newErrors: Partial<Record<keyof typeof formData, string>> = {};
    if (!data.name.trim()) newErrors.name = "Nama bisnis wajib diisi";
    if (!data.category.trim()) newErrors.category = "Kategori wajib dipilih";
    if (data.google_review_url.trim()) {
      try {
        validateGoogleReviewUrl(data.google_review_url.trim());
      } catch (e) {
        newErrors.google_review_url = e instanceof Error ? e.message : "URL tidak valid";
      }
    }
    return newErrors;
  }

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    const newErrors = validateForm(formData);
    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors);
      return;
    }
    setErrors({});
    setIsSaving(true);
    try {
      await updateBusiness("demo-business-001", {
        name: formData.name.trim(),
        category: formData.category.trim(),
        google_review_url: formData.google_review_url.trim() || null,
      });
      setToast({ type: "success", message: "Profil bisnis berhasil diperbarui" });
      loadBusiness();
    } catch {
      setToast({ type: "error", message: "Gagal memperbarui profil" });
    } finally {
      setIsSaving(false);
    }
  }

  function handleChange(e: ChangeEvent<HTMLInputElement | HTMLSelectElement>) {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    if (errors[name as keyof typeof errors]) {
      setErrors((prev) => ({ ...prev, [name]: undefined }));
    }
  }

  // Initial load
  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-[calc(100vh-4rem)]">
        <Loader2 className="h-8 w-8 animate-spin text-teal-600" />
      </div>
    );
  }

  return (
      <div className="max-w-2xl mx-auto space-y-6">
        <div>
          <h2 className="text-3xl font-bold tracking-tight text-slate-900">Pengaturan Profil</h2>
          <p className="text-slate-500 mt-1">Kelola informasi bisnis dan tautan ulasan Google.</p>
        </div>

        {toast && (
          <div
            className={`fixed bottom-4 right-4 z-50 flex items-center gap-2 px-4 py-3 rounded-lg shadow-lg border ${
              toast.type === "success"
                ? "bg-green-50 text-green-800 border-green-200"
                : "bg-red-50 text-red-800 border-red-200"
            } animate-slide-in`}
            role="alert"
          >
            {toast.type === "success" ? (
              <CheckCircle className="h-5 w-5 flex-shrink-0" />
            ) : (
              <AlertCircle className="h-5 w-5 flex-shrink-0" />
            )}
            <span>{toast.message}</span>
          </div>
        )}

        <Card>
          <CardHeader>
            <CardTitle>Informasi Bisnis</CardTitle>
            <CardDescription>
              Data ini akan ditampilkan pada halaman ulasan pelanggan.
            </CardDescription>
          </CardHeader>
          <form onSubmit={handleSubmit} className="space-y-6">
            <CardContent className="space-y-6">
              <div className="space-y-2">
                <Label htmlFor="name" className="text-sm font-medium text-slate-900">
                  Nama Bisnis <span className="text-red-500">*</span>
                </Label>
                <Input
                  id="name"
                  name="name"
                  type="text"
                  value={formData.name}
                  onChange={handleChange}
                  placeholder="Contoh: Kedai Teduh"
                  aria-invalid={!!errors.name}
                  aria-describedby={errors.name ? "name-error" : undefined}
                  disabled={isSaving}
                  className={errors.name ? "border-red-300 focus:ring-red-500" : ""}
                />
                {errors.name && (
                  <p id="name-error" className="text-sm text-red-600" role="alert">
                    {errors.name}
                  </p>
                )}
              </div>

              <div className="space-y-2">
                <Label htmlFor="category" className="text-sm font-medium text-slate-900">
                  Kategori <span className="text-red-500">*</span>
                </Label>
                <select
                  id="category"
                  name="category"
                  value={formData.category}
                  onChange={handleChange}
                  disabled={isSaving}
                  className={`
                    flex h-10 w-full rounded-md border border-slate-200 bg-white px-3 py-2 text-sm ring-offset-white
                    placeholder:text-slate-500 focus:outline-none focus:ring-2 focus:ring-teal-500 focus:ring-offset-2
                    disabled:cursor-not-allowed disabled:opacity-50
                    ${errors.category ? "border-red-300 focus:ring-red-500" : ""}
                  `}
                  aria-invalid={!!errors.category}
                  aria-describedby={errors.category ? "category-error" : undefined}
                >
                  <option value="">Pilih kategori</option>
                  <option value="Kafe">Kafe</option>
                  <option value="Restoran">Restoran</option>
                  <option value="Warung Makan">Warung Makan</option>
                  <option value="Bakery">Bakery</option>
                  <option value="Minuman">Minuman</option>
                  <option value="Lainnya">Lainnya</option>
                </select>
                {errors.category && (
                  <p id="category-error" className="text-sm text-red-600" role="alert">
                    {errors.category}
                  </p>
                )}
              </div>

              <Separator />

              <div className="space-y-2">
                <Label htmlFor="google_review_url" className="text-sm font-medium text-slate-900">
                  URL Google Review
                </Label>
                <Input
                  id="google_review_url"
                  name="google_review_url"
                  type="url"
                  value={formData.google_review_url}
                  onChange={handleChange}
                  placeholder="https://maps.google.com/?cid=..."
                  aria-invalid={!!errors.google_review_url}
                  aria-describedby={errors.google_review_url ? "url-error" : "url-hint"}
                  disabled={isSaving}
                  className={errors.google_review_url ? "border-red-300 focus:ring-red-500" : ""}
                />
                {errors.google_review_url ? (
                  <p id="url-error" className="text-sm text-red-600" role="alert">
                    {errors.google_review_url}
                  </p>
                ) : (
                  <p id="url-hint" className="text-sm text-slate-500">
                    Masukkan URL halaman Google Maps atau Google Business (harus HTTPS). Contoh:
                    <code className="text-slate-400 ml-1">https://maps.google.com/?cid=123456789</code>
                  </p>
                )}
              </div>
            </CardContent>
            <CardFooter className="flex justify-end gap-3">
              <Button
                type="button"
                variant="outline"
                onClick={loadBusiness}
                disabled={isSaving}
              >
                Batal
              </Button>
              <Button type="submit" disabled={isSaving}>
                {isSaving ? (
                  <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    Menyimpan...
                  </>
                ) : (
                  "Simpan Perubahan"
                )}
              </Button>
            </CardFooter>
          </form>
        </Card>

        {business && (
          <Card className="border-slate-200 bg-slate-50">
            <CardContent className="pt-6">
              <p className="text-sm text-slate-600">
                <strong className="text-slate-900">Status:</strong> {business.status === "active" ? "Aktif" : "Ditangguhkan"}
                &nbsp;|&nbsp;
                <strong className="text-slate-900">Dibuat:</strong> {new Date(business.created_at).toLocaleDateString("id-ID")}
                &nbsp;|&nbsp;
                <strong className="text-slate-900">Diperbarui:</strong> {new Date(business.updated_at).toLocaleDateString("id-ID")}
              </p>
              <p className="text-xs text-slate-500 mt-1">Data uji · Mode demo</p>
            </CardContent>
          </Card>
        )}
      </div>
    );
  }