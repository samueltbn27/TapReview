"use client";

import { useState, useEffect, FormEvent, ChangeEvent } from "react";
import { Card, CardHeader, CardTitle, CardDescription, CardContent, CardFooter } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { Table, TableHeader, TableBody, TableRow, TableHead, TableCell, TableCaption } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Plus, Edit, Archive, Loader2, CheckCircle, AlertCircle, Trash2 } from "lucide-react";
import { getMenus, createMenu, updateMenu, archiveMenu } from "@/services/business-service";
import type { Menu } from "@/types/business";

const BUSINESS_ID = "demo-business-001";

export default function MenuPage() {
  const [menus, setMenus] = useState<Menu[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [showForm, setShowForm] = useState(false);
  const [editingMenu, setEditingMenu] = useState<Menu | null>(null);
  const [formData, setFormData] = useState({ name: "", category: "" });
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [toast, setToast] = useState<{ type: "success" | "error"; message: string } | null>(null);

  async function loadMenus() {
    try {
      const data = await getMenus(BUSINESS_ID);
      setMenus(data);
    } catch {
      setToast({ type: "error", message: "Gagal memuat daftar menu" });
    } finally {
      setIsLoading(false);
    }
  }

  useEffect(() => {
    (async () => {
      await loadMenus();
    })();
  }, []);

  function validateForm(data: typeof formData): Record<string, string> {
    const newErrors: Record<string, string> = {};
    if (!data.name.trim()) newErrors.name = "Nama menu wajib diisi";
    if (!data.category.trim()) newErrors.category = "Kategori wajib dipilih";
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
    setIsSubmitting(true);
    try {
      if (editingMenu) {
        await updateMenu(BUSINESS_ID, editingMenu.id, {
          name: formData.name.trim(),
          category: formData.category.trim(),
        });
        setToast({ type: "success", message: "Menu berhasil diperbarui" });
      } else {
        await createMenu(BUSINESS_ID, {
          name: formData.name.trim(),
          category: formData.category.trim(),
        });
        setToast({ type: "success", message: "Menu berhasil ditambahkan" });
      }
      resetForm();
      loadMenus();
    } catch {
      setToast({ type: "error", message: editingMenu ? "Gagal memperbarui menu" : "Gagal menambah menu" });
    } finally {
      setIsSubmitting(false);
    }
  }

  async function handleArchive(menu: Menu) {
    if (!confirm(`Arsipkan "${menu.name}"? Menu akan hilang dari formulir pelanggan, tetapi histori ulasan tetap tersimpan.`)) return;
    try {
      await archiveMenu(BUSINESS_ID, menu.id);
      setToast({ type: "success", message: "Menu diarsipkan" });
      loadMenus();
    } catch {
      setToast({ type: "error", message: "Gagal mengarsipkan menu" });
    }
  }

  function startEdit(menu: Menu) {
    setEditingMenu(menu);
    setFormData({ name: menu.name, category: menu.category });
    setShowForm(true);
    setErrors({});
  }

  function resetForm() {
    setEditingMenu(null);
    setFormData({ name: "", category: "" });
    setShowForm(false);
    setErrors({});
  }

  function handleChange(e: ChangeEvent<HTMLInputElement | HTMLSelectElement>) {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    if (errors[name]) {
      setErrors((prev) => ({ ...prev, [name]: "" }));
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

  const activeMenus = menus.filter((m) => m.active);
  const archivedMenus = menus.filter((m) => !m.active);

  return (
    <div className="max-w-4xl mx-auto space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <h2 className="text-3xl font-bold tracking-tight text-slate-900">Manajemen Menu</h2>
            <p className="text-slate-500">Kelola menu yang ditampilkan pada formulir ulasan pelanggan.</p>
          </div>
          <Button onClick={() => { resetForm(); setShowForm(true); }}>
            <Plus className="mr-2 h-4 w-4" />
            Tambah Menu
          </Button>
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
            {toast.type === "success" ? <CheckCircle className="h-5 w-5" /> : <AlertCircle className="h-5 w-5" />}
            <span>{toast.message}</span>
          </div>
        )}

        {/* Form Tambah/Edit Menu */}
        {showForm && (
          <Card>
            <CardHeader>
              <CardTitle>{editingMenu ? "Edit Menu" : "Tambah Menu Baru"}</CardTitle>
              <CardDescription>
                Menu aktif akan tampil di formulir ulasan. Arsipkan untuk menyembunyikan tanpa menghapus histori.
              </CardDescription>
            </CardHeader>
            <form onSubmit={handleSubmit} className="space-y-4 p-6 pt-0">
              <div className="grid gap-4 md:grid-cols-2">
                <div className="space-y-2">
                  <Label htmlFor="name" className="text-sm font-medium text-slate-900">
                    Nama Menu <span className="text-red-500">*</span>
                  </Label>
                  <Input
                    id="name"
                    name="name"
                    type="text"
                    value={formData.name}
                    onChange={handleChange}
                    placeholder="Contoh: Kopi Susu Gula Aren"
                    aria-invalid={!!errors.name}
                    aria-describedby={errors.name ? "name-error" : undefined}
                    disabled={isSubmitting}
                    className={errors.name ? "border-red-300 focus:ring-red-500" : ""}
                    autoFocus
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
                    disabled={isSubmitting}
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
                    <option value="Minuman">Minuman</option>
                    <option value="Makanan">Makanan</option>
                    <option value="Cemilan">Cemilan</option>
                    <option value="Lainnya">Lainnya</option>
                  </select>
                  {errors.category && (
                    <p id="category-error" className="text-sm text-red-600" role="alert">
                      {errors.category}
                    </p>
                  )}
                </div>
              </div>

              <CardFooter className="flex justify-end gap-3">
                <Button type="button" variant="outline" onClick={resetForm} disabled={isSubmitting}>
                  Batal
                </Button>
                <Button type="submit" disabled={isSubmitting}>
                  {isSubmitting ? (
                    <>
                      <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                      Menyimpan...
                    </>
                  ) : editingMenu ? (
                    "Perbarui Menu"
                  ) : (
                    "Tambah Menu"
                  )}
                </Button>
              </CardFooter>
            </form>
          </Card>
        )}

        {/* Active Menus Table */}
        <Card>
          <CardHeader>
            <div className="flex items-center justify-between">
              <div>
                <CardTitle>Menu Aktif ({activeMenus.length})</CardTitle>
                <CardDescription>Ditampilkan pada formulir ulasan pelanggan</CardDescription>
              </div>
            </div>
          </CardHeader>
          <CardContent>
            {activeMenus.length === 0 ? (
              <div className="text-center py-8 text-slate-500">
                <Plus className="mx-auto h-12 w-12 text-slate-300 mb-2" />
                <p>Belum ada menu aktif. Klik &ldquo;Tambah Menu&rdquo; untuk memulai.</p>
              </div>
            ) : (
              <Table>
                <TableCaption className="sr-only">Daftar menu aktif</TableCaption>
                <TableHeader>
                  <TableRow>
                    <TableHead className="w-[40px]">No</TableHead>
                    <TableHead>Nama Menu</TableHead>
                    <TableHead>Kategori</TableHead>
                    <TableHead className="w-[100px]">Status</TableHead>
                    <TableHead className="w-[140px] text-right">Aksi</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {activeMenus.map((menu, index) => (
                    <TableRow key={menu.id}>
                      <TableCell className="text-slate-500">{index + 1}</TableCell>
                      <TableCell className="font-medium">{menu.name}</TableCell>
                      <TableCell>{menu.category}</TableCell>
                      <TableCell>
                        <Badge variant="default" className="bg-green-100 text-green-800">
                          Aktif
                        </Badge>
                      </TableCell>
                      <TableCell className="text-right">
                        <div className="flex items-center justify-end gap-2">
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => startEdit(menu)}
                            className="text-slate-600 hover:text-teal-600"
                            aria-label={`Edit ${menu.name}`}
                          >
                            <Edit className="h-4 w-4" />
                          </Button>
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => handleArchive(menu)}
                            className="text-amber-600 hover:text-amber-700"
                            aria-label={`Arsipkan ${menu.name}`}
                          >
                            <Archive className="h-4 w-4" />
                          </Button>
                        </div>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            )}
          </CardContent>
        </Card>

        {/* Archived Menus Table */}
        {archivedMenus.length > 0 && (
          <Card className="border-slate-200">
            <CardHeader>
              <CardTitle className="text-lg">Menu Diarsipkan ({archivedMenus.length})</CardTitle>
              <CardDescription>Tidak ditampilkan pada formulir baru, histori ulasan tetap tersimpan</CardDescription>
            </CardHeader>
            <CardContent>
              <Table>
                <TableCaption className="sr-only">Daftar menu diarsipkan</TableCaption>
                <TableHeader>
                  <TableRow>
                    <TableHead className="w-[40px]">No</TableHead>
                    <TableHead>Nama Menu</TableHead>
                    <TableHead>Kategori</TableHead>
                    <TableHead className="w-[100px]">Status</TableHead>
                    <TableHead className="w-[140px] text-right">Aksi</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {archivedMenus.map((menu, index) => (
                    <TableRow key={menu.id} className="text-slate-400">
                      <TableCell>{index + 1}</TableCell>
                      <TableCell className="line-through">{menu.name}</TableCell>
                      <TableCell>{menu.category}</TableCell>
                      <TableCell>
                        <Badge variant="secondary" className="bg-slate-100 text-slate-600">
                          Diarsipkan
                        </Badge>
                      </TableCell>
                      <TableCell className="text-right">
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => {
                            updateMenu(BUSINESS_ID, menu.id, { active: true });
                            setToast({ type: "success", message: "Menu diaktifkan kembali" });
                            loadMenus();
                          }}
                          className="text-teal-600 hover:text-teal-700"
                          aria-label={`Aktifkan kembali ${menu.name}`}
                        >
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        )}
      </div>
    );
  }