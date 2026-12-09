"use client";

import React, { useState } from "react";
import {
  Plus,
  Pencil,
  Trash2,
  Eye,
  EyeOff,
  ArrowUp,
  ArrowDown,
  Check,
  X,
  Loader2,
  Tags,
} from "lucide-react";
import {
  CATEGORY_COLOR_PRESETS,
  type Category,
  type Product,
} from "@/types";

interface CategoryManagerProps {
  categories: Category[];
  products: Product[];
  onChanged: (message: string) => void;
}

export function CategoryManager({
  categories,
  products,
  onChanged,
}: CategoryManagerProps) {
  const [newName, setNewName] = useState("");
  const [newColorFrom, setNewColorFrom] = useState<string>(
    CATEGORY_COLOR_PRESETS[0].from
  );
  const [newColorTo, setNewColorTo] = useState<string>(
    CATEGORY_COLOR_PRESETS[0].to
  );
  const [creating, setCreating] = useState(false);
  const [error, setError] = useState("");

  const [editingId, setEditingId] = useState<string | null>(null);
  const [editName, setEditName] = useState("");
  const [editColorFrom, setEditColorFrom] = useState("#FF3B74");
  const [editColorTo, setEditColorTo] = useState("#FF7A59");
  const [savingId, setSavingId] = useState<string | null>(null);

  const countProductsIn = (categoryName: string) =>
    products.filter((p) => p.category === categoryName).length;

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newName.trim()) return;
    setError("");
    setCreating(true);
    try {
      const res = await fetch("/api/categories", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: newName.trim(),
          colorFrom: newColorFrom,
          colorTo: newColorTo,
          isActive: true,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Could not create category.");
        return;
      }
      setNewName("");
      onChanged(`Added category "${data.category.name}"`);
    } catch {
      setError("Network error while creating category.");
    } finally {
      setCreating(false);
    }
  };

  const startEditing = (cat: Category) => {
    setEditingId(cat.id);
    setEditName(cat.name);
    setEditColorFrom(cat.colorFrom);
    setEditColorTo(cat.colorTo);
    setError("");
  };

  const handleSaveEdit = async (id: string) => {
    if (!editName.trim()) return;
    setError("");
    setSavingId(id);
    try {
      const res = await fetch(`/api/categories/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: editName.trim(),
          colorFrom: editColorFrom,
          colorTo: editColorTo,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Failed to update category.");
        return;
      }
      setEditingId(null);
      onChanged(`Updated category "${data.category.name}"`);
    } catch {
      setError("Network error while saving category.");
    } finally {
      setSavingId(null);
    }
  };

  const handleToggleActive = async (cat: Category) => {
    setSavingId(cat.id);
    try {
      const res = await fetch(`/api/categories/${cat.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ isActive: !cat.isActive }),
      });
      if (res.ok) {
        onChanged(
          cat.isActive
            ? `"${cat.name}" hidden from storefront`
            : `"${cat.name}" is now visible on storefront`
        );
      }
    } finally {
      setSavingId(null);
    }
  };

  const handleDelete = async (cat: Category) => {
    const count = countProductsIn(cat.name);
    const confirmMsg =
      count > 0
        ? `Delete "${cat.name}"? ${count} listing(s) currently use this category (their items will remain visible under "All" until reassigned).`
        : `Delete category "${cat.name}"?`;
    if (!window.confirm(confirmMsg)) return;

    setSavingId(cat.id);
    try {
      const res = await fetch(`/api/categories/${cat.id}`, {
        method: "DELETE",
      });
      if (res.ok) {
        onChanged(`Deleted category "${cat.name}"`);
      }
    } finally {
      setSavingId(null);
    }
  };

  const handleMove = async (index: number, direction: -1 | 1) => {
    const targetIdx = index + direction;
    if (targetIdx < 0 || targetIdx >= categories.length) return;

    const reordered = [...categories];
    const [moved] = reordered.splice(index, 1);
    reordered.splice(targetIdx, 0, moved);

    setSavingId(moved.id);
    try {
      const res = await fetch("/api/categories/reorder", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ orderedIds: reordered.map((c) => c.id) }),
      });
      if (res.ok) {
        onChanged("Category order updated!");
      }
    } finally {
      setSavingId(null);
    }
  };

  const activeCategories = categories.filter((c) => c.isActive);

  return (
    <div className="space-y-6">
      {/* Live Storefront Pill Preview */}
      <div className="rounded-3xl border border-pink-100 bg-white p-5 shadow-sm">
        <div className="flex items-center justify-between gap-2 mb-3">
          <span className="text-xs font-extrabold uppercase tracking-wider text-[#8E6254] flex items-center gap-1.5">
            <Tags className="h-4 w-4 text-[#FF3B74]" />
            Live Storefront Category Bar Preview
          </span>
          <span className="text-[11px] font-semibold text-[#6E4E44]">
            {activeCategories.length} active pill(s)
          </span>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <span
            className="rounded-full px-4 py-2 text-xs font-bold text-white shadow-sm"
            style={{
              backgroundImage: "linear-gradient(to right, #FF3B74, #FF7A59)",
            }}
          >
            All
          </span>
          {activeCategories.map((cat) => (
            <span
              key={cat.id}
              className="rounded-full border border-pink-100 bg-[#FFFBF5] px-4 py-2 text-xs font-bold text-[#5C3D34]"
            >
              {cat.name}
            </span>
          ))}
        </div>
      </div>

      {/* Add New Category Card */}
      <form
        onSubmit={handleCreate}
        className="rounded-3xl border border-pink-100 bg-white p-5 shadow-sm space-y-4"
      >
        <h3 className="font-display text-lg font-bold text-[#2D1610]">
          Add New Menu Category
        </h3>

        {error && (
          <div className="rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2 text-xs font-bold text-rose-700">
            {error}
          </div>
        )}

        <div className="grid grid-cols-1 md:grid-cols-12 gap-3 items-end">
          <div className="md:col-span-5">
            <label className="block text-xs font-bold text-[#6E4E44] mb-1">
              Category Name *
            </label>
            <input
              required
              maxLength={48}
              value={newName}
              onChange={(e) => setNewName(e.target.value)}
              placeholder="e.g. Dry Cakes, Tarts & Pies, Jar Cakes"
              className="w-full rounded-xl border-2 border-orange-100 bg-[#FFFBF5] px-3.5 py-2.5 text-sm focus:border-[#FF3B74] focus:bg-white focus:outline-none"
            />
          </div>

          <div className="md:col-span-4">
            <label className="block text-xs font-bold text-[#6E4E44] mb-1.5">
              Active Pill Colour Gradient
            </label>
            <div className="flex flex-wrap items-center gap-2">
              {CATEGORY_COLOR_PRESETS.map((preset) => {
                const selected =
                  newColorFrom === preset.from && newColorTo === preset.to;
                return (
                  <button
                    key={preset.label}
                    type="button"
                    title={preset.label}
                    onClick={() => {
                      setNewColorFrom(preset.from);
                      setNewColorTo(preset.to);
                    }}
                    className={`h-8 w-8 rounded-full transition ${
                      selected
                        ? "ring-2 ring-offset-2 ring-[#2D1610] scale-110"
                        : "opacity-80 hover:opacity-100"
                    }`}
                    style={{
                      backgroundImage: `linear-gradient(to right, ${preset.from}, ${preset.to})`,
                    }}
                  />
                );
              })}
            </div>
          </div>

          <div className="md:col-span-3">
            <button
              type="submit"
              disabled={creating}
              className="flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-[#FF3B74] to-[#FF7A59] px-4 py-2.5 text-sm font-bold text-white shadow-md hover:brightness-105 disabled:opacity-60"
            >
              {creating ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <Plus className="h-4 w-4" />
              )}
              Add Category
            </button>
          </div>
        </div>
      </form>

      {/* Existing Categories List */}
      <div className="rounded-3xl border border-pink-100 bg-white p-5 shadow-sm space-y-3">
        <div className="flex items-center justify-between">
          <h3 className="font-display text-lg font-bold text-[#2D1610]">
            Manage Existing Categories ({categories.length})
          </h3>
          <span className="text-xs text-[#6E4E44]">
            Renaming a category automatically updates all its items.
          </span>
        </div>

        <div className="space-y-2.5">
          {categories.map((cat, idx) => {
            const isEditing = editingId === cat.id;
            const isBusy = savingId === cat.id;
            const itemCount = countProductsIn(cat.name);

            return (
              <div
                key={cat.id}
                className={`rounded-2xl border p-3.5 transition ${
                  cat.isActive
                    ? "border-pink-100 bg-[#FFFBF5]"
                    : "border-stone-200 bg-stone-50/70 opacity-75"
                }`}
              >
                {isEditing ? (
                  <div className="flex flex-wrap items-center gap-3">
                    <input
                      value={editName}
                      onChange={(e) => setEditName(e.target.value)}
                      className="flex-1 min-w-[180px] rounded-xl border-2 border-[#FF3B74] bg-white px-3 py-2 text-sm font-bold focus:outline-none"
                    />
                    <div className="flex items-center gap-1.5">
                      {CATEGORY_COLOR_PRESETS.map((preset) => {
                        const selected =
                          editColorFrom === preset.from &&
                          editColorTo === preset.to;
                        return (
                          <button
                            key={preset.label}
                            type="button"
                            title={preset.label}
                            onClick={() => {
                              setEditColorFrom(preset.from);
                              setEditColorTo(preset.to);
                            }}
                            className={`h-6 w-6 rounded-full ${
                              selected
                                ? "ring-2 ring-offset-1 ring-[#2D1610]"
                                : "opacity-75"
                            }`}
                            style={{
                              backgroundImage: `linear-gradient(to right, ${preset.from}, ${preset.to})`,
                            }}
                          />
                        );
                      })}
                    </div>
                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        disabled={isBusy}
                        onClick={() => handleSaveEdit(cat.id)}
                        className="inline-flex items-center gap-1 rounded-xl bg-emerald-600 px-3 py-2 text-xs font-bold text-white hover:bg-emerald-700"
                      >
                        <Check className="h-3.5 w-3.5" />
                        Save
                      </button>
                      <button
                        type="button"
                        onClick={() => setEditingId(null)}
                        className="inline-flex items-center gap-1 rounded-xl border border-stone-200 bg-white px-3 py-2 text-xs font-bold text-[#6E4E44]"
                      >
                        <X className="h-3.5 w-3.5" />
                        Cancel
                      </button>
                    </div>
                  </div>
                ) : (
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div className="flex items-center gap-3">
                      {/* Reorder Arrows */}
                      <div className="flex flex-col gap-0.5">
                        <button
                          type="button"
                          disabled={idx === 0 || isBusy}
                          onClick={() => handleMove(idx, -1)}
                          className="rounded p-0.5 text-[#8E6254] hover:bg-pink-100 hover:text-[#FF3B74] disabled:opacity-25"
                          title="Move up"
                        >
                          <ArrowUp className="h-3.5 w-3.5" />
                        </button>
                        <button
                          type="button"
                          disabled={idx === categories.length - 1 || isBusy}
                          onClick={() => handleMove(idx, 1)}
                          className="rounded p-0.5 text-[#8E6254] hover:bg-pink-100 hover:text-[#FF3B74] disabled:opacity-25"
                          title="Move down"
                        >
                          <ArrowDown className="h-3.5 w-3.5" />
                        </button>
                      </div>

                      {/* Styled Pill Preview */}
                      <span
                        className="rounded-full px-4 py-1.5 text-xs font-bold text-white shadow-sm"
                        style={{
                          backgroundImage: `linear-gradient(to right, ${cat.colorFrom}, ${cat.colorTo})`,
                        }}
                      >
                        {cat.name}
                      </span>

                      <span className="rounded-lg bg-white border border-pink-100 px-2.5 py-1 text-[11px] font-bold text-[#6E4E44]">
                        {itemCount} {itemCount === 1 ? "item" : "items"}
                      </span>

                      {!cat.isActive && (
                        <span className="rounded-lg bg-stone-200 px-2 py-0.5 text-[10px] font-bold text-stone-700">
                          Hidden
                        </span>
                      )}
                    </div>

                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        disabled={isBusy}
                        onClick={() => handleToggleActive(cat)}
                        className={`inline-flex items-center gap-1 rounded-xl px-3 py-1.5 text-xs font-bold ${
                          cat.isActive
                            ? "bg-emerald-50 text-emerald-700"
                            : "bg-stone-200 text-stone-700"
                        }`}
                      >
                        {cat.isActive ? (
                          <>
                            <Eye className="h-3.5 w-3.5" />
                            Live
                          </>
                        ) : (
                          <>
                            <EyeOff className="h-3.5 w-3.5" />
                            Hidden
                          </>
                        )}
                      </button>

                      <button
                        type="button"
                        disabled={isBusy}
                        onClick={() => startEditing(cat)}
                        className="inline-flex items-center gap-1 rounded-xl border border-pink-100 bg-white px-3 py-1.5 text-xs font-bold text-[#2D1610] hover:border-[#FF3B74]"
                      >
                        <Pencil className="h-3.5 w-3.5" />
                        Edit
                      </button>

                      <button
                        type="button"
                        disabled={isBusy}
                        onClick={() => handleDelete(cat)}
                        className="flex h-8 w-8 items-center justify-center rounded-xl border border-rose-100 bg-white text-rose-500 hover:bg-rose-50"
                        title="Delete category"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
