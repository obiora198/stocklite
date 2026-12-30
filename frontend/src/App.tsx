
import { useMemo, useState } from "react";
import {
  LayoutDashboard,
  Package,
  ClipboardList,
  Settings,
  Search,
  Bell,
  Plus,
  Pencil,
  Trash2,
  X,
  Boxes,
  AlertTriangle,
  CheckCircle2,
  Menu,
} from "lucide-react";

type Product = {
  id: number;
  name: string;
  sku: string;
  category: string;
  quantity: number;
  price: number;
};

const initialProducts: Product[] = [
  { id: 1, name: "Wireless Mouse", sku: "PRD-001", category: "Electronics", quantity: 45, price: 8500 },
  { id: 2, name: "Mechanical Keyboard", sku: "PRD-002", category: "Electronics", quantity: 8, price: 32000 },
  { id: 3, name: "Office Chair", sku: "PRD-003", category: "Furniture", quantity: 0, price: 85000 },
  { id: 4, name: "USB-C Hub", sku: "PRD-004", category: "Accessories", quantity: 32, price: 12500 },
  { id: 5, name: "Laptop Stand", sku: "PRD-005", category: "Accessories", quantity: 5, price: 18000 },
  { id: 6, name: "Monitor 24 inch", sku: "PRD-006", category: "Electronics", quantity: 18, price: 145000 },
  { id: 7, name: "Desk Lamp", sku: "PRD-007", category: "Furniture", quantity: 3, price: 22000 },
];

type Filter = "All" | "In Stock" | "Low Stock" | "Out of Stock";

const currency = (amount: number) =>
  new Intl.NumberFormat("en-NG", {
    style: "currency",
    currency: "NGN",
    maximumFractionDigits: 0,
  }).format(amount);

function getStatus(quantity: number) {
  if (quantity === 0) return "Out of Stock";
  if (quantity <= 10) return "Low Stock";
  return "In Stock";
}

