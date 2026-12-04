import { useEffect, useState } from "react";
import { PlusCircle, Search, Trash2, Edit } from "lucide-react";
import { inventoryService } from "@/services/api";
import type { Product, Category, Supplier, Unit } from "@/types";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { Modal } from "@/components/ui/Modal";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/Card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/Table";
import { Badge } from "@/components/ui/Badge";
import { Select } from "@/components/ui/Select";

export default function Products() {
  const [products, setProducts] = useState<Product[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [suppliers, setSuppliers] = useState<Supplier[]>([]);
  const [units, setUnits] = useState<Unit[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState<Product | null>(null);
  const [form, setForm] = useState<Partial<Product>>({});

  useEffect(() => {
    load();
  }, []);

  const load = async () => {
    const [prods, cats, sups, unitsList] = await Promise.all([
      inventoryService.getProducts({ search }),
      inventoryService.getCategories(),
      inventoryService.getSuppliers(),
      inventoryService.getUnits(),
    ]);
    setProducts(prods);
    setCategories(cats);
    setSuppliers(sups);
    setUnits(unitsList);
    setLoading(false);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.name || !form.sku || form.price == null || form.stock == null) return;
    if (editing) {
      await inventoryService.updateProduct(editing.id, form as Partial<Product>);
    } else {
      await inventoryService.createProduct(form as Omit<Product, "id" | "createdAt" | "updatedAt">);
    }
    setOpen(false);
    setEditing(null);
    setForm({});
    load();
  };

  const handleDelete = async (id: string) => {
    if (!confirm("Delete this product?")) return;
    await inventoryService.deleteProduct(id);
    load();
  };

  const handleRestock = async (p: Product) => {
    const delta = prompt(`Restock ${p.name} (current: ${p.stock}):`);
    if (delta === null) return;
    const n = Number(delta);
    if (isNaN(n)) return;
    await inventoryService.adjustStock(p.id, n);
    load();
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Products</h1>
          <p className="text-gray-600">Manage your product catalog</p>
        </div>
        <Button onClick={() => setEditing(null)} className="flex items-center gap-2">
          <PlusCircle className="h-4 w-4" /> Add Product
        </Button>
      </div>

      <div className="flex gap-4">
        <div className="relative w-64">
          <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-gray-400" />
          <Input
            placeholder="Search products..."
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              load();
            }}
            className="pl-10 h-9"
          />
        </div>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Product List</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead className="w-20">SKU</TableHead>
                  <TableHead>Product</TableHead>
                  <TableHead>Category</TableHead>
                  <TableHead>Supplier</TableHead>
                  <TableHead className="text-right">Price</TableHead>
                  <TableHead className="text-center w-20">Stock</TableHead>
                  <TableHead className="w-28">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {loading ? (
                  <TableRow>
                    <TableCell colSpan={7} className="text-center py-8">
                      Loading...
                    </TableCell>
                  </TableRow>
                ) : products.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={7} className="text-center py-8">
                      No products found.
                    </TableCell>
                  </TableRow>
                ) : (
                  products.map((p) => (
                    <TableRow key={p.id}>
                      <TableCell className="font-medium text-gray-900">{p.sku}</TableCell>
                      <TableCell className="font-medium">{p.name}</TableCell>
                      <TableCell>{p.category?.name || "-"}</TableCell>
                      <TableCell>{p.supplier?.name || "-"}</TableCell>
                      <TableCell className="text-right">₱{p.price.toLocaleString()}</TableCell>
                      <TableCell className="text-center font-semibold">
                        <Badge
                          variant={p.stock <= p.minStock ? "low" : "secondary"}
                        >
                          {p.stock}
                        </Badge>
                      </TableCell>
                      <TableCell>
                        <div className="flex items-center gap-2">
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => {
                              setEditing(p);
                              setForm({ ...p });
                              setOpen(true);
                            }}
                          >
                            <Edit className="h-4 w-4" />
                          </Button>
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => handleRestock(p)}
                          >
                            +
                          </Button>
                          <Button
                            variant="destructive"
                            size="sm"
                            onClick={() => handleDelete(p.id)}
                          >
                            <Trash2 className="h-4 w-4" />
                          </Button>
                        </div>
                      </TableCell>
                    </TableRow>
                  ))
                )}
              </TableBody>
            </Table>
          </div>
        </CardContent>
      </Card>

      <Modal open={open} onClose={() => { setOpen(false); setEditing(null); setForm({}); }}>
        <form onSubmit={handleSave}>
          <ModalTitle>{editing ? "Edit Product" : "Add Product"}</ModalTitle>
          <div className="grid gap-4 md:grid-cols-2">
            <div className="space-y-2">
              <label className="text-sm font-medium text-gray-700">Name</label>
              <Input
                value={form.name || ""}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                placeholder="Product name"
                required
              />
            </div>
            <div className="space-y-2">
              <label className="text-sm font-medium text-gray-700">SKU</label>
              <Input
                value={form.sku || ""}
                onChange={(e) => setForm({ ...form, sku: e.target.value })}
                placeholder="SKU"
                required
              />
            </div>
            <div className="space-y-2">
              <label className="text-sm font-medium text-gray-700">Category</label>
              <Select
                value={form.categoryId || ""}
                onValueChange={(val: string) => setForm({ ...form, categoryId: val })}
              >
                <option value="">Select category</option>
                {categories.map((c) => (
                  <option key={c.id} value={c.id}>{c.name}</option>
                ))}
              </Select>
            </div>
            <div className="space-y-2">
              <label className="text-sm font-medium text-gray-700">Supplier</label>
              <Select
                value={form.supplierId || ""}
                onValueChange={(val: string) => setForm({ ...form, supplierId: val || undefined })}
              >
                <option value="">Select supplier (optional)</option>
                {suppliers.map((s) => (
                  <option key={s.id} value={s.id}>{s.name}</option>
                ))}
              </Select>
            </div>
            <div className="space-y-2">
              <label className="text-sm font-medium text-gray-700">Unit</label>
              <Select
                value={form.unitId || ""}
                onValueChange={(val: string) => setForm({ ...form, unitId: val })}
              >
                <option value="">Select unit</option>
                {units.map((u) => (
                  <option key={u.id} value={u.id}>{u.name}</option>
                ))}
              </Select>
            </div>
            <div className="space-y-2">
              <label className="text-sm font-medium text-gray-700">Price</label>
              <Input
                type="number"
                value={form.price != null ? String(form.price) : ""}
                onChange={(e) => setForm({ ...form, price: Number(e.target.value) })}
                placeholder="0.00"
              />
            </div>
            <div className="space-y-2">
              <label className="text-sm font-medium text-gray-700">Cost</label>
              <Input
                type="number"
                value={form.cost != null ? String(form.cost) : ""}
                onChange={(e) => setForm({ ...form, cost: Number(e.target.value) })}
                placeholder="0.00"
              />
            </div>
            <div className="space-y-2">
              <label className="text-sm font-medium text-gray-700">Stock</label>
              <Input
                type="number"
                value={form.stock != null ? String(form.stock) : ""}
                onChange={(e) => setForm({ ...form, stock: Number(e.target.value) })}
              />
            </div>
            <div className="space-y-2">
              <label className="text-sm font-medium text-gray-700">Min Stock</label>
              <Input
                type="number"
                value={form.minStock != null ? String(form.minStock) : ""}
                onChange={(e) => setForm({ ...form, minStock: Number(e.target.value) })}
              />
            </div>
          </div>
          <div className="mt-6 flex justify-end gap-2">
            <Button type="button" variant="outline" onClick={() => { setOpen(false); setEditing(null); setForm({}); }}>
              Cancel
            </Button>
            <Button type="submit">Save Product</Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}

function ModalTitle({ children }: { children: React.ReactNode }) {
  return (
    <div className="mb-4">
      <h3 className="text-lg font-semibold text-gray-900">{children}</h3>
    </div>
  );
}
