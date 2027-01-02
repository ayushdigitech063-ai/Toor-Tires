'use client';

import React, { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import Image from 'next/image';
import dynamic from 'next/dynamic';
import 'react-quill-new/dist/quill.snow.css';
import {
  LayoutDashboard,
  Users,
  Package,
  MapPin,
  LogOut,
  Trash2,
  RefreshCw,
  Plus,
  X,
  BarChart3,
  FolderTree,
  FileText,
  Eye,
  Megaphone,
  Menu,
  LayoutTemplate,
} from 'lucide-react';
import { HomeCmsEditor } from '@/components/admin/HomeCmsEditor';
import { AboutCmsEditor } from '@/components/admin/AboutCmsEditor';
import { CitiesManager } from '@/components/admin/CitiesManager';
import { AdminsManager, loadSubAdmins } from '@/components/admin/AdminsManager';
import {
  DEFAULT_APPLICATIONS,
  DEFAULT_POSITIONS,
  loadApplications,
  saveApplications,
  loadPositions,
  savePositions,
  DEFAULT_SEASONS,
  loadSeasons,
  saveSeasons,
  loadFeaturedCategories,
  saveFeaturedCategories,
  loadFeaturedProducts,
  saveFeaturedProducts,
} from '@/lib/finderOptions';
import toast from 'react-hot-toast';
import { apiRequest } from '@/lib/api/client';
import { API_ENDPOINTS } from '@/lib/api/endpoints';
import type { Brand, Category, LeadRecord, LeadStatus, PaginatedResponse, Product } from '@/lib/api/types';
import { LoadingSpinner } from '@/components/ui/LoadingSpinner';
import { Button } from '@/components/ui/Button';

const ReactQuill = dynamic(() => import('react-quill-new'), { ssr: false });

const QUILL_MODULES = {
  toolbar: [
    [{ header: [1, 2, 3, false] }],
    ['bold', 'italic', 'underline', 'strike'],
    [{ color: [] }, { background: [] }],
    [{ list: 'ordered' }, { list: 'bullet' }],
    ['link', 'image'],
    ['clean'],
  ],
};

const LEAD_STATUSES: LeadStatus[] = ['New', 'Contacted', 'Qualified', 'Converted', 'Closed'];
const DEFAULT_CITIES = ['All', 'Toronto', 'Brampton', 'Mississauga', 'Surrey', 'Other'];
const APPLICATION_OPTIONS = ['Long Haul', 'Regional Haul', 'On & Off Road', 'Urban', 'Coach', 'Winter'];
const POSITION_OPTIONS = ['All', 'Steer(All)', 'Drive', 'Trailer'];

export default function AdminDashboardPage() {
  const router = useRouter();
  const [token, setToken] = useState<string | null>(null);
  const [tab, setTab] = useState<'overview' | 'leads' | 'products' | 'categories' | 'subcategories' | 'applications' | 'positions' | 'seasons' | 'cities' | 'blogs' | 'announcement' | 'brands' | 'home' | 'about' | 'admins'>('overview');
  const [applicationList, setApplicationList] = useState<string[]>(DEFAULT_APPLICATIONS);
  const [positionList, setPositionList] = useState<string[]>(DEFAULT_POSITIONS);
  const [seasonList, setSeasonList] = useState<string[]>(DEFAULT_SEASONS);
  const [newSeasonName, setNewSeasonName] = useState('');
  const [featuredCatIds, setFeaturedCatIds] = useState<string[]>([]);
  const [featuredProdIds, setFeaturedProdIds] = useState<string[]>([]);
  const [mobileSidebarOpen, setMobileSidebarOpen] = useState(false);
  const [offerText, setOfferText] = useState('Canada-Wide Shipping Available');
  const [offerEnabled, setOfferEnabled] = useState(true);
  const [shippingText, setShippingText] = useState('Canada-Wide Shipping Available');
  const [supportText, setSupportText] = useState('Customer Support: Mon–Sat');
  const [selectedCity, setSelectedCity] = useState('All');
  const [cities, setCities] = useState<string[]>(DEFAULT_CITIES);
  const [newCityName, setNewCityName] = useState('');
  const [showAddCategory, setShowAddCategory] = useState(false);
  const [showAddPartner, setShowAddPartner] = useState(false);
  const [showAddCity, setShowAddCity] = useState(false);
  const [selectedLead, setSelectedLead] = useState<LeadRecord | null>(null);
  const [forwardLead, setForwardLead] = useState<LeadRecord | null>(null);
  const [forwardAdminEmail, setForwardAdminEmail] = useState('');
  const [newCategory, setNewCategory] = useState({ name: '', description: '', image: '/images/hero-bg.jpg', parentCategory: '', showInFrontend: true });
  const [leads, setLeads] = useState<LeadRecord[]>([]);
  const [products, setProducts] = useState<Product[]>([]);
  const [brands, setBrands] = useState<Brand[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const [blogs, setBlogs] = useState<any[]>([]);
  const [blogSearch, setBlogSearch] = useState('');
  const [showBlogModal, setShowBlogModal] = useState(false);
  const [editingBlogId, setEditingBlogId] = useState<string | null>(null);
  const [blogForm, setBlogForm] = useState({
    title: '',
    slug: '',
    category: 'Tyre Guide',
    image: '/images/categories/winter-tyres.jpg',
    excerpt: '',
    content: '<h2>Heading</h2><p>Write your article content here...</p>',
    readTime: '4 min read',
    publishedAt: '',
    metaTitle: '',
    metaDescription: '',
    faqs: [{ question: '', answer: '' }],
  });
  const [showAddProduct, setShowAddProduct] = useState(false);
  const [editingProductId, setEditingProductId] = useState<string | null>(null);
  const [customApplication, setCustomApplication] = useState('');
  const [customPosition, setCustomPosition] = useState('');
  const [newProduct, setNewProduct] = useState({
    name: '',
    sku: '',
    brand: '',
    category: '',
    subcategory: '',
    vehicleType: 'passenger-suv' as 'passenger-suv' | 'truck-bus',
    applications: [] as string[],
    positions: [] as string[],
    badges: '',
    season: 'winter',
    width: '225',
    aspectRatio: '65',
    rimDiameter: '17',
    priceCAD: '199.99',
    stock: '20',
    image: '/images/categories/winter-tyres.jpg',
    images: [] as string[],
    description: '',
    intendedUse: '',
    featuresText: '',
    treadDepth: '',
    loadIndex: '',
    speedRating: '',
    sizeVariants: [] as Array<{ size: string; plyRating: string; treadDepth: string; loadIndex: string; maxLoad: string }>,
    isFeatured: true,
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setApplicationList(loadApplications());
    setPositionList(loadPositions());
    setSeasonList(loadSeasons());
    setFeaturedCatIds(loadFeaturedCategories());
    setFeaturedProdIds(loadFeaturedProducts());
    const saved = localStorage.getItem('toortire_admin_token');
    if (!saved) {
      router.replace('/admin/login');
      return;
    }
    setToken(saved);
    loadDashboard(saved, true);
  }, [router]);

  const loadDashboard = async (authToken: string, showLoader = false) => {
    if (showLoader) setLoading(true);
    try {
      const [leadsRes, productsRes, brandsRes, catsRes, blogsRes] = await Promise.all([
        apiRequest<PaginatedResponse<LeadRecord>>(API_ENDPOINTS.LEADS, {
          headers: { Authorization: `Bearer ${authToken}` },
        }),
        apiRequest<PaginatedResponse<Product>>(API_ENDPOINTS.PRODUCTS, {
          params: { limit: 50 },
        }),
        apiRequest<{ success: boolean; data: Brand[] }>(API_ENDPOINTS.BRANDS),
        apiRequest<{ success: boolean; data: Category[] }>(API_ENDPOINTS.CATEGORIES),
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        apiRequest<{ success: boolean; data: any[] }>(API_ENDPOINTS.BLOGS),
      ]);
      setLeads(leadsRes.data || []);
      setProducts(productsRes.data || []);
      setBrands(brandsRes.data || []);
      setCategories(catsRes.data || []);
      setBlogs(blogsRes.data || []);
      if (brandsRes.data?.[0]) {
        setNewProduct((p) => ({ ...p, brand: brandsRes.data[0]._id }));
      }
      if (catsRes.data?.[0]) {
        setNewProduct((p) => ({ ...p, category: catsRes.data[0]._id }));
      }
    } catch {
      localStorage.removeItem('toortire_admin_token');
      router.replace('/admin/login');
    } finally {
      if (showLoader) setLoading(false);
    }
  };

  const handleStatusChange = async (id: string, status: LeadStatus) => {
    if (!token) return;
    await apiRequest(API_ENDPOINTS.LEAD_BY_ID(id), {
      method: 'PATCH',
      headers: { Authorization: `Bearer ${token}` },
      body: JSON.stringify({ status }),
    });
    setLeads((prev) => prev.map((l) => (l._id === id ? { ...l, status } : l)));
  };

  const handleDeleteLead = async (id: string) => {
    if (!token) return;
    await apiRequest(API_ENDPOINTS.LEAD_BY_ID(id), {
      method: 'DELETE',
      headers: { Authorization: `Bearer ${token}` },
    });
    setLeads((prev) => prev.filter((l) => l._id !== id));
  };

  const handleLogout = () => {
    localStorage.removeItem('toortire_admin_token');
    router.push('/admin/login');
  };

  const handleAddCity = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = newCityName.trim();
    if (!trimmed) return;
    if (!cities.includes(trimmed)) {
      setCities((prev) => [...prev, trimmed]);
      toast.success(`City "${trimmed}" added`);
    }
    setNewCityName('');
  };

  const handleCreateCategory = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!token) return;
    try {
      const slug = newCategory.name
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/(^-|-$)/g, '');
      await apiRequest(API_ENDPOINTS.CATEGORIES, {
        method: 'POST',
        headers: { Authorization: `Bearer ${token}` },
        body: JSON.stringify({
          name: newCategory.name,
          description: newCategory.description,
          image: newCategory.image,
          slug,
          parentCategory: newCategory.parentCategory || null,
          showInFrontend: newCategory.showInFrontend,
        }),
      });
      toast.success(`Category "${newCategory.name}" added!`);
      setShowAddCategory(false);
      setNewCategory({ name: '', description: '', image: '/images/hero-bg.jpg', parentCategory: '', showInFrontend: true });
      loadDashboard(token);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Failed to add category');
    }
  };

  const handleEditProduct = (product: Product) => {
    const brandId = typeof product.brand === 'string' ? product.brand : product.brand?._id || brands[0]?._id || '';
    const categoryId = typeof product.category === 'string' ? product.category : product.category?._id || categories[0]?._id || '';
    const subcategoryId = typeof product.subcategory === 'string' ? product.subcategory : product.subcategory?._id || '';
    setEditingProductId(product._id);
    setNewProduct({
      name: product.name || '',
      sku: product.sku || '',
      brand: brandId,
      category: categoryId,
      subcategory: subcategoryId,
      vehicleType: product.vehicleType || 'passenger-suv',
      applications: product.applications || [],
      positions: product.positions || [],
      badges: (product.badges || []).join(', '),
      season: product.season || 'winter',
      width: String(product.size?.width ?? '225'),
      aspectRatio: String(product.size?.aspectRatio ?? '65'),
      rimDiameter: String(product.size?.rimDiameter ?? '17'),
      priceCAD: String(product.priceCAD ?? ''),
      stock: String(product.stock ?? '0'),
      image: product.images?.[0] || '/images/categories/winter-tyres.jpg',
      images: product.images?.length ? [...product.images] : [],
      description: product.description || '',
      intendedUse: product.intendedUse || '',
      featuresText: (product.features || []).join('\n'),
      treadDepth: product.specifications?.treadDepth || '',
      loadIndex: product.specifications?.loadIndex || '',
      speedRating: product.specifications?.speedRating || '',
      sizeVariants: (product.sizeVariants || []).map((v) => ({
        size: v.size || '',
        plyRating: v.plyRating || '',
        treadDepth: v.treadDepth || '',
        loadIndex: v.loadIndex || '',
        maxLoad: v.maxLoad || '',
      })),
      isFeatured: Boolean(product.isFeatured),
    });
    setShowAddProduct(true);
  };

  const handleDeleteProduct = async (id: string) => {
    if (!token) return;
    if (!window.confirm('Are you sure you want to delete this product?')) return;
    try {
      await apiRequest(API_ENDPOINTS.PRODUCT_BY_ID(id), {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${token}` },
      });
      setProducts((prev) => prev.filter((p) => p._id !== id));
      toast.success('Product deleted!');
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Failed to delete product');
    }
  };

  const handleCreateProduct = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!token) return;
    try {
      const formattedSize = `${newProduct.width}/${newProduct.aspectRatio}R${newProduct.rimDiameter}`;
      const basePayload = {
        name: newProduct.name,
        sku: newProduct.sku,
        brand: newProduct.brand,
        category: newProduct.category,
        subcategory: newProduct.subcategory || null,
        vehicleType: newProduct.vehicleType,
        applications: newProduct.applications,
        positions: newProduct.positions,
        badges: newProduct.badges
          .split(',')
          .map((b) => b.trim())
          .filter(Boolean),
        season: newProduct.season,
        size: {
          width: Number(newProduct.width),
          aspectRatio: Number(newProduct.aspectRatio),
          rimDiameter: Number(newProduct.rimDiameter),
          formatted: formattedSize,
        },
        priceCAD: Number(newProduct.priceCAD),
        stock: Number(newProduct.stock),
        images: newProduct.images.length > 0 ? newProduct.images.filter(Boolean) : [newProduct.image],
        description: newProduct.description,
        intendedUse: newProduct.intendedUse.trim(),
        features: newProduct.featuresText
          .split('\n')
          .map((f) => f.trim())
          .filter(Boolean),
        specifications: {
          treadDepth: newProduct.treadDepth.trim(),
          loadIndex: newProduct.loadIndex.trim(),
          speedRating: newProduct.speedRating.trim(),
        },
        sizeVariants: newProduct.sizeVariants.filter((v) => v.size.trim()),
        isFeatured: newProduct.isFeatured,
      };

      if (editingProductId) {
        await apiRequest(API_ENDPOINTS.PRODUCT_BY_ID(editingProductId), {
          method: 'PUT',
          headers: { Authorization: `Bearer ${token}` },
          body: JSON.stringify(basePayload),
        });
        toast.success('Product updated!');
      } else {
        const slug = newProduct.name
          .toLowerCase()
          .replace(/[^a-z0-9]+/g, '-')
          .replace(/(^-|-$)/g, '');
        await apiRequest(API_ENDPOINTS.PRODUCTS, {
          method: 'POST',
          headers: { Authorization: `Bearer ${token}` },
          body: JSON.stringify({
            ...basePayload,
            slug: `${slug}-${Date.now().toString().slice(-4)}`,
          }),
        });
        toast.success('Product added! It is now live on the website.');
      }
      setEditingProductId(null);
      setShowAddProduct(false);
      loadDashboard(token);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : editingProductId ? 'Failed to update product' : 'Failed to add product');
    }
  };

  if (loading) return <LoadingSpinner label="Loading admin dashboard..." />;

  const newLeadsCount = leads.filter((l) => l.status === 'New').length;
  const filteredLeads = leads.filter(
    (l) => selectedCity === 'All' || (l.city || 'Toronto') === selectedCity
  );

  return (
    <div className="h-screen overflow-hidden flex bg-[#F5F6F8]">
      {/* Mobile Sidebar Backdrop */}
      {mobileSidebarOpen && (
        <div
          className="fixed inset-0 z-40 bg-black/50 lg:hidden"
          onClick={() => setMobileSidebarOpen(false)}
        />
      )}

      {/* Left Sidebar */}
      <aside
        className={`fixed inset-y-0 left-0 z-50 w-64 h-screen bg-[#111111] text-white flex flex-col shrink-0 border-r border-neutral-800 transition-transform duration-200 lg:static lg:translate-x-0 ${
          mobileSidebarOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        <div className="p-5 border-b border-neutral-800 flex items-center justify-center">
          <Image
            src="/logos/toor-tire-logo.svg"
            alt="TOOR TIRE"
            width={160}
            height={30}
            className="h-8 w-auto"
          />
        </div>

        <nav className="flex-1 overflow-y-auto overscroll-contain [scrollbar-width:none] [&::-webkit-scrollbar]:hidden p-4 space-y-1.5">
          <button
            type="button"
            onClick={() => setTab('overview')}
            className={`w-full flex items-center gap-3 px-4 py-2.5 rounded-lg text-sm font-bold transition-colors cursor-pointer ${
              tab === 'overview'
                ? 'bg-[#FFC400] text-[#111111]'
                : 'text-gray-300 hover:bg-white/10 hover:text-white'
            }`}
          >
            <LayoutDashboard className="h-4 w-4" />
            Overview
          </button>

          <button
            type="button"
            onClick={() => setTab('leads')}
            className={`w-full flex items-center gap-3 px-4 py-2.5 rounded-lg text-sm font-bold transition-colors cursor-pointer ${
              tab === 'leads'
                ? 'bg-[#FFC400] text-[#111111]'
                : 'text-gray-300 hover:bg-white/10 hover:text-white'
            }`}
          >
            <Users className="h-4 w-4" />
            Leads ({leads.length})
          </button>

          <button
            type="button"
            onClick={() => setTab('products')}
            className={`w-full flex items-center gap-3 px-4 py-2.5 rounded-lg text-sm font-bold transition-colors cursor-pointer ${
              tab === 'products'
                ? 'bg-[#FFC400] text-[#111111]'
                : 'text-gray-300 hover:bg-white/10 hover:text-white'
            }`}
          >
            <Package className="h-4 w-4" />
            Products ({products.length})
          </button>

          <button
            type="button"
            onClick={() => setTab('categories')}
            className={`w-full flex items-center gap-3 px-4 py-2.5 rounded-lg text-sm font-bold transition-colors cursor-pointer ${
              tab === 'categories'
                ? 'bg-[#FFC400] text-[#111111]'
                : 'text-gray-300 hover:bg-white/10 hover:text-white'
            }`}
          >
            <FolderTree className="h-4 w-4" />
            Categories ({categories.filter((c) => !c.parentCategory).length})
          </button>

          <button
            type="button"
            onClick={() => setTab('subcategories')}
            className={`w-full flex items-center gap-3 px-4 py-2.5 rounded-lg text-sm font-bold transition-colors cursor-pointer ${
              tab === 'subcategories'
                ? 'bg-[#FFC400] text-[#111111]'
                : 'text-gray-300 hover:bg-white/10 hover:text-white'
            }`}
          >
            <FolderTree className="h-4 w-4" />
            Subcategories ({categories.filter((c) => Boolean(c.parentCategory)).length})
          </button>

          <button
            type="button"
            onClick={() => setTab('applications')}
            className={`w-full flex items-center gap-3 px-4 py-2.5 rounded-lg text-sm font-bold transition-colors cursor-pointer ${
              tab === 'applications'
                ? 'bg-[#FFC400] text-[#111111]'
                : 'text-gray-300 hover:bg-white/10 hover:text-white'
            }`}
          >
            <FolderTree className="h-4 w-4" />
            Applications ({applicationList.length})
          </button>

          <button
            type="button"
            onClick={() => setTab('positions')}
            className={`w-full flex items-center gap-3 px-4 py-2.5 rounded-lg text-sm font-bold transition-colors cursor-pointer ${
              tab === 'positions'
                ? 'bg-[#FFC400] text-[#111111]'
                : 'text-gray-300 hover:bg-white/10 hover:text-white'
            }`}
          >
            <FolderTree className="h-4 w-4" />
            Positions ({positionList.length})
          </button>

          <button
            type="button"
            onClick={() => setTab('seasons')}
            className={`w-full flex items-center gap-3 px-4 py-2.5 rounded-lg text-sm font-bold transition-colors cursor-pointer ${
              tab === 'seasons'
                ? 'bg-[#FFC400] text-[#111111]'
                : 'text-gray-300 hover:bg-white/10 hover:text-white'
            }`}
          >
            <FolderTree className="h-4 w-4" />
            Seasons ({seasonList.length})
          </button>

          <button
            type="button"
            onClick={() => setTab('cities')}
            className={`w-full flex items-center gap-3 px-4 py-2.5 rounded-lg text-sm font-bold transition-colors cursor-pointer ${
              tab === 'cities'
                ? 'bg-[#FFC400] text-[#111111]'
                : 'text-gray-300 hover:bg-white/10 hover:text-white'
            }`}
          >
            <MapPin className="h-4 w-4" />
            Cities ({cities.filter((c) => c !== 'All').length})
          </button>

          <button
            type="button"
            onClick={() => setTab('blogs')}
            className={`w-full flex items-center gap-3 px-4 py-2.5 rounded-lg text-sm font-bold transition-colors cursor-pointer ${
              tab === 'blogs'
                ? 'bg-[#FFC400] text-[#111111]'
                : 'text-gray-300 hover:bg-white/10 hover:text-white'
            }`}
          >
            <FileText className="h-4 w-4" />
            Blog
          </button>

          <button
            type="button"
            onClick={() => setTab('brands')}
            className={`w-full flex items-center gap-3 px-4 py-2.5 rounded-lg text-sm font-bold transition-colors cursor-pointer ${
              tab === 'brands'
                ? 'bg-[#FFC400] text-[#111111]'
                : 'text-gray-300 hover:bg-white/10 hover:text-white'
            }`}
          >
            <Package className="h-4 w-4" />
            Partners ({brands.length})
          </button>

          <button
            type="button"
            onClick={() => setTab('announcement')}
            className={`w-full flex items-center gap-3 px-4 py-2.5 rounded-lg text-sm font-bold transition-colors cursor-pointer ${
              tab === 'announcement'
                ? 'bg-[#FFC400] text-[#111111]'
                : 'text-gray-300 hover:bg-white/10 hover:text-white'
            }`}
          >
            <Megaphone className="h-4 w-4" />
            Offer Bar
          </button>

          <button
            type="button"
            onClick={() => setTab('home')}
            className={`w-full flex items-center gap-3 px-4 py-2.5 rounded-lg text-sm font-bold transition-colors cursor-pointer ${
              tab === 'home'
                ? 'bg-[#FFC400] text-[#111111]'
                : 'text-gray-300 hover:bg-white/10 hover:text-white'
            }`}
          >
            <LayoutTemplate className="h-4 w-4" />
            Home Page
          </button>

          <button
            type="button"
            onClick={() => setTab('about')}
            className={`w-full flex items-center gap-3 px-4 py-2.5 rounded-lg text-sm font-bold transition-colors cursor-pointer ${
              tab === 'about'
                ? 'bg-[#FFC400] text-[#111111]'
                : 'text-gray-300 hover:bg-white/10 hover:text-white'
            }`}
          >
            <FileText className="h-4 w-4" />
            Our Story
          </button>

          <button
            type="button"
            onClick={() => setTab('admins')}
            className={`w-full flex items-center gap-3 px-4 py-2.5 rounded-lg text-sm font-bold transition-colors cursor-pointer ${
              tab === 'admins'
                ? 'bg-[#FFC400] text-[#111111]'
                : 'text-gray-300 hover:bg-white/10 hover:text-white'
            }`}
          >
            <Users className="h-4 w-4" />
            Admins
          </button>
        </nav>

        <div className="p-4 border-t border-neutral-800">
          <button
            type="button"
            onClick={handleLogout}
            className="w-full flex items-center gap-3 px-4 py-2.5 rounded-lg text-sm font-bold text-red-400 hover:bg-white/10 cursor-pointer"
          >
            <LogOut className="h-4 w-4" />
            Sign Out
          </button>
        </div>
      </aside>

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col min-w-0 h-screen overflow-hidden">
        {/* Top Bar */}
        <header className="shrink-0 bg-white border-b border-[#E5E7EB] px-4 sm:px-6 py-3.5 flex items-center justify-between gap-4 shadow-2xs">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setMobileSidebarOpen(true)}
              className="lg:hidden p-2 rounded-lg border border-[#E5E7EB] text-[#111111] hover:bg-[#F5F6F8] cursor-pointer shrink-0"
              aria-label="Open admin menu"
            >
              <Menu className="h-5 w-5" />
            </button>
            <div className="min-w-0">
              <h1 className="text-base sm:text-lg font-bold text-[#111111] capitalize truncate">
                {tab === 'overview'
                  ? 'Dashboard Overview'
                  : tab === 'leads'
                    ? 'Leads & Enquiries'
                    : tab === 'products'
                      ? 'Product Inventory'
                      : tab === 'home'
                        ? 'Home Page CMS'
                        : tab === 'brands'
                          ? 'Partner Brands'
                          : tab === 'announcement'
                            ? 'Offer Bar'
                            : tab}
              </h1>
              <p className="text-[11px] text-[#666666] hidden sm:block">TOOR TIRE Canada • Super Admin</p>
            </div>
          </div>

          <div className="flex items-center gap-2 sm:gap-3 shrink-0">
            <Button
              variant="outline"
              size="sm"
              onClick={() => token && loadDashboard(token)}
            >
              <RefreshCw className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">Refresh</span>
            </Button>
            <div className="relative group">
              <button
                type="button"
                className="flex items-center gap-2 rounded-full bg-[#111111] text-[#FFC400] pl-1 pr-3 py-1 text-xs font-bold cursor-pointer"
                aria-label="Admin profile menu"
              >
                <span className="h-7 w-7 rounded-full bg-[#FFC400] text-[#111111] font-extrabold flex items-center justify-center text-xs">
                  A
                </span>
                <span className="hidden sm:inline">Super Admin</span>
              </button>
              <div className="absolute right-0 top-full pt-1.5 opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all duration-150 z-50">
                <div className="w-52 bg-white border border-[#E5E7EB] rounded-xl shadow-lg p-3 space-y-2">
                  <div className="pb-2 border-b border-[#E5E7EB]">
                    <p className="text-xs font-bold text-[#111111]">Super Admin</p>
                    <p className="text-[11px] text-[#666666] truncate">admin@toortire.ca</p>
                  </div>
                  <button
                    type="button"
                    onClick={handleLogout}
                    className="w-full flex items-center gap-2 px-2.5 py-2 rounded-lg text-xs font-bold text-red-600 hover:bg-red-50 transition-colors cursor-pointer"
                  >
                    <LogOut className="h-3.5 w-3.5" />
                    <span>Sign Out</span>
                  </button>
                </div>
              </div>
            </div>
          </div>
        </header>

        {/* Body */}
        <div className="flex-1 overflow-y-auto p-4 sm:p-6 space-y-6 bg-[#F8F9FB]">
          {tab === 'overview' && (
            <>
              <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-5">
                <div className="bg-white border border-[#E5E7EB] rounded-xl p-4 sm:p-5 hover:border-[#FFC400] transition-colors">
                  <p className="text-[11px] font-semibold uppercase tracking-wide text-[#666666]">Total Leads</p>
                  <p className="mt-1.5 text-2xl sm:text-3xl font-bold text-[#111111]">{leads.length}</p>
                </div>
                <div className="bg-white border border-[#E5E7EB] rounded-xl p-4 sm:p-5 hover:border-[#FFC400] transition-colors">
                  <p className="text-[11px] font-semibold uppercase tracking-wide text-[#666666]">New Enquiries</p>
                  <p className="mt-1.5 text-2xl sm:text-3xl font-bold text-[#FFC400]">{newLeadsCount}</p>
                </div>
                <div className="bg-white border border-[#E5E7EB] rounded-xl p-4 sm:p-5 hover:border-[#FFC400] transition-colors">
                  <p className="text-[11px] font-semibold uppercase tracking-wide text-[#666666]">Active Products</p>
                  <p className="mt-1.5 text-2xl sm:text-3xl font-bold text-[#111111]">{products.length}</p>
                </div>
                <div className="bg-white border border-[#E5E7EB] rounded-xl p-4 sm:p-5 hover:border-[#FFC400] transition-colors">
                  <p className="text-[11px] font-semibold uppercase tracking-wide text-[#666666]">Service Cities</p>
                  <p className="mt-1.5 text-2xl sm:text-3xl font-bold text-[#111111]">{cities.filter((c) => c !== 'All').length}</p>
                </div>
              </div>

              {/* Clean Overview Bar Charts */}
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
                <div className="bg-white border border-[#E5E7EB] rounded-xl p-5 space-y-4">
                  <div className="flex items-center justify-between">
                    <h2 className="text-sm font-bold text-[#111111]">Products by Season</h2>
                    <span className="text-[11px] text-[#666666]">{products.length} total</span>
                  </div>
                  <div className="space-y-3">
                    {(['winter', 'all-weather', 'all-season', 'truck-suv'] as const).map((s) => {
                      const count = products.filter((p) => p.season === s).length;
                      const pct = products.length ? Math.round((count / products.length) * 100) : 0;
                      return (
                        <div key={s} className="space-y-1">
                          <div className="flex items-center justify-between text-xs">
                            <span className="font-medium text-[#111111] capitalize">{s.replace('-', ' ')}</span>
                            <span className="text-[#666666]">{count} ({pct}%)</span>
                          </div>
                          <div className="h-2.5 w-full rounded-full bg-[#F5F6F8] overflow-hidden">
                            <div
                              className="h-full rounded-full bg-[#FFC400] transition-all duration-500"
                              style={{ width: `${Math.max(pct, count > 0 ? 6 : 0)}%` }}
                            />
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>

                <div className="bg-white border border-[#E5E7EB] rounded-xl p-5 space-y-4">
                  <div className="flex items-center justify-between">
                    <h2 className="text-sm font-bold text-[#111111]">Leads Pipeline</h2>
                    <span className="text-[11px] text-[#666666]">{leads.length} total</span>
                  </div>
                  <div className="space-y-3">
                    {(['New', 'Contacted', 'Qualified', 'Converted', 'Closed'] as const).map((st) => {
                      const count = leads.filter((l) => l.status === st).length;
                      const pct = leads.length ? Math.round((count / leads.length) * 100) : 0;
                      return (
                        <div key={st} className="space-y-1">
                          <div className="flex items-center justify-between text-xs">
                            <span className="font-medium text-[#111111] capitalize">{st}</span>
                            <span className="text-[#666666]">{count} ({pct}%)</span>
                          </div>
                          <div className="h-2.5 w-full rounded-full bg-[#F5F6F8] overflow-hidden">
                            <div
                              className="h-full rounded-full bg-[#111111] transition-all duration-500"
                              style={{ width: `${Math.max(pct, count > 0 ? 6 : 0)}%` }}
                            />
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              </div>

              <div className="bg-white border border-[#E5E7EB] rounded-xl p-6">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-4">
                  <h2 className="text-base font-extrabold text-[#111111] flex items-center gap-2">
                    <MapPin className="h-4 w-4 text-[#FFC400]" />
                    Area-Wise Lead Breakdown
                  </h2>
                  <form onSubmit={handleAddCity} className="flex items-center gap-2">
                    <input
                      type="text"
                      value={newCityName}
                      onChange={(e) => setNewCityName(e.target.value)}
                      placeholder="Add new city (e.g. Calgary)"
                      className="input-field py-1.5 px-3 text-xs w-48"
                    />
                    <Button type="submit" size="sm" className="whitespace-nowrap shrink-0">
                      <Plus className="h-3.5 w-3.5" />
                      Add City
                    </Button>
                  </form>
                </div>
                <div className="grid grid-cols-2 sm:grid-cols-5 gap-4">
                  {cities.filter((c) => c !== 'All').map((city) => {
                    const count = leads.filter((l) => (l.city || 'Toronto') === city).length;
                    return (
                      <button
                        key={city}
                        type="button"
                        onClick={() => {
                          setSelectedCity(city);
                          setTab('leads');
                        }}
                        className="p-4 bg-[#F5F6F8] border border-[#E5E7EB] rounded-lg text-left hover:border-[#FFC400] cursor-pointer"
                      >
                        <div className="text-xs font-bold text-[#666666]">{city}</div>
                        <div className="mt-1 text-2xl font-black text-[#111111]">{count}</div>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Analytics Graphs */}
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                {/* Lead Pipeline Status Chart */}
                <div className="bg-white border border-[#E5E7EB] rounded-xl p-6">
                  <h2 className="text-base font-extrabold text-[#111111] mb-4 flex items-center gap-2">
                    <BarChart3 className="h-4 w-4 text-[#FFC400]" />
                    Lead Status Pipeline
                  </h2>
                  <div className="space-y-3">
                    {LEAD_STATUSES.map((status) => {
                      const count = leads.filter((l) => l.status === status).length;
                      const pct = leads.length > 0 ? Math.round((count / leads.length) * 100) : 0;
                      return (
                        <div key={status} className="space-y-1">
                          <div className="flex justify-between text-xs font-bold">
                            <span className="text-[#111111]">{status}</span>
                            <span className="text-[#666666]">{count} ({pct}%)</span>
                          </div>
                          <div className="h-2.5 w-full bg-[#F5F6F8] rounded-full overflow-hidden">
                            <div
                              className="h-full bg-[#FFC400] rounded-full transition-all duration-300"
                              style={{ width: `${pct}%` }}
                            />
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>

                {/* Inventory by Season Chart */}
                <div className="bg-white border border-[#E5E7EB] rounded-xl p-6">
                  <h2 className="text-base font-extrabold text-[#111111] mb-4 flex items-center gap-2">
                    <Package className="h-4 w-4 text-[#FFC400]" />
                    Tyre Inventory by Category
                  </h2>
                  <div className="space-y-3">
                    {[
                      { label: 'Winter Tyres', key: 'winter' },
                      { label: 'All-Weather Tyres', key: 'all-weather' },
                      { label: 'All-Season Tyres', key: 'all-season' },
                      { label: 'Truck & SUV Tyres', key: 'truck-suv' },
                    ].map((cat) => {
                      const count = products.filter((p) => p.season === cat.key).length;
                      const pct = products.length > 0 ? Math.round((count / products.length) * 100) : 0;
                      return (
                        <div key={cat.key} className="space-y-1">
                          <div className="flex justify-between text-xs font-bold">
                            <span className="text-[#111111]">{cat.label}</span>
                            <span className="text-[#666666]">{count} tyres ({pct}%)</span>
                          </div>
                          <div className="h-2.5 w-full bg-[#F5F6F8] rounded-full overflow-hidden">
                            <div
                              className="h-full bg-[#111111] rounded-full transition-all duration-300"
                              style={{ width: `${pct}%` }}
                            />
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              </div>
            </>
          )}

          {tab === 'leads' && (
            <div className="space-y-4">
              <div className="flex flex-wrap items-center gap-2">
                {cities.map((c) => (
                  <button
                    key={c}
                    type="button"
                    onClick={() => setSelectedCity(c)}
                    className={`px-3 py-1.5 rounded-full text-xs font-bold cursor-pointer ${
                      selectedCity === c
                        ? 'bg-[#111111] text-[#FFC400]'
                        : 'bg-white text-[#666666] border border-[#E5E7EB]'
                    }`}
                  >
                    {c === 'All' ? 'All Cities' : c}
                  </button>
                ))}
              </div>
              <div className="bg-white border border-[#E5E7EB] rounded-xl overflow-x-auto">
                <table className="w-full text-left text-sm">
                  <thead className="bg-[#111111] text-white text-xs uppercase">
                    <tr>
                      <th className="px-4 py-3">Lead ID</th>
                      <th className="px-4 py-3">Customer</th>
                      <th className="px-4 py-3">City / Province</th>
                      <th className="px-4 py-3">Interest</th>
                      <th className="px-4 py-3">Status</th>
                      <th className="px-4 py-3">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#E5E7EB]">
                    {filteredLeads.length === 0 ? (
                      <tr>
                        <td colSpan={7} className="px-4 py-8 text-center text-[#666666]">
                          No leads found for this selection.
                        </td>
                      </tr>
                    ) : (
                      filteredLeads.map((lead) => (
                        <tr key={lead._id} className="hover:bg-[#F5F6F8]">
                          <td className="px-4 py-3 font-mono text-xs font-bold">{lead.leadId}</td>
                          <td className="px-4 py-3">
                            <div className="font-bold text-[#111111]">{lead.fullName}</div>
                            <div className="text-xs text-[#666666]">
                              {lead.email} &middot; {lead.phone}
                            </div>
                          </td>
                          <td className="px-4 py-3 text-xs">
                            <div className="font-bold text-[#111111]">{lead.city || 'Toronto'}</div>
                            <div className="text-[#666666]">
                              {lead.province} ({lead.postalCode})
                            </div>
                          </td>
                          <td className="px-4 py-3 text-xs">
                            {lead.interestedIn || lead.tireSize || lead.source}
                          </td>
                          <td className="px-4 py-3">
                            <select
                              value={lead.status}
                              onChange={(e) =>
                                handleStatusChange(lead._id, e.target.value as LeadStatus)
                              }
                              className="input-field py-1 px-2 text-xs w-auto"
                            >
                              {LEAD_STATUSES.map((st) => (
                                <option key={st} value={st}>
                                  {st}
                                </option>
                              ))}
                            </select>
                          </td>
                          <td className="px-4 py-3">
                            <div className="flex items-center gap-1">
                              <button
                                type="button"
                                onClick={() => setSelectedLead(lead)}
                                className="p-1.5 text-[#111111] hover:bg-[#FFC400]/20 rounded cursor-pointer"
                                aria-label="View lead details"
                              >
                                <Eye className="h-4 w-4" />
                              </button>
                              <button
                                type="button"
                                onClick={() => {
                                  const list = loadSubAdmins();
                                  setForwardAdminEmail(list[0]?.email || '');
                                  setForwardLead(lead);
                                }}
                                className="px-2 py-1 text-[11px] font-bold bg-[#111111] text-[#FFC400] hover:bg-[#262626] rounded cursor-pointer whitespace-nowrap"
                                aria-label="Send lead to admin"
                              >
                                Send
                              </button>
                              <button
                                type="button"
                                onClick={() => handleDeleteLead(lead._id)}
                                className="p-1.5 text-red-600 hover:bg-red-50 rounded cursor-pointer"
                                aria-label="Delete lead"
                              >
                                <Trash2 className="h-4 w-4" />
                              </button>
                            </div>
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {tab === 'products' && (
            <div className="space-y-4">
              <div className="flex justify-end gap-2">
                <Button variant="outline" size="sm" onClick={() => setShowAddCategory(true)}>
                  <Plus className="h-4 w-4" />
                  Add Category
                </Button>
                <Button
                  size="sm"
                  onClick={() => {
                    setEditingProductId(null);
                    setNewProduct({
                      name: '',
                      sku: '',
                      brand: brands[0]?._id || '',
                      category: categories[0]?._id || '',
                      subcategory: '',
                      vehicleType: 'passenger-suv',
                      applications: [],
                      positions: [],
                      badges: '',
                      season: 'winter',
                      width: '225',
                      aspectRatio: '65',
                      rimDiameter: '17',
                      priceCAD: '199.99',
                      stock: '20',
                      image: '/images/categories/winter-tyres.jpg',
                      images: [],
                      description: '',
                      intendedUse: '',
                      featuresText: '',
                      treadDepth: '',
                      loadIndex: '',
                      speedRating: '',
                      sizeVariants: [],
                      isFeatured: true,
                    });
                    setShowAddProduct(true);
                  }}
                >
                  <Plus className="h-4 w-4" />
                  Add Product
                </Button>
              </div>
              <div className="bg-white border border-[#E5E7EB] rounded-xl overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="bg-[#111111] text-white text-xs uppercase">
                  <tr>
                    <th className="px-4 py-3">SKU</th>
                    <th className="px-4 py-3">Product</th>
                    <th className="px-4 py-3">Size</th>
                    <th className="px-4 py-3">Price (CAD)</th>
                    <th className="px-4 py-3">Stock</th>
                    <th className="px-4 py-3">Featured</th>
                    <th className="px-4 py-3 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#E5E7EB]">
                  {products.length === 0 ? (
                    <tr>
                      <td colSpan={7} className="px-4 py-8 text-center text-[#666666]">
                        No products added yet.
                      </td>
                    </tr>
                  ) : (
                    products.map((product) => (
                      <tr key={product._id} className="hover:bg-[#F5F6F8]">
                        <td className="px-4 py-3 font-mono text-xs">{product.sku}</td>
                        <td className="px-4 py-3 font-bold text-[#111111]">{product.name}</td>
                        <td className="px-4 py-3 font-mono text-xs">{product.size.formatted}</td>
                        <td className="px-4 py-3 font-bold">${product.priceCAD.toFixed(2)}</td>
                        <td className="px-4 py-3">{product.stock}</td>
                        <td className="px-4 py-3">
                          <label className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#111111] cursor-pointer">
                            <input
                              type="checkbox"
                              checked={featuredProdIds.includes(product._id)}
                              onChange={(e) => {
                                if (e.target.checked && featuredProdIds.length >= 7) {
                                  toast.error('Maximum 7 products can be ticked for the Bento Grid!');
                                  return;
                                }
                                const next = e.target.checked
                                  ? [...featuredProdIds, product._id]
                                  : featuredProdIds.filter((id) => id !== product._id);
                                setFeaturedProdIds(next);
                                saveFeaturedProducts(next);
                                toast.success(
                                  e.target.checked
                                    ? `"${product.name}" added to Featured (${next.length}/7)!`
                                    : `"${product.name}" removed from Featured (${next.length}/7)`
                                );
                              }}
                              className="h-4 w-4 accent-[#111111] rounded"
                            />
                          </label>
                        </td>
                        <td className="px-4 py-3">
                          <div className="flex items-center justify-end gap-2">
                            <button
                              type="button"
                              onClick={() => handleEditProduct(product)}
                              className="text-xs font-bold text-[#111111] hover:underline cursor-pointer"
                            >
                              Edit
                            </button>
                            <button
                              type="button"
                              onClick={() => handleDeleteProduct(product._id)}
                              className="p-1.5 text-red-600 hover:bg-red-50 rounded cursor-pointer"
                              aria-label="Delete product"
                            >
                              <Trash2 className="h-4 w-4" />
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
              </div>
            </div>
          )}
          {tab === 'categories' && (
            <div className="bg-white border border-[#E5E7EB] rounded-xl p-6 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h2 className="text-base font-extrabold text-[#111111]">Tyre Categories</h2>
                <Button
                  size="sm"
                  onClick={() => {
                    setNewCategory({
                      name: '',
                      description: '',
                      image: '/images/hero-bg.jpg',
                      parentCategory: '',
                      showInFrontend: true,
                    });
                    setShowAddCategory(true);
                  }}
                >
                  <Plus className="h-4 w-4" />
                  Add Category
                </Button>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                {categories
                  .filter((cat) => {
                    const pid = typeof cat.parentCategory === 'string' ? cat.parentCategory : cat.parentCategory?._id;
                    return !pid;
                  })
                  .map((cat) => {
                    const subs = categories.filter((c) => {
                      const pid = typeof c.parentCategory === 'string' ? c.parentCategory : c.parentCategory?._id;
                      return pid === cat._id;
                    });
                    return (
                      <div key={cat._id} className="p-4 bg-[#F5F6F8] border border-[#E5E7EB] rounded-lg space-y-2">
                        <div className="flex items-start justify-between gap-2">
                          <div>
                            <div className="font-extrabold text-[#111111]">{cat.name}</div>
                            {cat.description && (
                              <div className="text-xs text-[#666666] mt-0.5">{cat.description}</div>
                            )}
                          </div>
                          <button
                            type="button"
                            onClick={async () => {
                              if (!token) return;
                              if (!window.confirm(`Delete category "${cat.name}"?`)) return;
                              try {
                                await apiRequest(API_ENDPOINTS.CATEGORY_BY_ID(cat._id), {
                                  method: 'DELETE',
                                  headers: { Authorization: `Bearer ${token}` },
                                });
                                setCategories((prev) => prev.filter((item) => item._id !== cat._id));
                                toast.success('Category deleted!');
                              } catch (err) {
                                toast.error(err instanceof Error ? err.message : 'Failed to delete category');
                              }
                            }}
                            className="p-1 text-red-600 hover:bg-red-50 rounded cursor-pointer shrink-0"
                            aria-label={`Delete ${cat.name}`}
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        </div>
                        {subs.length > 0 && (
                          <div className="pt-2 border-t border-[#E5E7EB] flex flex-wrap gap-1.5">
                            {subs.map((sub) => (
                              <span
                                key={sub._id}
                                className="px-2 py-0.5 rounded-full bg-white border border-[#D1D5DB] text-[11px] font-semibold text-[#374151]"
                              >
                                ↳ {sub.name}
                              </span>
                            ))}
                          </div>
                        )}
                        <label className="pt-2 border-t border-[#E5E7EB] inline-flex items-center gap-2 text-xs font-semibold text-[#111111] cursor-pointer">
                          <input
                            type="checkbox"
                            checked={featuredCatIds.includes(cat._id)}
                            onChange={(e) => {
                              if (e.target.checked && featuredCatIds.length >= 4) {
                                toast.error('Maximum 4 categories can be ticked for Featured Tabs!');
                                return;
                              }
                              const next = e.target.checked
                                ? [...featuredCatIds, cat._id]
                                : featuredCatIds.filter((id) => id !== cat._id);
                              setFeaturedCatIds(next);
                              saveFeaturedCategories(next);
                              toast.success(
                                e.target.checked
                                  ? `"${cat.name}" added to Featured Tabs (${next.length}/4)!`
                                  : `"${cat.name}" removed from Featured Tabs (${next.length}/4)`
                              );
                            }}
                            className="h-3.5 w-3.5 accent-[#111111] rounded"
                          />
                          <span>Show in Featured Tabs</span>
                        </label>
                      </div>
                    );
                  })}
              </div>
            </div>
          )}

          {tab === 'subcategories' && (
            <div className="space-y-4">
              <div className="flex items-center justify-between bg-white border border-[#E5E7EB] rounded-xl p-4">
                <h2 className="text-base font-extrabold text-[#111111]">Subcategories</h2>
                <Button
                  size="sm"
                  onClick={() => {
                    const firstParent = categories.find((c) => {
                      const pid = typeof c.parentCategory === 'string' ? c.parentCategory : c.parentCategory?._id;
                      return !pid;
                    });
                    setNewCategory({
                      name: '',
                      description: '',
                      image: '/images/hero-bg.jpg',
                      parentCategory: firstParent?._id || '',
                      showInFrontend: true,
                    });
                    setShowAddCategory(true);
                  }}
                >
                  <Plus className="h-4 w-4" />
                  Add Subcategory
                </Button>
              </div>

              <div className="bg-white border border-[#E5E7EB] rounded-xl overflow-x-auto">
                <table className="w-full text-left text-sm">
                  <thead className="bg-[#111111] text-white text-xs uppercase">
                    <tr>
                      <th className="px-4 py-3">Subcategory</th>
                      <th className="px-4 py-3">Parent Category</th>
                      <th className="px-4 py-3">Slug</th>
                      <th className="px-4 py-3 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#E5E7EB]">
                    {categories.filter((c) => Boolean(c.parentCategory)).length === 0 ? (
                      <tr>
                        <td colSpan={4} className="px-4 py-8 text-center text-[#666666]">
                          No subcategories added yet. Select a category above to create one.
                        </td>
                      </tr>
                    ) : (
                      categories
                        .filter((c) => Boolean(c.parentCategory))
                        .map((sub) => {
                          const pid = typeof sub.parentCategory === 'string' ? sub.parentCategory : sub.parentCategory?._id;
                          const parent = categories.find((c) => c._id === pid);
                          return (
                            <tr key={sub._id} className="hover:bg-[#F5F6F8]">
                              <td className="px-4 py-3 font-bold text-[#111111]">{sub.name}</td>
                              <td className="px-4 py-3 text-xs font-semibold text-[#374151]">
                                {parent?.name || '—'}
                              </td>
                              <td className="px-4 py-3 font-mono text-xs text-[#666666]">/{sub.slug}</td>
                              <td className="px-4 py-3 text-right">
                                <button
                                  type="button"
                                  onClick={async () => {
                                    if (!token) return;
                                    if (!window.confirm(`Delete subcategory "${sub.name}"?`)) return;
                                    try {
                                      await apiRequest(API_ENDPOINTS.CATEGORY_BY_ID(sub._id), {
                                        method: 'DELETE',
                                        headers: { Authorization: `Bearer ${token}` },
                                      });
                                      setCategories((prev) => prev.filter((item) => item._id !== sub._id));
                                      toast.success('Subcategory deleted!');
                                    } catch (err) {
                                      toast.error(err instanceof Error ? err.message : 'Failed to delete subcategory');
                                    }
                                  }}
                                  className="p-1.5 text-red-600 hover:bg-red-50 rounded cursor-pointer"
                                  aria-label={`Delete ${sub.name}`}
                                >
                                  <Trash2 className="h-4 w-4" />
                                </button>
                              </td>
                            </tr>
                          );
                        })
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {tab === 'applications' && (
            <div className="bg-white border border-[#E5E7EB] rounded-xl p-6 space-y-4 max-w-2xl">
              <h2 className="text-base font-extrabold text-[#111111]">Applications</h2>
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  const val = customApplication.trim();
                  if (!val) return;
                  if (applicationList.includes(val)) {
                    toast.error('Application already exists');
                    return;
                  }
                  const next = [...applicationList, val];
                  setApplicationList(next);
                  saveApplications(next);
                  setCustomApplication('');
                  toast.success(`Application "${val}" added!`);
                }}
                className="flex gap-2"
              >
                <input
                  type="text"
                  required
                  placeholder="Enter application name (e.g. Mining)"
                  value={customApplication}
                  onChange={(e) => setCustomApplication(e.target.value)}
                  className="input-field flex-1"
                />
                <Button type="submit" size="sm">
                  <Plus className="h-4 w-4" />
                  Add
                </Button>
              </form>
              <div className="divide-y divide-[#E5E7EB] border border-[#E5E7EB] rounded-lg">
                {applicationList.map((app) => (
                  <div key={app} className="flex items-center justify-between px-4 py-2.5 text-sm font-semibold text-[#111111]">
                    <span>{app}</span>
                    <button
                      type="button"
                      onClick={() => {
                        const next = applicationList.filter((x) => x !== app);
                        setApplicationList(next);
                        saveApplications(next);
                        toast.success(`Removed "${app}"`);
                      }}
                      className="p-1 text-red-600 hover:bg-red-50 rounded cursor-pointer"
                      aria-label={`Delete ${app}`}
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}

          {tab === 'positions' && (
            <div className="bg-white border border-[#E5E7EB] rounded-xl p-6 space-y-4 max-w-2xl">
              <h2 className="text-base font-extrabold text-[#111111]">Positions</h2>
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  const val = customPosition.trim();
                  if (!val) return;
                  if (positionList.includes(val)) {
                    toast.error('Position already exists');
                    return;
                  }
                  const next = [...positionList, val];
                  setPositionList(next);
                  savePositions(next);
                  setCustomPosition('');
                  toast.success(`Position "${val}" added!`);
                }}
                className="flex gap-2"
              >
                <input
                  type="text"
                  required
                  placeholder="Enter position name (e.g. All-Position)"
                  value={customPosition}
                  onChange={(e) => setCustomPosition(e.target.value)}
                  className="input-field flex-1"
                />
                <Button type="submit" size="sm">
                  <Plus className="h-4 w-4" />
                  Add
                </Button>
              </form>
              <div className="divide-y divide-[#E5E7EB] border border-[#E5E7EB] rounded-lg">
                {positionList.map((pos) => (
                  <div key={pos} className="flex items-center justify-between px-4 py-2.5 text-sm font-semibold text-[#111111]">
                    <span>{pos}</span>
                    <button
                      type="button"
                      onClick={() => {
                        const next = positionList.filter((x) => x !== pos);
                        setPositionList(next);
                        savePositions(next);
                        toast.success(`Removed "${pos}"`);
                      }}
                      className="p-1 text-red-600 hover:bg-red-50 rounded cursor-pointer"
                      aria-label={`Delete ${pos}`}
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}

          {tab === 'seasons' && (
            <div className="bg-white border border-[#E5E7EB] rounded-xl p-6 space-y-4 max-w-2xl">
              <h2 className="text-base font-extrabold text-[#111111]">Seasons</h2>
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  const slug = newSeasonName
                    .trim()
                    .toLowerCase()
                    .replace(/[^a-z0-9]+/g, '-')
                    .replace(/(^-|-$)/g, '');
                  if (!slug) return;
                  if (seasonList.includes(slug)) {
                    toast.error('Season already exists');
                    return;
                  }
                  const next = [...seasonList, slug];
                  setSeasonList(next);
                  saveSeasons(next);
                  setNewSeasonName('');
                  toast.success(`Season "${slug}" added!`);
                }}
                className="flex gap-2"
              >
                <input
                  type="text"
                  required
                  placeholder="Enter season name (e.g. Summer)"
                  value={newSeasonName}
                  onChange={(e) => setNewSeasonName(e.target.value)}
                  className="input-field flex-1"
                />
                <Button type="submit" size="sm">
                  <Plus className="h-4 w-4" />
                  Add
                </Button>
              </form>
              <div className="divide-y divide-[#E5E7EB] border border-[#E5E7EB] rounded-lg">
                {seasonList.map((s) => (
                  <div key={s} className="flex items-center justify-between px-4 py-2.5 text-sm font-semibold text-[#111111] capitalize">
                    <span>{s.replace(/-/g, ' ')}</span>
                    <button
                      type="button"
                      onClick={() => {
                        const next = seasonList.filter((x) => x !== s);
                        setSeasonList(next);
                        saveSeasons(next);
                        toast.success(`Removed "${s}"`);
                      }}
                      className="p-1 text-red-600 hover:bg-red-50 rounded cursor-pointer"
                      aria-label={`Delete ${s}`}
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}

          {tab === 'cities' && <CitiesManager token={token || ''} />}

          {tab === 'blogs' && (
            <div className="space-y-4">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-white border border-[#E5E7EB] rounded-xl p-4">
                <div className="flex items-center gap-3">
                  <span className="text-sm font-extrabold text-[#111111]">
                    Total Blogs: {blogs.length}
                  </span>
                </div>
                <div className="flex items-center gap-2">
                  <input
                    type="text"
                    value={blogSearch}
                    onChange={(e) => setBlogSearch(e.target.value)}
                    placeholder="Search blogs..."
                    className="input-field py-1.5 px-3 text-xs w-48"
                  />
                  <Button
                    size="sm"
                    onClick={() => {
                      setEditingBlogId(null);
                      setBlogForm({
                        title: '',
                        slug: '',
                        category: 'Tyre Guide',
                        image: '/images/categories/winter-tyres.jpg',
                        excerpt: '',
                        content: '<h2>Heading</h2><p>Write your article content here...</p>',
                        readTime: '4 min read',
                        publishedAt: new Date().toISOString().slice(0, 10),
                        metaTitle: '',
                        metaDescription: '',
                        faqs: [{ question: '', answer: '' }],
                      });
                      setShowBlogModal(true);
                    }}
                  >
                    <Plus className="h-4 w-4" />
                    Add Blog
                  </Button>
                </div>
              </div>

              <div className="bg-white border border-[#E5E7EB] rounded-xl overflow-x-auto">
                <table className="w-full text-left text-sm">
                  <thead className="bg-[#111111] text-white text-xs uppercase">
                    <tr>
                      <th className="px-4 py-3">Title</th>
                      <th className="px-4 py-3">Category</th>
                      <th className="px-4 py-3">Slug</th>
                      <th className="px-4 py-3">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#E5E7EB]">
                    {blogs
                      .filter((b) => !blogSearch.trim() || b.title.toLowerCase().includes(blogSearch.toLowerCase()))
                      .map((b) => (
                        <tr key={b._id} className="hover:bg-[#F5F6F8]">
                          <td className="px-4 py-3 font-bold text-[#111111]">{b.title}</td>
                          <td className="px-4 py-3 text-xs">{b.category || 'Tyre Guide'}</td>
                          <td className="px-4 py-3 font-mono text-xs text-[#666666]">/blog/{b.slug}</td>
                          <td className="px-4 py-3 flex items-center gap-2">
                            <button
                              type="button"
                              onClick={() => {
                                setEditingBlogId(b._id);
                                setBlogForm({
                                  title: b.title || '',
                                  slug: b.slug || '',
                                  category: b.category || 'Tyre Guide',
                                  image: b.image || '/images/hero-bg.jpg',
                                  excerpt: b.excerpt || '',
                                  content: b.content || '',
                                  readTime: b.readTime || '4 min read',
                                  publishedAt: (b.publishedAt || b.createdAt || new Date().toISOString()).slice(0, 10),
                                  metaTitle: b.seo?.metaTitle || '',
                                  metaDescription: b.seo?.metaDescription || '',
                                  faqs: b.faqs?.length ? b.faqs : [{ question: '', answer: '' }],
                                });
                                setShowBlogModal(true);
                              }}
                              className="text-xs font-bold text-[#111111] hover:underline cursor-pointer"
                            >
                              Edit
                            </button>
                            <button
                              type="button"
                              onClick={async () => {
                                if (!token) return;
                                await apiRequest(`${API_ENDPOINTS.BLOGS}/${b._id}`, {
                                  method: 'DELETE',
                                  headers: { Authorization: `Bearer ${token}` },
                                });
                                toast.success('Blog deleted');
                                loadDashboard(token);
                              }}
                              className="p-1 text-red-600 hover:bg-red-50 rounded cursor-pointer"
                              aria-label="Delete blog"
                            >
                              <Trash2 className="h-4 w-4" />
                            </button>
                          </td>
                        </tr>
                      ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {tab === 'announcement' && (
            <div className="bg-white border border-[#E5E7EB] rounded-xl p-6 space-y-5 max-w-2xl">
              <div className="flex items-center justify-between">
                <h2 className="text-base font-extrabold text-[#111111]">Top Offer Announcement Bar</h2>
                <span
                  className={`px-3 py-1 rounded-full text-xs font-extrabold ${
                    offerEnabled ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'
                  }`}
                >
                  {offerEnabled ? 'Active' : 'Deactive'}
                </span>
              </div>
              <form
                onSubmit={async (e) => {
                  e.preventDefault();
                  localStorage.setItem('toortire_offer_text', offerText);
                  localStorage.setItem('toortire_offer_enabled', String(offerEnabled));
                  try {
                    await apiRequest(API_ENDPOINTS.HOME_CONFIG, {
                      method: 'PUT',
                      headers: { Authorization: `Bearer ${token || ''}` },
                      body: JSON.stringify({ offerText, offerEnabled, shippingText, supportText }),
                    });
                    toast.success(`Offer bar ${offerEnabled ? 'activated' : 'deactivated'}!`);
                  } catch (err) {
                    toast.error(err instanceof Error ? err.message : 'Failed to save offer bar');
                  }
                }}
                className="space-y-4"
              >
                <div>
                  <label className="block text-xs font-bold uppercase text-[#111111] mb-1.5">
                    Left Shipping Text (Static)
                  </label>
                  <input
                    type="text"
                    value={shippingText}
                    onChange={(e) => setShippingText(e.target.value)}
                    placeholder="e.g. Canada-Wide Shipping Available"
                    className="input-field"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold uppercase text-[#111111] mb-1.5">
                    Offer Banner Text (Marquee)
                  </label>
                  <input
                    type="text"
                    value={offerText}
                    onChange={(e) => setOfferText(e.target.value)}
                    placeholder="e.g. Winter Offer: Free Shipping on 4+ Tyres!"
                    className="input-field"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold uppercase text-[#111111] mb-1.5">
                    Right Support Text
                  </label>
                  <input
                    type="text"
                    value={supportText}
                    onChange={(e) => setSupportText(e.target.value)}
                    placeholder="e.g. Customer Support: Mon–Sat"
                    className="input-field"
                  />
                </div>
                <div className="flex items-center gap-3">
                  <button
                    type="button"
                    onClick={() => setOfferEnabled(true)}
                    className={`px-4 py-2 rounded-md text-xs font-bold cursor-pointer ${
                      offerEnabled ? 'bg-green-600 text-white' : 'bg-[#F5F6F8] text-[#666666] border border-[#E5E7EB]'
                    }`}
                  >
                    Active (Show)
                  </button>
                  <button
                    type="button"
                    onClick={() => setOfferEnabled(false)}
                    className={`px-4 py-2 rounded-md text-xs font-bold cursor-pointer ${
                      !offerEnabled ? 'bg-red-600 text-white' : 'bg-[#F5F6F8] text-[#666666] border border-[#E5E7EB]'
                    }`}
                  >
                    Deactive (Hide)
                  </button>
                </div>
                <Button type="submit" size="md">Save Offer Bar</Button>
              </form>
            </div>
          )}

          {tab === 'home' && <HomeCmsEditor token={token || ''} />}
          {tab === 'about' && <AboutCmsEditor token={token || ''} />}

          {tab === 'admins' && <AdminsManager token={token || ''} />}

          {tab === 'brands' && (
            <div className="bg-white border border-[#E5E7EB] rounded-xl p-6 space-y-4">
              <div className="flex items-center justify-between">
                <h2 className="text-base font-extrabold text-[#111111]">Active Partner Brands</h2>
                <Button size="sm" onClick={() => setShowAddPartner(true)}>
                  <Plus className="h-4 w-4" />
                  Add Partner
                </Button>
              </div>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                {brands.map((b) => (
                  <div
                    key={b._id}
                    className="p-4 bg-[#111111] text-white border border-[#E5E7EB] hover:border-[#FFC400] rounded-xl flex flex-col gap-3 transition-all"
                  >
                    <div className="flex items-center gap-3.5">
                      <div className="h-12 w-12 rounded-lg bg-white/10 flex items-center justify-center p-2 shrink-0">
                        <img
                          src={b.logo || `/logos/brands/${b.slug}.svg`}
                          alt={`${b.name} logo`}
                          onError={(e) => {
                            e.currentTarget.style.display = 'none';
                          }}
                          className="h-full w-full object-contain"
                        />
                      </div>
                      <div className="min-w-0">
                        <div className="font-extrabold text-white truncate">{b.name}</div>
                        {b.country && <div className="text-xs text-[#FFC400]">{b.country}</div>}
                      </div>
                    </div>
                    <div className="flex items-center justify-end gap-2 pt-2 border-t border-white/10">
                      <button
                        type="button"
                        onClick={async () => {
                          if (!token) return;
                          const nextName = window.prompt('Edit partner brand name:', b.name);
                          if (!nextName || !nextName.trim()) return;
                          const nextCountry = window.prompt('Country (optional):', b.country || '') ?? b.country ?? '';
                          const nextLogo = window.prompt('Logo URL (optional):', b.logo || '') ?? b.logo ?? '';
                          try {
                            await apiRequest(API_ENDPOINTS.BRAND_BY_ID(b._id), {
                              method: 'PUT',
                              headers: { Authorization: `Bearer ${token}` },
                              body: JSON.stringify({
                                name: nextName.trim(),
                                country: nextCountry.trim(),
                                logo: nextLogo.trim(),
                              }),
                            });
                            toast.success('Partner brand updated!');
                            loadDashboard(token);
                          } catch (err) {
                            toast.error(err instanceof Error ? err.message : 'Failed to update partner');
                          }
                        }}
                        className="text-xs font-bold text-[#FFC400] hover:underline cursor-pointer"
                      >
                        Edit
                      </button>
                      <button
                        type="button"
                        onClick={async () => {
                          if (!token) return;
                          if (!window.confirm(`Delete partner brand "${b.name}"?`)) return;
                          try {
                            await apiRequest(API_ENDPOINTS.BRAND_BY_ID(b._id), {
                              method: 'DELETE',
                              headers: { Authorization: `Bearer ${token}` },
                            });
                            setBrands((prev) => prev.filter((item) => item._id !== b._id));
                            toast.success('Partner brand deleted!');
                          } catch (err) {
                            toast.error(err instanceof Error ? err.message : 'Failed to delete partner');
                          }
                        }}
                        className="p-1 text-red-400 hover:bg-red-500/20 rounded cursor-pointer"
                        aria-label={`Delete ${b.name}`}
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Add / Edit Product Modal */}
      {showAddProduct && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div
            className="fixed inset-0 bg-black/60"
            onClick={() => {
              setEditingProductId(null);
              setShowAddProduct(false);
            }}
          />
          <div className="relative z-10 w-full max-w-lg bg-white rounded-xl shadow-2xl border border-[#E5E7EB] p-6 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-lg font-extrabold text-[#111111]">
                {editingProductId ? 'Edit Tyre Product' : 'Add New Tyre Product'}
              </h2>
              <button
                type="button"
                onClick={() => {
                  setEditingProductId(null);
                  setShowAddProduct(false);
                }}
                className="p-1 cursor-pointer"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <form onSubmit={handleCreateProduct} className="space-y-3">
              <input
                type="text"
                required
                placeholder="Tyre Name (e.g. Michelin X-Ice Snow)"
                value={newProduct.name}
                onChange={(e) => setNewProduct({ ...newProduct, name: e.target.value })}
                className="input-field"
              />
              <div className="grid grid-cols-2 gap-3">
                <input
                  type="text"
                  required
                  placeholder="SKU (e.g. TT-WIN-101)"
                  value={newProduct.sku}
                  onChange={(e) => setNewProduct({ ...newProduct, sku: e.target.value })}
                  className="input-field"
                />
                <div>
                  <label className="block text-[11px] font-bold text-[#666666] mb-1">Season</label>
                  <select
                    value={newProduct.season}
                    onChange={(e) => setNewProduct({ ...newProduct, season: e.target.value })}
                    className="input-field capitalize"
                  >
                    {Array.from(new Set([...seasonList, newProduct.season])).filter(Boolean).map((s) => (
                      <option key={s} value={s}>{s.replace(/-/g, ' ')}</option>
                    ))}
                  </select>
                </div>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-[11px] font-bold text-[#666666] mb-1">Brand</label>
                  <select
                    value={newProduct.brand}
                    onChange={(e) => setNewProduct({ ...newProduct, brand: e.target.value })}
                    className="input-field"
                  >
                    {brands.map((b) => (
                      <option key={b._id} value={b._id}>{b.name}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-[11px] font-bold text-[#666666] mb-1">Category</label>
                  <select
                    value={newProduct.category}
                    onChange={(e) => setNewProduct({ ...newProduct, category: e.target.value, subcategory: '' })}
                    className="input-field"
                  >
                    {categories
                      .filter((c) => {
                        const pid = typeof c.parentCategory === 'string' ? c.parentCategory : c.parentCategory?._id;
                        return !pid;
                      })
                      .map((c) => (
                        <option key={c._id} value={c._id}>{c.name}</option>
                      ))}
                  </select>
                </div>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-[11px] font-bold text-[#666666] mb-1">Subcategory</label>
                  <select
                    value={newProduct.subcategory}
                    onChange={(e) => setNewProduct({ ...newProduct, subcategory: e.target.value })}
                    className="input-field"
                    aria-label="Subcategory"
                  >
                    <option value="">No Subcategory (Optional)</option>
                    {categories
                      .filter((c) => {
                        const pid = typeof c.parentCategory === 'string' ? c.parentCategory : c.parentCategory?._id;
                        return pid === newProduct.category;
                      })
                      .map((c) => (
                        <option key={c._id} value={c._id}>{c.name}</option>
                      ))}
                  </select>
                </div>
                <div>
                  <label className="block text-[11px] font-bold text-[#666666] mb-1">Vehicle Type</label>
                  <select
                    value={newProduct.vehicleType}
                    onChange={(e) =>
                      setNewProduct({
                        ...newProduct,
                        vehicleType: e.target.value as 'passenger-suv' | 'truck-bus',
                      })
                    }
                    className="input-field"
                    aria-label="Vehicle Type"
                  >
                    <option value="passenger-suv">Passenger Cars &amp; SUVs</option>
                    <option value="truck-bus">Truck &amp; Bus</option>
                  </select>
                </div>
              </div>
              <div className="p-3 rounded-lg bg-[#F8F9FB] border border-[#E5E7EB] space-y-2.5">
                <p className="text-[11px] font-bold uppercase tracking-wider text-[#666666]">
                  Application &amp; Position (Hankook Finder)
                </p>
                <div className="space-y-2">
                  <div>
                    <label className="block text-[11px] font-bold text-[#111111] mb-1">
                      Application
                    </label>
                    <select
                      value={newProduct.applications[0] || ''}
                      onChange={(e) =>
                        setNewProduct((prev) => ({
                          ...prev,
                          applications: e.target.value ? [e.target.value] : [],
                        }))
                      }
                      className="input-field text-sm"
                      aria-label="Application"
                    >
                      <option value="">Select Application</option>
                      {Array.from(new Set([...applicationList, ...newProduct.applications])).map((app) => (
                        <option key={app} value={app}>{app}</option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="block text-[11px] font-bold text-[#111111] mb-1.5">
                      Positions (Select one or more)
                    </label>
                    <div className="flex flex-wrap gap-3">
                      {Array.from(new Set([...positionList, ...newProduct.positions])).map((pos) => (
                        <label
                          key={pos}
                          className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#111111] cursor-pointer"
                        >
                          <input
                            type="checkbox"
                            checked={newProduct.positions.includes(pos)}
                            onChange={(e) =>
                              setNewProduct((prev) => ({
                                ...prev,
                                positions: e.target.checked
                                  ? [...prev.positions, pos]
                                  : prev.positions.filter((x) => x !== pos),
                              }))
                            }
                            className="h-3.5 w-3.5 accent-[#111111] rounded"
                          />
                          <span>{pos}</span>
                        </label>
                      ))}
                    </div>
                  </div>
                </div>
                <input
                  type="text"
                  placeholder="Badges (comma-separated, e.g. M+S, 3PMSF)"
                  value={newProduct.badges}
                  onChange={(e) => setNewProduct({ ...newProduct, badges: e.target.value })}
                  className="input-field text-xs"
                />
              </div>
              <div className="grid grid-cols-3 gap-2">
                <input
                  type="number"
                  required
                  placeholder="Width (225)"
                  value={newProduct.width}
                  onChange={(e) => setNewProduct({ ...newProduct, width: e.target.value })}
                  className="input-field"
                />
                <input
                  type="number"
                  required
                  placeholder="Ratio (65)"
                  value={newProduct.aspectRatio}
                  onChange={(e) => setNewProduct({ ...newProduct, aspectRatio: e.target.value })}
                  className="input-field"
                />
                <input
                  type="number"
                  required
                  placeholder="Rim (17)"
                  value={newProduct.rimDiameter}
                  onChange={(e) => setNewProduct({ ...newProduct, rimDiameter: e.target.value })}
                  className="input-field"
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <input
                  type="number"
                  step="0.01"
                  required
                  placeholder="Price CAD"
                  value={newProduct.priceCAD}
                  onChange={(e) => setNewProduct({ ...newProduct, priceCAD: e.target.value })}
                  className="input-field"
                />
                <input
                  type="number"
                  required
                  placeholder="Stock"
                  value={newProduct.stock}
                  onChange={(e) => setNewProduct({ ...newProduct, stock: e.target.value })}
                  className="input-field"
                />
              </div>
              <div className="p-3 rounded-lg bg-[#F8F9FB] border border-[#E5E7EB] space-y-2.5">
                <div className="flex items-center justify-between">
                  <p className="text-[11px] font-bold uppercase tracking-wider text-[#666666]">
                    Product Photos ({newProduct.images.length}/3 — 1st is Main)
                  </p>
                </div>

                {newProduct.images.length > 0 && (
                  <div className="space-y-2">
                    {newProduct.images.map((imgUrl, idx) => (
                      <div
                        key={`${imgUrl}-${idx}`}
                        className="flex items-center gap-2.5 bg-white p-2 rounded-lg border border-[#E5E7EB]"
                      >
                        <img
                          src={imgUrl}
                          alt={`Product ${idx + 1}`}
                          className="h-11 w-11 rounded object-cover border border-[#E5E7EB] shrink-0"
                        />
                        <div className="flex-1 min-w-0">
                          <span className="text-[10px] font-extrabold uppercase px-1.5 py-0.5 rounded bg-[#111111] text-[#FFC400]">
                            {idx === 0 ? '1 • Main' : `${idx + 1}`}
                          </span>
                          <p className="text-[11px] text-[#666666] truncate mt-0.5">{imgUrl}</p>
                        </div>
                        <div className="flex items-center gap-1 shrink-0">
                          <button
                            type="button"
                            disabled={idx === 0}
                            onClick={() => {
                              const next = [...newProduct.images];
                              [next[idx - 1], next[idx]] = [next[idx], next[idx - 1]];
                              setNewProduct((prev) => ({ ...prev, images: next, image: next[0] || prev.image }));
                            }}
                            className="px-2 py-1 rounded bg-[#F5F6F8] text-xs font-bold text-[#111111] disabled:opacity-30 cursor-pointer"
                            title="Move up"
                          >
                            ↑
                          </button>
                          <button
                            type="button"
                            disabled={idx === newProduct.images.length - 1}
                            onClick={() => {
                              const next = [...newProduct.images];
                              [next[idx], next[idx + 1]] = [next[idx + 1], next[idx]];
                              setNewProduct((prev) => ({ ...prev, images: next, image: next[0] || prev.image }));
                            }}
                            className="px-2 py-1 rounded bg-[#F5F6F8] text-xs font-bold text-[#111111] disabled:opacity-30 cursor-pointer"
                            title="Move down"
                          >
                            ↓
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              const next = newProduct.images.filter((_, i) => i !== idx);
                              setNewProduct((prev) => ({ ...prev, images: next, image: next[0] || '' }));
                            }}
                            className="p-1 text-red-600 hover:bg-red-50 rounded cursor-pointer"
                            aria-label="Remove photo"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}

                {newProduct.images.length < 3 && (
                  <div className="flex gap-2 items-center">
                    <input
                      type="text"
                      placeholder="Paste image URL or upload (max 3)..."
                      value={newProduct.image}
                      onChange={(e) => setNewProduct({ ...newProduct, image: e.target.value })}
                      className="input-field flex-1 text-xs"
                    />
                    <button
                      type="button"
                      onClick={() => {
                        const url = newProduct.image.trim();
                        if (!url) return;
                        if (newProduct.images.length >= 3) {
                          toast.error('Maximum 3 photos allowed per product');
                          return;
                        }
                        setNewProduct((prev) => ({
                          ...prev,
                          images: [...prev.images, url],
                          image: '',
                        }));
                      }}
                      className="px-3 py-2.5 rounded-md border border-[#E5E7EB] bg-white text-xs font-bold text-[#111111] hover:border-[#111111] cursor-pointer shrink-0"
                    >
                      + Add
                    </button>
                    <label className="inline-flex items-center gap-1.5 px-3.5 py-2.5 rounded-md bg-[#111111] text-[#FFC400] text-xs font-bold hover:bg-[#262626] cursor-pointer shrink-0">
                      <span>Upload</span>
                      <input
                        type="file"
                        accept="image/*"
                        className="hidden"
                        onChange={async (e) => {
                          const file = e.target.files?.[0];
                          if (!file) return;
                          if (newProduct.images.length >= 3) {
                            toast.error('Maximum 3 photos allowed per product');
                            return;
                          }
                          const reader = new FileReader();
                          reader.onload = async () => {
                            try {
                              const res = await apiRequest<{ success: boolean; url: string }>(
                                API_ENDPOINTS.UPLOAD,
                                {
                                  method: 'POST',
                                  headers: { Authorization: `Bearer ${token || ''}` },
                                  body: JSON.stringify({ image: reader.result }),
                                }
                              );
                              if (res.url) {
                                setNewProduct((prev) => ({
                                  ...prev,
                                  images: [...prev.images, res.url].slice(0, 3),
                                  image: '',
                                }));
                                toast.success('Product image uploaded!');
                              }
                            } catch (err) {
                              toast.error(err instanceof Error ? err.message : 'Upload failed');
                            }
                          };
                          reader.readAsDataURL(file);
                        }}
                      />
                    </label>
                  </div>
                )}
              </div>
              <div className="space-y-2">
                <select
                  value={Number(newProduct.stock) > 0 ? 'in-stock' : 'out-of-stock'}
                  onChange={(e) =>
                    setNewProduct({
                      ...newProduct,
                      stock: e.target.value === 'out-of-stock' ? '0' : '20',
                    })
                  }
                  className="input-field text-sm"
                  aria-label="Stock Status"
                >
                  <option value="in-stock">In Stock</option>
                  <option value="out-of-stock">Out of Stock</option>
                </select>
                <div className="p-3 rounded-lg bg-[#F8F9FB] border border-[#E5E7EB]">
                  <p className="text-[11px] font-bold uppercase tracking-wider text-[#666666] mb-2">
                    Available Cities (Tick all that apply)
                  </p>
                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                    {cities.filter((c) => c !== 'All').map((c) => (
                      <label
                        key={c}
                        className="inline-flex items-center gap-2 text-xs font-semibold text-[#111111] cursor-pointer"
                      >
                        <input
                          type="checkbox"
                          defaultChecked
                          className="h-3.5 w-3.5 accent-[#111111] rounded"
                        />
                        <span>{c}</span>
                      </label>
                    ))}
                  </div>
                </div>
              </div>
              <textarea
                rows={2}
                placeholder="Short description..."
                value={newProduct.description}
                onChange={(e) => setNewProduct({ ...newProduct, description: e.target.value })}
                className="input-field"
              />
              <div className="p-3 rounded-lg bg-[#F8F9FB] border border-[#E5E7EB] space-y-2">
                <p className="text-[11px] font-bold uppercase tracking-wider text-[#666666]">
                  Key Features &amp; Specs (Shown on Product Card)
                </p>
                <textarea
                  rows={3}
                  placeholder="Key features (one per line)&#10;e.g. Three-way groove pattern for stable handling&#10;Reinforced shoulders resist uneven wear"
                  value={newProduct.featuresText}
                  onChange={(e) => setNewProduct({ ...newProduct, featuresText: e.target.value })}
                  className="input-field text-xs"
                />
                <input
                  type="text"
                  placeholder="Intended Use (e.g. Ideal for long-haul fleets...)"
                  value={newProduct.intendedUse}
                  onChange={(e) => setNewProduct({ ...newProduct, intendedUse: e.target.value })}
                  className="input-field text-xs"
                />
                <div className="grid grid-cols-3 gap-2">
                  <input
                    type="text"
                    placeholder="Tread (14.6mm)"
                    value={newProduct.treadDepth}
                    onChange={(e) => setNewProduct({ ...newProduct, treadDepth: e.target.value })}
                    className="input-field text-xs"
                  />
                  <input
                    type="text"
                    placeholder="Load Index (149/146)"
                    value={newProduct.loadIndex}
                    onChange={(e) => setNewProduct({ ...newProduct, loadIndex: e.target.value })}
                    className="input-field text-xs"
                  />
                  <input
                    type="text"
                    placeholder="Rating / Max Load"
                    value={newProduct.speedRating}
                    onChange={(e) => setNewProduct({ ...newProduct, speedRating: e.target.value })}
                    className="input-field text-xs"
                  />
                </div>
                <div className="pt-2 border-t border-[#E5E7EB] space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="text-[11px] font-bold uppercase tracking-wider text-[#666666]">
                      Size Variants (Optional)
                    </span>
                    <button
                      type="button"
                      onClick={() =>
                        setNewProduct((prev) => ({
                          ...prev,
                          sizeVariants: [
                            ...prev.sizeVariants,
                            { size: '', plyRating: '16PR', treadDepth: '', loadIndex: '', maxLoad: '' },
                          ],
                        }))
                      }
                      className="text-xs font-bold text-[#111111] underline cursor-pointer"
                    >
                      + Add Size
                    </button>
                  </div>
                  {newProduct.sizeVariants.map((sv, idx) => (
                    <div key={idx} className="grid grid-cols-6 gap-1.5 items-center">
                      <input
                        type="text"
                        placeholder="Size"
                        value={sv.size}
                        onChange={(e) => {
                          const next = [...newProduct.sizeVariants];
                          next[idx] = { ...next[idx], size: e.target.value };
                          setNewProduct((prev) => ({ ...prev, sizeVariants: next }));
                        }}
                        className="input-field text-xs py-1.5 px-2 col-span-2"
                      />
                      <input
                        type="text"
                        placeholder="Ply"
                        value={sv.plyRating}
                        onChange={(e) => {
                          const next = [...newProduct.sizeVariants];
                          next[idx] = { ...next[idx], plyRating: e.target.value };
                          setNewProduct((prev) => ({ ...prev, sizeVariants: next }));
                        }}
                        className="input-field text-xs py-1.5 px-2"
                      />
                      <input
                        type="text"
                        placeholder="Tread"
                        value={sv.treadDepth}
                        onChange={(e) => {
                          const next = [...newProduct.sizeVariants];
                          next[idx] = { ...next[idx], treadDepth: e.target.value };
                          setNewProduct((prev) => ({ ...prev, sizeVariants: next }));
                        }}
                        className="input-field text-xs py-1.5 px-2"
                      />
                      <input
                        type="text"
                        placeholder="Load"
                        value={sv.loadIndex}
                        onChange={(e) => {
                          const next = [...newProduct.sizeVariants];
                          next[idx] = { ...next[idx], loadIndex: e.target.value };
                          setNewProduct((prev) => ({ ...prev, sizeVariants: next }));
                        }}
                        className="input-field text-xs py-1.5 px-2"
                      />
                      <div className="flex items-center gap-1">
                        <input
                          type="text"
                          placeholder="Max"
                          value={sv.maxLoad}
                          onChange={(e) => {
                            const next = [...newProduct.sizeVariants];
                            next[idx] = { ...next[idx], maxLoad: e.target.value };
                            setNewProduct((prev) => ({ ...prev, sizeVariants: next }));
                          }}
                          className="input-field text-xs py-1.5 px-1.5 w-full"
                        />
                        <button
                          type="button"
                          onClick={() =>
                            setNewProduct((prev) => ({
                              ...prev,
                              sizeVariants: prev.sizeVariants.filter((_, i) => i !== idx),
                            }))
                          }
                          className="text-red-600 font-bold text-xs px-1 cursor-pointer"
                          aria-label="Remove size"
                        >
                          ×
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
              <Button type="submit" size="lg" className="w-full">
                {editingProductId ? 'Update Product' : 'Save & Publish Product'}
              </Button>
            </form>
          </div>
        </div>
      )}

      {/* Add Category Modal */}
      {showAddCategory && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="fixed inset-0 bg-black/60" onClick={() => setShowAddCategory(false)} />
          <div className="relative z-10 w-full max-w-md bg-white rounded-xl shadow-2xl border border-[#E5E7EB] p-6">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-lg font-extrabold text-[#111111]">Add New Category</h2>
              <button type="button" onClick={() => setShowAddCategory(false)} className="p-1 cursor-pointer">
                <X className="h-5 w-5" />
              </button>
            </div>
            <form onSubmit={handleCreateCategory} className="space-y-3">
              <input
                type="text"
                required
                placeholder="Category Name (e.g. Performance Tyres)"
                value={newCategory.name}
                onChange={(e) => setNewCategory({ ...newCategory, name: e.target.value })}
                className="input-field"
              />
              <select
                value={newCategory.parentCategory}
                onChange={(e) => setNewCategory({ ...newCategory, parentCategory: e.target.value })}
                className="input-field"
                aria-label="Parent Category"
              >
                <option value="">Main Category (No Parent)</option>
                {categories
                  .filter((c) => !c.parentCategory)
                  .map((c) => (
                    <option key={c._id} value={c._id}>
                      {c.name}
                    </option>
                  ))}
              </select>
              <div className="flex gap-2 items-center">
                <input
                  type="text"
                  placeholder="Image URL or upload..."
                  value={newCategory.image}
                  onChange={(e) => setNewCategory({ ...newCategory, image: e.target.value })}
                  className="input-field flex-1"
                />
                <label className="inline-flex items-center gap-1.5 px-3.5 py-2.5 rounded-md bg-[#111111] text-[#FFC400] text-xs font-bold hover:bg-[#262626] cursor-pointer shrink-0">
                  <span>Upload</span>
                  <input
                    type="file"
                    accept="image/*"
                    className="hidden"
                    onChange={async (e) => {
                      const file = e.target.files?.[0];
                      if (!file) return;
                      const reader = new FileReader();
                      reader.onload = async () => {
                        try {
                          const res = await apiRequest<{ success: boolean; url: string }>(
                            API_ENDPOINTS.UPLOAD,
                            {
                              method: 'POST',
                              headers: { Authorization: `Bearer ${token || ''}` },
                              body: JSON.stringify({ image: reader.result }),
                            }
                          );
                          if (res.url) {
                            setNewCategory((prev) => ({ ...prev, image: res.url }));
                            toast.success('Image uploaded!');
                          }
                        } catch (err) {
                          toast.error(err instanceof Error ? err.message : 'Upload failed');
                        }
                      };
                      reader.readAsDataURL(file);
                    }}
                  />
                </label>
              </div>
              <textarea
                rows={2}
                placeholder="Category description..."
                value={newCategory.description}
                onChange={(e) => setNewCategory({ ...newCategory, description: e.target.value })}
                className="input-field"
              />
              <label className="inline-flex items-center gap-2 text-xs font-semibold text-[#111111] cursor-pointer">
                <input
                  type="checkbox"
                  name="showInFrontend"
                  checked={newCategory.showInFrontend}
                  onChange={(e) => setNewCategory({ ...newCategory, showInFrontend: e.target.checked })}
                  className="h-4 w-4 accent-[#111111] rounded"
                />
                <span>Show in Frontend (Home Page Bento Grid)</span>
              </label>
              <Button type="submit" size="lg" className="w-full">
                Save Category
              </Button>
            </form>
          </div>
        </div>
      )}
      {/* Lead Details Modal */}
      {selectedLead && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="fixed inset-0 bg-black/60" onClick={() => setSelectedLead(null)} />
          <div className="relative z-10 w-full max-w-lg bg-white rounded-xl shadow-2xl border border-[#E5E7EB] p-6 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between mb-4 pb-3 border-b border-[#E5E7EB]">
              <div>
                <h2 className="text-lg font-extrabold text-[#111111]">Lead Details</h2>
                <p className="text-xs font-mono text-[#666666]">{selectedLead.leadId}</p>
              </div>
              <button type="button" onClick={() => setSelectedLead(null)} className="p-1 cursor-pointer">
                <X className="h-5 w-5" />
              </button>
            </div>
            <div className="space-y-3 text-sm">
              <div className="grid grid-cols-2 gap-3">
                <div><span className="text-xs text-[#666666] block">Name</span><strong>{selectedLead.fullName}</strong></div>
                <div><span className="text-xs text-[#666666] block">Status</span><strong>{selectedLead.status}</strong></div>
                <div><span className="text-xs text-[#666666] block">Email</span><strong>{selectedLead.email}</strong></div>
                <div><span className="text-xs text-[#666666] block">Phone</span><strong>{selectedLead.phone}</strong></div>
                <div><span className="text-xs text-[#666666] block">City</span><strong>{selectedLead.city || 'Toronto'}</strong></div>
                <div><span className="text-xs text-[#666666] block">Province &amp; Postal</span><strong>{selectedLead.province} ({selectedLead.postalCode})</strong></div>
              </div>
              {(selectedLead.vehicleYear || selectedLead.vehicleMake || selectedLead.vehicleModel) && (
                <div><span className="text-xs text-[#666666] block">Vehicle</span><strong>{[selectedLead.vehicleYear, selectedLead.vehicleMake, selectedLead.vehicleModel].filter(Boolean).join(' ')}</strong></div>
              )}
              {selectedLead.tireSize && (
                <div><span className="text-xs text-[#666666] block">Tyre Size</span><strong>{selectedLead.tireSize}</strong></div>
              )}
              {selectedLead.interestedIn && (
                <div><span className="text-xs text-[#666666] block">Interested In</span><strong>{selectedLead.interestedIn}</strong></div>
              )}
              {selectedLead.message && (
                <div className="p-3 bg-[#F5F6F8] rounded-lg border border-[#E5E7EB]">
                  <span className="text-xs text-[#666666] block mb-1">Message</span>
                  <p className="text-xs text-[#111111]">{selectedLead.message}</p>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
      {/* Add / Edit Blog Modal */}
      {showBlogModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="fixed inset-0 bg-black/60" onClick={() => setShowBlogModal(false)} />
          <div className="relative z-10 w-full max-w-2xl bg-white rounded-xl shadow-2xl border border-[#E5E7EB] p-6 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between mb-4 pb-3 border-b border-[#E5E7EB]">
              <h2 className="text-lg font-extrabold text-[#111111]">
                {editingBlogId ? 'Edit Blog Article' : 'Add New Blog Article'}
              </h2>
              <button type="button" onClick={() => setShowBlogModal(false)} className="p-1 cursor-pointer">
                <X className="h-5 w-5" />
              </button>
            </div>

            <form
              onSubmit={async (e) => {
                e.preventDefault();
                if (!token) return;
                const payload = {
                  title: blogForm.title,
                  slug:
                    blogForm.slug ||
                    blogForm.title.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, ''),
                  category: blogForm.category,
                  image: blogForm.image,
                  excerpt: blogForm.excerpt,
                  content: blogForm.content,
                  readTime: blogForm.readTime,
                  publishedAt: blogForm.publishedAt,
                  faqs: blogForm.faqs.filter((f) => f.question.trim() && f.answer.trim()),
                  seo: {
                    metaTitle: blogForm.metaTitle,
                    metaDescription: blogForm.metaDescription,
                  },
                };
                try {
                  if (editingBlogId) {
                    await apiRequest(`${API_ENDPOINTS.BLOGS}/${editingBlogId}`, {
                      method: 'PUT',
                      headers: { Authorization: `Bearer ${token}` },
                      body: JSON.stringify(payload),
                    });
                    toast.success('Blog updated!');
                  } else {
                    await apiRequest(API_ENDPOINTS.BLOGS, {
                      method: 'POST',
                      headers: { Authorization: `Bearer ${token}` },
                      body: JSON.stringify(payload),
                    });
                    toast.success('Blog published!');
                  }
                  setShowBlogModal(false);
                  loadDashboard(token);
                } catch (err) {
                  toast.error(err instanceof Error ? err.message : 'Failed to save blog');
                }
              }}
              className="space-y-4"
            >
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-[#111111] mb-1.5">
                    Article Title *
                  </label>
                  <input
                    required
                    placeholder="e.g. Best Winter Tyres for Canadian Highways"
                    value={blogForm.title}
                    onChange={(e) => {
                      const title = e.target.value;
                      setBlogForm((prev) => ({
                        ...prev,
                        title,
                        slug: editingBlogId
                          ? prev.slug
                          : title.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, ''),
                      }));
                    }}
                    className="input-field"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-[#111111] mb-1.5">
                    URL Slug *
                  </label>
                  <input
                    required
                    placeholder="e.g. best-winter-tyres-canada"
                    value={blogForm.slug}
                    onChange={(e) => setBlogForm({ ...blogForm, slug: e.target.value })}
                    className="input-field font-mono text-xs"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-[#111111] mb-1.5">
                    Category
                  </label>
                  <input
                    placeholder="e.g. Winter Driving"
                    value={blogForm.category}
                    onChange={(e) => setBlogForm({ ...blogForm, category: e.target.value })}
                    className="input-field"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-[#111111] mb-1.5">
                    Cover Image URL
                  </label>
                  <input
                    placeholder="/images/categories/winter-tyres.jpg"
                    value={blogForm.image}
                    onChange={(e) => setBlogForm({ ...blogForm, image: e.target.value })}
                    className="input-field"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-[#111111] mb-1.5">
                    Publish Date
                  </label>
                  <input
                    type="date"
                    value={blogForm.publishedAt}
                    onChange={(e) => setBlogForm({ ...blogForm, publishedAt: e.target.value })}
                    className="input-field"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-[#111111] mb-1.5">
                    Read Time
                  </label>
                  <input
                    placeholder="e.g. 4 min read"
                    value={blogForm.readTime}
                    onChange={(e) => setBlogForm({ ...blogForm, readTime: e.target.value })}
                    className="input-field"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-[#111111] mb-1.5">
                  Short Summary / Excerpt *
                </label>
                <input
                  required
                  placeholder="Brief 1-2 sentence summary shown on blog cards..."
                  value={blogForm.excerpt}
                  onChange={(e) => setBlogForm({ ...blogForm, excerpt: e.target.value })}
                  className="input-field"
                />
              </div>

              {/* React Quill WYSIWYG Editor */}
              <div>
                <label className="block text-xs font-bold text-[#111111] mb-1.5">
                  Article Content
                </label>
                <div className="bg-white rounded-lg overflow-hidden border border-[#E5E7EB]">
                  <ReactQuill
                    theme="snow"
                    value={blogForm.content}
                    onChange={(val) => setBlogForm((prev) => ({ ...prev, content: val }))}
                    modules={QUILL_MODULES}
                    className="min-h-[200px]"
                  />
                </div>
              </div>

              {/* FAQ Builder */}
              <div className="p-3 bg-[#F5F6F8] rounded-lg border border-[#E5E7EB] space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-extrabold uppercase text-[#111111]">Blog FAQs</span>
                  <button
                    type="button"
                    onClick={() =>
                      setBlogForm((prev) => ({
                        ...prev,
                        faqs: [...prev.faqs, { question: '', answer: '' }],
                      }))
                    }
                    className="text-xs font-bold text-[#111111] underline cursor-pointer"
                  >
                    + Add FAQ
                  </button>
                </div>
                {blogForm.faqs.map((faq, idx) => (
                  <div key={idx} className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                    <input
                      placeholder="FAQ Question (H3)"
                      value={faq.question}
                      onChange={(e) => {
                        const next = [...blogForm.faqs];
                        next[idx].question = e.target.value;
                        setBlogForm({ ...blogForm, faqs: next });
                      }}
                      className="input-field text-xs"
                    />
                    <input
                      placeholder="FAQ Answer (Paragraph)"
                      value={faq.answer}
                      onChange={(e) => {
                        const next = [...blogForm.faqs];
                        next[idx].answer = e.target.value;
                        setBlogForm({ ...blogForm, faqs: next });
                      }}
                      className="input-field text-xs"
                    />
                  </div>
                ))}
              </div>

              {/* SEO Metadata */}
              <div className="p-3 bg-[#F5F6F8] rounded-lg border border-[#E5E7EB] space-y-2">
                <span className="text-xs font-extrabold uppercase text-[#111111] block">SEO Settings</span>
                <input
                  placeholder="SEO Meta Title"
                  value={blogForm.metaTitle}
                  onChange={(e) => setBlogForm({ ...blogForm, metaTitle: e.target.value })}
                  className="input-field text-xs"
                />
                <textarea
                  rows={2}
                  placeholder="SEO Meta Description"
                  value={blogForm.metaDescription}
                  onChange={(e) => setBlogForm({ ...blogForm, metaDescription: e.target.value })}
                  className="input-field text-xs"
                />
              </div>

              <Button type="submit" size="lg" className="w-full">
                {editingBlogId ? 'Update Blog' : 'Publish Blog'}
              </Button>
            </form>
          </div>
        </div>
      )}
      {/* Add City Modal */}
      {showAddCity && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="fixed inset-0 bg-black/60" onClick={() => setShowAddCity(false)} />
          <div className="relative z-10 w-full max-w-md bg-white rounded-xl shadow-2xl border border-[#E5E7EB] p-6">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-lg font-extrabold text-[#111111]">Add New Service City</h2>
              <button type="button" onClick={() => setShowAddCity(false)} className="p-1 cursor-pointer">
                <X className="h-5 w-5" />
              </button>
            </div>
            <form
              onSubmit={(e) => {
                handleAddCity(e);
                setShowAddCity(false);
              }}
              className="space-y-4"
            >
              <input
                type="text"
                required
                value={newCityName}
                onChange={(e) => setNewCityName(e.target.value)}
                placeholder="City Name (e.g. Calgary, Vancouver)"
                className="input-field"
              />
              <Button type="submit" size="lg" className="w-full">Save City</Button>
            </form>
          </div>
        </div>
      )}

      {/* Forward Lead to Admin Modal */}
      {forwardLead && (
        <div
          className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4"
          onClick={() => setForwardLead(null)}
        >
          <div
            className="bg-white rounded-xl shadow-2xl border border-[#E5E7EB] w-full max-w-md p-6 space-y-4"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between">
              <h2 className="text-base font-extrabold text-[#111111]">Send Lead to Admin</h2>
              <button
                type="button"
                onClick={() => setForwardLead(null)}
                className="p-1 rounded hover:bg-[#F5F6F8] cursor-pointer"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            {/* Full Lead Details Preview */}
            <div className="p-4 rounded-lg bg-[#F8F9FB] border border-[#E5E7EB] space-y-2 text-xs">
              <div className="flex items-center justify-between gap-2">
                <span className="font-mono font-bold text-[#111111]">{forwardLead.leadId}</span>
                <span className="px-2 py-0.5 rounded bg-[#FFC400]/20 text-[#111111] font-bold">
                  {forwardLead.status}
                </span>
              </div>
              <p className="font-bold text-sm text-[#111111]">{forwardLead.fullName}</p>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5 text-[#666666]">
                <p>Email: <span className="font-semibold text-[#111111]">{forwardLead.email}</span></p>
                <p>Phone: <span className="font-semibold text-[#111111]">{forwardLead.phone}</span></p>
                <p>City: <span className="font-semibold text-[#111111]">{forwardLead.city || 'Toronto'}</span></p>
                <p>Province: <span className="font-semibold text-[#111111]">{forwardLead.province || 'Ontario'}</span></p>
                <p>Source: <span className="font-semibold text-[#111111] capitalize">{forwardLead.source}</span></p>
                <p className="sm:col-span-2">
                  Product / Interested In:{' '}
                  <span className="font-bold text-[#111111]">
                    {forwardLead.interestedIn || 'General Enquiry'}
                  </span>
                </p>
                <p>
                  Tyre Size:{' '}
                  <span className="font-semibold text-[#111111]">
                    {forwardLead.tireSize || 'Not specified'}
                  </span>
                </p>
                <p>
                  Postal Code:{' '}
                  <span className="font-semibold text-[#111111]">
                    {forwardLead.postalCode || 'Not specified'}
                  </span>
                </p>
                <p className="sm:col-span-2">
                  Submitted: <span className="font-semibold text-[#111111]">{new Date(forwardLead.createdAt).toLocaleString()}</span>
                </p>
              </div>
              {forwardLead.message && (
                <div className="pt-2 border-t border-[#E5E7EB]">
                  <p className="font-bold text-[#111111] mb-0.5">Customer Message:</p>
                  <p className="text-[#666666] leading-relaxed">{forwardLead.message}</p>
                </div>
              )}
            </div>

            {/* Select Admin Dropdown */}
            <div className="space-y-1.5">
              <label className="block text-[11px] font-bold uppercase text-[#666666]">
                Select Admin
              </label>
              {loadSubAdmins().length === 0 ? (
                <p className="text-xs text-amber-700 bg-amber-50 border border-amber-200 rounded-lg p-3">
                  No admins added yet. Please add an admin in the <strong>Admins</strong> tab first.
                </p>
              ) : (
                <select
                  value={forwardAdminEmail}
                  onChange={(e) => setForwardAdminEmail(e.target.value)}
                  className="input-field text-xs"
                >
                  {loadSubAdmins().map((adm) => (
                    <option key={adm.id} value={adm.email}>
                      {adm.name} ({adm.email})
                    </option>
                  ))}
                </select>
              )}
            </div>

            <button
              type="button"
              disabled={!forwardAdminEmail}
              onClick={() => {
                toast.success(`Lead ${forwardLead.leadId} queued for ${forwardAdminEmail} (SMTP ready)!`);
                setForwardLead(null);
              }}
              className="btn-primary w-full py-2.5 text-sm font-extrabold disabled:opacity-50 cursor-pointer"
            >
              Send Lead
            </button>
          </div>
        </div>
      )}

      {/* Add Partner Modal */}
      {showAddPartner && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="fixed inset-0 bg-black/60" onClick={() => setShowAddPartner(false)} />
          <div className="relative z-10 w-full max-w-md bg-white rounded-xl shadow-2xl border border-[#E5E7EB] p-6">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-lg font-extrabold text-[#111111]">Add Partner Brand</h2>
              <button type="button" onClick={() => setShowAddPartner(false)} className="p-1 cursor-pointer">
                <X className="h-5 w-5" />
              </button>
            </div>
            <form
              onSubmit={async (e) => {
                e.preventDefault();
                if (!token) return;
                const form = e.currentTarget;
                const fd = new FormData(form);
                const name = String(fd.get('name') || '');
                const country = String(fd.get('country') || '');
                const description = String(fd.get('description') || '');
                const logo = String(fd.get('logo') || '').trim();
                const slug = name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');
                try {
                  await apiRequest(API_ENDPOINTS.BRANDS, {
                    method: 'POST',
                    headers: { Authorization: `Bearer ${token}` },
                    body: JSON.stringify({ name, slug, country, description, logo }),
                  });
                  toast.success(`Partner "${name}" added!`);
                  setShowAddPartner(false);
                  loadDashboard(token);
                } catch (err) {
                  toast.error(err instanceof Error ? err.message : 'Failed to add partner');
                }
              }}
              className="space-y-3"
            >
              <input name="name" required placeholder="Brand Name (e.g. Pirelli)" className="input-field" />
              <input name="country" placeholder="Country (e.g. Italy)" className="input-field" />
              <div className="flex gap-2 items-center">
                <input
                  id="partner-logo-input"
                  name="logo"
                  placeholder="Logo URL or upload..."
                  className="input-field flex-1"
                />
                <label className="inline-flex items-center gap-1.5 px-3.5 py-2.5 rounded-md bg-[#111111] text-[#FFC400] text-xs font-bold hover:bg-[#262626] cursor-pointer shrink-0">
                  <span>Upload</span>
                  <input
                    type="file"
                    accept="image/*"
                    className="hidden"
                    onChange={async (e) => {
                      const file = e.target.files?.[0];
                      if (!file) return;
                      const reader = new FileReader();
                      reader.onload = async () => {
                        try {
                          const res = await apiRequest<{ success: boolean; url: string }>(
                            API_ENDPOINTS.UPLOAD,
                            {
                              method: 'POST',
                              headers: { Authorization: `Bearer ${token || ''}` },
                              body: JSON.stringify({ image: reader.result }),
                            }
                          );
                          const input = document.getElementById('partner-logo-input') as HTMLInputElement | null;
                          if (res.url && input) {
                            input.value = res.url;
                            toast.success('Partner logo uploaded!');
                          }
                        } catch (err) {
                          toast.error(err instanceof Error ? err.message : 'Upload failed');
                        }
                      };
                      reader.readAsDataURL(file);
                    }}
                  />
                </label>
              </div>
              <input name="description" placeholder="Short description..." className="input-field" />
              <Button type="submit" size="lg" className="w-full">Save Partner</Button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
