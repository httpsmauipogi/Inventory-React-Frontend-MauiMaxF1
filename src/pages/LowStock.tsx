import { useEffect, useState } from "react";
import { AlertCircle, RefreshCw } from "lucide-react";
import { inventoryService } from "@/services/api";
import type { Product } from "@/types";
import { Button } from "@/components/ui/Button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/Card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/Table";

export default function LowStock() {
  const [items, setItems] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    inventoryService.getProducts({ lowStock: true }).then((p) => { setItems(p); setLoading(false); });
  }, []);

  const restock = async (p: Product) => {
    const delta = prompt(`Restock ${p.name} (current stock: ${p.stock}):`);
    if (delta === null) return;
    const n = Number(delta);
    if (isNaN(n) || n <= 0) return;
    await inventoryService.adjustStock(p.id, n);
    inventoryService.getProducts({ lowStock: true }).then(setItems);
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Low Stock</h1>
          <p className="text-gray-600">Products at or below minimum stock</p>
        </div>
        <Button variant="outline" size="sm" onClick={() => {
          inventoryService.getProducts({ lowStock: true }).then(setItems);
        }}>
          <RefreshCw className="h-4 w-4 mr-2" /> Refresh
        </Button>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Low Stock Alerts</CardTitle>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>SKU</TableHead>
                <TableHead>Product</TableHead>
                <TableHead className="text-center w-20">Stock</TableHead>
                <TableHead className="text-center w-24">Min Stock</TableHead>
                <TableHead className="text-right w-24">Unit Price</TableHead>
                <TableHead className="w-32">Action</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {loading ? (
                <TableRow><TableCell colSpan={6} className="text-center py-8">Loading...</TableCell></TableRow>
              ) : items.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={6} className="text-center py-8">
                    <div className="flex flex-col items-center justify-center py-10 text-gray-500">
                      <AlertCircle className="h-10 w-10 mb-2 opacity-40" />
                      <p>All products are sufficiently stocked.</p>
                    </div>
                  </TableCell>
                </TableRow>
              ) : (
                items.map((p) => (
                  <TableRow key={p.id}>
                    <TableCell className="font-medium">{p.sku}</TableCell>
                    <TableCell className="font-semibold">{p.name}</TableCell>
                    <TableCell className="text-center font-semibold text-red-700">{p.stock}</TableCell>
                    <TableCell className="text-center">{p.minStock}</TableCell>
                    <TableCell className="text-right">₱{p.price.toLocaleString()}</TableCell>
                    <TableCell>
                      <Button size="sm" onClick={() => restock(p)}>Restock</Button>
                    </TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  );
}
