import { useState, useEffect, useCallback } from "react";
import { useNavigate } from "react-router-dom";
import {
  LayoutDashboard,
  Package,
  List,
  Settings,
  LogOut,
  Plus,
  Edit,
  Trash2,
  User,
  Bell,
  ShoppingCart,
  Tags,
  Truck,
  Shield,
  Home,
  PackagePlus,
  RefreshCcw,
  ChevronDown,
  UserCircle,
  FileText,
  ShieldCheck,
  TruckIcon,
  Globe,
  Smartphone,
  Headphones,
  MessageCircle,
  FileCheck,
  BellRing,
  ShoppingBag,
  Tag,
  Users,
  Gift,
  MapPin,
  Mail,
  RotateCcw,
  Cog,
  PhoneCall,
  CheckCircle2,
  XCircle,
  AlertCircle,
  AlertTriangle,
  TrendingUp,
  DollarSign,
  BarChart3,
  Activity,
  Menu,
  X,
  Search,
  Eye,
  Download,
  Printer,
  Filter,
  Clock,
  Wallet,
  ArrowUpRight,
  ArrowDownRight,
  ChevronLeft,
  ChevronRight,
  Ban,
  CheckCheck,
  UserPlus,
  Flag,
  ScanEye,
  Fingerprint,
  Gavel,
  Warehouse,
  IndianRupee,
  Layers,
  Megaphone,
  TicketPercent,
  Image,
  Zap,
  Banknote,
  LineChart,
  Mail as MailIcon,
  Palette,
  Receipt,
  Cable,
  Smartphone as SmartphoneIcon,
  Radio,
  Contact,
  Store,
  Upload
} from "lucide-react";
import { adminLogout, getApiProducts, createApiProduct, deleteApiProduct } from "../services/productsApi";
import {
  getDashboardStats,
  getSalesReport,
  getOrders,
  updateOrderStatus,
  getUsers,
  updateUserStatus,
  updateUser,
  getFraudCheckData,
  resolveFraudOrder,
  getPages,
  createPage,
  updatePage,
  updatePageStatus,
  deletePage,
  getFallbackStats,
  getFallbackSalesReport
} from "../services/dashboardApi";
import CouponManager from "../components/CouponManager";
import SiteSettings from "../components/SiteSettings";
import {
  getStockProducts,
  updateProductStock,
  getStockTransactions,
  getStockAlerts,
  getCategories,
  createCategory,
  updateCategory,
  deleteCategory,
  updateCategorySubcategories
} from "../services/stockApi";