function App() {
  const [products, setProducts] = useState(initialProducts);
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState<Filter>("All");
  const [showModal, setShowModal] = useState(false);
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);
  const [mobileMenu, setMobileMenu] = useState(false);
  const [form, setForm] = useState({
    name: "",
    sku: "",
    category: "Electronics",
    quantity: "0",
    price: "",
  });

  const totalUnits = products.reduce((sum, product) => sum + product.quantity, 0);
  const lowStock = products.filter(
    (product) => product.quantity > 0 && product.quantity <= 10
  ).length;
  const outOfStock = products.filter((product) => product.quantity === 0).length;
  const totalValue = products.reduce(
    (sum, product) => sum + product.quantity * product.price,
    0
  );

  const filteredProducts = useMemo(() => {
    return products.filter((product) => {
      const matchesSearch =
        product.name.toLowerCase().includes(search.toLowerCase()) ||
        product.sku.toLowerCase().includes(search.toLowerCase());

      const status = getStatus(product.quantity);
      const matchesFilter =
        filter === "All" ||
        (filter === "In Stock" && status === "In Stock") ||
        (filter === "Low Stock" && status === "Low Stock") ||
        (filter === "Out of Stock" && status === "Out of Stock");

      return matchesSearch && matchesFilter;
    });
  }, [products, search, filter]);

  function openAddModal() {
    setEditingProduct(null);
    setForm({
      name: "",
      sku: "",
      category: "Electronics",
      quantity: "0",
      price: "",
    });
    setShowModal(true);
  }

  function openEditModal(product: Product) {
    setEditingProduct(product);
    setForm({
      name: product.name,
      sku: product.sku,
      category: product.category,
      quantity: String(product.quantity),
      price: String(product.price),
    });
    setShowModal(true);
  }

  function saveProduct(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();

    const quantity = Number(form.quantity);
    const price = Number(form.price);

    if (
      !form.name.trim() ||
      !form.sku.trim() ||
      !Number.isInteger(quantity) ||
      quantity < 0 ||
      !Number.isFinite(price) ||
      price < 0
    ) {
      return;
    }

    if (editingProduct) {
      setProducts((current) =>
        current.map((product) =>
          product.id === editingProduct.id
            ? { ...product, ...form, quantity, price }
            : product
        )
      );
    } else {
      if (products.some((product) => product.sku.toLowerCase() === form.sku.trim().toLowerCase())) {
        window.alert("A product with this SKU already exists.");
        return;
      }

      setProducts((current) => [
        {
          id: Math.max(0, ...current.map((product) => product.id)) + 1,
          name: form.name.trim(),
          sku: form.sku.trim(),
          category: form.category,
          quantity,
          price,
        },
        ...current,
      ]);
    }

    setShowModal(false);
  }

  function deleteProduct(id: number) {
    if (window.confirm("Are you sure you want to delete this product?")) {
      setProducts((current) => current.filter((product) => product.id !== id));
    }
  }

  return (
    <div className="min-h-screen bg-[#F7F8FC] text-slate-800">
      {/* Sidebar */}
      <aside
        className={`fixed inset-y-0 left-0 z-30 flex w-64 flex-col bg-[#171C35] text-white transition-transform duration-300 lg:translate-x-0 ${mobileMenu ? "translate-x-0" : "-translate-x-full"
          }`}
      >
        <div className="flex h-20 items-center gap-3 border-b border-white/10 px-7">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-violet-500">
            <Boxes size={21} />
          </div>
          <span className="text-xl font-bold tracking-tight">
            Stock<span className="text-violet-400">Lite</span>
          </span>
          <button
            onClick={() => setMobileMenu(false)}
            className="ml-auto lg:hidden"
            aria-label="Close menu"
          >
            <X size={20} />
          </button>
        </div>

        <div className="px-4 py-7">
          <p className="mb-4 px-3 text-[10px] font-bold uppercase tracking-[2px] text-slate-500">
            Main Menu
          </p>

          <nav className="space-y-2">
            <a
              href="#dashboard"
              className="flex items-center gap-3 rounded-xl bg-violet-500 px-4 py-3 text-sm font-medium text-white"
            >
              <LayoutDashboard size={18} />
              Dashboard
            </a>
            <a
              href="#inventory"
              className="flex items-center gap-3 rounded-xl px-4 py-3 text-sm text-slate-400 transition hover:bg-white/5 hover:text-white"
            >
              <Package size={18} />
              Inventory
            </a>
            <a
              href="#inventory"
              className="flex items-center gap-3 rounded-xl px-4 py-3 text-sm text-slate-400 transition hover:bg-white/5 hover:text-white"
            >
              <ClipboardList size={18} />
              Products
            </a>
          </nav>
        </div>

        <div className="mt-auto border-t border-white/10 p-4">
          <a
            href="#settings"
            className="flex items-center gap-3 rounded-xl px-4 py-3 text-sm text-slate-400 hover:bg-white/5 hover:text-white"
          >
            <Settings size={18} />
            Settings
          </a>
          <div className="mt-5 flex items-center gap-3 rounded-xl bg-white/5 p-3">
            <div className="flex h-9 w-9 items-center justify-center rounded-full bg-violet-500 text-sm font-bold">
              A
            </div>
            <div>
              <p className="text-sm font-semibold">Admin User</p>
              <p className="text-xs text-slate-400">Administrator</p>
            </div>
          </div>
        </div>
      </aside>

      {/* Main Content */}
      <main className="min-h-screen lg:ml-64">
        {/* Header */}
        <header className="sticky top-0 z-20 flex h-20 items-center justify-between border-b border-slate-200 bg-white px-5 sm:px-8">
          <div className="flex items-center gap-3">
            <button
              onClick={() => setMobileMenu(true)}
              className="rounded-lg p-2 hover:bg-slate-100 lg:hidden"
              aria-label="Open menu"
            >
              <Menu size={21} />
            </button>
            <div>
              <h1 className="text-lg font-bold text-slate-800">Dashboard</h1>
              <p className="hidden text-xs text-slate-400 sm:block">
                Welcome back! Here's your inventory overview.
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <button
              className="relative rounded-xl border border-slate-200 p-2.5 text-slate-500 hover:bg-slate-50"
              aria-label="Notifications"
            >
              <Bell size={19} />
              <span className="absolute right-2 top-2 h-2 w-2 rounded-full bg-rose-500 ring-2 ring-white" />
            </button>
            <div className="hidden h-9 w-px bg-slate-200 sm:block" />
            <div className="hidden items-center gap-2 sm:flex">
              <div className="flex h-9 w-9 items-center justify-center rounded-full bg-violet-100 text-sm font-bold text-violet-700">
                A
              </div>
              <span className="text-sm font-semibold">Admin</span>
            </div>
          </div>
        </header>

        <div id="dashboard" className="mx-auto max-w-[1500px] space-y-7 p-5 sm:p-8">
          {/* Page Title */}
          <section className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
            <div>
              <h2 className="text-2xl font-bold tracking-tight text-slate-800">
                Inventory Overview
              </h2>
              <p className="mt-1 text-sm text-slate-500">
                Monitor and manage your business inventory.
              </p>
            </div>
            <button
              onClick={openAddModal}
              className="flex items-center justify-center gap-2 rounded-xl bg-violet-600 px-5 py-3 text-sm font-semibold text-white shadow-lg shadow-violet-200 transition hover:bg-violet-700"
            >
              <Plus size={18} />
              Add Product
            </button>
          </section>

          {/* Statistics */}
          <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
            <StatCard
              title="Total Products"
              value={products.length.toString()}
              description="Products in catalogue"
              icon={<Package size={20} />}
              iconColor="bg-violet-50 text-violet-600"
              trend="Catalogue"
            />
            <StatCard
              title="Total Stock Units"
              value={totalUnits.toLocaleString()}
              description="Units currently available"
              icon={<Boxes size={20} />}
              iconColor="bg-blue-50 text-blue-600"
              trend="Available"
            />
            <StatCard
              title="Low Stock Items"
              value={lowStock.toString()}
              description="Products need restocking"
              icon={<AlertTriangle size={20} />}
              iconColor="bg-amber-50 text-amber-600"
              trend="Attention"
              warning
            />
            <StatCard
              title="Inventory Value"
              value={currency(totalValue)}
              description="Estimated stock value"
              icon={<CheckCircle2 size={20} />}
              iconColor="bg-emerald-50 text-emerald-600"
              trend="Total value"
              smallValue
            />
          </section>

          {/* Inventory Section */}
          <section
            id="inventory"
            className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm"
          >
            <div className="flex flex-col justify-between gap-4 border-b border-slate-100 p-5 sm:flex-row sm:items-center sm:p-6">
              <div>
                <h3 className="text-base font-bold text-slate-800">
                  Product Inventory
                </h3>
                <p className="mt-1 text-xs text-slate-400">
                  Manage and monitor your products.
                </p>
              </div>

              <div className="relative w-full sm:max-w-xs">
                <Search
                  size={17}
                  className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
                />
                <input
                  value={search}
                  onChange={(event) => setSearch(event.target.value)}
                  placeholder="Search products or SKU..."
                  className="w-full rounded-xl border border-slate-200 bg-slate-50 py-2.5 pl-10 pr-4 text-sm outline-none transition focus:border-violet-400 focus:bg-white"
                />
              </div>
            </div>

            {/* Filters */}
            <div className="flex gap-2 overflow-x-auto border-b border-slate-100 px-5 py-3 sm:px-6">
              {(["All", "In Stock", "Low Stock", "Out of Stock"] as Filter[]).map(
                (item) => (
                  <button
                    key={item}
                    onClick={() => setFilter(item)}
                    className={`whitespace-nowrap rounded-lg px-3 py-2 text-xs font-semibold transition ${filter === item
                      ? "bg-violet-100 text-violet-700"
                      : "text-slate-500 hover:bg-slate-100"
                      }`}
                  >
                    {item}
                    {item === "Out of Stock" && outOfStock > 0 && (
                      <span className="ml-2 rounded-full bg-rose-100 px-1.5 py-0.5 text-rose-600">
                        {outOfStock}
                      </span>
                    )}
                  </button>
                )
              )}
            </div>

            {/* Product Table */}
            <div className="overflow-x-auto">
              <table className="w-full min-w-[750px] text-left">
                <thead className="bg-slate-50">
                  <tr>
                    {["Product", "SKU", "Category", "Quantity", "Price", "Status", "Actions"].map(
                      (heading) => (
                        <th
                          key={heading}
                          className="px-6 py-4 text-[11px] font-bold uppercase tracking-wider text-slate-400"
                        >
                          {heading}
                        </th>
                      )
                    )}
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {filteredProducts.map((product) => {
                    const status = getStatus(product.quantity);

                    return (
                      <tr key={product.id} className="transition hover:bg-slate-50/70">
                        <td className="px-6 py-4">
                          <div className="flex items-center gap-3">
                            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-violet-50 text-violet-600">
                              <Package size={19} />
                            </div>
                            <span className="text-sm font-semibold text-slate-700">
                              {product.name}
                            </span>
                          </div>
                        </td>
                        <td className="px-6 py-4 text-xs font-medium text-slate-500">
                          {product.sku}
                        </td>
                        <td className="px-6 py-4 text-sm text-slate-500">
                          {product.category}
                        </td>
                        <td className="px-6 py-4 text-sm font-semibold text-slate-700">
                          {product.quantity}
                        </td>
                        <td className="px-6 py-4 text-sm text-slate-600">
                          {currency(product.price)}
                        </td>
                        <td className="px-6 py-4">
                          <StatusBadge status={status} />
                        </td>
                        <td className="px-6 py-4">
                          <div className="flex items-center gap-1">
                            <button
                              onClick={() => openEditModal(product)}
                              className="rounded-lg p-2 text-slate-400 hover:bg-violet-50 hover:text-violet-600"
                              aria-label={`Edit ${product.name}`}
                            >
                              <Pencil size={16} />
                            </button>
                            <button
                              onClick={() => deleteProduct(product.id)}
                              className="rounded-lg p-2 text-slate-400 hover:bg-rose-50 hover:text-rose-600"
                              aria-label={`Delete ${product.name}`}
                            >
                              <Trash2 size={16} />
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>

              {filteredProducts.length === 0 && (
                <div className="py-14 text-center">
                  <Package className="mx-auto mb-3 text-slate-300" size={32} />
                  <p className="text-sm font-semibold text-slate-600">
                    No products found
                  </p>
                  <p className="mt-1 text-xs text-slate-400">
                    Try another search or filter.
                  </p>
                </div>
              )}
            </div>

            <div className="flex flex-col justify-between gap-2 border-t border-slate-100 px-5 py-4 text-xs text-slate-400 sm:flex-row sm:items-center sm:px-6">
              <span>
                Showing {filteredProducts.length} of {products.length} products
              </span>
              <span>StockLite Inventory Management</span>
            </div>
          </section>
        </div>
      </main>

      {/* Add/Edit Product Modal */}
      {showModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/50 p-4 backdrop-blur-sm">
          <div className="w-full max-w-md rounded-2xl bg-white p-6 shadow-2xl">
            <div className="mb-6 flex items-center justify-between">
              <div>
                <h3 className="text-lg font-bold text-slate-800">
                  {editingProduct ? "Edit Product" : "Add New Product"}
                </h3>
                <p className="mt-1 text-xs text-slate-400">
                  Enter the product information below.
                </p>
              </div>
              <button
                onClick={() => setShowModal(false)}
                className="rounded-lg p-2 text-slate-400 hover:bg-slate-100"
                aria-label="Close modal"
              >
                <X size={19} />
              </button>
            </div>

            <form onSubmit={saveProduct} className="space-y-4">
              <FormField label="Product Name">
                <input
                  required
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                  placeholder="e.g. Wireless Mouse"
                  className="form-input"
                />
              </FormField>

              <FormField label="SKU">
                <input
                  required
                  value={form.sku}
                  onChange={(e) => setForm({ ...form, sku: e.target.value })}
                  placeholder="e.g. PRD-008"
                  className="form-input"
                />
              </FormField>

              <FormField label="Category">
                <select
                  value={form.category}
                  onChange={(e) => setForm({ ...form, category: e.target.value })}
                  className="form-input"
                >
                  <option>Electronics</option>
                  <option>Accessories</option>
                  <option>Furniture</option>
                  <option>Stationery</option>
                  <option>Other</option>
                </select>
              </FormField>

              <div className="grid grid-cols-2 gap-4">
                <FormField label="Quantity">
                  <input
                    required
                    type="number"
                    min="0"
                    step="1"
                    value={form.quantity}
                    onChange={(e) => setForm({ ...form, quantity: e.target.value })}
                    className="form-input"
                  />
                </FormField>

                <FormField label="Price (₦)">
                  <input
                    required
                    type="number"
                    min="0"
                    step="0.01"
                    value={form.price}
                    onChange={(e) => setForm({ ...form, price: e.target.value })}
                    placeholder="0"
                    className="form-input"
                  />
                </FormField>
              </div>

              <div className="flex gap-3 pt-3">
                <button
                  type="button"
                  onClick={() => setShowModal(false)}
                  className="flex-1 rounded-xl border border-slate-200 py-3 text-sm font-semibold text-slate-600 hover:bg-slate-50"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="flex-1 rounded-xl bg-violet-600 py-3 text-sm font-semibold text-white hover:bg-violet-700"
                >
                  {editingProduct ? "Save Changes" : "Add Product"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

function StatCard({
  title,
  value,
  description,
  icon,
  iconColor,
  trend,
  warning,
  smallValue,
}: {
  title: string;
  value: string;
  description: string;
  icon: React.ReactNode;
  iconColor: string;
  trend: string;
  warning?: boolean;
  smallValue?: boolean;
}) {
  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition hover:-translate-y-0.5 hover:shadow-md">
      <div className="flex items-center justify-between">
        <div className={`flex h-11 w-11 items-center justify-center rounded-xl ${iconColor}`}>
          {icon}
        </div>
        <span className="text-[10px] font-semibold uppercase tracking-wider text-slate-400">
          {trend}
        </span>
      </div>
      <p className="mt-5 text-sm font-medium text-slate-500">{title}</p>
      <h3 className={`mt-1 font-bold tracking-tight text-slate-800 ${smallValue ? "text-xl" : "text-3xl"}`}>
        {value}
      </h3>
      <p className={`mt-2 text-xs ${warning ? "text-amber-600" : "text-slate-400"}`}>
        {description}
      </p>
    </div>
  );
}

function StatusBadge({ status }: { status: string }) {
  const styles: Record<string, string> = {
    "In Stock": "bg-emerald-50 text-emerald-700",
    "Low Stock": "bg-amber-50 text-amber-700",
    "Out of Stock": "bg-rose-50 text-rose-700",
  };

  return (
    <span className={`whitespace-nowrap rounded-full px-3 py-1.5 text-[11px] font-semibold ${styles[status]}`}>
      {status}
    </span>
  );
}

function FormField({
  label,
  children,
}: {
  label: string;
  children: React.ReactNode;
}) {
  return (
    <label className="block">
      <span className="mb-2 block text-xs font-semibold text-slate-600">
        {label}
      </span>
      {children}
    </label>
  );
}

export default App;
