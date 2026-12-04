import { useEffect, useState } from "react";
import { Plus, RefreshCw, Trash2 } from "lucide-react";
import { inventoryService } from "@/services/api";
import type { Sale, Customer, Product } from "@/types";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { Modal } from "@/components/ui/Modal";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/Card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/Table";
import { Badge } from "@/components/ui/Badge";
import { Select } from "@/components/ui/Select";

export default function Sales() {
  const [items, setItems] = useState<Sale[]>([]);
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState<{ customerId: string; items: { productId: string; quantity: number; unitPrice: number }[] }>({ customerId: "", items: [] });

  useEffect(() => {
    load();
  }, []);

  const load = async () => {
    const [sal, custs, prods] = await Promise.all([
      inventoryService.getSales(),
      inventoryService.getCustomers(),
      inventoryService.getProducts(),
    ]);
    setItems(sal);
    setCustomers(custs);
    setProducts(prods);
    setLoading(false);
  };

  const addItem = () => {
    setForm({ ...form, items: [...form.items, { productId: "", quantity: 1, unitPrice: 0 }] });
  };

  const removeItem = (idx: number) => {
    setForm({ ...form, items: form.items.filter((_, i) => i !== idx) });
  };

  const save = async (e: React.FormEvent) => {
    e.preventDefault();
    if (form.items.some((it) => !it.productId)) return;
    await inventoryService.createSale({
      customerId: form.customerId || undefined,
      items: form.items,
    } as any);
    setOpen(false);
    setForm({ customerId: "", items: [] });
    load();
  };

  const complete = async (id: string) => {
    if (!confirm("Complete this sale?")) return;
    await inventoryService.completeSale(id);
    load();
  };

  const total = (list: any[]) => list.reduce((sum, it) => sum + it.quantity * it.unitPrice, 0);

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Sales</h1>
          <p className="text-gray-600">Record customer sales</p>
        </div>
        <div className="flex items-center gap-2">
          <Button onClick={() => { setForm({ customerId: "", items: [] }); setOpen(true); }}>
            <Plus className="h-4 w-4 mr-2" /> New Sale
          </Button>
          <Button variant="outline" size="sm" onClick={load}>
            <RefreshCw className="h-4 w-4 mr-2" /> Refresh
          </Button>
        </div>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Sales Orders</CardTitle>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Reference</TableHead>
                <TableHead>Customer</TableHead>
                <TableHead className="text-right w-24">Total</TableHead>
                <TableHead className="w-20">Status</TableHead>
                <TableHead className="w-32">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {loading ? (
                <TableRow><TableCell colSpan={5} className="text-center py-8">Loading...</TableCell></TableRow>
              ) : items.length === 0 ? (
                <TableRow><TableCell colSpan={5} className="text-center py-8">No sales.</TableCell></TableRow>
              ) : (
                items.map((s) => (
                  <TableRow key={s.id}>
                    <TableCell className="font-medium">{s.reference}</TableCell>
                    <TableCell>{s.customer?.name || "Walk-in"}</TableCell>
                    <TableCell className="text-right">₱{s.total.toLocaleString()}</TableCell>
                    <TableCell>
                      <Badge variant={s.status === "completed" ? "secondary" : "default"} className="text-xs capitalize">{s.status}</Badge>
                    </TableCell>
                    <TableCell>
                      {s.status !== "completed" ? (
                        <Button variant="outline" size="sm" onClick={() => complete(s.id)}>Complete</Button>
                      ) : (
                        <Button variant="outline" size="sm" disabled>Completed</Button>
                      )}
                    </TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      <Modal open={open} onClose={() => { setOpen(false); setForm({ customerId: "", items: [] }); }}>
        <form onSubmit={save}>
          <h3 className="text-lg font-semibold text-gray-900 mb-4">New Sale</h3>
          <div className="space-y-4">
            <div className="space-y-2">
              <label className="text-sm font-medium text-gray-700">Customer</label>
              <Select
                value={form.customerId}
                onValueChange={(val: string) => setForm({ ...form, customerId: val })}
              >
                <option value="">Walk-in customer</option>
                {customers.map((c) => (
                  <option key={c.id} value={c.id}>{c.name}</option>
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
                    <Input type="number" value={String(it.unitPrice)} onChange={(e) => {
                      const items = [...form.items];
                      items[idx] = { ...items[idx], unitPrice: Number(e.target.value) || 0 };
                      setForm({ ...form, items });
                    }} placeholder="Price" />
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
            <Button type="button" variant="outline" onClick={() => { setOpen(false); setForm({ customerId: "", items: [] }); }}>Cancel</Button>
            <Button type="submit">Record Sale</Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
