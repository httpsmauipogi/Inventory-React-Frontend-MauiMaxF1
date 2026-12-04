import { useEffect, useState } from "react";
import { Plus, RefreshCw, Trash2 } from "lucide-react";
import { inventoryService } from "@/services/api";
import type { Purchase, Supplier, Product } from "@/types";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { Modal } from "@/components/ui/Modal";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/Card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/Table";
import { Badge } from "@/components/ui/Badge";
import { Select } from "@/components/ui/Select";

const STATUS_COLORS: Record<string, string> = {
  draft: "bg-gray-100 text-gray-700",
  ordered: "bg-blue-100 text-blue-700",
  received: "bg-green-100 text-green-700",
  paid: "bg-purple-100 text-purple-700",
  cancelled: "bg-red-100 text-red-700",
};

export default function Purchases() {
  const [items, setItems] = useState<Purchase[]>([]);
  const [suppliers, setSuppliers] = useState<Supplier[]>([]);
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState<{ supplierId: string; items: { productId: string; quantity: number; unitCost: number }[] }>({ supplierId: "", items: [] });

  useEffect(() => {
    load();
  }, []);

  const load = async () => {
    const [purc, sups, prods] = await Promise.all([
      inventoryService.getPurchases(),
      inventoryService.getSuppliers(),
      inventoryService.getProducts(),
    ]);
    setItems(purc);
    setSuppliers(sups);
    setProducts(prods);
    setLoading(false);
  };

  const addItem = () => {
    setForm({ ...form, items: [...form.items, { productId: "", quantity: 1, unitCost: 0 }] });
  };

  const removeItem = (idx: number) => {
    setForm({ ...form, items: form.items.filter((_, i) => i !== idx) });
  };

  const save = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.supplierId || form.items.some((it) => !it.productId)) return;
    await inventoryService.createPurchase({
      supplierId: form.supplierId,
      items: form.items,
    } as any);
    setOpen(false);
    setForm({ supplierId: "", items: [] });
    load();
  };

  const mark = async (id: string, status: Purchase["status"]) => {
    await inventoryService.updatePurchaseStatus(id, status);
    load();
  };

  const total = (itemsList: any[]) => itemsList.reduce((sum, it) => sum + it.quantity * it.unitCost, 0);

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Purchases</h1>
          <p className="text-gray-600">Manage purchase orders</p>
        </div>
        <div className="flex items-center gap-2">
          <Button onClick={() => { setForm({ supplierId: "", items: [] }); setOpen(true); }}>
            <Plus className="h-4 w-4 mr-2" /> New Purchase
          </Button>
          <Button variant="outline" size="sm" onClick={load}>
            <RefreshCw className="h-4 w-4 mr-2" /> Refresh
          </Button>
        </div>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Purchase Orders</CardTitle>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Reference</TableHead>
                <TableHead>Supplier</TableHead>
                <TableHead className="text-right w-24">Total</TableHead>
                <TableHead className="w-20">Status</TableHead>
                <TableHead className="w-32">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {loading ? (
                <TableRow><TableCell colSpan={5} className="text-center py-8">Loading...</TableCell></TableRow>
              ) : items.length === 0 ? (
                <TableRow><TableCell colSpan={5} className="text-center py-8">No purchases.</TableCell></TableRow>
              ) : (
                items.map((p) => (
                  <TableRow key={p.id}>
                    <TableCell className="font-medium">{p.reference}</TableCell>
                    <TableCell>{p.supplier?.name || "-"}</TableCell>
                    <TableCell className="text-right">₱{p.total.toLocaleString()}</TableCell>
                    <TableCell>
                      <Badge variant={STATUS_COLORS[p.status] ? "default" : "secondary"} className="text-xs capitalize">{p.status}</Badge>
                    </TableCell>
                    <TableCell>
                      <div className="flex items-center gap-1">
                        {p.status === "draft" && (
                          <Button variant="outline" size="sm" onClick={() => mark(p.id, "ordered")}>Order</Button>
                        )}
                        {p.status === "ordered" && (
                          <Button variant="outline" size="sm" onClick={() => mark(p.id, "received")}>Received</Button>
                        )}
                        {p.status === "received" && (
                          <Button variant="outline" size="sm" onClick={() => mark(p.id, "paid")}>Paid</Button>
                        )}
                      </div>
                    </TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      <Modal open={open} onClose={() => { setOpen(false); setForm({ supplierId: "", items: [] }); }}>
        <form onSubmit={save}>
          <h3 className="text-lg font-semibold text-gray-900 mb-4">New Purchase Order</h3>
          <div className="space-y-4">
            <div className="space-y-2">
              <label className="text-sm font-medium text-gray-700">Supplier</label>
              <Select
                value={form.supplierId}
                onValueChange={(val: string) => setForm({ ...form, supplierId: val })}
              >
                <option value="">Select supplier</option>
                {suppliers.map((s) => (
                  <option key={s.id} value={s.id}>{s.name}</option>
                ))}
              </Select>
            </div>
            <div className="space-y-2">
              <label className="text-sm font-medium text-gray-700">Items</label>
              <div className="space-y-2">
                {form.items.map((it, idx) => (
                  <div key={idx} className="grid gap-2 md:grid-cols-4 items-end">
                    <Select
                      value={it.productId}
                      onValueChange={(val: string) => {
                        const items = [...form.items];
                        items[idx] = { ...items[idx], productId: val };
                        setForm({ ...form, items });
                      }}
                    >
                      <option value="">Select product</option>
                      {products.map((p) => (
                        <option key={p.id} value={p.id}>{p.name}</option>
                      ))}
                    </Select>
                    <Input type="number" value={String(it.quantity)} onChange={(e) => {
                      const items = [...form.items];
                      items[idx] = { ...items[idx], quantity: Number(e.target.value) || 0 };
                      setForm({ ...form, items });
                    }} placeholder="Qty" />
                    <Input type="number" value={String(it.unitCost)} onChange={(e) => {
                      const items = [...form.items];
                      items[idx] = { ...items[idx], unitCost: Number(e.target.value) || 0 };
                      setForm({ ...form, items });
                    }} placeholder="Cost" />
                    <Button variant="destructive" size="sm" onClick={() => removeItem(idx)}>
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </div>
                ))}
                <Button type="button" variant="outline" size="sm" onClick={addItem}>
                  <Plus className="h-4 w-4 mr-2" /> Add item
                </Button>
              </div>
              <p className="text-xs text-gray-500">Estimated total: ₱{total(form.items).toLocaleString()}</p>
            </div>
          </div>
          <div className="mt-6 flex justify-end gap-2">
            <Button type="button" variant="outline" onClick={() => { setOpen(false); setForm({ supplierId: "", items: [] }); }}>Cancel</Button>
            <Button type="submit">Create Purchase</Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