// ============================================================
// Helper Components
// ============================================================
const StatusBadge = ({ status }) => {
  const colors = {
    pending: "bg-amber-100 text-amber-700 border-amber-200",
    processing: "bg-blue-100 text-blue-700 border-blue-200",
    shipped: "bg-sky-100 text-sky-700 border-sky-200",
    delivered: "bg-green-100 text-green-700 border-green-200",
    cancelled: "bg-red-100 text-red-700 border-red-200",
    returned: "bg-purple-100 text-purple-700 border-purple-200",
    paid: "bg-emerald-100 text-emerald-700 border-emerald-200",
    failed: "bg-rose-100 text-rose-700 border-rose-200",
    refunded: "bg-orange-100 text-orange-700 border-orange-200",
    active: "bg-green-100 text-green-700 border-green-200",
    inactive: "bg-gray-100 text-gray-500 border-gray-200",
    superadmin: "bg-purple-100 text-purple-700 border-purple-200",
    admin: "bg-blue-100 text-blue-700 border-blue-200",
    instock: "bg-emerald-100 text-emerald-700 border-emerald-200",
    lowstock: "bg-amber-100 text-amber-700 border-amber-200",
    outofstock: "bg-red-100 text-red-700 border-red-200",
  };
  const labels = {
    pending: "বাকি", processing: "প্রক্রিয়াধীন", shipped: "কুরিয়ারে",
    delivered: "ডেলিভারি সম্পন্ন", cancelled: "বাতিল", returned: "রিটার্ন",
    paid: "পরিশোধিত", failed: "ব্যর্থ", refunded: "রিফান্ড",
    active: "সক্রিয়", inactive: "নিষ্ক্রিয়", superadmin: "সুপার এডমিন", admin: "এডমিন",
    instock: "স্টকে আছে", lowstock: "স্টক শেষের পথে", outofstock: "স্টক নেই",
  };
  return (
    <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-[10px] font-bold border ${colors[status] || colors.pending} whitespace-nowrap`}>
      <span className={`w-1.5 h-1.5 rounded-full ${status === "active" || status === "delivered" || status === "paid" || status === "instock" ? "bg-green-500" : status === "inactive" || status === "cancelled" || status === "failed" || status === "outofstock" ? "bg-red-500" : "bg-amber-500"}`} />
      {labels[status] || status}
    </span>
  );
};

const Modal = ({ isOpen, onClose, title, children }) => {
  if (!isOpen) return null;
  return (
    <>
      <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50" onClick={onClose} />
      <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
        <div className="bg-white rounded-2xl shadow-2xl w-full max-w-lg max-h-[85vh] overflow-y-auto animate-fadeIn" onClick={(e) => e.stopPropagation()}>
          <div className="flex items-center justify-between p-5 border-b border-gray-100">
            <h3 className="text-base font-extrabold text-gray-900">{title}</h3>
            <button onClick={onClose} className="p-1.5 rounded-lg text-gray-400 hover:text-gray-600 hover:bg-gray-100 transition-all">
              <X className="w-5 h-5" />
            </button>
          </div>
          <div className="p-5">{children}</div>
        </div>
      </div>
    </>
  );
};

const StockBadge = ({ stock, threshold }) => {
  if (stock === 0) return <StatusBadge status="outofstock" />;
  if (stock <= threshold) return <StatusBadge status="lowstock" />;
  return <StatusBadge status="instock" />;
};

const Dashboard = () => {
  const navigate = useNavigate();
  const [activeNav, setActiveNav] = useState("dashboard");
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [stats, setStats] = useState(null);
  const [salesReport, setSalesReport] = useState(null);
  const [orders, setOrders] = useState([]);
  const [ordersPagination, setOrdersPagination] = useState({ total: 0, page: 1, pages: 1 });
  const [users, setUsers] = useState([]);
  const [fraudData, setFraudData] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [orderFilter, setOrderFilter] = useState("");
  const [orderSearch, setOrderSearch] = useState("");
  const [orderPage, setOrderPage] = useState(1);
  const [userSearch, setUserSearch] = useState("");
  const [editUser, setEditUser] = useState(null);
  const [showAddUser, setShowAddUser] = useState(false);
  const [chartPeriod, setChartPeriod] = useState("monthly");
  const [pages, setPages] = useState([]);
  const [editPage, setEditPage] = useState(null);
  const [showAddPage, setShowAddPage] = useState(false);
  const [pageSearch, setPageSearch] = useState("");
  const [products, setProducts] = useState([]);
  const [productSearch, setProductSearch] = useState("");
  const [productCategoryFilter, setProductCategoryFilter] = useState("all");
  const [editProduct, setEditProduct] = useState(null);
  const [showAddProduct, setShowAddProduct] = useState(false);
  const [productCategories, setProductCategories] = useState([]);
  const [stockProducts, setStockProducts] = useState([]);
  const [stockTransactions, setStockTransactions] = useState([]);
  const [stockAlerts, setStockAlerts] = useState({ lowStock: [], outOfStock: [], total: 0 });
  const [stockSearch, setStockSearch] = useState("");
  const [stockCategoryFilter, setStockCategoryFilter] = useState("all");
  const [stockStatusFilter, setStockStatusFilter] = useState("all");
  const [adjustStockProduct, setAdjustStockProduct] = useState(null);
  const [showStockAdjust, setShowStockAdjust] = useState(false);
  const [stockTxPage, setStockTxPage] = useState(1);
  const [activeStockTab, setActiveStockTab] = useState("overview");
  const [categories, setCategories] = useState([]);
  const [editCategory, setEditCategory] = useState(null);
  const [showAddCategory, setShowAddCategory] = useState(false);
  const [categorySearch, setCategorySearch] = useState("");

  const loadDashboardData = useCallback(async () => {
    setIsLoading(true);
    const [statsData, salesData] = await Promise.all([getDashboardStats(), getSalesReport()]);
    setStats(statsData || getFallbackStats());
    setSalesReport(salesData || getFallbackSalesReport());
    setIsLoading(false);
  }, []);

  const loadOrders = useCallback(async () => {
    const params = { page: orderPage, limit: 15 };
    if (orderFilter) params.status = orderFilter;
    if (orderSearch) params.search = orderSearch;
    const data = await getOrders(params);
    if (data) {
      if (Array.isArray(data)) {
        setOrders(data);
        setOrdersPagination({ total: data.length, page: 1, pages: 1 });
      } else {
        setOrders(data.orders || []);
        setOrdersPagination({ total: data.total || 0, page: data.page || 1, pages: data.pages || 1 });
      }
    }
  }, [orderPage, orderFilter, orderSearch]);

  const loadUsers = useCallback(async () => { const data = await getUsers(); if (data) setUsers(data); }, []);
  const loadFraudData = useCallback(async () => { const data = await getFraudCheckData(); if (data) setFraudData(data); }, []);
  const loadPages = useCallback(async () => { const data = await getPages(); if (data) setPages(data); }, []);
  const loadProducts = useCallback(async () => { const data = await getApiProducts(); if (data) setProducts(data); }, []);

  const loadStockProducts = useCallback(async () => {
    const params = {};
    if (stockSearch) params.search = stockSearch;
    if (stockCategoryFilter !== "all") params.category = stockCategoryFilter;
    if (stockStatusFilter !== "all") params.stockStatus = stockStatusFilter;
    const data = await getStockProducts(params);
    if (Array.isArray(data)) setStockProducts(data);
  }, [stockSearch, stockCategoryFilter, stockStatusFilter]);

  const loadStockTransactions = useCallback(async () => { const data = await getStockTransactions({ page: stockTxPage, limit: 50 }); if (data) setStockTransactions(data); }, [stockTxPage]);
  const loadStockAlerts = useCallback(async () => { const data = await getStockAlerts(); if (data) setStockAlerts(data); }, []);

  const loadCategories = useCallback(async () => {
    const data = await getCategories();
    if (Array.isArray(data)) { setCategories(data); setProductCategories(data); }
  }, []);

  useEffect(() => {
    if (activeNav === "dashboard") loadDashboardData();
    if (activeNav === "orders") loadOrders();
    if (activeNav === "users") loadUsers();
    if (activeNav === "fraud-check") loadFraudData();
    if (activeNav === "page-management") loadPages();
    if (activeNav === "products") { loadProducts(); loadCategories(); }
    if (activeNav === "stock-management") { loadStockProducts(); loadStockTransactions(); loadStockAlerts(); loadCategories(); }
    if (activeNav === "category-management") { loadCategories(); }
  }, [activeNav, loadDashboardData, loadOrders, loadUsers, loadFraudData, loadPages, loadProducts, loadStockProducts, loadStockTransactions, loadStockAlerts, loadCategories]);

  const handleOrderStatusUpdate = async (id, status) => { await updateOrderStatus(id, { orderStatus: status }); loadOrders(); };
  const handleUserToggleStatus = async (id, currentStatus) => { await updateUserStatus(id, !currentStatus); loadUsers(); };
  const handleUpdateUser = async () => { if (editUser) { await updateUser(editUser._id, { name: editUser.name, email: editUser.email, phone: editUser.phone, role: editUser.role }); setEditUser(null); loadUsers(); } };
  const handleResolveFraud = async (id) => { await resolveFraudOrder(id); loadFraudData(); };
  const handleTogglePageStatus = async (id, isActive) => { await updatePageStatus(id, !isActive); loadPages(); };

  const handleSavePage = async () => {
    if (editPage?._id) { await updatePage(editPage._id, { name: editPage.name, title: editPage.title, content: editPage.content, isActive: editPage.isActive }); }
    else if (editPage) { await createPage({ name: editPage.name, title: editPage.title, content: editPage.content }); }
    setEditPage(null); setShowAddPage(false); loadPages();
  };

  const handleDeletePage = async (id) => { if (window.confirm("পেজটি মুছবেন?")) { await deletePage(id); loadPages(); } };
  const handleDeleteProduct = async (id) => { if (window.confirm("পণ্যটি মুছবেন?")) { await deleteApiProduct(id); loadProducts(); } };
  const handleSaveProduct = async () => { setShowAddProduct(false); setEditProduct(null); loadProducts(); };

  const handleStockAdjust = async () => {
    if (!adjustStockProduct) return;
    const { type, quantity, reason } = adjustStockProduct;
    await updateProductStock(adjustStockProduct.id, { type, quantity: Number(quantity), reason, performedBy: "admin" });
    setShowStockAdjust(false); setAdjustStockProduct(null); loadStockProducts(); loadStockTransactions(); loadStockAlerts();
  };

  const handleSaveCategory = async () => {
    if (editCategory?._id) { await updateCategory(editCategory._id, editCategory); }
    else if (editCategory) { await createCategory(editCategory); }
    setEditCategory(null); setShowAddCategory(false); loadCategories();
  };

  const handleDeleteCategory = async (id) => { if (window.confirm("ক্যাটাগরিটি মুছবেন?")) { await deleteCategory(id); loadCategories(); } };
  const handleLogout = () => { adminLogout(); navigate("/login"); };

  const sidebarGroups = [
    {
      label: "প্রোডাক্ট",
      items: [
        { id: "products", icon: ShoppingBag, label: "সকল প্রোডাক্ট" },
        { id: "price-edit", icon: IndianRupee, label: "প্রাইস এডিট" },
        { id: "category-management", icon: Layers, label: "ক্যাটাগরি" },
      ]
    },
    {
      label: "মার্কেটিং",
      items: [
        { id: "marketing", icon: Megaphone, label: "মার্কেটিং" },
        { id: "coupons", icon: TicketPercent, label: "কুপন" },
        { id: "banners", icon: Image, label: "ব্যানার" },
        { id: "flash-sale", icon: Zap, label: "ফ্ল্যাশ সেল" },
      ]
    },
    {
      label: "অর্ডার ও ডেলিভারি",
      items: [
        { id: "orders", icon: ShoppingCart, label: "অর্ডার" },
        { id: "shipping-charge", icon: Truck, label: "শিপিং চার্জ" },
        { id: "courier-api", icon: Cable, label: "কুরিয়ার API" },
      ]
    },
    {
      label: "পেমেন্ট",
      items: [
        { id: "bkash", icon: SmartphoneIcon, label: "বিকাশ পেমেন্ট" },
        { id: "payment-settings", icon: Wallet, label: "পেমেন্ট সেটিংস" },
      ]
    },
    {
      label: "কন্টেন্ট",
      items: [
        { id: "page-management", icon: FileText, label: "পেজ ম্যানেজ" },
      ]
    },
    {
      label: "এনালিটিক্স ও ইন্টিগ্রেশন",
      items: [
        { id: "tracking-pixel", icon: LineChart, label: "ট্র্যাকিং পিক্সেল" },
        { id: "facebook-pixel", icon: Radio, label: "Facebook Pixel" },
        { id: "smtp-email", icon: MailIcon, label: "SMTP ইমেইল" },
      ]
    },
    {
      label: "সাধারণ সেটিংস",
      items: [
        { id: "general-settings", icon: Settings, label: "জেনারেল সেটিংস" },
      ]
    },
    {
      label: "সেটিংস",
      items: [
        { id: "site-settings", icon: Store, label: "সাইট সেটিংস" },
        { id: "fraud-check", icon: ScanEye, label: "ফ্রড চেকার" },
        { id: "users", icon: Users, label: "ইউজার ম্যানেজমেন্ট" },
        { id: "stock-management", icon: Warehouse, label: "স্টক ম্যানেজমেন্ট" },
      ]
    },
  ];

  return (
    <div className="flex min-h-screen bg-gray-50">
      {sidebarOpen && <div className="fixed inset-0 z-40 bg-black/50 backdrop-blur-sm lg:hidden" onClick={() => setSidebarOpen(false)} />}
      <aside className={`fixed inset-y-0 left-0 z-50 w-72 bg-white border-r border-gray-100 flex flex-col transform transition-transform duration-300 ease-in-out lg:relative lg:translate-x-0 ${sidebarOpen ? "translate-x-0" : "-translate-x-full"}`}>
        <div className="p-5 border-b border-gray-100">
          <div className="flex items-center gap-3">
            <div className="w-11 h-11 bg-gradient-to-br from-vision-blue to-vision-cyan rounded-xl flex items-center justify-center shadow-lg shadow-vision-blue/20">
              <LayoutDashboard className="w-6 h-6 text-white" />
            </div>
            <div>
              <h1 className="text-lg font-extrabold text-gray-900">এডমিন প্যানেল</h1>
              <p className="text-[10px] font-medium text-gray-400 uppercase tracking-wider">Vision E-commerce</p>
            </div>
          </div>
        </div>
        <button onClick={() => setSidebarOpen(false)} className="absolute top-5 right-4 p-1 rounded-lg text-gray-400 hover:text-gray-600 hover:bg-gray-100 lg:hidden transition-colors"><X className="w-5 h-5" /></button>
        <nav className="flex-1 px-3 pb-3 overflow-y-auto">
          {sidebarGroups.map((group) => (
            <div key={group.label} className="mb-3">
              <p className="text-[10px] font-bold uppercase tracking-widest text-gray-400 px-3 mb-1.5">{group.label}</p>
              <div className="space-y-0.5">
                {group.items.map((item) => {
                  const Icon = item.icon;
                  const isActive = activeNav === item.id;
                  return (
                    <button key={item.id} onClick={() => { setActiveNav(item.id); setSidebarOpen(false); }}
                      className={`w-full flex items-center gap-3 px-4 py-2.5 rounded-xl text-xs font-semibold transition-all duration-200 relative group ${isActive ? "bg-gradient-to-r from-vision-blue to-vision-cyan text-white shadow-lg shadow-vision-blue/25" : "text-gray-600 hover:bg-gray-100 hover:text-gray-900"}`}>
                      {isActive && <span className="absolute left-0 top-1/2 -translate-y-1/2 w-1 h-6 bg-white rounded-r-full opacity-80" />}
                      <Icon className={`w-4.5 h-4.5 ${isActive ? "text-white" : "text-gray-400 group-hover:text-gray-600"} transition-colors`} />
                      {item.label}
                      {isActive && <span className="ml-auto w-1.5 h-1.5 rounded-full bg-white/70 animate-pulse" />}
                    </button>
                  );
                })}
              </div>
            </div>
          ))}
        </nav>
        <div className="mt-auto p-4 border-t border-gray-100 space-y-1.5 bg-gray-50/50">
          <button onClick={() => navigate("/")} className="w-full flex items-center gap-3 px-4 py-2.5 rounded-xl text-xs font-semibold text-gray-600 hover:bg-white hover:text-vision-blue hover:shadow-sm transition-all duration-200"><Home className="w-4.5 h-4.5" /> হোমপেজ</button>
          <button onClick={handleLogout} className="w-full flex items-center gap-3 px-4 py-2.5 rounded-xl text-xs font-semibold text-red-500 hover:bg-red-50 hover:text-red-600 transition-all duration-200"><LogOut className="w-4.5 h-4.5" /> লগআউট</button>
        </div>
      </aside>

      <main className="flex-1 flex flex-col min-w-0">
        <header className="h-auto bg-white border-b border-gray-100 flex items-center justify-between px-4 lg:px-6 sticky top-0 z-30">
          <div className="flex items-center gap-3">
            <button onClick={() => setSidebarOpen(true)} className="p-2 rounded-xl text-gray-500 hover:bg-gray-100 hover:text-gray-700 lg:hidden transition-colors"><Menu className="w-5 h-5" /></button>
          </div>
          <div className="flex items-center gap-4">
            <button className="relative p-2 text-gray-500 hover:text-gray-700 hover:bg-gray-100 rounded-lg">
              <BellRing className="w-5 h-5" />
            </button>
            <div className="flex items-center gap-3 pl-4 border-l border-gray-200">
              <div className="text-right"><p className="text-sm font-semibold text-gray-900">superadmin</p><p className="text-xs text-gray-500">এডমিন</p></div>
              <div className="w-10 h-10 bg-gradient-to-br from-blue-600 to-cyan-600 rounded-xl flex items-center justify-center text-white font-bold">ক</div>
            </div>
          </div>
        </header>

        <div className="flex-1 p-4 lg:p-6 overflow-y-auto">
          {/* ============ DASHBOARD ============ */}
          {activeNav === "dashboard" && (
            <div className="space-y-4 animate-fadeIn">
              {/* Top Bar */}
              <div className="flex items-center justify-between mb-4">
                <button className="flex items-center gap-2 px-4 py-2 border border-gray-200 rounded-lg text-gray-700 text-sm hover:bg-gray-50">
                  <Home className="w-4 h-4" />
                  হোমপেজ
                </button>
              </div>

              {/* Top Stats Cards */}
              <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
                {[
                  { bg: "bg-gradient-to-br from-blue-50 to-blue-100", iconBg: "bg-blue-500", icon: ShoppingCart, value: 321, label: "মোট অর্ডার", valueColor: "text-blue-900" },
                  { bg: "bg-gradient-to-br from-green-50 to-green-100", iconBg: "bg-green-500", icon: DollarSign, value: "৳234,490", label: "মোট বিক্রয়", valueColor: "text-green-900" },
                  { bg: "bg-gradient-to-br from-purple-50 to-purple-100", iconBg: "bg-purple-500", icon: Users, value: 319, label: "মোট গ্রাহক", valueColor: "text-purple-900" },
                  { bg: "bg-gradient-to-br from-orange-50 to-orange-100", iconBg: "bg-orange-500", icon: Package, value: 61, label: "মোট পণ্য", valueColor: "text-orange-900" },
                ].map((card, i) => (
                  <div key={i} className={`${card.bg} rounded-xl p-5 border border-white/50 shadow-sm`}>
                    <div className="flex items-center justify-between mb-3">
                      <div className={`${card.iconBg} rounded-lg w-12 h-12 flex items-center justify-center text-white shadow-md`}>
                        <card.icon className="w-6 h-6" />
                      </div>
                    </div>
                    <p className={`text-2xl font-extrabold ${card.valueColor} mb-1`}>{card.value}</p>
                    <p className="text-sm font-medium text-gray-600">{card.label}</p>
                  </div>
                ))}
              </div>

              {/* Second Row Stats */}
              <div className="grid grid-cols-2 gap-4">
                {[
                  { bg: "bg-gradient-to-br from-yellow-50 to-yellow-100", icon: Clock, iconColor: "text-yellow-600", value: 1, label: "Pending" },
                  { bg: "bg-gradient-to-br from-green-50 to-green-100", icon: CheckCircle2, iconColor: "text-green-600", value: 9, label: "Completed" },
                  { bg: "bg-gradient-to-br from-blue-50 to-blue-100", icon: Truck, iconColor: "text-blue-600", value: 284, label: "In Courier" },
                  { bg: "bg-gradient-to-br from-red-50 to-red-100", icon: XCircle, iconColor: "text-red-600", value: 28, label: "Cancelled" },
                ].map((card, i) => (
                  <div key={i} className={`${card.bg} rounded-xl p-4 border border-white/50 shadow-sm flex items-center gap-4`}>
                    <div className={`w-10 h-10 rounded-full flex items-center justify-center bg-white/80 shadow-sm`}>
                      <card.icon className={`w-6 h-6 ${card.iconColor}`} />
                    </div>
                    <div>
                      <span className="text-2xl font-extrabold text-gray-800">{card.value}</span>
                      <p className="text-sm font-medium text-gray-600">{card.label}</p>
                    </div>
                  </div>
                ))}
              </div>

              {/* Sales Analytics & Inventory Alerts */}
              <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
                {/* Sales Analytics */}
                <div className="lg:col-span-2 bg-white border border-gray-200 rounded-lg p-4">
                  <div className="flex items-center justify-between mb-4">
                    <h3 className="text-sm font-semibold text-gray-800">বিক্রয় অ্যানালিটিক্স</h3>
                  </div>
                  <div className="h-48 flex items-end justify-between gap-2 px-4">
                    {[
                      { month: "জানুয়ারি", sales: 12000 },
                      { month: "ফেব্রুয়ারি", sales: 15000 },
                      { month: "মার্চ", sales: 18000 },
                      { month: "এপ্রিল", sales: 22000 },
                      { month: "মে", sales: 28000 },
                      { month: "জুন", sales: 35000 },
                      { month: "জুলাই", sales: 42000 },
                      { month: "আগস্ট", sales: 55000 },
                      { month: "সেপ্টেম্বর", sales: 68000 },
                      { month: "অক্টোবর", sales: 85000 },
                      { month: "নভেম্বর", sales: 110000 },
                      { month: "ডিসেম্বর", sales: 150000 },
                    ].map((data, i) => {
                      const height = (data.sales / 150000) * 100;
                      return (
                        <div key={i} className="flex flex-col items-center flex-1">
                          <div 
                            className="w-full bg-orange-400 rounded-t transition-all hover:bg-orange-500" 
                            style={{ height: `${height}%` }}
                          ></div>
                          <p className="text-[10px] text-gray-500 mt-2 text-center">{data.month.slice(0, 3)}</p>
                        </div>
                      );
                    })}
                  </div>
                </div>

                {/* Inventory Alerts */}
                <div className="bg-white border border-gray-200 rounded-lg p-4">
                  <div className="flex items-center justify-between mb-4">
                    <h3 className="text-sm font-semibold text-gray-800 flex items-center gap-2">
                      <AlertTriangle className="w-4 h-4 text-orange-500" />
                      ইন-ভেন্টরি অ্যালার্ট
                    </h3>
                  </div>
                  <div className="space-y-3">
                    {[
                      { name: "রিফ্রিজারেটর ডব্লিউয়া-284", status: "low" },
                      { name: "এয়ার কন্ডিশনার 1.5 টন", status: "out" },
                      { name: "মাইক্রোওয়েভ ওভেন 25L", status: "low" },
                      { name: "ইন্ডাকশন কুকার 2000W", status: "low" },
                    ].map((item, i) => (
                      <div key={i} className="flex items-center gap-2">
                        <div className={`w-2 h-2 rounded-full ${item.status === 'out' ? 'bg-red-500' : 'bg-orange-500'}`}></div>
                        <p className="text-xs text-gray-600 flex-1 truncate">{item.name}</p>
                        <span className={`text-[10px] px-2 py-0.5 rounded ${item.status === 'out' ? 'bg-red-100 text-red-700' : 'bg-orange-100 text-orange-700'}`}>
                          {item.status === 'out' ? 'স্টক নেই' : 'কম স্টক'}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              {/* Top Selling Products & Quick Links */}
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                {/* Top Selling Products */}
                <div className="bg-white border border-gray-200 rounded-lg p-4">
                  <div className="flex items-center justify-between mb-4">
                    <h3 className="text-sm font-semibold text-gray-800">টপ সেলিং প্রোডাক্ট</h3>
                  </div>
                  <div className="space-y-3">
                    {[
                      { name: "Vision Rice Cooker 1.8L Capacity", sales: 145, price: 3200 },
                      { name: "Vision Blender 500W 2 Jar", sales: 120, price: 4500 },
                      { name: "Vision Electric Kettle 1.7L", sales: 98, price: 1800 },
                      { name: "Vision Induction Cooker 2000W", sales: 85, price: 5800 },
                      { name: "Vision Gas Stove 2 Burner", sales: 72, price: 7200 },
                    ].map((product, i) => (
                      <div key={i} className="flex items-center justify-between">
                        <div className="flex items-center gap-3">
                          <span className="text-xs font-bold text-gray-400 w-4">{i + 1}</span>
                          <div className="flex-1">
                            <p className="text-xs text-gray-700 truncate">{product.name}</p>
                            <p className="text-[10px] text-gray-400">{product.sales} বিক্রি</p>
                          </div>
                        </div>
                        <span className="text-xs font-bold text-yellow-600">৳{product.price.toLocaleString()}</span>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Quick Links */}
                <div className="bg-white border border-gray-200 rounded-lg p-4">
                  <div className="flex items-center justify-between mb-4">
                    <h3 className="text-sm font-semibold text-gray-800">কুইক অ্যাকশন</h3>
                  </div>
                  <div className="grid grid-cols-2 gap-3">
                    {[
                      { label: "পণ্য যোগ করুন", icon: Package, bg: "bg-yellow-100 text-yellow-700" },
                      { label: "অর্ডার দেখুন", icon: ShoppingCart, bg: "bg-blue-100 text-blue-700" },
                      { label: "ক্যাটাগরি", icon: Layers, bg: "bg-orange-100 text-orange-700" },
                      { label: "কুপন", icon: Tags, bg: "bg-green-100 text-green-700" },
                    ].map((link, i) => (
                      <button key={i} className={`${link.bg} rounded-lg p-3 text-center hover:opacity-80 transition-all`}>
                        <link.icon className="w-5 h-5 mx-auto mb-1" />
                        <p className="text-xs font-medium">{link.label}</p>
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              {/* Recent Orders */}
              <div className="bg-white border border-gray-200 rounded-lg p-4">
                <div className="flex items-center justify-between mb-4">
                  <h3 className="text-sm font-semibold text-gray-800">সাম্প্রতিক অর্ডার</h3>
                  <button className="text-xs text-orange-500 hover:text-orange-600">সব দেখুন →</button>
                </div>
                <table className="w-full text-left">
                  <thead>
                    <tr className="text-xs text-gray-500 border-b border-gray-100">
                      <th className="pb-2">আইডি</th>
                      <th className="pb-2">কাস্টমার</th>
                      <th className="pb-2">তারিখ</th>
                      <th className="pb-2">পরিমাণ</th>
                      <th className="pb-2">স্ট্যাটাস</th>
                      <th className="pb-2 text-right">অ্যাকশন</th>
                    </tr>
                  </thead>
                  <tbody className="text-xs">
                    {[
                      { id: "ORD-7845624890034-1", customer: "মোহাম্মদ রহমান", date: "2025-12-15", amount: 12500, status: "delivered" },
                      { id: "ORD-7845624890042-20", customer: "ফাতেমা বেগম", date: "2025-12-14", amount: 8900, status: "shipped" },
                      { id: "ORD-7845624890059-3", customer: "করিম উদ্দিন", date: "2025-12-14", amount: 15600, status: "pending" },
                      { id: "ORD-7845624890066-4", customer: "সালমা খাতুন", date: "2025-12-13", amount: 3200, status: "cancelled" },
                      { id: "ORD-7845624890073-5", customer: "আব্দুল হালিম", date: "2025-12-12", amount: 9800, status: "delivered" },
                    ].map((order, i) => (
                      <tr key={i} className="border-b border-gray-50 hover:bg-gray-50">
                        <td className="py-2 font-mono text-gray-600">{order.id}</td>
                        <td className="py-2 text-gray-700">{order.customer}</td>
                        <td className="py-2 text-gray-500">{order.date}</td>
                        <td className="py-2 font-bold text-gray-700">৳{order.amount.toLocaleString()}</td>
                        <td className="py-2">
                          <span className={`px-2 py-0.5 rounded-full text-[10px] ${
                            order.status === "delivered" ? "bg-green-100 text-green-700" :
                            order.status === "shipped" ? "bg-blue-100 text-blue-700" :
                            order.status === "pending" ? "bg-yellow-100 text-yellow-700" :
                            "bg-red-100 text-red-700"
                          }`}>
                            {order.status === "delivered" ? "Delivered" :
                             order.status === "shipped" ? "Shipped" :
                             order.status === "pending" ? "Pending" : "Cancelled"}
                          </span>
                        </td>
                        <td className="py-2 text-right">
                          <button className="text-orange-500 hover:text-orange-600">বিস্তারিত</button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* ============ USER MANAGEMENT ============ */}
          {activeNav === "users" && (
            <div className="space-y-4 animate-fadeIn">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div>
                  <h3 className="text-xl font-bold text-gray-800">ইউজার ম্যানেজমেন্ট</h3>
                </div>
                <button onClick={() => setShowAddUser(true)} className="flex items-center gap-2 bg-orange-600 hover:bg-orange-700 text-white px-4 py-2 rounded-lg text-sm font-semibold transition-all">
                  <Plus className="w-4 h-4" />
                  নতুন অ্যাডমিন তৈরি করুন
                </button>
              </div>

              <div className="flex flex-wrap gap-3">
                <button className="flex items-center gap-2 px-4 py-2 bg-orange-600 text-white rounded-lg text-xs font-semibold">
                  <List className="w-4 h-4" />
                  রেজিস্টার্ড ইউজার <span className="bg-white text-orange-600 px-1.5 py-0.5 rounded">18</span>
                </button>
                <button className="flex items-center gap-2 px-4 py-2 bg-white border border-gray-200 text-gray-600 rounded-lg text-xs font-semibold">
                  <Users className="w-4 h-4" />
                  কাস্টমার (অর্ডার) <span className="bg-gray-100 text-gray-600 px-1.5 py-0.5 rounded">337</span>
                </button>
                <button className="flex items-center gap-2 px-4 py-2 bg-white border border-gray-200 text-gray-600 rounded-lg text-xs font-semibold">
                  <Users className="w-4 h-4" />
                  অ্যাডমিন / ম্যানেজার <span className="bg-gray-100 text-gray-600 px-1.5 py-0.5 rounded">1</span>
                </button>
              </div>

              <div className="flex items-center gap-2 bg-white rounded-lg border border-gray-200 px-3 py-2 max-w-xs">
                <Search className="w-4 h-4 text-gray-400" />
                <input type="text" placeholder="সার্চ করুন..." value={userSearch} onChange={(e) => setUserSearch(e.target.value)} className="bg-transparent border-none outline-none text-sm text-gray-700 placeholder:text-gray-400 flex-1" />
              </div>

              <div className="bg-white border border-gray-200 rounded-lg">
                <table className="w-full">
                  <thead>
                    <tr className="bg-gray-50 border-b border-gray-200">
                      <th className="px-4 py-3 text-left">
                        <input type="checkbox" className="rounded border-gray-300" />
                      </th>
                      <th className="px-4 py-3 text-left text-xs font-semibold text-gray-600">ইমেইল</th>
                      <th className="px-4 py-3 text-left text-xs font-semibold text-gray-600">রেজিস্ট্রেশন</th>
                      <th className="px-4 py-3 text-left text-xs font-semibold text-gray-600">সর্বশেষ লগইন</th>
                      <th className="px-4 py-3 text-right text-xs font-semibold text-gray-600">অ্যাকশন</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-200">
                    {[
                      { email: "onikmondol809@gmail.com", reg: "৩ জুন, ২০২৬", lastLogin: "৩ জুন, ২০২৬" },
                      { email: "onikkumardas@gmail.com", reg: "৩ জুন, ২০২৬", lastLogin: "৩ জুন, ২০২৬" },
                      { email: "onikkumardas4455@gmail.com", reg: "৩ জুন, ২০২৬", lastLogin: "৩ জুন, ২০২৬" },
                      { email: "onikmondol611@gmail.com", reg: "২ জুন, ২০২৬", lastLogin: "২ জুন, ২০২৬" },
                      { email: "mdshawoun5@gmail.com", reg: "৩০ মে, ২০২৬", lastLogin: "৩০ মে, ২০২৬" },
                      { email: "199anasahmed@gmail.com", reg: "২৪ মে, ২০২৬", lastLogin: "২৪ মে, ২০২৬" },
                      { email: "afub11@gmail.com", reg: "২৩ মে, ২০২৬", lastLogin: "২৩ মে, ২০২৬" },
                      { email: "sakir6971@yahoo.com", reg: "২৬ এপ্রি, ২০২৬", lastLogin: "২৬ এপ্রি, ২০২৬" },
                      { email: "apu2003@gmail.com", reg: "১৮ এপ্রি, ২০২৬", lastLogin: "১৮ এপ্রি, ২০২৬" },
                    ].map((user, i) => (
                      <tr key={i} className="hover:bg-gray-50">
                        <td className="px-4 py-3">
                          <input type="checkbox" className="rounded border-gray-300" />
                        </td>
                        <td className="px-4 py-3 text-sm text-gray-700">{user.email}</td>
                        <td className="px-4 py-3 text-sm text-gray-500">{user.reg}</td>
                        <td className="px-4 py-3 text-sm text-gray-500">{user.lastLogin}</td>
                        <td className="px-4 py-3 text-right">
                          <button className="text-red-500 hover:text-red-600">
                            <Trash2 className="w-4 h-4 inline" />
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              <Modal isOpen={!!editUser} onClose={() => setEditUser(null)} title="ইউজার সম্পাদনা">
                {editUser && (
                  <div className="space-y-4">
                    {["name", "email", "phone"].map((field) => (
                      <label key={field} className="space-y-1.5">
                        <span className="text-[11px] font-bold text-gray-500 uppercase tracking-wider">{field === "name" ? "নাম" : field === "email" ? "ইমেইল" : "ফোন"}</span>
                        <input value={editUser[field]} onChange={(e) => setEditUser({ ...editUser, [field]: e.target.value })} className="w-full rounded-xl border border-gray-200 px-4 py-3 text-sm outline-none focus:border-vision-blue/50 focus:ring-4 focus:ring-vision-blue/5" />
                      </label>
                    ))}
                    <label className="space-y-1.5">
                      <span className="text-[11px] font-bold text-gray-500 uppercase tracking-wider">রোল</span>
                      <select value={editUser.role} onChange={(e) => setEditUser({ ...editUser, role: e.target.value })} className="w-full rounded-xl border border-gray-200 px-4 py-3 text-sm outline-none focus:border-vision-blue/50 focus:ring-4 focus:ring-vision-blue/5 bg-white">
                        <option value="admin">এডমিন</option><option value="superadmin">সুপার এডমিন</option>
                      </select>
                    </label>
                    <div className="flex gap-3 pt-2">
                      <button onClick={() => setEditUser(null)} className="flex-1 px-4 py-3 border border-gray-200 rounded-xl text-xs font-bold text-gray-600 hover:bg-gray-50 transition-all">বাতিল</button>
                      <button onClick={handleUpdateUser} className="flex-1 px-4 py-3 bg-gradient-to-r from-vision-blue to-vision-cyan text-white rounded-xl text-xs font-bold hover:shadow-lg transition-all">আপডেট করুন</button>
                    </div>
                  </div>
                )}
              </Modal>
              <Modal isOpen={showAddUser} onClose={() => setShowAddUser(false)} title="নতুন ইউজার">
                <AddUserForm onSuccess={() => { setShowAddUser(false); loadUsers(); }} />
              </Modal>
            </div>
          )}

          {/* ============ PRODUCT MANAGEMENT ============ */}
          {activeNav === "products" && (
            <div className="space-y-6 animate-fadeIn">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div>
                  <h3 className="text-2xl font-extrabold text-gray-900">পণ্য ম্যানেজমেন্ট</h3>
                  <p className="text-sm text-gray-500 mt-1">পণ্য যোগ, সম্পাদনা, মূল্য পরিবর্তন ও পরিচালনা</p>
                </div>
                <button onClick={() => { setEditProduct({ name: "", model: "", price: "", originalPrice: "", category: "", subcategory: "", description: "", specs: "", stock: 10, lowStockThreshold: 5, isActive: true }); setShowAddProduct(true); }} className="flex items-center gap-2 bg-gradient-to-r from-vision-blue to-vision-cyan text-white px-5 py-2.5 rounded-xl text-xs font-bold hover:shadow-lg hover:shadow-vision-blue/25 transition-all">
                  <Plus className="w-4 h-4" /> নতুন পণ্য যোগ করুন
                </button>
              </div>
              <div className="flex flex-wrap items-center gap-3">
                <div className="flex items-center gap-2 bg-white rounded-xl border border-gray-200 px-4 py-2 flex-1 min-w-[200px]">
                  <Search className="w-4 h-4 text-gray-400" />
                  <input type="text" placeholder="নাম, মডেল বা আইডি দিয়ে সার্চ করুন..." value={productSearch} onChange={(e) => setProductSearch(e.target.value)} className="bg-transparent border-none outline-none text-sm text-gray-700 placeholder:text-gray-400 flex-1" />
                </div>
                <div className="flex items-center gap-2 bg-white rounded-xl border border-gray-200 px-3 py-2">
                  <Filter className="w-4 h-4 text-gray-400" />
                  <select value={productCategoryFilter} onChange={(e) => setProductCategoryFilter(e.target.value)} className="bg-transparent border-none outline-none text-xs font-semibold text-gray-600">
                    <option value="all">সব ক্যাটাগরি</option>
                    {productCategories.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
                  </select>
                </div>
              </div>
              <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
                <table className="w-full">
                  <thead>
                    <tr className="bg-gray-50 border-b border-gray-100">
                      {["পণ্য", "মডেল", "মূল্য", "মূল মূল্য", "ক্যাটাগরি", "স্টক", "স্ট্যাটাস", ""].map((h, i) => (
                        <th key={i} className={`px-5 py-4 text-[10px] font-bold uppercase text-gray-400 tracking-wider ${i === 7 ? "text-right" : "text-left"}`}>{h}</th>
                      ))}
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-50">
                    {products.filter(p => {
                      const matchesSearch = !productSearch || p.name?.includes(productSearch) || p.model?.includes(productSearch) || p.id?.includes(productSearch);
                      const matchesCat = productCategoryFilter === "all" || p.category === productCategoryFilter;
                      return matchesSearch && matchesCat;
                    }).map((product) => {
                      const stockVal = product.stock !== undefined ? product.stock : 10;
                      const threshold = product.lowStockThreshold || 5;
                      return (
                        <tr key={product.id || product._id} className="hover:bg-gray-50 transition-colors">
                          <td className="px-5 py-4">
                            <div className="flex items-center gap-3">
                              <div className="w-10 h-10 bg-gray-100 rounded-xl flex items-center justify-center overflow-hidden">
                                {product.image ? <img src={product.image} alt="" className="w-full h-full object-cover" /> : <Package className="w-5 h-5 text-gray-400" />}
                              </div>
                              <div><p className="text-sm font-bold text-gray-900">{product.name}</p><p className="text-[10px] text-gray-400">{product.id}</p></div>
                            </div>
                          </td>
                          <td className="px-5 py-4 text-xs text-gray-600">{product.model}</td>
                          <td className="px-5 py-4">
                            <span className="text-xs font-extrabold text-emerald-600">৳{Number(product.price).toLocaleString()}</span>
                          </td>
                          <td className="px-5 py-4">
                            {product.originalPrice > 0 ? (
                              <span className="text-xs text-gray-400 line-through">৳{Number(product.originalPrice).toLocaleString()}</span>
                            ) : <span className="text-xs text-gray-300">—</span>}
                          </td>
                          <td className="px-5 py-4">
                            <span className="text-[10px] font-semibold text-vision-blue bg-vision-blue/5 px-2.5 py-1 rounded-lg">{product.category}</span>
                            <span className="text-[10px] text-gray-400 ml-1">/ {product.subcategory}</span>
                          </td>
                          <td className="px-5 py-4">
                            <div className="flex items-center gap-2">
                              <StockBadge stock={stockVal} threshold={threshold} />
                              <span className="text-xs font-bold text-gray-600">{stockVal}</span>
                            </div>
                          </td>
                          <td className="px-5 py-4"><StatusBadge status={product.isActive !== false ? "active" : "inactive"} /></td>
                          <td className="px-5 py-4 text-right">
                            <div className="flex items-center justify-end gap-1.5">
                              <button onClick={() => { setEditProduct({ ...product }); setShowAddProduct(true); }} className="p-2 text-gray-400 hover:text-vision-blue hover:bg-vision-blue/5 rounded-lg transition-all" title="সম্পাদনা"><Edit className="w-4 h-4" /></button>
                              <button onClick={() => handleDeleteProduct(product.id)} className="p-2 text-gray-400 hover:text-red-500 hover:bg-red-50 rounded-lg transition-all" title="মুছুন"><Trash2 className="w-4 h-4" /></button>
                            </div>
                          </td>
                        </tr>
                      );
                    })}
                    {products.length === 0 && <tr><td colSpan="8" className="text-center py-12 text-gray-400 text-xs">কোনো পণ্য নেই</td></tr>}
                  </tbody>
                </table>
              </div>
              {/* Add/Edit Product Modal */}
              <Modal isOpen={showAddProduct} onClose={() => { setShowAddProduct(false); setEditProduct(null); }} title={editProduct?.id ? "পণ্য সম্পাদনা" : "নতুন পণ্য"}>
                {editProduct && (
                  <ProductForm product={editProduct} categories={productCategories} onSave={handleSaveProduct} onCancel={() => { setShowAddProduct(false); setEditProduct(null); }} isEdit={!!editProduct?.id} />
                )}
              </Modal>
            </div>
          )}

          {/* ============ STOCK MANAGEMENT ============ */}
          {activeNav === "stock-management" && (
            <div className="space-y-4 animate-fadeIn">
              <div>
                <h3 className="text-xl font-bold text-gray-900">স্টক ম্যানেজমেন্ট</h3>
              </div>

              {/* Top Stats Cards */}
              <div className="grid grid-cols-3 gap-3">
                {[
                  { bg: "bg-white border border-gray-200", icon: Package, iconColor: "text-orange-600", value: "61", label: "মোট প্রোডাক্ট" },
                  { bg: "bg-yellow-50 border border-yellow-200", icon: AlertTriangle, iconColor: "text-yellow-600", value: "2", label: "লো স্টক" },
                  { bg: "bg-red-50 border border-red-200", icon: AlertTriangle, iconColor: "text-red-600", value: "0", label: "স্টক শেষ" },
                ].map((card, i) => (
                  <div key={i} className={`${card.bg} rounded-lg p-4 text-center`}>
                    <card.icon className={`w-5 h-5 mx-auto mb-2 ${card.iconColor}`} />
                    <p className="text-xl font-extrabold text-gray-800">{card.value}</p>
                    <p className="text-xs font-semibold text-gray-500">{card.label}</p>
                  </div>
                ))}
              </div>

              {/* Search Input */}
              <div className="flex items-center gap-2 bg-white rounded-lg border border-gray-200 px-3 py-2 max-w-md">
                <Search className="w-4 h-4 text-gray-400" />
                <input type="text" placeholder="প্রোডাক্ট খুঁজুন..." className="bg-transparent border-none outline-none text-xs text-gray-700 placeholder:text-gray-400 flex-1" />
              </div>

              {/* Products Table */}
              <div className="bg-white border border-gray-200 rounded-lg overflow-hidden">
                <table className="w-full">
                  <thead>
                    <tr className="bg-gray-50 border-b border-gray-200 text-xs text-gray-500">
                      <th className="px-4 py-3 text-left font-semibold">প্রোডাক্ট</th>
                      <th className="px-4 py-3 text-left font-semibold">ক্যাটাগরি</th>
                      <th className="px-4 py-3 text-left font-semibold">মূল্য</th>
                      <th className="px-4 py-3 text-left font-semibold">স্টক</th>
                      <th className="px-4 py-3 text-left font-semibold">এডিট</th>
                      <th className="px-4 py-3 text-left font-semibold">অপশনস</th>
                    </tr>
                  </thead>
                  <tbody className="text-xs divide-y divide-gray-100">
                    {[
                      { name: "Multi-function vegetable cutting potato cutter potato grader household kitchen Utensil potato dicer vegetable", category: "—", price: "448", stock: "2", status: "লো স্টক" },
                      { name: "আবার কিনার কিনার রেফ্রিজারেটর", category: "—", price: "45000", stock: "4", status: "লো স্টক" },
                      { name: "১ লিটার জ্যাক প্যাক", category: "shylet", price: "150", stock: "1", status: "লো স্টক" },
                      { name: "রেফ্রিজারেটর টিন টিন টিন টিন টিন টিন টিন (Juber Case টি)", category: "dhk rstore", price: "6000", stock: "10", status: "সেভ" },
                      { name: "Electric Kettle Stainless Steel Electric Automatic Power Off 2.0L Kettle (SSDK)", category: "—", price: "1800", stock: "50", status: "সেভ" },
                      { name: "Vision Non-Stick Pressure Rice Cooker 3.0L Condiment Black Capacity 3.0 Liter Non-Stick Bowl Carton Storage Rate", category: "—", price: "3200", stock: "100", status: "সেভ" },
                      { name: "এনার্জি ফ্রিজ (ডাবল ডোর) 200Ltr", category: "rajshahi", price: "45000", stock: "10", status: "সেভ" },
                      { name: "vision rice cooker 1.8L 700w rice cooker", category: "chittagong", price: "3300", stock: "50", status: "সেভ" },
                      { name: "৫ সসিজের ব্র্যান্ড মেগারস কুকার", category: "dhaka", price: "1200", stock: "30", status: "সেভ" },
                      { name: "বাচ্চাদের জন্য ব্লাড শেভিং মেশিন", category: "rajshahi", price: "1500", stock: "44", status: "সেভ" },
                      { name: "Havells Mixer Grinder 500 watt", category: "dhaka", price: "4500", stock: "100", status: "সেভ" },
                      { name: "ঢাকা শিভিরিং শুভ্র পটেটো", category: "dhaka", price: "13000", stock: "20", status: "সেভ" },
                      { name: "১১ লিটার ভিশন টিন", category: "sylhet", price: "5200", stock: "100", status: "সেভ" },
                      { name: "LPG বাষ ক্লিনার স্প্রে", category: "dhaka", price: "350", stock: "100", status: "সেভ" },
                      { name: "Havells Heavy Duty Full Black Professional Hair, Beard and Moustache Heavy Duty Stainless Steel Blades, 40W, 45 mm, Battery 60 mins Runtime, Men", category: "dhaka", price: "1200", stock: "30", status: "সেভ" },
                      { name: "বাস চালানোর ব্ল্যাক শুভ্র", category: "sylhet", price: "12000", stock: "20", status: "সেভ" },
                      { name: "Vision Induction Cooker 2000W", category: "dhaka", price: "5800", stock: "85", status: "সেভ" },
                      { name: "গাড়ি আরো ক্লিনার স্প্রে", category: "rajshahi", price: "250", stock: "100", status: "সেভ" },
                      { name: "Vision Electric Kettle 1.8L 2000w", category: "sylhet", price: "1600", stock: "100", status: "সেভ" },
                      { name: "১ লিটার ভিশন রাইস কুকার", category: "dhaka", price: "1800", stock: "50", status: "সেভ" },
                      { name: "আবার ভিশন রাইস কুকার 1.8L 700w (এসইমা করে)", category: "sylhet", price: "3300", stock: "50", status: "সেভ" },
                    ].map((product, i) => (
                      <tr key={i} className="hover:bg-gray-50">
                        <td className="px-4 py-2 max-w-xs">
                          <p className="text-gray-700 truncate">{product.name}</p>
                        </td>
                        <td className="px-4 py-2 text-gray-500">{product.category}</td>
                        <td className="px-4 py-2 text-gray-700 font-semibold">{product.price}</td>
                        <td className="px-4 py-2">
                          <input 
                            type="number" 
                            value={product.stock} 
                            className="w-16 px-2 py-1 border border-gray-200 rounded text-xs text-center"
                          />
                        </td>
                        <td className="px-4 py-2">
                          <span className={`px-2 py-1 rounded text-[10px] font-semibold ${product.status === "লো স্টক" ? "bg-yellow-100 text-yellow-700" : "bg-green-100 text-green-700"}`}>
                            {product.status}
                          </span>
                        </td>
                        <td className="px-4 py-2">
                          <button className="text-xs text-green-600 hover:text-green-700">এডিট</button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}


          {/* ============ CATEGORY MANAGEMENT ============ */}
          {activeNav === "category-management" && (
            <div className="space-y-6 animate-fadeIn">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div>
                  <h3 className="text-2xl font-extrabold text-gray-900">ক্যাটাগরি ম্যানেজমেন্ট</h3>
                  <p className="text-sm text-gray-500 mt-1">ক্যাটাগরি ও সাবক্যাটাগরি যোগ, সম্পাদনা ও পরিচালনা</p>
                </div>
                <button onClick={() => { setEditCategory({ id: "", name: "", shortName: "", description: "", tagline: "", accent: "#0b3474", subcategories: [], sortOrder: categories.length + 1, isActive: true }); setShowAddCategory(true); }}
                  className="flex items-center gap-2 bg-gradient-to-r from-vision-blue to-vision-cyan text-white px-5 py-2.5 rounded-xl text-xs font-bold hover:shadow-lg hover:shadow-vision-blue/25 transition-all">
                  <Plus className="w-4 h-4" /> নতুন ক্যাটাগরি
                </button>
              </div>
              <div className="flex items-center gap-3 bg-white rounded-2xl border border-gray-100 p-3">
                <Search className="w-4 h-4 text-gray-400 ml-1" />
                <input type="text" placeholder="ক্যাটাগরির নাম সার্চ করুন..." value={categorySearch} onChange={(e) => setCategorySearch(e.target.value)} className="flex-1 bg-transparent border-none outline-none text-sm text-gray-700 placeholder:text-gray-400" />
              </div>
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                {categories.filter(c => !categorySearch || c.name?.includes(categorySearch)).map((cat) => (
                  <div key={cat._id || cat.id} className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden hover:shadow-md transition-all">
                    <div className="p-5 border-b border-gray-50 flex items-center justify-between">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-xl flex items-center justify-center text-white font-bold text-sm" style={{ background: cat.accent || "#0b3474" }}>
                          {cat.name?.charAt(0)}
                        </div>
                        <div>
                          <h4 className="text-sm font-bold text-gray-900">{cat.name}</h4>
                          <p className="text-[10px] text-gray-400">{cat.shortName} • সর্ট: {cat.sortOrder}</p>
                        </div>
                      </div>
                      <div className="flex items-center gap-1.5">
                        <StatusBadge status={cat.isActive !== false ? "active" : "inactive"} />
                        <button onClick={() => { setEditCategory({ ...cat }); setShowAddCategory(true); }} className="p-2 text-gray-400 hover:text-vision-blue hover:bg-vision-blue/5 rounded-lg transition-all"><Edit className="w-4 h-4" /></button>
                        <button onClick={() => handleDeleteCategory(cat._id)} className="p-2 text-gray-400 hover:text-red-500 hover:bg-red-50 rounded-lg transition-all"><Trash2 className="w-4 h-4" /></button>
                      </div>
                    </div>
                    <div className="px-5 py-3">
                      <p className="text-[11px] font-bold text-gray-400 uppercase tracking-wider mb-2">সাবক্যাটাগরি ({cat.subcategories?.length || 0})</p>
                      <div className="flex flex-wrap gap-1.5">
                        {(cat.subcategories || []).map(sc => (
                          <span key={sc.id} className="text-[10px] font-semibold text-gray-600 bg-gray-50 px-2.5 py-1.5 rounded-lg border border-gray-100">{sc.name}</span>
                        ))}
                        {(!cat.subcategories || cat.subcategories.length === 0) && <span className="text-xs text-gray-400">কোনো সাবক্যাটাগরি নেই</span>}
                      </div>
                    </div>
                    <div className="px-5 py-3 bg-gray-50/50 border-t border-gray-50">
                      <p className="text-[10px] text-gray-400">{cat.description || "কোনো বর্ণনা নেই"}</p>
                    </div>
                  </div>
                ))}
                {categories.length === 0 && (
                  <div className="col-span-2 text-center py-16 bg-white rounded-2xl border border-gray-100">
                    <Layers className="w-12 h-12 text-gray-200 mx-auto mb-4" />
                    <p className="text-sm font-medium text-gray-400">কোনো ক্যাটাগরি নেই</p>
                  </div>
                )}
              </div>

              {/* Add/Edit Category Modal */}
              <Modal isOpen={showAddCategory} onClose={() => { setShowAddCategory(false); setEditCategory(null); }} title={editCategory?._id ? "ক্যাটাগরি সম্পাদনা" : "নতুন ক্যাটাগরি"}>
                {editCategory && (
                  <CategoryForm category={editCategory} onSave={handleSaveCategory} onCancel={() => { setShowAddCategory(false); setEditCategory(null); }} isEdit={!!editCategory?._id} />
                )}
              </Modal>
            </div>
          )}

          {/* ============ FRAUD CHECKER ============ */}
          {activeNav === "fraud-check" && (
            <div className="space-y-4 animate-fadeIn">
              <div>
                <h3 className="text-xl font-bold text-gray-900">ফ্রড চেকার</h3>
                <p className="text-xs text-gray-500 mt-1">ফোন নম্বর দিয়ে কাস্টমারের অর্ডার ইতিহাস ও ডেলিভারি চেক করুন</p>
              </div>
              <div className="flex items-center gap-3">
                <div className="flex items-center gap-2 bg-white rounded-lg border border-gray-200 px-4 py-2 flex-1 max-w-md"><PhoneCall className="w-4 h-4 text-gray-400" />                  <input type="text" placeholder="01000000000" className="bg-transparent border-none outline-none text-sm text-gray-700 placeholder:text-gray-400 flex-1" />
                </div>
                <button className="px-4 py-2 bg-orange-600 text-white rounded-lg text-sm font-semibold hover:bg-orange-700 flex items-center gap-2"><Search className="w-4 h-4" />                  চেক করুন
                </button>
              </div>
            </div>
          )}

          {/* ============ ORDER MANAGEMENT ============ */}
          {activeNav === "orders" && (
            <div className="space-y-6 animate-fadeIn">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div>
                  <h3 className="text-2xl font-extrabold text-gray-900">অর্ডার ম্যানেজমেন্ট</h3>
                  <p className="text-sm text-gray-500 mt-1">সকল অর্ডার ট্র্যাক ও ম্যানেজ করুন</p>
                </div>
                <button onClick={loadOrders} className="flex items-center gap-1.5 text-xs text-gray-500 bg-white px-3 py-2 rounded-xl border border-gray-200 hover:border-vision-blue/30 hover:text-vision-blue transition-all"><RefreshCcw className="w-3.5 h-3.5" /> রিফ্রেশ</button>
              </div>
              <div className="flex flex-wrap items-center gap-3">
                <div className="flex items-center gap-2 bg-white rounded-xl border border-gray-200 px-4 py-2 flex-1 min-w-[200px]">
                  <Search className="w-4 h-4 text-gray-400" />
                  <input type="text" placeholder="অর্ডার ID বা ফোন সার্চ করুন..." value={orderSearch} onChange={(e) => { setOrderSearch(e.target.value); setOrderPage(1); }} className="bg-transparent border-none outline-none text-sm text-gray-700 placeholder:text-gray-400 flex-1" />
                </div>
                <div className="flex items-center gap-2 bg-white rounded-xl border border-gray-200 px-3 py-2">
                  <Filter className="w-4 h-4 text-gray-400" />
                  <select value={orderFilter} onChange={(e) => { setOrderFilter(e.target.value); setOrderPage(1); }} className="bg-transparent border-none outline-none text-xs font-semibold text-gray-600">
                    <option value="">সব স্ট্যাটাস</option>
                    {["pending", "processing", "shipped", "delivered", "cancelled", "returned"].map(s => <option key={s} value={s}>{s === "pending" ? "বাকি" : s === "processing" ? "প্রক্রিয়াধীন" : s === "shipped" ? "কুরিয়ারে" : s === "delivered" ? "ডেলিভারি সম্পন্ন" : s === "cancelled" ? "বাতিল" : "রিটার্ন"}</option>)}
                  </select>
                </div>
              </div>
              <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
                <table className="w-full">
                  <thead>
                    <tr className="bg-gray-50 border-b border-gray-100">
                      {["অর্ডার", "ক্রেতা", "পণ্য", "পরিমাণ", "পেমেন্ট", "স্ট্যাটাস", ""].map((h, i) => (
                        <th key={i} className={`px-5 py-4 text-[10px] font-bold uppercase text-gray-400 ${i === 6 ? "text-right" : "text-left"}`}>{h}</th>
                      ))}
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-50">
                    {orders.map((order) => (
                      <tr key={order._id} className="hover:bg-gray-50 transition-colors">
                        <td className="px-5 py-4"><span className="text-xs font-bold text-gray-900">{order.orderId}</span><p className="text-[10px] text-gray-400">{new Date(order.createdAt).toLocaleDateString("bn-BD")}</p></td>
                        <td className="px-5 py-4">
                          <div className="flex items-center gap-2.5">
                            <div className="w-8 h-8 bg-gray-100 rounded-full flex items-center justify-center"><User className="w-4 h-4 text-gray-500" /></div>
                            <div><p className="text-xs font-semibold text-gray-900">{order.customer?.name || "অজানা"}</p><p className="text-[10px] text-gray-400">{order.customer?.phone}</p></div>
                          </div>
                        </td>
                        <td className="px-5 py-4"><p className="text-xs text-gray-600">{(order.items || []).map(i => i.name).join(", ") || "—"}</p><p className="text-[10px] text-gray-400">{(order.items || []).length}টি আইটেম</p></td>
                        <td className="px-5 py-4 text-sm font-extrabold text-gray-900">৳{order.totalAmount?.toLocaleString()}</td>
                        <td className="px-5 py-4"><StatusBadge status={order.paymentStatus} /></td>
                        <td className="px-5 py-4">
                          <div className="relative group">
                            <button className="flex items-center gap-1 cursor-pointer"><StatusBadge status={order.orderStatus} /><ChevronDown className="w-3 h-3 text-gray-400" /></button>
                            <div className="absolute left-0 top-full mt-1 bg-white rounded-xl border border-gray-200 shadow-xl p-1.5 min-w-[140px] opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all z-10">
                              {["pending", "processing", "shipped", "delivered", "cancelled"].map((s) => (
                                <button key={s} onClick={() => handleOrderStatusUpdate(order._id, s)} className={`w-full text-left px-3 py-2 rounded-lg text-xs font-semibold transition-colors ${order.orderStatus === s ? "bg-vision-blue/10 text-vision-blue" : "text-gray-600 hover:bg-gray-50"}`}><StatusBadge status={s} /></button>
                              ))}
                            </div>
                          </div>
                        </td>
                        <td className="px-5 py-4 text-right"><button className="p-2 text-gray-400 hover:text-vision-blue hover:bg-vision-blue/5 rounded-lg transition-all"><Eye className="w-4 h-4" /></button></td>
                      </tr>
                    ))}
                    {orders.length === 0 && <tr><td colSpan="7" className="text-center py-12 text-gray-400 text-xs">কোনো অর্ডার নেই</td></tr>}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* ============ PRICE EDIT ============ */}
          {activeNav === "price-edit" && (
            <div className="space-y-6 animate-fadeIn">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div>
                  <h3 className="text-2xl font-extrabold text-gray-900">প্রাইস এডিট</h3>
                  <p className="text-sm text-gray-500 mt-1">পণ্যের মূল্য পরিবর্তন ও বাল্ক প্রাইস এডিট করুন</p>
                </div>
                <button className="flex items-center gap-2 bg-gradient-to-r from-vision-blue to-vision-cyan text-white px-5 py-2.5 rounded-xl text-xs font-bold hover:shadow-lg transition-all"><RefreshCcw className="w-4 h-4" /> রিফ্রেশ</button>
              </div>
              <div className="bg-white rounded-2xl border border-gray-100 p-8 flex flex-col items-center justify-center text-center">
                <IndianRupee className="w-16 h-16 text-gray-200 mb-4" />
                <h4 className="text-lg font-bold text-gray-900 mb-2">প্রাইস এডিট টুল</h4>
                <p className="text-sm text-gray-500 max-w-md">এখানে আপনি প্রতিটি পণ্যের মূল্য আলাদাভাবে অথবা বাল্ক আপডেট করতে পারবেন।</p>
              </div>
            </div>
          )}

          {/* ============ MARKETING ============ */}
          {activeNav === "marketing" && (
            <div className="space-y-6 animate-fadeIn">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div>
                  <h3 className="text-2xl font-extrabold text-gray-900">মার্কেটিং</h3>
                  <p className="text-sm text-gray-500 mt-1">মার্কেটিং ক্যাম্পেইন ও প্রমোশন ম্যানেজ করুন</p>
                </div>
                <button className="flex items-center gap-2 bg-gradient-to-r from-vision-blue to-vision-cyan text-white px-5 py-2.5 rounded-xl text-xs font-bold hover:shadow-lg transition-all"><Megaphone className="w-4 h-4" /> নতুন ক্যাম্পেইন</button>
              </div>
              <div className="bg-white rounded-2xl border border-gray-100 p-8 flex flex-col items-center justify-center text-center">
                <Megaphone className="w-16 h-16 text-gray-200 mb-4" />
                <h4 className="text-lg font-bold text-gray-900 mb-2">মার্কেটিং সেন্টার</h4>
                <p className="text-sm text-gray-500 max-w-md">ইমেইল মার্কেটিং, SMS ক্যাম্পেইন, পুশ নোটিফিকেশন এবং আরও অনেক কিছু।</p>
              </div>
            </div>
          )}

          {/* ============ COUPONS ============ */}
          {activeNav === "coupons" && (
            <CouponManager />
          )}

          {/* ============ BANNERS ============ */}
          {activeNav === "banners" && (
            <BannerManager />
          )}

          {/* ============ FLASH SALE ============ */}
          {activeNav === "flash-sale" && (
            <div className="space-y-6 animate-fadeIn">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div>
                  <h3 className="text-2xl font-extrabold text-gray-900">ফ্ল্যাশ সেল</h3>
                  <p className="text-sm text-gray-500 mt-1">সীমিত সময়ের অফার ও ফ্ল্যাশ ডিল সেটআপ</p>
                </div>
                <button className="flex items-center gap-2 bg-gradient-to-r from-vision-blue to-vision-cyan text-white px-5 py-2.5 rounded-xl text-xs font-bold hover:shadow-lg transition-all"><Zap className="w-4 h-4" /> নতুন ফ্ল্যাশ সেল</button>
              </div>
              <div className="bg-white rounded-2xl border border-gray-100 p-8 flex flex-col items-center justify-center text-center">
                <Zap className="w-16 h-16 text-gray-200 mb-4" />
                <h4 className="text-lg font-bold text-gray-900 mb-2">কোনো সক্রিয় ফ্ল্যাশ সেল নেই</h4>
                <p className="text-sm text-gray-500 max-w-md">নতুন ফ্ল্যাশ সেল তৈরি করে পণ্যে ডিসকাউন্ট অফার করুন।</p>
              </div>
            </div>
          )}

          {/* ============ SHIPPING CHARGE ============ */}
          {activeNav === "shipping-charge" && (
            <div className="space-y-6 animate-fadeIn">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div>
                  <h3 className="text-2xl font-extrabold text-gray-900">শিপিং চার্জ</h3>
                  <p className="text-sm text-gray-500 mt-1">ডেলিভারি চার্জ ও শিপিং জোন সেটআপ</p>
                </div>
                <button className="flex items-center gap-2 bg-gradient-to-r from-vision-blue to-vision-cyan text-white px-5 py-2.5 rounded-xl text-xs font-bold hover:shadow-lg transition-all"><Settings className="w-4 h-4" /> কনফিগার</button>
              </div>
              <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
                {[
                  { label: "ঢাকা সিটির মধ্যে", value: "৬০ টাকা" },
                  { label: "ঢাকা সিটির বাইরে", value: "১৩০ টাকা" },
                  { label: "ফ্রি শিপিং থ্রেশহোল্ড", value: "৳২০০০+" },
                ].map((s, i) => (
                  <div key={i} className="bg-white rounded-2xl border border-gray-100 p-5">
                    <p className="text-xs text-gray-400">{s.label}</p>
                    <p className="text-xl font-extrabold text-gray-900 mt-1">{s.value}</p>
                    <button className="mt-3 text-xs text-vision-blue font-bold hover:underline">এডিট করুন</button>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* ============ COURIER API ============ */}
          {activeNav === "courier-api" && (
            <div className="space-y-6 animate-fadeIn">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div>
                  <h3 className="text-2xl font-extrabold text-gray-900">কুরিয়ার API</h3>
                  <p className="text-sm text-gray-500 mt-1">কুরিয়ার সার্ভিস ইন্টিগ্রেশন ও API সেটিংস</p>
                </div>
                <button className="flex items-center gap-2 bg-gradient-to-r from-vision-blue to-vision-cyan text-white px-5 py-2.5 rounded-xl text-xs font-bold hover:shadow-lg transition-all"><Cable className="w-4 h-4" /> কানেক্ট</button>
              </div>
              <div className="bg-white rounded-2xl border border-gray-100 p-8 flex flex-col items-center justify-center text-center">
                <Cable className="w-16 h-16 text-gray-200 mb-4" />
                <h4 className="text-lg font-bold text-gray-900 mb-2">কোনো কুরিয়ার সংযুক্ত নেই</h4>
                <p className="text-sm text-gray-500 max-w-md">SteadFast, Pathao, Redx, Paperfly, Sundarban সহ বিভিন্ন কুরিয়ারের API সংযুক্ত করুন।</p>
              </div>
            </div>
          )}

          {/* ============ BKASH ============ */}
          {activeNav === "bkash" && (
            <div className="space-y-6 animate-fadeIn">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div>
                  <h3 className="text-2xl font-extrabold text-gray-900">বিকাশ পেমেন্ট</h3>
                  <p className="text-sm text-gray-500 mt-1">বিকাশ মার্চেন্ট API ইন্টিগ্রেশন ও সেটিংস</p>
                </div>
                <button className="flex items-center gap-2 bg-gradient-to-r from-vision-blue to-vision-cyan text-white px-5 py-2.5 rounded-xl text-xs font-bold hover:shadow-lg transition-all"><SmartphoneIcon className="w-4 h-4" /> কনফিগার</button>
              </div>
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                <div className="bg-white rounded-2xl border border-gray-100 p-6">
                  <h4 className="text-sm font-bold text-gray-900 mb-4">মার্চেন্ট তথ্য</h4>
                  <div className="space-y-3">
                    {[
                      { label: "মার্চেন্ট নম্বর", value: "০১৭XXXXXXXX" },
                      { label: "স্ট্যাটাস", value: "নিষ্ক্রিয়" },
                    ].map((f, i) => (
                      <div key={i} className="flex items-center justify-between py-2 border-b border-gray-50">
                        <span className="text-xs text-gray-500">{f.label}</span>
                        <span className="text-xs font-bold text-gray-900">{f.value}</span>
                      </div>
                    ))}
                  </div>
                </div>
                <div className="bg-white rounded-2xl border border-gray-100 p-6">
                  <h4 className="text-sm font-bold text-gray-900 mb-4">API সেটিংস</h4>
                  <div className="flex items-center justify-between py-2">
                    <span className="text-xs text-gray-500">API স্ট্যাটাস</span>
                    <StatusBadge status="inactive" />
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* ============ PAYMENT SETTINGS ============ */}
          {activeNav === "payment-settings" && (
            <div className="space-y-6 animate-fadeIn">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div>
                  <h3 className="text-2xl font-extrabold text-gray-900">পেমেন্ট সেটিংস</h3>
                  <p className="text-sm text-gray-500 mt-1">অন্যান্য পেমেন্ট গেটওয়ে সেটিংস</p>
                </div>
              </div>
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                {[
                  { name: "Nagad", icon: SmartphoneIcon },
                  { name: "Rocket", icon: SmartphoneIcon },
                  { name: "Credit/Debit Card", icon: Wallet },
                  { name: "Cash on Delivery", icon: Banknote },
                ].map((p, i) => (
                  <div key={i} className="bg-white rounded-2xl border border-gray-100 p-5 flex items-center justify-between hover:shadow-md transition-all">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 bg-gray-100 rounded-xl flex items-center justify-center"><p.icon className="w-5 h-5 text-gray-500" /></div>
                      <div><p className="text-sm font-bold text-gray-900">{p.name}</p><p className="text-[10px] text-gray-400">{i === 3 ? "সক্রিয়" : "নিষ্ক্রিয়"}</p></div>
                    </div>
                    <button className={`px-3 py-1.5 rounded-lg text-[10px] font-bold ${i === 3 ? "bg-green-100 text-green-700" : "bg-gray-100 text-gray-500"}`}>{i === 3 ? "সক্রিয়" : "নিষ্ক্রিয়"}</button>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* ============ FACEBOOK PIXEL ============ */}
          {activeNav === "facebook-pixel" && (
            <div className="space-y-4 animate-fadeIn">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div>
                  <h3 className="text-xl font-bold text-gray-800">ট্র্যাকিং পিক্সেল</h3>
                  <p className="text-sm text-gray-500">Google Tag Manager, Google Analytics & Facebook Pixel সেটআপ করুন</p>
                </div>
                <div className="flex items-center gap-2">
                  <button className="px-3 py-1.5 border border-orange-300 text-orange-600 rounded-md text-xs flex items-center gap-1">
                    <Home className="w-3 h-3" />
                    সাইটে সাইট
                  </button>
                  <span className="text-xs text-gray-500">kawsarul.sai@gmail.com</span>
                </div>
              </div>

              <div className="bg-yellow-50 border border-yellow-300 rounded-lg p-3">
                <div className="flex items-center gap-2 text-xs text-yellow-700">
                  <AlertTriangle className="w-4 h-4" />
                  <span>Meta (Facebook) Pixel দিয়ে Facebook Ads এর কনভার্সন ট্র্যাক করুন।</span>
                </div>
                <p className="text-[10px] text-yellow-600 mt-1">Meta Events Manager → Data Sources থেকে Pixel ID, Conversions API Token & Test Event Code কপি করুন।</p>
              </div>

              <div className="bg-white border border-gray-200 rounded-lg">
                <div className="p-4 border-b border-gray-100 flex items-center justify-between">
                  <h4 className="text-sm font-semibold text-gray-800">FB Pixel 1</h4>
                  <button className="text-xs text-pink-600 flex items-center gap-1">
                    <Trash2 className="w-3 h-3" />
                    ডিলেট
                  </button>
                </div>
                <div className="p-4 space-y-4">
                  <div>
                    <label className="text-[11px] text-gray-500 block mb-1">নাম</label>
                    <input type="text" value="FB Pixel 1" className="w-full border border-gray-200 rounded-md px-3 py-2 text-sm bg-gray-50" />
                  </div>
                  <div>
                    <label className="text-[11px] text-gray-500 block mb-1">Pixel ID *</label>
                    <input type="text" value="567388516238552" className="w-full border border-gray-200 rounded-md px-3 py-2 text-sm" />
                    <p className="text-[10px] text-pink-600 mt-1">Meta Events Manager → Data Sources → Pixel ID</p>
                  </div>
                  <div>
                    <label className="text-[11px] text-gray-500 block mb-1">Conversions API Token</label>
                    <textarea rows="3" value="EAAtzgsnfdTRABAL8BUCQiAt0z9eBor1pIN2pJb55MvVvAXh0tOFAbVb2cLLocrU5prFjAnjADECa8kD3sGvGmlBHuXKSDa4sO36ZAyY5FNInESOj5g5V5A0a36EAY1YfblawCvGjZDZD" className="w-full border border-gray-200 rounded-md px-3 py-2 text-xs font-mono" />
                    <p className="text-[10px] text-pink-600 mt-1">Meta Events Manager → Settings → Conversions API → Generate Access Token</p>
                  </div>
                  <div>
                    <label className="text-[11px] text-gray-500 block mb-1">Test Event Code</label>
                    <input type="text" value="TEST792929" className="w-full border border-gray-200 rounded-md px-3 py-2 text-sm" />
                    <p className="text-[10px] text-gray-400 mt-1">Meta Events Manager → Test Events → Test Event Code</p>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="text-[11px] text-gray-500">Status:</span>
                    <span className="text-xs font-semibold text-green-700">সক্রিয়</span>
                    <label className="relative inline-flex items-center cursor-pointer">
                      <input type="checkbox" className="sr-only peer" defaultChecked />
                      <div className="w-9 h-5 bg-gray-200 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-4 after:w-4 after:transition-all peer-checked:bg-blue-600"></div>
                    </label>
                  </div>
                  <div className="flex items-center gap-2 justify-end pt-2 border-t border-gray-100">
                    <button className="px-3 py-1.5 border border-gray-200 rounded-md text-xs text-gray-600 hover:bg-gray-50">
                      <RefreshCcw className="w-3 h-3 inline mr-1" />
                      রিফ্রেশ
                    </button>
                    <button className="px-3 py-1.5 bg-orange-600 text-white rounded-md text-xs hover:bg-orange-700">
                      <CheckCircle2 className="w-3 h-3 inline mr-1" />
                      সেভ
                    </button>
                  </div>
                </div>
              </div>

              <div className="bg-white border border-gray-200 rounded-lg p-4">
                <h4 className="text-sm font-semibold text-gray-800 mb-3">ট্র্যাক হওয়া ইভেন্টসমূহ</h4>
                <div className="grid grid-cols-2 lg:grid-cols-4 gap-2">
                  {[
                    { name: "PageView", status: "active" },
                    { name: "ViewContent", status: "active" },
                    { name: "AddToCart", status: "active" },
                    { name: "Purchase", status: "active" },
                  ].map((event, i) => (
                    <div key={i} className="border border-gray-200 rounded-lg p-2 text-center bg-gray-50">
                      <p className="text-[10px] font-semibold text-orange-600">{event.name}</p>
                      <p className="text-[9px] text-gray-500">প্রতিটা পেজ ভিজিটে</p>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* ============ TRACKING PIXEL ============ */}
          {activeNav === "tracking-pixel" && (
            <div className="space-y-4 animate-fadeIn">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div>
                  <h3 className="text-xl font-bold text-gray-800">ট্র্যাকিং পিক্সেল</h3>
                  <p className="text-sm text-gray-500">Google Tag Manager, Google Analytics ও Facebook Pixel সেটআপ করুন</p>
                </div>
              </div>

              <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-3">
                <div className="flex items-center gap-2 text-xs text-yellow-700">
                  <AlertTriangle className="w-4 h-4" />
                  <span>Meta (Facebook) Pixel দিয়ে Facebook Ads এর কনভার্সন ট্র্যাক করুন।</span>
                </div>
                <p className="text-[10px] text-yellow-600 mt-1">Meta Events Manager → Data Sources থেকে Pixel ID, Conversions API Token & Test Event Code কপি করুন।</p>
              </div>

              <div className="bg-white border border-gray-200 rounded-lg">
                <div className="p-4 border-b border-gray-100 flex items-center justify-between">
                  <h4 className="text-sm font-semibold text-gray-800">FB Pixel 1</h4>
                  <div className="flex items-center gap-2">
                    <button className="text-xs text-pink-600 flex items-center gap-1"><Trash2 className="w-3 h-3" />                      ডিলিট
                    </button>
                    <button className="text-xs text-gray-500 flex items-center gap-1"><RefreshCcw className="w-3 h-3" />                      রিফ্রেশ
                    </button>
                  </div>
                </div>
                <div className="p-4 space-y-4">
                  <div>
                    <label className="text-[11px] text-gray-500 block mb-1">নাম</label>
                    <input type="text" value="FB Pixel 1" className="w-full border border-gray-200 rounded-md px-3 py-2 text-sm bg-gray-50" />
                  </div>
                  <div>
                    <label className="text-[11px] text-gray-500 block mb-1">Pixel ID *</label>
                    <input type="text" value="567388516238552" className="w-full border border-gray-200 rounded-md px-3 py-2 text-sm" />
                    <p className="text-[10px] text-pink-600 mt-1">Meta Events Manager → Data Sources → Pixel ID</p>
                  </div>
                  <div>
                    <label className="text-[11px] text-gray-500 block mb-1">Conversions API Token</label>
                    <textarea rows="3" value="EAAtzgsnfdTRABAL8BUCQiAt0z9eBor1pIN2pJb55MvVvAXh0tOFAbVb2cLLocrU5prFjAnjADECa8kD3sGvGmlBHuXKSDa4sO36ZAyY5FNInESOj5g5V5A0a36EAY1YfblawCvGjZDZD" className="w-full border border-gray-200 rounded-md px-3 py-2 text-xs font-mono" />
                    <p className="text-[10px] text-pink-600 mt-1">Meta Events Manager → Settings → Conversions API → Generate Access Token</p>
                  </div>
                  <div>
                    <label className="text-[11px] text-gray-500 block mb-1">Test Event Code</label>
                    <input type="text" value="TEST792929" className="w-full border border-gray-200 rounded-md px-3 py-2 text-sm" />
                    <p className="text-[10px] text-gray-400 mt-1">Meta Events Manager → Test Events → Test Event Code</p>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="text-[11px] text-gray-500">Status:</span>
                    <span className="text-xs font-semibold text-green-700">সক্রিয়</span>
                    <label className="relative inline-flex items-center cursor-pointer">
                      <input type="checkbox" className="sr-only peer" defaultChecked />
                      <div className="w-9 h-5 bg-gray-200 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-4 after:w-4 after:transition-all peer-checked:bg-blue-600"></div>
                    </label>
                  </div>
                  <div className="flex items-center gap-2 justify-end pt-2 border-t border-gray-100">
                    <button className="px-3 py-1.5 border border-gray-200 rounded-md text-xs text-gray-600 hover:bg-gray-50">
                      <RefreshCcw className="w-3 h-3 inline mr-1" />
                      রিফ্রেশ
                    </button>
                    <button className="px-3 py-1.5 bg-orange-600 text-white rounded-md text-xs hover:bg-orange-700">
                      <CheckCircle2 className="w-3 h-3 inline mr-1" />
                      সেভ
                    </button>
                  </div>
                </div>
              </div>

              <div className="bg-white border border-gray-200 rounded-lg p-4">
                <h4 className="text-sm font-semibold text-gray-800 mb-3">ট্র্যাক হওয়া ইভেন্টসমূহ</h4>
                <div className="grid grid-cols-2 lg:grid-cols-4 gap-2">
                  {[
                    { name: "PageView", status: "active" },
                    { name: "ViewContent", status: "active" },
                    { name: "AddToCart", status: "active" },
                    { name: "Purchase", status: "active" },
                  ].map((event, i) => (
                    <div key={i} className="border border-gray-200 rounded-lg p-2 text-center bg-gray-50">
                      <p className="text-[10px] font-semibold text-orange-600">{event.name}</p>
                      <p className="text-[9px] text-gray-500">প্রতিটা পেজ ভিজিটে</p>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* ============ ANALYTICS ============ */}
          {activeNav === "analytics" && (
            <div className="space-y-6 animate-fadeIn">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div>
                  <h3 className="text-2xl font-extrabold text-gray-900">পিক্সেল ও অ্যানালিটিক্স</h3>
                  <p className="text-sm text-gray-500 mt-1">Google Analytics, Facebook Pixel ও অন্যান্য ট্র্যাকিং</p>
                </div>
              </div>
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                {[
                  { name: "Google Analytics 4", icon: LineChart },
                  { name: "Google Tag Manager", icon: LineChart },
                  { name: "Facebook Pixel", icon: Radio },
                  { name: "Google Search Console", icon: LineChart },
                ].map((a, i) => (
                  <div key={i} className="bg-white rounded-2xl border border-gray-100 p-5 flex items-center justify-between hover:shadow-md transition-all">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 bg-gray-100 rounded-xl flex items-center justify-center"><a.icon className="w-5 h-5 text-gray-500" /></div>
                      <div><p className="text-sm font-bold text-gray-900">{a.name}</p><p className="text-[10px] text-gray-400">কনফিগার করুন</p></div>
                    </div>
                    <button className="px-3 py-1.5 bg-vision-blue/10 text-vision-blue rounded-lg text-[10px] font-bold hover:bg-vision-blue/20 transition-all">সেটআপ</button>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* ============ SMTP EMAIL ============ */}
          {activeNav === "smtp-email" && (
            <div className="space-y-4 animate-fadeIn">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div>
                  <h3 className="text-xl font-bold text-gray-800">Email SMTP Gateway</h3>
                  <p className="text-sm text-gray-500">ইমেইল লাইসেন্সের জন্য SMTP কনফিগারেশন</p>
                </div>
                <div className="flex items-center gap-2">
                  <button className="px-3 py-1.5 border border-orange-300 text-orange-600 rounded-md text-xs flex items-center gap-1">
                    <RefreshCcw className="w-3 h-3" />
                    সাইটের সাইট
                  </button>
                  <span className="text-xs text-gray-500">kawsarul.sai@gmail.com</span>
                </div>
                <button className="px-3 py-1.5 bg-orange-600 text-white rounded-md text-xs flex items-center gap-1"><CheckCircle2 className="w-3 h-3" />                  Save Settings
                </button>
              </div>

              <div className="bg-white border border-gray-200 rounded-lg p-4">
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="text-[11px] text-orange-700 font-semibold block mb-1">Mail Mailer *</label>
                    <input type="text" value="info@yourdomain.com" className="w-full border border-gray-200 rounded-md px-3 py-2 text-sm bg-gray-50" />
                  </div>
                  <div>
                    <label className="text-[11px] text-orange-700 font-semibold block mb-1">Mail Host *</label>
                    <input type="text" value="mail.yourdomain.com" className="w-full border border-gray-200 rounded-md px-3 py-2 text-sm" />
                  </div>
                  <div>
                    <label className="text-[11px] text-orange-700 font-semibold block mb-1">Mail Port *</label>
                    <input type="text" value="465" className="w-full border border-gray-200 rounded-md px-3 py-2 text-sm" />
                  </div>
                  <div>
                    <label className="text-[11px] text-orange-700 font-semibold block mb-1">Mail Encryption *</label>
                    <select className="w-full border border-gray-200 rounded-md px-3 py-2 text-sm bg-gray-50">
                      <option>SSL</option>
                      <option>TLS</option>
                    </select>
                  </div>
                  <div>
                    <label className="text-[11px] text-orange-700 font-semibold block mb-1">Mail Username (Email) *</label>
                    <input type="text" value="info@yourdomain.com" className="w-full border border-gray-200 rounded-md px-3 py-2 text-sm" />
                  </div>
                  <div>
                    <label className="text-[11px] text-orange-700 font-semibold block mb-1">Mail Password (App Password) *</label>
                    <div className="relative">
                      <input type="password" value="*******" className="w-full border border-gray-200 rounded-md px-3 py-2 text-sm pr-8" />
                      <button className="absolute right-2 top-1/2 -translate-y-1/2 text-gray-400">
                        <Eye className="w-3.5 h-3.5" />
                      </button>
                    </div>
                    <p className="text-[9px] text-orange-600 mt-1">For Gmail, use App Password (not your regular password)</p>
                  </div>
                  <div>
                    <label className="text-[11px] text-orange-700 font-semibold block mb-1">From Email Address *</label>
                    <input type="text" value="info@yourdomain.com" className="w-full border border-gray-200 rounded-md px-3 py-2 text-sm" />
                  </div>
                  <div>
                    <label className="text-[11px] text-gray-500 block mb-1">From Name *</label>
                    <input type="text" placeholder="Your Brand Name" className="w-full border border-gray-200 rounded-md px-3 py-2 text-sm" />
                  </div>
                </div>
              </div>

              <div className="bg-white border border-gray-200 rounded-lg p-4">
                <h4 className="text-sm font-semibold text-gray-700 mb-3">Email Notifications</h4>
                <div className="grid grid-cols-4 gap-2">
                  {[
                    { name: "Status", desc: "(Enable/Disable)", enabled: false },
                    { name: "Order Confirmation Email", desc: "", enabled: true },
                    { name: "Order Status Change Email", desc: "", enabled: true },
                    { name: "Contact Form Email", desc: "", enabled: true },
                  ].map((item, i) => (
                    <div key={i} className="flex flex-col items-center gap-1">
                      <p className="text-[11px] text-gray-700 text-center">{item.name}</p>
                      {item.desc && <p className="text-[9px] text-gray-500">{item.desc}</p>}
                      <label className="relative inline-flex items-center cursor-pointer">
                        <input type="checkbox" className="sr-only peer" defaultChecked={item.enabled} />
                        <div className="w-8 h-4 bg-gray-200 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-0 after:left-0 after:bg-white after:border-gray-300 after:border after:rounded-full after:h-4 after:w-4 after:transition-all peer-checked:bg-blue-800"></div>
                      </label>
                    </div>
                  ))}
                </div>
              </div>

              <div className="bg-yellow-50 border border-yellow-300 rounded-lg p-3">
                <h4 className="text-[11px] font-semibold text-gray-700 flex items-center gap-1 mb-1">
                  <AlertTriangle className="w-3.5 h-3.5" />
                  Gmail Setup Instructions:
                </h4>
                <ol className="text-[10px] text-gray-600 list-decimal list-inside space-y-0.5">
                  <li>Go to your Google Account settings</li>
                  <li>Enable 2-Step Verification</li>
                  <li>Go to Security → App passwords</li>
                  <li>Generate an App Password for "Mail"</li>
                  <li>Use that 16-character password in the "Mail Password" field above</li>
                </ol>
              </div>
            </div>
          )}

          {/* ============ GENERAL SETTINGS ============ */}
          {activeNav === "general-settings" && (
            <div className="space-y-4 animate-fadeIn">
              <h3 className="text-xl font-bold text-gray-800">সাধারণ সেটিংস</h3>

              <div className="bg-white border border-gray-200 rounded-lg p-4">
                <h4 className="text-sm font-semibold text-gray-700 mb-3">ব্র্যান্ডিং</h4>
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                  <div className="space-y-3">
                    <div>
                      <label className="text-xs font-medium text-gray-600 block mb-1">ব্র্যান্ড নাম</label>
                      <input type="text" className="w-full border border-gray-200 rounded-md px-3 py-2 text-sm bg-gray-50" value="Vision" />
                    </div>
                    <div>
                      <label className="text-xs font-medium text-gray-600 block mb-1">ব্র্যান্ড স্লোগান/ট্যাগলাইন</label>
                      <input type="text" className="w-full border border-gray-200 rounded-md px-3 py-2 text-sm" />
                      <div className="flex items-center justify-between mt-1">
                        <span className="text-[10px] text-gray-400">ট্র্যাক করা হবে</span>
                        <input type="range" className="w-full h-1 bg-gray-200 rounded-lg appearance-none cursor-pointer" />
                      </div>
                    </div>
                    <div>
                      <label className="text-xs font-medium text-gray-600 block mb-1">ব্র্যান্ড তারিখ (ইংরেজি + বাংলা + বন্ধু ব্যান্ডার)</label>
                      <div className="flex gap-2">
                        <input type="text" value="2024" className="w-16 border border-gray-200 rounded-md px-3 py-2 text-sm" />
                        <span className="text-xs text-gray-400 self-center">থেকে</span>
                        <input type="text" className="w-16 border border-gray-200 rounded-md px-3 py-2 text-sm" />
                        <span className="text-xs text-gray-400 self-center">পর্যন্ত ব্যবহার করুন</span>
                      </div>
                    </div>
                  </div>

                  <div className="space-y-3">
                    <div className="text-center">
                      <label className="text-xs font-medium text-gray-600 block mb-1">সাইট ফ্যাভিকন আইকন</label>
                      <div className="w-24 h-24 border border-dashed border-gray-300 rounded-lg mx-auto flex items-center justify-center bg-gray-50">
                        <div className="text-center">
                          <img src="https://coresg-normal.trae.ai/api/ide/v1/text-to-image?prompt=vision%20e-commerce%20logo&image-size=square" alt="Favicon" className="w-12 h-12 mx-auto mb-1" />
                          <span className="text-xs text-gray-400">Vision Store</span>
                        </div>
                      </div>
                      <button className="text-xs text-orange-600 mt-1 hover:text-orange-700 flex items-center gap-1 mx-auto">
                        <Plus className="w-3 h-3" />
                        পরিবর্তন করুন
                      </button>
                    </div>
                    <div>
                      <label className="text-xs font-medium text-gray-600 block mb-1">অ্যাকসেন্ট কালার</label>
                      <div className="flex gap-2 items-center">
                        <input type="color" className="w-10 h-8 rounded cursor-pointer" value="#F97316" />
                        <input type="text" value="#F97316" className="flex-1 border border-gray-200 rounded-md px-3 py-2 text-sm font-mono" />
                      </div>
                    </div>
                    <div>
                      <label className="text-xs font-medium text-gray-600 block mb-1">প্রিমিয়াম কালার ২ (ঐচ্ছিক)</label>
                      <div className="flex gap-2 items-center">
                        <input type="color" className="w-10 h-8 rounded cursor-pointer" value="#1E40AF" />
                        <input type="text" value="#1E40AF" className="flex-1 border border-gray-200 rounded-md px-3 py-2 text-sm font-mono" />
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              <div className="bg-white border border-gray-200 rounded-lg p-4">
                <h4 className="text-sm font-semibold text-gray-700 mb-3">যোগাযোগের তথ্য</h4>
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                  <div className="space-y-3">
                    <div>
                      <label className="text-xs font-medium text-gray-600 block mb-1">WhatsApp নম্বর (অ্যাক্টিভ করে নিন)</label>
                      <input type="text" value="+8801712345678" className="w-full border border-gray-200 rounded-md px-3 py-2 text-sm" />
                    </div>
                    <div>
                      <label className="text-xs font-medium text-gray-600 block mb-1">WhatsApp বিপণিত</label>
                      <input type="text" value="রিফ্রেশ" className="w-full border border-gray-200 rounded-md px-3 py-2 text-sm" />
                    </div>
                    <div>
                      <label className="text-xs font-medium text-gray-600 block mb-1">ইমেইল</label>
                      <input type="text" value="info@visionplus.com" className="w-full border border-gray-200 rounded-md px-3 py-2 text-sm" />
                    </div>
                    <div>
                      <label className="text-xs font-medium text-gray-600 block mb-1">ফোন</label>
                      <input type="text" value="+8801712345678" className="w-full border border-gray-200 rounded-md px-3 py-2 text-sm" />
                    </div>
                  </div>

                  <div className="space-y-3">
                    <div>
                      <label className="text-xs font-medium text-gray-600 block mb-1">হেল্পলাইন (অ্যাক্টিভ করে নিন)</label>
                      <input type="text" value="+8801712345678" className="w-full border border-gray-200 rounded-md px-3 py-2 text-sm" />
                    </div>
                    <div>
                      <label className="text-xs font-medium text-gray-600 block mb-1">ইমেইল</label>
                      <input type="text" value="info@visionplus.com" className="w-full border border-gray-200 rounded-md px-3 py-2 text-sm" />
                    </div>
                    <div>
                      <label className="text-xs font-medium text-gray-600 block mb-1">ফোন নম্বর</label>
                      <input type="text" value="+8801712345678" className="w-full border border-gray-200 rounded-md px-3 py-2 text-sm" />
                    </div>
                    <div>
                      <label className="text-xs font-medium text-gray-600 block mb-1">সময় সেট: 10:00 AM - 10:00 PM</label>
                      <input type="text" className="w-full border border-gray-200 rounded-md px-3 py-2 text-sm" />
                    </div>
                  </div>
                </div>
              </div>

              <div className="bg-white border border-gray-200 rounded-lg p-4">
                <h4 className="text-sm font-semibold text-gray-700 mb-3">সোশ্যাল মিডিয়া</h4>
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
                  <div>
                    <label className="text-xs font-medium text-gray-600 block mb-1">Facebook URL</label>
                    <input type="text" className="w-full border border-gray-200 rounded-md px-3 py-2 text-sm" />
                  </div>
                  <div>
                    <label className="text-xs font-medium text-gray-600 block mb-1">Instagram URL</label>
                    <input type="text" className="w-full border border-gray-200 rounded-md px-3 py-2 text-sm" />
                  </div>
                  <div>
                    <label className="text-xs font-medium text-gray-600 block mb-1">YouTube URL</label>
                    <input type="text" className="w-full border border-gray-200 rounded-md px-3 py-2 text-sm" />
                  </div>
                </div>

                <div className="mt-4">
                  <label className="text-xs font-medium text-gray-600 block mb-1">ওয়েবসাইটের টাইটেল</label>
                  <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                    <div>
                      <label className="text-xs text-gray-400 mb-1 block">টাইটেল ও ব্র্যান্ড</label>
                      <input type="text" value="Vision - Your Ultimate Shopping Destination" className="w-full border border-gray-200 rounded-md px-3 py-2 text-sm" />
                    </div>
                    <div>
                      <label className="text-xs text-gray-400 mb-1 block">CTA (ঐচ্ছিক)</label>
                      <input type="text" className="w-full border border-gray-200 rounded-md px-3 py-2 text-sm" />
                    </div>
                  </div>
                </div>

                <div className="mt-4">
                  <label className="text-xs font-medium text-gray-600 block mb-1">ওয়েবসাইটের (মেটা) বিবরণ</label>
                  <textarea rows="3" className="w-full border border-gray-200 rounded-md px-3 py-2 text-sm" placeholder="Ready? Join thousands of customers with Vision e-commerce shopping. Get the best deals, offers, and exclusive products. Same-day delivery for a limited time!">Ready? Join thousands of customers with Vision e-commerce shopping. Get the best deals, offers, and exclusive products. Same-day delivery for a limited time!</textarea>
                </div>
              </div>

              <div className="bg-white border border-gray-200 rounded-lg p-4">
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                  <div>
                    <h4 className="text-sm font-semibold text-gray-700 mb-3">ওয়েবসাইটের টাইটেল</h4>
                    <div className="space-y-3">
                      <div className="flex items-center gap-2">
                        <span className="text-xs text-gray-600">হোম পেজ</span>
                        <input type="text" className="flex-1 border border-gray-200 rounded-md px-3 py-2 text-sm" />
                        <button className="text-gray-400 hover:text-orange-600">
                          <Trash2 className="w-3 h-3" />
                        </button>
                      </div>
                      <div className="flex items-center gap-2">
                        <span className="text-xs text-gray-600">ব্র্যান্ডিং</span>
                        <input type="text" className="flex-1 border border-gray-200 rounded-md px-3 py-2 text-sm" />
                        <button className="text-gray-400 hover:text-orange-600">
                          <Trash2 className="w-3 h-3" />
                        </button>
                      </div>
                      <div className="flex items-center gap-2">
                        <span className="text-xs text-gray-600">যোগাযোগ</span>
                        <input type="text" className="flex-1 border border-gray-200 rounded-md px-3 py-2 text-sm" />
                        <button className="text-gray-400 hover:text-orange-600">
                          <Trash2 className="w-3 h-3" />
                        </button>
                      </div>
                      <div className="flex items-center gap-2">
                        <span className="text-xs text-gray-600">ব্লগিং ও বিবরণ</span>
                        <input type="text" className="flex-1 border border-gray-200 rounded-md px-3 py-2 text-sm" />
                        <button className="text-gray-400 hover:text-orange-600">
                          <Trash2 className="w-3 h-3" />
                        </button>
                      </div>
                      <button className="flex items-center gap-1 text-xs text-orange-600 hover:text-orange-700">
                        <Plus className="w-3 h-3" />
                        নতুন পেজ যোগ করুন
                      </button>
                    </div>
                  </div>

                  <div>
                    <div className="space-y-3">
                      <div className="flex items-center gap-2">
                        <span className="text-xs text-gray-600">My Account</span>
                        <input type="text" value="/login" className="flex-1 border border-gray-200 rounded-md px-3 py-2 text-sm" />
                        <button className="text-gray-400 hover:text-orange-600">
                          <Trash2 className="w-3 h-3" />
                        </button>
                      </div>
                      <div className="flex items-center gap-2">
                        <span className="text-xs text-gray-600">Privacy Policy</span>
                        <input type="text" value="/privacy-policy" className="flex-1 border border-gray-200 rounded-md px-3 py-2 text-sm" />
                        <button className="text-gray-400 hover:text-orange-600">
                          <Trash2 className="w-3 h-3" />
                        </button>
                      </div>
                      <div className="flex items-center gap-2">
                        <span className="text-xs text-gray-600">Terms & Conditions</span>
                        <input type="text" value="/terms" className="flex-1 border border-gray-200 rounded-md px-3 py-2 text-sm" />
                        <button className="text-gray-400 hover:text-orange-600">
                          <Trash2 className="w-3 h-3" />
                        </button>
                      </div>
                      <div className="flex items-center gap-2">
                        <span className="text-xs text-gray-600">Delivery Rules</span>
                        <input type="text" value="/delivery" className="flex-1 border border-gray-200 rounded-md px-3 py-2 text-sm" />
                        <button className="text-gray-400 hover:text-orange-600">
                          <Trash2 className="w-3 h-3" />
                        </button>
                      </div>
                      <div className="flex items-center gap-2">
                        <span className="text-xs text-gray-600">Refund & Return Policy</span>
                        <input type="text" value="/refund" className="flex-1 border border-gray-200 rounded-md px-3 py-2 text-sm" />
                        <button className="text-gray-400 hover:text-orange-600">
                          <Trash2 className="w-3 h-3" />
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              <div className="bg-white border border-gray-200 rounded-lg p-4">
                <div className="flex items-center justify-between">
                  <span className="text-xs text-gray-500">© 2024 Vision Store All Rights Reserved.</span>
                </div>
              </div>

              <div className="bg-white border border-gray-200 rounded-lg p-4">
                <h4 className="text-sm font-semibold text-gray-700 mb-3">SEO / রেটিং করার জন্য</h4>
                <div className="space-y-3">
                  <div>
                    <label className="text-xs font-medium text-gray-600 block mb-1">একবার টাইটেল (হোমপেজ ব্যবহারের সময়):</label>
                    <textarea rows="2" className="w-full border border-gray-200 rounded-md px-3 py-2 text-sm" placeholder="Ready? Join thousands of customers with Vision e-commerce shopping. Get the best deals, offers, and exclusive products. Same-day delivery for a limited time!">Ready? Join thousands of customers with Vision e-commerce shopping. Get the best deals, offers, and exclusive products. Same-day delivery for a limited time!</textarea>
                  </div>
                  <div>
                    <label className="text-xs font-medium text-gray-600 block mb-1">মেটা ডেসক্রিপশন:</label>
                    <textarea rows="2" className="w-full border border-gray-200 rounded-md px-3 py-2 text-sm" placeholder="বাংলাদেশের সবচেয়ে কম দামে আপনার প্রয়োজনীয় পণ্য কিনুন ফেসে ডেলিভারি পেতে"></textarea>
                  </div>
                  <div>
                    <label className="text-xs font-medium text-gray-600 block mb-1">৩য় ট্যাগ:</label>
                    <input type="text" className="w-full border border-gray-200 rounded-md px-3 py-2 text-sm" />
                  </div>
                </div>

                <div className="mt-4 text-center">
                  <button className="px-6 py-2 bg-gradient-to-r from-blue-500 to-blue-600 text-white rounded-lg text-xs font-semibold hover:from-blue-600 hover:to-blue-700 flex items-center gap-1 mx-auto">
                    <RefreshCcw className="w-3 h-3" />
                    সকল আপডেট আপলোড করুন
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* ============ SITE SETTINGS ============ */}
          {activeNav === "site-settings" && (
            <SiteSettings />
          )}

          {/* ============ PAGE MANAGEMENT ============ */}
          {activeNav === "page-management" && (
            <div className="space-y-6 animate-fadeIn">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div>
                  <h3 className="text-2xl font-extrabold text-gray-900">পেজ ম্যানেজমেন্ট</h3>
                  <p className="text-sm text-gray-500 mt-1">ওয়েবসাইটের পেজসমূহ পরিচালনা করুন</p>
                </div>
                <button onClick={() => { setEditPage({ name: "", title: "", content: "", isActive: true }); setShowAddPage(true); }} className="flex items-center gap-2 bg-gradient-to-r from-vision-blue to-vision-cyan text-white px-5 py-2.5 rounded-xl text-xs font-bold hover:shadow-lg hover:shadow-vision-blue/25 transition-all">
                  <Plus className="w-4 h-4" /> নতুন পেজ যোগ করুন
                </button>
              </div>
              <div className="flex items-center gap-3 bg-white rounded-2xl border border-gray-100 p-3">
                <Search className="w-4 h-4 text-gray-400 ml-1" />
                <input type="text" placeholder="পেজের নাম বা টাইটেল সার্চ করুন..." value={pageSearch} onChange={(e) => setPageSearch(e.target.value)} className="flex-1 bg-transparent border-none outline-none text-sm text-gray-700 placeholder:text-gray-400" />
              </div>
              <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
                <table className="w-full">
                  <thead>
                    <tr className="bg-gray-50 border-b border-gray-100">
                      {["ক্রম", "নাম", "টাইটেল", "স্লাগ", "স্ট্যাটাস", "তৈরির তারিখ", ""].map((h, i) => (
                        <th key={i} className={`px-5 py-4 text-[10px] font-bold uppercase text-gray-400 tracking-wider ${i === 6 ? "text-right" : "text-left"}`}>{h}</th>
                      ))}
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-50">
                    {pages.filter(p => !pageSearch || p.name?.includes(pageSearch) || p.title?.includes(pageSearch)).map((page, index) => (
                      <tr key={page._id} className="hover:bg-gray-50 transition-colors">
                        <td className="px-5 py-4"><span className="text-xs font-semibold text-gray-400">{String(index + 1).padStart(2, '0')}</span></td>
                        <td className="px-5 py-4"><span className="text-xs font-bold text-gray-900">{page.name}</span></td>
                        <td className="px-5 py-4"><span className="text-xs text-gray-500">{page.title}</span></td>
                        <td className="px-5 py-4"><code className="text-[10px] text-gray-400 bg-gray-50 px-2.5 py-1 rounded-md">{page.slug}</code></td>
                        <td className="px-5 py-4">
                          <button onClick={() => handleTogglePageStatus(page._id, page.isActive)} className="cursor-pointer">
                            <StatusBadge status={page.isActive ? "active" : "inactive"} />
                          </button>
                        </td>
                        <td className="px-5 py-4"><span className="text-xs text-gray-400">{page.createdAt ? new Date(page.createdAt).toLocaleDateString("bn-BD") : "—"}</span></td>
                        <td className="px-5 py-4 text-right">
                          <div className="flex items-center justify-end gap-1.5">
                            <button onClick={() => { setEditPage(page); setShowAddPage(true); }} className="p-2 text-gray-400 hover:text-vision-blue hover:bg-vision-blue/5 rounded-lg transition-all" title="সম্পাদনা"><Edit className="w-4 h-4" /></button>
                            <button onClick={() => handleDeletePage(page._id)} className="p-2 text-gray-400 hover:text-red-500 hover:bg-red-50 rounded-lg transition-all" title="মুছুন"><Trash2 className="w-4 h-4" /></button>
                          </div>
                        </td>
                      </tr>
                    ))}
                    {pages.length === 0 && <tr><td colSpan="7" className="text-center py-12 text-gray-400 text-xs">কোনো পেজ নেই</td></tr>}
                  </tbody>
                </table>
              </div>
              <Modal isOpen={showAddPage} onClose={() => { setShowAddPage(false); setEditPage(null); }} title={editPage?._id ? "পেজ সম্পাদনা" : "নতুন পেজ"}>
                {editPage && (
                  <div className="space-y-4">
                    <label className="space-y-1.5">
                      <span className="text-[11px] font-bold text-gray-500 uppercase tracking-wider">নাম</span>
                      <input value={editPage.name} onChange={(e) => setEditPage({ ...editPage, name: e.target.value })} className="w-full rounded-xl border border-gray-200 px-4 py-3 text-sm outline-none focus:border-vision-blue/50 focus:ring-4 focus:ring-vision-blue/5" placeholder="পেজের নাম" />
                    </label>
                    <label className="space-y-1.5">
                      <span className="text-[11px] font-bold text-gray-500 uppercase tracking-wider">টাইটেল</span>
                      <input value={editPage.title} onChange={(e) => setEditPage({ ...editPage, title: e.target.value })} className="w-full rounded-xl border border-gray-200 px-4 py-3 text-sm outline-none focus:border-vision-blue/50 focus:ring-4 focus:ring-vision-blue/5" placeholder="পেজ টাইটেল" />
                    </label>
                    <label className="space-y-1.5">
                      <span className="text-[11px] font-bold text-gray-500 uppercase tracking-wider">কন্টেন্ট</span>
                      <textarea value={editPage.content} onChange={(e) => setEditPage({ ...editPage, content: e.target.value })} rows={4} className="w-full rounded-xl border border-gray-200 px-4 py-3 text-sm outline-none focus:border-vision-blue/50 focus:ring-4 focus:ring-vision-blue/5" placeholder="পেজ কন্টেন্ট" />
                    </label>
                    {editPage._id && (
                      <label className="flex items-center gap-3">
                        <span className="text-[11px] font-bold text-gray-500 uppercase tracking-wider">স্ট্যাটাস</span>
                        <button onClick={() => setEditPage({ ...editPage, isActive: !editPage.isActive })} className={`px-4 py-2 rounded-lg text-xs font-bold transition-all ${editPage.isActive ? "bg-green-100 text-green-700" : "bg-gray-100 text-gray-500"}`}>
                          {editPage.isActive ? "সক্রিয়" : "নিষ্ক্রিয়"}
                        </button>
                      </label>
                    )}
                    <div className="flex gap-3 pt-2">
                      <button onClick={() => { setShowAddPage(false); setEditPage(null); }} className="flex-1 px-4 py-3 border border-gray-200 rounded-xl text-xs font-bold text-gray-600 hover:bg-gray-50 transition-all">বাতিল</button>
                      <button onClick={handleSavePage} className="flex-1 px-4 py-3 bg-gradient-to-r from-vision-blue to-vision-cyan text-white rounded-xl text-xs font-bold hover:shadow-lg transition-all">{editPage._id ? "আপডেট করুন" : "তৈরি করুন"}</button>
                    </div>
                  </div>
                )}
              </Modal>
            </div>
          )}
        </div>
      </main>
    </div>
  );
};

// ============================================================
// Product Form Component
// ============================================================
const ProductForm = ({ product, categories, onSave, onCancel, isEdit }) => {
  const [form, setForm] = useState(product);
  const [saving, setSaving] = useState(false);
  const [imageFiles, setImageFiles] = useState([]);

  const handleImageChange = (e) => {
    const files = Array.from(e.target.files || []);
    setImageFiles(prev => [...prev, ...files]);
  };

  const removeImage = (index) => {
    setImageFiles(prev => prev.filter((_, i) => i !== index));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const fd = new FormData();
      fd.append("id", form.id || "");
      fd.append("name", form.name);
      fd.append("model", form.model);
      fd.append("price", form.price);
      fd.append("originalPrice", form.originalPrice || 0);
      fd.append("category", form.category);
      fd.append("subcategory", form.subcategory);
      fd.append("description", form.description || "");
      fd.append("specs", form.specs || "");
      fd.append("visual", form.visual || "");
      fd.append("color", form.color || "#0b3474");
      fd.append("stock", form.stock !== undefined ? form.stock : 10);
      fd.append("lowStockThreshold", form.lowStockThreshold !== undefined ? form.lowStockThreshold : 5);
      fd.append("isActive", form.isActive !== false ? "true" : "false");
      fd.append("featured", form.featured ? "true" : "false");
      fd.append("isNewArrival", form.isNewArrival ? "true" : "false");
      fd.append("isBestSeller", form.isBestSeller ? "true" : "false");
      
      // Main image
      if (form.imageFile) fd.append("image", form.imageFile);
      
      // Multiple images
      imageFiles.forEach((file) => {
        fd.append("images", file);
      });

      const API_URL = import.meta.env.VITE_API_URL || "http://localhost:5000/api";
      const token = localStorage.getItem("token");
      const headers = token ? { Authorization: `Bearer ${token}` } : {};

      const url = isEdit ? `${API_URL}/products/${form.id}` : `${API_URL}/products`;
      const method = isEdit ? "PUT" : "POST";

      const res = await fetch(url, { method, headers, body: fd });
      if (!res.ok) throw new Error("Failed to save product");
      onSave();
    } catch (error) {
      console.error(error);
      alert("পণ্য সেভ করতে সমস্যা হয়েছে: " + error.message);
    }
    setSaving(false);
  };

  const selectedCategory = categories.find(c => c.id === form.category);
  const subcategories = selectedCategory?.subcategories || [];

  const fields = [
    { key: "name", label: "পণ্যের নাম", type: "text", required: true },
    { key: "model", label: "মডেল", type: "text", required: true },
    { key: "price", label: "বিক্রয় মূল্য", type: "number", required: true },
    { key: "originalPrice", label: "মূল মূল্য (যদি ডিসকাউন্ট থাকে)", type: "number", required: false },
    { key: "description", label: "বিবরণ", type: "textarea", required: false },
    { key: "specs", label: "স্পেসিফিকেশন (কমা দিয়ে আলাদা করুন)", type: "text", required: false },
    { key: "visual", label: "ভিজুয়াল টাইপ", type: "text", required: false },
    { key: "stock", label: "স্টক পরিমাণ", type: "number", required: false },
    { key: "lowStockThreshold", label: "লো স্টক থ্রেশহোল্ড", type: "number", required: false },
  ];

  return (
    <form onSubmit={handleSubmit} className="space-y-4 max-h-[70vh] overflow-y-auto">
      <label className="space-y-1.5">
        <span className="text-[11px] font-bold text-gray-500 uppercase tracking-wider">প্রধান ছবি</span>
        <input type="file" accept="image/*" onChange={(e) => setForm({ ...form, imageFile: e.target.files[0] })}
          className="w-full text-sm text-gray-500 file:mr-4 file:py-2 file:px-4 file:rounded-xl file:border-0 file:text-xs file:font-bold file:bg-vision-blue/10 file:text-vision-blue hover:file:bg-vision-blue/20" />
      </label>
      <label className="space-y-1.5">
        <span className="text-[11px] font-bold text-gray-500 uppercase tracking-wider">অতিরিক্ত ছবি (একাধিক)</span>
        <input type="file" accept="image/*" multiple onChange={handleImageChange}
          className="w-full text-sm text-gray-500 file:mr-4 file:py-2 file:px-4 file:rounded-xl file:border-0 file:text-xs file:font-bold file:bg-vision-blue/10 file:text-vision-blue hover:file:bg-vision-blue/20" />
        {imageFiles.length > 0 && (
          <div className="flex flex-wrap gap-2 mt-2">
            {imageFiles.map((file, i) => (
              <div key={i} className="relative w-14 h-14 rounded-lg overflow-hidden border border-gray-200">
                <img src={URL.createObjectURL(file)} alt="" className="w-full h-full object-cover" />
                <button type="button" onClick={() => removeImage(i)} className="absolute top-0 right-0 w-4 h-4 bg-red-500 text-white text-[8px] rounded-bl-lg">×</button>
              </div>
            ))}
          </div>
        )}
      </label>
      {fields.map(f => (
        <label key={f.key} className="space-y-1.5">
          <span className="text-[11px] font-bold text-gray-500 uppercase tracking-wider">{f.label}</span>
          {f.type === "textarea" ? (
            <textarea value={form[f.key] || ""} onChange={(e) => setForm({ ...form, [f.key]: e.target.value })} rows={3}
              className="w-full rounded-xl border border-gray-200 px-4 py-3 text-sm outline-none focus:border-vision-blue/50 focus:ring-4 focus:ring-vision-blue/5" />
          ) : (
            <input type={f.type || "text"} value={form[f.key] || ""} onChange={(e) => setForm({ ...form, [f.key]: e.target.value })}
              className="w-full rounded-xl border border-gray-200 px-4 py-3 text-sm outline-none focus:border-vision-blue/50 focus:ring-4 focus:ring-vision-blue/5" required={f.required} />
          )}
        </label>
      ))}
      <label className="space-y-1.5">
        <span className="text-[11px] font-bold text-gray-500 uppercase tracking-wider">ক্যাটাগরি</span>
        <select value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value, subcategory: "" })}
          className="w-full rounded-xl border border-gray-200 px-4 py-3 text-sm outline-none focus:border-vision-blue/50 focus:ring-4 focus:ring-vision-blue/5 bg-white">
          <option value="">ক্যাটাগরি নির্বাচন করুন</option>
          {categories.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
        </select>
      </label>
      {form.category && (
        <label className="space-y-1.5">
          <span className="text-[11px] font-bold text-gray-500 uppercase tracking-wider">সাবক্যাটাগরি</span>
          <select value={form.subcategory} onChange={(e) => setForm({ ...form, subcategory: e.target.value })}
            className="w-full rounded-xl border border-gray-200 px-4 py-3 text-sm outline-none focus:border-vision-blue/50 focus:ring-4 focus:ring-vision-blue/5 bg-white">
            <option value="">সাবক্যাটাগরি নির্বাচন করুন</option>
            {subcategories.map(sc => <option key={sc.id} value={sc.id}>{sc.name}</option>)}
          </select>
        </label>
      )}
      <label className="space-y-1.5">
        <span className="text-[11px] font-bold text-gray-500 uppercase tracking-wider">কালার/হেক্স</span>
        <div className="flex items-center gap-3">
          <input type="color" value={form.color || "#0b3474"} onChange={(e) => setForm({ ...form, color: e.target.value })}
            className="w-12 h-12 rounded-xl border border-gray-200 cursor-pointer" />
          <input value={form.color || "#0b3474"} onChange={(e) => setForm({ ...form, color: e.target.value })}
            className="flex-1 rounded-xl border border-gray-200 px-4 py-3 text-sm outline-none focus:border-vision-blue/50 focus:ring-4 focus:ring-vision-blue/5" />
        </div>
      </label>
      {/* Status Toggles */}
      <div className="border-t border-gray-100 pt-4 space-y-3">
        <p className="text-[11px] font-bold text-gray-500 uppercase tracking-wider">পণ্য ট্যাগ</p>
        <div className="grid grid-cols-2 gap-3">
          {[
            { key: "isActive", label: "সক্রিয়", activeClass: "bg-green-100 text-green-700" },
            { key: "featured", label: "ফিচার্ড", activeClass: "bg-purple-100 text-purple-700" },
            { key: "isNewArrival", label: "নতুন আগমন", activeClass: "bg-blue-100 text-blue-700" },
            { key: "isBestSeller", label: "বেস্ট সেলার", activeClass: "bg-amber-100 text-amber-700" },
          ].map(tag => (
            <button key={tag.key} type="button" onClick={() => setForm({ ...form, [tag.key]: !form[tag.key] })}
              className={`px-4 py-2.5 rounded-xl text-xs font-bold border transition-all ${form[tag.key] ? `${tag.activeClass} border-transparent` : "bg-gray-50 text-gray-500 border-gray-200 hover:border-gray-300"}`}>
              {tag.label}
            </button>
          ))}
        </div>
      </div>
      <div className="flex gap-3 pt-2">
        <button type="button" onClick={onCancel} className="flex-1 px-4 py-3 border border-gray-200 rounded-xl text-xs font-bold text-gray-600 hover:bg-gray-50 transition-all">বাতিল</button>
        <button type="submit" disabled={saving} className="flex-1 px-4 py-3 bg-gradient-to-r from-vision-blue to-vision-cyan text-white rounded-xl text-xs font-bold hover:shadow-lg disabled:opacity-50 transition-all">
          {saving ? "সেভ হচ্ছে..." : isEdit ? "আপডেট করুন" : "তৈরি করুন"}
        </button>
      </div>
    </form>
  );
};

// ============================================================
// Category Form Component
// ============================================================
const CategoryForm = ({ category, onSave, onCancel, isEdit }) => {
  const [form, setForm] = useState(category);
  const [saving, setSaving] = useState(false);
  const [newSubName, setNewSubName] = useState("");
  const [newSubId, setNewSubId] = useState("");
  const [newSubTagline, setNewSubTagline] = useState("");
  const [newSubBanner, setNewSubBanner] = useState("");

  const addSubcategory = () => {
    if (!newSubName || !newSubId) return;
    const subs = [...(form.subcategories || [])];
    subs.push({ id: newSubId, name: newSubName, tagline: newSubTagline, banner: newSubBanner || "" });
    setForm({ ...form, subcategories: subs });
    setNewSubName("");
    setNewSubId("");
    setNewSubTagline("");
    setNewSubBanner("");
  };

  const removeSubcategory = (id) => {
    setForm({ ...form, subcategories: (form.subcategories || []).filter(s => s.id !== id) });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const API_URL = import.meta.env.VITE_API_URL || "http://localhost:5000/api";
      const token = localStorage.getItem("token");
      const headers = { "Content-Type": "application/json", ...(token ? { Authorization: `Bearer ${token}` } : {}) };

      if (isEdit) {
        await fetch(`${API_URL}/categories/${form._id}`, { method: "PUT", headers, body: JSON.stringify(form) });
      } else {
        await fetch(`${API_URL}/categories`, { method: "POST", headers, body: JSON.stringify(form) });
      }
      onSave();
    } catch (error) {
      console.error(error);
    }
    setSaving(false);
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <label className="space-y-1.5">
        <span className="text-[11px] font-bold text-gray-500 uppercase tracking-wider">ক্যাটাগরি ID</span>
        <input value={form.id} onChange={(e) => setForm({ ...form, id: e.target.value })}
          className="w-full rounded-xl border border-gray-200 px-4 py-3 text-sm outline-none focus:border-vision-blue/50 focus:ring-4 focus:ring-vision-blue/5" required />
      </label>
      <label className="space-y-1.5">
        <span className="text-[11px] font-bold text-gray-500 uppercase tracking-wider">নাম</span>
        <input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })}
          className="w-full rounded-xl border border-gray-200 px-4 py-3 text-sm outline-none focus:border-vision-blue/50 focus:ring-4 focus:ring-vision-blue/5" required />
      </label>
      <label className="space-y-1.5">
        <span className="text-[11px] font-bold text-gray-500 uppercase tracking-wider">শর্ট নেম</span>
        <input value={form.shortName || ""} onChange={(e) => setForm({ ...form, shortName: e.target.value })}
          className="w-full rounded-xl border border-gray-200 px-4 py-3 text-sm outline-none focus:border-vision-blue/50 focus:ring-4 focus:ring-vision-blue/5" />
      </label>
      <label className="space-y-1.5">
        <span className="text-[11px] font-bold text-gray-500 uppercase tracking-wider">ট্যাগলাইন</span>
        <input value={form.tagline || ""} onChange={(e) => setForm({ ...form, tagline: e.target.value })}
          className="w-full rounded-xl border border-gray-200 px-4 py-3 text-sm outline-none focus:border-vision-blue/50 focus:ring-4 focus:ring-vision-blue/5" />
      </label>
      <label className="space-y-1.5">
        <span className="text-[11px] font-bold text-gray-500 uppercase tracking-wider">বিবরণ</span>
        <textarea value={form.description || ""} onChange={(e) => setForm({ ...form, description: e.target.value })} rows={2}
          className="w-full rounded-xl border border-gray-200 px-4 py-3 text-sm outline-none focus:border-vision-blue/50 focus:ring-4 focus:ring-vision-blue/5" />
      </label>
      <div className="grid grid-cols-2 gap-3">
        <label className="space-y-1.5">
          <span className="text-[11px] font-bold text-gray-500 uppercase tracking-wider">একসেন্ট কালার</span>
          <div className="flex items-center gap-2">
            <input type="color" value={form.accent || "#0b3474"} onChange={(e) => setForm({ ...form, accent: e.target.value })}
              className="w-10 h-10 rounded-lg border border-gray-200 cursor-pointer" />
            <input value={form.accent || "#0b3474"} onChange={(e) => setForm({ ...form, accent: e.target.value })}
              className="flex-1 rounded-xl border border-gray-200 px-3 py-2.5 text-sm outline-none focus:border-vision-blue/50" />
          </div>
        </label>
        <label className="space-y-1.5">
          <span className="text-[11px] font-bold text-gray-500 uppercase tracking-wider">সর্ট অর্ডার</span>
          <input type="number" value={form.sortOrder || 0} onChange={(e) => setForm({ ...form, sortOrder: Number(e.target.value) })}
            className="w-full rounded-xl border border-gray-200 px-4 py-3 text-sm outline-none focus:border-vision-blue/50 focus:ring-4 focus:ring-vision-blue/5" />
        </label>
      </div>
      <label className="flex items-center gap-3">
        <span className="text-[11px] font-bold text-gray-500 uppercase tracking-wider">সক্রিয়</span>
        <button type="button" onClick={() => setForm({ ...form, isActive: !form.isActive })}
          className={`px-4 py-2 rounded-lg text-xs font-bold transition-all ${form.isActive !== false ? "bg-green-100 text-green-700" : "bg-gray-100 text-gray-500"}`}>
          {form.isActive !== false ? "সক্রিয়" : "নিষ্ক্রিয়"}
        </button>
      </label>

      {/* Subcategories */}
      <div className="border-t border-gray-100 pt-4">
        <p className="text-[11px] font-bold text-gray-500 uppercase tracking-wider mb-3">সাবক্যাটাগরি</p>
        <div className="space-y-2 mb-3">
          {(form.subcategories || []).map(sc => (
            <div key={sc.id} className="flex items-center justify-between bg-gray-50 rounded-xl px-4 py-2.5">
              <div>
                <p className="text-xs font-bold text-gray-900">{sc.name}</p>
                <p className="text-[10px] text-gray-400">{sc.id}</p>
              </div>
              <button type="button" onClick={() => removeSubcategory(sc.id)} className="p-1.5 text-gray-400 hover:text-red-500 rounded-lg hover:bg-red-50">
                <X className="w-4 h-4" />
              </button>
            </div>
          ))}
        </div>
        <div className="grid grid-cols-4 gap-2">
          <input value={newSubId} onChange={(e) => setNewSubId(e.target.value)} placeholder="ID"
            className="rounded-xl border border-gray-200 px-3 py-2 text-xs outline-none focus:border-vision-blue/50" />
          <input value={newSubName} onChange={(e) => setNewSubName(e.target.value)} placeholder="নাম"
            className="rounded-xl border border-gray-200 px-3 py-2 text-xs outline-none focus:border-vision-blue/50" />
          <input value={newSubTagline} onChange={(e) => setNewSubTagline(e.target.value)} placeholder="ট্যাগলাইন"
            className="rounded-xl border border-gray-200 px-3 py-2 text-xs outline-none focus:border-vision-blue/50" />
          <div className="flex gap-1">
            <input value={newSubBanner} onChange={(e) => setNewSubBanner(e.target.value)} placeholder="ব্যানার (URL)"
              className="flex-1 rounded-xl border border-gray-200 px-3 py-2 text-xs outline-none focus:border-vision-blue/50" />
            <button type="button" onClick={addSubcategory} disabled={!newSubName || !newSubId}
              className="px-3 py-2 bg-vision-blue text-white rounded-xl text-[10px] font-bold hover:bg-vision-cyan disabled:opacity-50 transition-all">+</button>
          </div>
        </div>
      </div>

      <div className="flex gap-3 pt-2">
        <button type="button" onClick={onCancel} className="flex-1 px-4 py-3 border border-gray-200 rounded-xl text-xs font-bold text-gray-600 hover:bg-gray-50 transition-all">বাতিল</button>
        <button type="submit" disabled={saving} className="flex-1 px-4 py-3 bg-gradient-to-r from-vision-blue to-vision-cyan text-white rounded-xl text-xs font-bold hover:shadow-lg disabled:opacity-50 transition-all">
          {saving ? "সেভ হচ্ছে..." : isEdit ? "আপডেট করুন" : "তৈরি করুন"}
        </button>
      </div>
    </form>
  );
};

// ============================================================
// Add User Form Component
// ============================================================
const AddUserForm = ({ onSuccess }) => {
  const [form, setForm] = useState({ name: "", username: "", email: "", password: "", phone: "", role: "admin" });
  const [saving, setSaving] = useState(false);
  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const API_URL = import.meta.env.VITE_API_URL || "http://localhost:5000/api";
      const res = await fetch(`${API_URL}/admin/register`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      if (res.ok) onSuccess();
    } catch (error) { console.error(error); }
    setSaving(false);
  };
  const fields = [
    { key: "name", label: "নাম", placeholder: "পূর্ণ নাম" },
    { key: "username", label: "ইউজারনেম", placeholder: "ইউজারনেম" },
    { key: "email", label: "ইমেইল", placeholder: "ইমেইল", type: "email" },
    { key: "password", label: "পাসওয়ার্ড", placeholder: "পাসওয়ার্ড", type: "password" },
    { key: "phone", label: "ফোন", placeholder: "ফোন নম্বর" },
  ];
  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      {fields.map(f => (
        <label key={f.key} className="space-y-1.5">
          <span className="text-[11px] font-bold text-gray-500 uppercase tracking-wider">{f.label}</span>
          <input type={f.type || "text"} value={form[f.key]} onChange={(e) => setForm({ ...form, [f.key]: e.target.value })} className="w-full rounded-xl border border-gray-200 px-4 py-3 text-sm outline-none focus:border-vision-blue/50 focus:ring-4 focus:ring-vision-blue/5" placeholder={f.placeholder} required />
        </label>
      ))}
      <label className="space-y-1.5">
        <span className="text-[11px] font-bold text-gray-500 uppercase tracking-wider">রোল</span>
        <select value={form.role} onChange={(e) => setForm({ ...form, role: e.target.value })} className="w-full rounded-xl border border-gray-200 bg-white px-4 py-3 text-sm outline-none focus:border-vision-blue/50 focus:ring-4 focus:ring-vision-blue/5">
          <option value="admin">এডমিন</option><option value="superadmin">সুপার এডমিন</option>
        </select>
      </label>
      <button type="submit" disabled={saving} className="w-full px-4 py-3 bg-gradient-to-r from-vision-blue to-vision-cyan text-white rounded-xl text-xs font-bold hover:shadow-lg disabled:opacity-50 transition-all">{saving ? "সেভ হচ্ছে..." : "ইউজার তৈরি করুন"}</button>
    </form>
  );
};

// ============================================================
// Banner Manager Component
// ============================================================
const BannerManager = () => {
  const [banners, setBanners] = useState([]);
  const [loading, setLoading] = useState(true);
  const [uploading, setUploading] = useState(false);
  const [editBanner, setEditBanner] = useState(null);
  const [file, setFile] = useState(null);
  const [preview, setPreview] = useState(null);

  const API_URL = import.meta.env.VITE_API_URL || "http://localhost:5000/api";
  const getToken = () => localStorage.getItem("token");

  const loadBanners = async () => {
    try {
      const token = getToken();
      const headers = token ? { Authorization: `Bearer ${token}` } : {};
      const res = await fetch(`${API_URL}/banners/all`, { headers });
      const data = await res.json();
      if (Array.isArray(data)) setBanners(data);
      else setBanners([]);
    } catch (error) {
      console.error("Failed to load banners:", error);
      setBanners([]);
    }
    setLoading(false);
  };

  useEffect(() => { loadBanners(); }, []);

  useEffect(() => {
    if (!file) { setPreview(null); return; }
    const objectUrl = URL.createObjectURL(file);
    setPreview(objectUrl);
    return () => URL.revokeObjectURL(objectUrl);
  }, [file]);

  const handleUpload = async () => {
    if (!file) return;
    setUploading(true);
    try {
      const fd = new FormData();
      fd.append("image", file);
      fd.append("title", editBanner?.title || "হিরো ব্যানার");
      fd.append("alt", editBanner?.alt || "Vision banner");
      fd.append("link", editBanner?.link || "");

      const url = editBanner ? `${API_URL}/banners/${editBanner._id}` : `${API_URL}/banners`;
      const method = editBanner ? "PUT" : "POST";

      const res = await fetch(url, {
        method,
        headers: { Authorization: `Bearer ${getToken()}` },
        body: fd,
      });
      if (!res.ok) throw new Error("Upload failed");
      loadBanners();
      setFile(null);
      setPreview(null);
      setEditBanner(null);
      alert("✅ ব্যানার সফলভাবে আপলোড হয়েছে!");
    } catch (error) {
      alert("ব্যানার আপলোড করতে সমস্যা হয়েছে: " + error.message);
    }
    setUploading(false);
  };

  const handleToggle = async (banner) => {
    try {
      const res = await fetch(`${API_URL}/banners/${banner._id}`, {
        method: "PUT",
        headers: { 
          Authorization: `Bearer ${getToken()}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ isActive: !banner.isActive }),
      });
      if (!res.ok) throw new Error("Toggle failed");
      loadBanners();
    } catch (error) {
      alert("স্ট্যাটাস পরিবর্তন করতে সমস্যা হয়েছে: " + error.message);
    }
  };

  const handleDelete = async (id) => {
    if (!id) return;
    if (!window.confirm("ব্যানারটি মুছবেন?")) return;
    try {
      const res = await fetch(`${API_URL}/banners/${id}`, {
        method: "DELETE",
        headers: { Authorization: `Bearer ${getToken()}` },
      });
      if (!res.ok) throw new Error("Delete failed");
      loadBanners();
      alert("✅ ব্যানার মুছে ফেলা হয়েছে!");
    } catch (error) {
      alert("ব্যানার মুছতে সমস্যা হয়েছে: " + error.message);
    }
  };

  const handleReorder = async (banner, direction) => {
    const idx = banners.findIndex(b => b._id === banner._id);
    if (idx === -1) return;
    const newBanners = [...banners];
    const swapIdx = direction === "up" ? idx - 1 : idx + 1;
    if (swapIdx < 0 || swapIdx >= newBanners.length) return;
    [newBanners[idx], newBanners[swapIdx]] = [newBanners[swapIdx], newBanners[idx]];
    
    try {
      // Update both banners' sortOrder
      await Promise.all([
        fetch(`${API_URL}/banners/${newBanners[idx]._id}`, {
          method: "PUT",
          headers: { Authorization: `Bearer ${getToken()}`, "Content-Type": "application/json" },
          body: JSON.stringify({ sortOrder: idx }),
        }),
        fetch(`${API_URL}/banners/${newBanners[swapIdx]._id}`, {
          method: "PUT",
          headers: { Authorization: `Bearer ${getToken()}`, "Content-Type": "application/json" },
          body: JSON.stringify({ sortOrder: swapIdx }),
        }),
      ]);
      loadBanners();
    } catch (error) {
      alert("অর্ডার পরিবর্তন করতে সমস্যা হয়েছে");
    }
  };

  if (loading) {
    return <div className="flex items-center justify-center py-20"><div className="w-8 h-8 border-4 border-vision-blue/20 border-t-vision-blue rounded-full animate-spin" /></div>;
  }

  return (
    <div className="space-y-6 animate-fadeIn">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h3 className="text-2xl font-extrabold text-gray-900">ব্যানার ম্যানেজমেন্ট</h3>
          <p className="text-sm text-gray-500 mt-1">হোমপেজের হিরো ব্যানার আপলোড, পরিবর্তন ও মুছুন</p>
        </div>
      </div>

      {/* All Banners List */}
      <div className="bg-white rounded-2xl border border-gray-100 p-6">
        <h4 className="text-sm font-bold text-gray-900 mb-4">সকল ব্যানার ({banners.length})</h4>
        {banners.length > 0 ? (
          <div className="space-y-3">
            {banners.map((banner, idx) => (
              <div key={banner._id} className="flex items-center gap-4 p-3 bg-gray-50 rounded-xl border border-gray-100">
                <div className="flex flex-col gap-0.5">
                  <button onClick={() => handleReorder(banner, "up")} disabled={idx === 0} className="p-0.5 text-gray-400 hover:text-vision-blue disabled:opacity-30 disabled:cursor-not-allowed">
                    <ChevronUp className="w-3.5 h-3.5" />
                  </button>
                  <button onClick={() => handleReorder(banner, "down")} disabled={idx === banners.length - 1} className="p-0.5 text-gray-400 hover:text-vision-blue disabled:opacity-30 disabled:cursor-not-allowed">
                    <ChevronDown className="w-3.5 h-3.5" />
                  </button>
                </div>
                <div className="w-20 h-14 rounded-xl overflow-hidden bg-gray-100 border border-gray-200 flex-shrink-0 shadow-sm">
                  <img src={banner.image} alt={banner.alt} className="w-full h-full object-cover" />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-xs font-bold text-gray-900 truncate">{banner.alt || "Vision banner"}</p>
                  <p className="text-[10px] text-gray-400 mt-0.5">{banner.title} - {new Date(banner.createdAt).toLocaleDateString("bn-BD")}</p>
                </div>
                <div className="flex items-center gap-1.5 flex-shrink-0">
                  <button 
                    onClick={() => handleToggle(banner)}
                    className={`px-2.5 py-1.5 rounded-lg text-[10px] font-bold transition-all ${
                      banner.isActive 
                        ? "bg-green-100 text-green-700" 
                        : "bg-gray-200 text-gray-500"
                    }`}
                  >
                    {banner.isActive ? "সক্রিয়" : "নিষ্ক্রিয়"}
                  </button>
                  <button onClick={() => { setEditBanner(banner); setFile(null); setPreview(null); }} className="p-1.5 text-gray-400 hover:text-vision-blue hover:bg-vision-blue/5 rounded-lg transition-all">
                    <Edit className="w-3.5 h-3.5" />
                  </button>
                  <button onClick={() => handleDelete(banner._id)} className="p-1.5 text-gray-400 hover:text-red-500 hover:bg-red-50 rounded-lg transition-all">
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="flex flex-col items-center justify-center py-6 text-center">
            <Image className="w-12 h-12 text-gray-200 mb-2" />
            <p className="text-sm text-gray-400">কোনো ব্যানার নেই</p>
            <p className="text-[10px] text-gray-300 mt-1">নিচ থেকে একটি ছবি আপলোড করুন</p>
          </div>
        )}
      </div>

      {/* Upload / Edit Banner */}
      <div className="bg-white rounded-2xl border border-gray-100 p-6">
        <h4 className="text-sm font-bold text-gray-900 mb-3">
          {editBanner ? "ব্যানার সম্পাদনা" : "নতুন ব্যানার আপলোড"}
        </h4>
        <div className="space-y-4">
          <div className="border-2 border-dashed border-gray-200 rounded-xl p-5 text-center hover:border-vision-blue/40 transition-all relative">
            {preview || editBanner?.image ? (
              <div className="space-y-3">
                <div className="w-32 h-20 mx-auto rounded-xl overflow-hidden border border-gray-200 shadow-sm">
                  <img src={preview || editBanner?.image} alt="Preview" className="w-full h-full object-cover" />
                </div>
                {file && <p className="text-xs font-medium text-green-600">{file?.name}</p>}
                {!editBanner && file && (
                  <button onClick={() => { setFile(null); setPreview(null); }} className="text-[10px] text-red-500 hover:underline">বাদ দিন</button>
                )}
              </div>
            ) : (
              <div>
                <Image className="w-10 h-10 text-gray-300 mx-auto mb-2" />
                <p className="text-xs text-gray-500 mb-1">ছবি নির্বাচন করতে ক্লিক করুন</p>
                <p className="text-[10px] text-gray-400">সর্বোচ্চ 5MB, JPG/PNG/WebP</p>
                <input type="file" accept="image/*" onChange={(e) => setFile(e.target.files[0])} className="absolute inset-0 opacity-0 cursor-pointer" />
              </div>
            )}
          </div>

          {editBanner && (
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div>
                <label className="text-[10px] font-bold text-gray-500 uppercase tracking-wider block mb-1">টাইটেল</label>
                <input value={editBanner.title || ""} onChange={(e) => setEditBanner({ ...editBanner, title: e.target.value })}
                  className="w-full rounded-xl border border-gray-200 px-3 py-2 text-xs outline-none focus:border-vision-blue/50" placeholder="হিরো ব্যানার" />
              </div>
              <div>
                <label className="text-[10px] font-bold text-gray-500 uppercase tracking-wider block mb-1">ALT টেক্সট</label>
                <input value={editBanner.alt || ""} onChange={(e) => setEditBanner({ ...editBanner, alt: e.target.value })}
                  className="w-full rounded-xl border border-gray-200 px-3 py-2 text-xs outline-none focus:border-vision-blue/50" placeholder="Vision banner" />
              </div>
              <div>
                <label className="text-[10px] font-bold text-gray-500 uppercase tracking-wider block mb-1">লিংক (optional)</label>
                <input value={editBanner.link || ""} onChange={(e) => setEditBanner({ ...editBanner, link: e.target.value })}
                  className="w-full rounded-xl border border-gray-200 px-3 py-2 text-xs outline-none focus:border-vision-blue/50" placeholder="https://..." />
              </div>
            </div>
          )}

          <div className="flex items-center gap-3">
            <label className="inline-flex items-center gap-2 px-4 py-2.5 border border-gray-200 rounded-xl text-xs font-semibold text-gray-600 hover:bg-gray-50 hover:border-vision-blue/30 transition-all cursor-pointer">
              <Image className="w-4 h-4" />
              <span>{editBanner ? "ছবি পরিবর্তন" : "ছবি নির্বাচন"}</span>
              <input type="file" accept="image/*" onChange={(e) => setFile(e.target.files[0])} className="hidden" />
            </label>
            {file && <span className="text-xs text-gray-500 truncate max-w-[200px]">{file.name}</span>}
            {editBanner && (
              <button onClick={() => setEditBanner(null)} className="text-xs text-gray-500 hover:text-red-500 underline">বাতিল</button>
            )}
          </div>

          <div className="flex gap-3">
            <button onClick={handleUpload} disabled={!file && !editBanner || uploading}
              className="px-6 py-3 bg-gradient-to-r from-vision-blue to-vision-cyan text-white rounded-xl text-xs font-bold hover:shadow-lg disabled:opacity-50 transition-all">
              {uploading ? (
                <><RefreshCcw className="w-3.5 h-3.5 inline animate-spin mr-1.5" />আপলোড হচ্ছে...</>
              ) : editBanner ? (
                "ব্যানার আপডেট করুন"
              ) : banners.length > 0 ? (
                "নতুন ব্যানার যোগ করুন"
              ) : (
                "ব্যানার আপলোড করুন"
              )}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
export default Dashboard;
