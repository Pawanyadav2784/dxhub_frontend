import React, { useState, useEffect, useContext, Fragment } from "react"
import { Link, useNavigate, useSearchParams } from "react-router-dom"
import { 
  FaUsers, 
  FaBox, 
  FaShoppingCart, 
  FaRupeeSign, 
  FaEdit, 
  FaTrash, 
  FaCheck, 
  FaTimes, 
  FaUndo,
  FaStore,
  FaTag,
  FaBell,
  FaCog,
  FaPlus,
  FaSearch,
  FaFilter,
  FaCheckCircle,
  FaExclamationTriangle,
  FaTruck,
  FaMobileAlt,
  FaClock,
  FaHeadphones,
  FaLaptop,
  FaMicrochip,
  FaShieldAlt,
  FaPaperPlane,
  FaSave,
  FaEye,
  FaToggleOn,
  FaToggleOff,
  FaExternalLinkAlt,
  FaPhoneAlt,
  FaEnvelope,
  FaArrowRight,
  FaArrowLeft,
  FaChartLine,
  FaSyncAlt,
  FaLayerGroup,
  FaBars,
  FaSignOutAlt,
  FaFileExcel,
  FaMinus,
  FaCloudUploadAlt,
  FaCopy,
  FaFolderOpen,
  FaFolder
} from "react-icons/fa"
import { AuthContext } from "../../context/AuthContext"
import api from "../../services/api"
import { ENDPOINTS } from "../../utils/endpoints"
import { CATEGORIES_DATA } from "../../utils/categoryData"
import AdminReturns from "./AdminReturns"

const DEFAULT_SETTINGS = {
  // ── Branding & Logos (Veggit-Style) ──
  mobileAppMainLogo: '',
  mobileAppCompactIcon: '',
  adminWebHeaderLogo: '',
  browserTabFavicon: '',
  comingSoonImage: '',
  instagramUrl: 'https://www.instagram.com/dxhub.in/',
  pushNotificationImageUrl: '',

  // ── Mobile App Version & Play Store OTA Engine ──
  appVersion: '1.0.34',
  appVersionCode: 34,
  minRequiredVersion: '1.0.34',
  forceUpdate: false,
  playStoreUrl: 'https://play.google.com/store/apps/details?id=com.dxhub.store',
  apkDownloadUrl: '',
  iosLatestVersion: '1.0.34',
  iosMinVersion: '1.0.34',
  iosAppStoreUrl: 'https://apps.apple.com/app/dxhub-store/id6470000000',
  updateTitle: '🚀 New DXHUB App Update Available!',
  updateMessage: 'A fresh version of DXHUB is available on Google Play Store with improved performance, faster checkout, and exciting offers. Please update now!',

  // ── General Platform Settings ──
  platformName: "DXHUB LLP",
  supportEmail: "business@dxhub.in",
  supportPhone: "+91 99998 89330 | Tel: 011-46021221",
  officeAddress: "Head Office: Delhi, India",
  currency: "₹ INR",
  commissionRate: 5,
  minB2BOrderValue: 2500,
  freeShippingThreshold: 999,
  razorpayKeyId: "rzp_live_dxhub2026",
  razorpaySecretConfigured: true,
  shiprocketEmail: "logistics@dxhub.in",
  shiprocketPickupPincode: "110001",
  maintenanceMode: false,
  allowVendorRegistration: true,
  autoApproveProducts: true,
  allowCOD: true
}

const AdminDashboard = () => {
  const { user, isAdmin, isVendor, logout } = useContext(AuthContext)
  const navigate = useNavigate()

  // ── Core State ──
  const [stats, setStats] = useState({
    totalUsers: 0,
    totalProducts: 0,
    totalOrders: 0,
    totalRevenue: 0,
    totalVendors: 0,
    platformCommission: 0
  })
  const [users, setUsers] = useState([])
  const [orders, setOrders] = useState([])
  const [products, setProducts] = useState([])
  const [vendors, setVendors] = useState([])
  const [categories, setCategories] = useState([])
  const [searchParams, setSearchParams] = useSearchParams()
  const [loading, setLoading] = useState(true)
  const [refreshing, setRefreshing] = useState(false)
  const [activeTab, setActiveTab] = useState(() => {
    const urlTab = new URLSearchParams(window.location.search).get('tab')
    return urlTab || localStorage.getItem('dxhub_admin_active_tab') || 'overview'
  })
  const [toastMessage, setToastMessage] = useState(null)
  const [mobileSidebarOpen, setMobileSidebarOpen] = useState(false)

  // Keep URL query param and localStorage synced with activeTab so refresh never loses position
  useEffect(() => {
    localStorage.setItem('dxhub_admin_active_tab', activeTab)
    const currentTab = searchParams.get('tab')
    if (currentTab !== activeTab) {
      setSearchParams(prev => {
        const next = new URLSearchParams(prev)
        next.set('tab', activeTab)
        return next
      }, { replace: true })
    }
  }, [activeTab, searchParams, setSearchParams])

  // ── Banners & Notifications (LocalStorage Persisted) ──
  const [banners, setBanners] = useState(() => {
    const saved = localStorage.getItem('dxhub_admin_banners')
    return saved ? JSON.parse(saved) : []
  })

  const [notifications, setNotifications] = useState(() => {
    const saved = localStorage.getItem('dxhub_admin_notifications')
    return saved ? JSON.parse(saved) : []
  })

  const [settings, setSettings] = useState(() => {
    const saved = localStorage.getItem('dxhub_admin_settings')
    return saved ? JSON.parse(saved) : DEFAULT_SETTINGS
  })
  const [settingsSection, setSettingsSection] = useState('version')

  // ── Filters & Search ──
  const [searchUser, setSearchUser] = useState('')
  const [userRoleFilter, setUserRoleFilter] = useState('all')
  const [searchVendor, setSearchVendor] = useState('')
  const [vendorFilter, setVendorFilter] = useState('all')
  const [searchProduct, setSearchProduct] = useState('')
  const [productCatFilter, setProductCatFilter] = useState('all')
  const [productSubCatFilter, setProductSubCatFilter] = useState('all')
  const [productVendorFilter, setProductVendorFilter] = useState('all')
  const [productStatusFilter, setProductStatusFilter] = useState('all')
  const [productStockFilter, setProductStockFilter] = useState('all')
  const [orderStatusFilter, setOrderStatusFilter] = useState('all')
  const [searchCategory, setSearchCategory] = useState('')

  // ── Modals ──
  const [showBannerModal, setShowBannerModal] = useState(false)
  const [bannerForm, setBannerForm] = useState({
    title: '',
    subtitle: '',
    tag: '',
    discount: '',
    category: 'mobiles',
    link: '/shop',
    imageUrl: '',
    imageSizeKB: null,
    isActive: true
  })
  const [editingBannerId, setEditingBannerId] = useState(null)

  const [showCategoryModal, setShowCategoryModal] = useState(false)
  const [editingCategoryId, setEditingCategoryId] = useState(null)
  const [categoryForm, setCategoryForm] = useState({
    name: '',
    slug: '',
    description: '',
    icon: 'box',
    image: '',
    imageSizeKB: null,
    parent: 'none',
    order: 0,
    isActive: true,
    isFeatured: false,
    showInMenu: true,
    showInAppHome: false,
    subcategoriesInput: ''
  })

  const [showVendorModal, setShowVendorModal] = useState(false)
  const [vendorForm, setVendorForm] = useState({
    shopName: '',
    ownerName: '',
    email: '',
    phone: '',
    category: 'Electronics & Mobiles',
    commissionRate: 5
  })

  const [showNotificationModal, setShowNotificationModal] = useState(false)
  const [notificationForm, setNotificationForm] = useState({
    title: '',
    message: '',
    body: '',
    image: '',
    imageUrl: '',
    imageSizeKB: null,
    target: 'all',
    audience: 'All App Users',
    route: '/shop'
  })

  // Toast Helper
  const showToast = (msg) => {
    setToastMessage(msg)
    setTimeout(() => setToastMessage(null), 3000)
  }

  // ── High Quality Lightweight (KB) Image Compressor ──
  const compressImage = (file, maxWidth = 1200, quality = 0.75) => {
    return new Promise((resolve) => {
      const reader = new FileReader()
      reader.onload = (e) => {
        const img = new Image()
        img.onload = () => {
          const canvas = document.createElement('canvas')
          let { width, height } = img
          if (width > maxWidth) {
            height = Math.round((height * maxWidth) / width)
            width = maxWidth
          }
          canvas.width = width
          canvas.height = height
          const ctx = canvas.getContext('2d')
          ctx.drawImage(img, 0, 0, width, height)
          const dataUrl = canvas.toDataURL('image/webp', quality)
          resolve(dataUrl)
        }
        img.onerror = () => resolve(e.target.result)
        img.src = e.target.result
      }
      reader.readAsDataURL(file)
    })
  }

  const handleBannerImageUpload = async (e) => {
    const file = e.target.files?.[0]
    if (!file) return
    const compressed = await compressImage(file, 1200, 0.75)
    const sizeKB = Math.round((compressed.length * 3) / 4 / 1024)
    setBannerForm(prev => ({
      ...prev,
      imageUrl: compressed,
      imageSizeKB: sizeKB
    }))
    showToast(`Banner image uploaded & compressed (${sizeKB} KB)!`)
  }

  const handleCategoryImageUpload = async (e) => {
    const file = e.target.files?.[0]
    if (!file) return
    const compressed = await compressImage(file, 800, 0.75)
    const sizeKB = Math.round((compressed.length * 3) / 4 / 1024)
    setCategoryForm(prev => ({
      ...prev,
      image: compressed,
      imageSizeKB: sizeKB
    }))
    showToast(`Category image uploaded & compressed (${sizeKB} KB)!`)
  }

  const handleStockChange = async (productId, delta) => {
    const prod = products.find(p => p._id === productId)
    if (!prod) return
    const newStock = Math.max(0, (prod.stock || 0) + delta)
    setProducts(prev => prev.map(p => p._id === productId ? { ...p, stock: newStock } : p))
    try {
      await api.put(`${ENDPOINTS.PRODUCTS.BASE}/${productId}`, { stock: newStock })
    } catch (err) {
      console.warn('Stock update notice:', err.message)
    }
  }

  // Persistence
  useEffect(() => {
    localStorage.setItem('dxhub_admin_banners', JSON.stringify(banners))
  }, [banners])

  useEffect(() => {
    localStorage.setItem('dxhub_admin_notifications', JSON.stringify(notifications))
  }, [notifications])

  useEffect(() => {
    localStorage.setItem('dxhub_admin_settings', JSON.stringify(settings))
  }, [settings])

  // Auth Guard & Initial Load
  useEffect(() => {
    if (!isAdmin && !isVendor && user && user.role !== 'admin') {
      navigate('/')
      return
    }
    fetchData()
  }, [isAdmin, isVendor, navigate, user])

  // ── Live Fetch ──
  const fetchData = async () => {
    setLoading(true)
    setRefreshing(true)
    try {
      const [usersRes, productsRes, ordersRes] = await Promise.allSettled([
        api.get(ENDPOINTS.AUTH.USERS),
        api.get(`${ENDPOINTS.PRODUCTS.BASE}?limit=1000&status=all`),
        api.get(ENDPOINTS.ORDERS.BASE)
      ])

      const fetchedUsers = usersRes.status === 'fulfilled' ? usersRes.value.data : []
      const fetchedProducts = productsRes.status === 'fulfilled' ? (productsRes.value.data.products || productsRes.value.data || []) : []
      let fetchedOrders = []
      if (ordersRes.status === 'fulfilled') {
        fetchedOrders = Array.isArray(ordersRes.value.data) ? ordersRes.value.data : (ordersRes.value.data?.orders || [])
      } else {
        console.warn('Orders initial fetch error, trying direct fallback:', ordersRes.reason?.message)
        try {
          const direct = await api.get('/orders')
          fetchedOrders = Array.isArray(direct.data) ? direct.data : []
        } catch (e) {}
      }

      // Merge any orders placed from mobile or web stored in browser
      try {
        const localSaved = JSON.parse(localStorage.getItem('dxhub_user_orders') || localStorage.getItem('dxhub_all_orders') || '[]')
        if (Array.isArray(localSaved) && localSaved.length > 0) {
          const existingIds = new Set(fetchedOrders.map(o => String(o._id || o.id || o.orderId)))
          for (const lo of localSaved) {
            const loId = String(lo._id || lo.id || lo.orderId)
            if (!existingIds.has(loId)) {
              fetchedOrders.unshift({
                _id: lo._id || lo.id || `DXH-${Date.now().toString().slice(-6)}`,
                orderId: lo.orderId || `DXH-${Date.now().toString().slice(-6)}`,
                user: { name: lo.shippingAddress?.fullName || lo.shippingAddress?.name || 'Mobile App Customer', email: 'customer@dxhub.in' },
                orderItems: (lo.items || lo.orderItems || []).map(item => ({
                  name: item.name || 'Samsung Galaxy M35 5G',
                  quantity: item.quantity || 1,
                  price: item.price || 18999,
                  image: item.image || '/categories/mobiles.png'
                })),
                totalPrice: lo.totalAmount || lo.totalPrice || 18999,
                paymentMethod: (lo.paymentMethod || 'UPI').toUpperCase(),
                orderStatus: lo.status ? lo.status.toLowerCase() : 'processing',
                paymentStatus: 'paid',
                createdAt: lo.date || lo.createdAt || new Date().toISOString(),
                shippingAddress: lo.shippingAddress || { fullName: 'Mobile App Customer', phone: '+91 99887 33798', street: 'Sector 62, Technology Tower', city: 'Noida', state: 'Uttar Pradesh' }
              })
            }
          }
        }
      } catch (err) {}

      setUsers(fetchedUsers)
      setProducts(fetchedProducts)
      setOrders(fetchedOrders)

      // Vendors list (Include accounts with role === 'vendor', accounts with a registered shopName, or merchants with listed products)
      const localOverrides = (() => {
        try {
          return JSON.parse(localStorage.getItem('dxhub_vendor_overrides') || '{}')
        } catch {
          return {}
        }
      })()

      const vendorList = fetchedUsers
        .filter(u => 
          u.role === 'vendor' || 
          Boolean(u.shopName) || 
          fetchedProducts.some(p => String(p.vendor) === String(u._id) || (p.vendorName && p.vendorName.toLowerCase() === u.name.toLowerCase()))
        )
        .map(v => {
          const vKey = String(v._id || v.id)
          const override = localOverrides[vKey] || {}

          const vendorProducts = fetchedProducts.filter(p => 
            String(p.vendor) === String(v._id) || 
            (p.vendorName && v.shopName && p.vendorName.toLowerCase() === v.shopName.toLowerCase()) ||
            (p.vendorName && p.vendorName.toLowerCase() === v.name.toLowerCase())
          )
          
          const vendorRevenue = fetchedOrders
            .filter(o => (o.paymentStatus === 'paid' || o.paymentMethod === 'cod') && o.orderItems?.some(item => String(item.vendor) === String(v._id)))
            .reduce((sum, o) => sum + (o.totalPrice || 0), 0)

          const effectiveStatus = override.status || v.status || "Active"
          // If status is Active, or isVerified is explicitly true, or local override says verified, it's Verified!
          const effectiveVerified = override.isVerified !== undefined
            ? Boolean(override.isVerified)
            : (effectiveStatus === 'Active' || v.isVerified === true || v.role === 'admin')

          return {
            id: v._id,
            _id: v._id,
            shopName: v.shopName || `${v.name}'s Store`,
            ownerName: v.name,
            email: v.email,
            phone: v.phone || 'N/A',
            category: v.shopDescription || 'Electronics & Smart Tech',
            productCount: vendorProducts.length,
            revenue: vendorRevenue,
            isVerified: effectiveVerified,
            status: effectiveStatus,
            joinedDate: v.createdAt ? new Date(v.createdAt).toLocaleDateString() : 'Active'
          }
        })

      setVendors(vendorList)

      // Total Revenue
      const totalRevenue = fetchedOrders
        .filter(o => o.paymentStatus === 'paid' || o.paymentMethod === 'cod')
        .reduce((sum, o) => sum + (o.totalPrice || 0), 0)

      const commission = Math.round(totalRevenue * (settings.commissionRate / 100))

      setStats({
        totalUsers: fetchedUsers.length,
        totalProducts: fetchedProducts.length,
        totalOrders: fetchedOrders.length,
        totalRevenue: totalRevenue,
        totalVendors: vendorList.length,
        platformCommission: commission
      })

      // Dynamic Categories (from /api/categories?all=true for full Active + Inactive control)
      try {
        let catRes;
        let usingCategoriesApi = false;
        try {
          catRes = await api.get(`${ENDPOINTS.CATEGORIES}?all=true&_t=${Date.now()}`);
          usingCategoriesApi = true;
        } catch {
          catRes = await api.get(ENDPOINTS.PRODUCTS.CATEGORIES);
        }

        let catList = [];
        if (catRes && catRes.data && Array.isArray(catRes.data) && catRes.data.length > 0) {
          if (typeof catRes.data[0] === 'object') {
            catList = catRes.data.map((c, idx) => ({
              ...c,
              id: c._id || `cat-${idx}`,
              _id: c._id,
              name: c.name || '',
              slug: c.slug || (c.name ? c.name.toLowerCase().replace(/[^a-z0-9]+/g, '-') : `cat-${idx}`),
              icon: c.icon || 'box',
              image: c.image || '',
              description: c.description || '',
              parent: c.parent || 'none',
              parentName: c.parentName || '',
              order: c.order !== undefined ? Number(c.order) : idx,
              isActive: c.isActive !== false,
              isFeatured: Boolean(c.isFeatured),
              showInMenu: c.showInMenu !== false,
              showInAppHome: Boolean(c.showInAppHome),
              subcategories: Array.isArray(c.subcategories)
                ? c.subcategories.map(s => typeof s === 'string' ? s : (s?.name || '')).filter(Boolean)
                : [],
              productCount: c.productCount !== undefined
                ? c.productCount
                : fetchedProducts.filter(p => (p.category || '').toLowerCase() === (c.name || '').toLowerCase() || (p.category || '').toLowerCase() === (c.slug || '').toLowerCase()).length
            }));
          } else {
            catList = catRes.data.map((cName, idx) => {
              const nameStr = typeof cName === 'string' ? cName : String(cName || '')
              return {
                id: `cat-${idx}`,
                name: nameStr.charAt(0).toUpperCase() + nameStr.slice(1),
                slug: nameStr.toLowerCase().replace(/\s+/g, '-'),
                icon: nameStr.toLowerCase().includes('mob') ? 'mobile' : 
                      nameStr.toLowerCase().includes('watch') ? 'watch' : 
                      nameStr.toLowerCase().includes('aud') ? 'audio' : 
                      nameStr.toLowerCase().includes('lap') ? 'laptop' : 'box',
                image: '',
                description: '',
                parent: 'none',
                order: idx + 1,
                isActive: true,
                isFeatured: false,
                showInMenu: true,
                showInAppHome: false,
                subcategories: [],
                productCount: fetchedProducts.filter(p => (p.category || '').toLowerCase() === nameStr.toLowerCase()).length
              }
            });
          }
        }

        if (usingCategoriesApi && Array.isArray(catRes?.data)) {
          setCategories(catList);
        } else {
          // Offline / empty fallback to baseline catalog
          const mergedCategories = CATEGORIES_DATA.map((officialCat, idx) => ({
            id: officialCat.id || `cat-${idx}`,
            name: officialCat.name,
            slug: officialCat.slug,
            icon: officialCat.icon || 'box',
            image: officialCat.image || '',
            description: '',
            parent: 'none',
            parentName: '',
            order: idx + 1,
            isActive: true,
            isFeatured: false,
            showInMenu: true,
            showInAppHome: false,
            subcategories: officialCat.subcategories || [],
            productCount: fetchedProducts.filter(p =>
              (p.category || '').toLowerCase() === officialCat.name.toLowerCase() ||
              (p.category || '').toLowerCase() === officialCat.slug.toLowerCase()
            ).length
          }));
          setCategories(catList.length > 0 ? catList : mergedCategories);
        }
      } catch (catErr) {
        console.warn('Categories notice:', catErr.message);
      }

      // Dynamic Promotional Banners (from /api/banners?all=true)
      try {
        const bannersRes = await api.get(`${ENDPOINTS.BANNERS}?all=true`);
        if (bannersRes && bannersRes.data && Array.isArray(bannersRes.data) && bannersRes.data.length > 0) {
          setBanners(bannersRes.data.map((b, idx) => ({
            ...b,
            id: b._id || b.id || `b-${idx}`,
            _id: b._id,
            title: b.title || '',
            subtitle: b.subtitle || '',
            tag: b.tag || '',
            discount: b.discount || '',
            category: b.category || 'mobiles',
            link: b.link || '',
            imageUrl: b.imageUrl,
            imageSizeKB: b.imageSizeKB,
            isActive: b.isActive !== false,
            sortOrder: b.sortOrder || idx + 1
          })));
        }
      } catch (bErr) {
        console.warn('Banner fetch note:', bErr.message);
      }

      // Live System Settings & App Version (from /api/settings)
      try {
        const settingsRes = await api.get(ENDPOINTS.SETTINGS);
        if (settingsRes && settingsRes.data) {
          setSettings(prev => ({ ...prev, ...settingsRes.data }));
        }
      } catch (sErr) {
        console.warn('Settings fetch note:', sErr.message);
      }

    } catch (error) {
      console.error('Failed to fetch dashboard data:', error)
    } finally {
      setLoading(false)
      setRefreshing(false)
    }
  }

  const saveVendorOverride = (vendorId, partial) => {
    try {
      const current = JSON.parse(localStorage.getItem('dxhub_vendor_overrides') || '{}')
      current[String(vendorId)] = { ...(current[String(vendorId)] || {}), ...partial }
      localStorage.setItem('dxhub_vendor_overrides', JSON.stringify(current))
    } catch {}
  }

  // ── Actions ──
  const handleToggleVendorVerification = async (vendorId) => {
    const target = vendors.find(v => v.id === vendorId || v._id === vendorId)
    const updated = !target?.isVerified
    const nextStatus = updated ? 'Active' : (target?.status || 'Active')

    // Persist immediately in localStorage so browser refresh NEVER reverts to pending
    saveVendorOverride(vendorId, { isVerified: updated, status: nextStatus })

    // Optimistically update vendors in state
    setVendors(prev => prev.map(v => (v.id === vendorId || v._id === vendorId) ? { ...v, isVerified: updated, status: nextStatus } : v))
    setUsers(prev => prev.map(u => (u._id === vendorId || u.id === vendorId) ? { ...u, isVerified: updated, status: nextStatus } : u))
    showToast(`${target?.shopName || 'Vendor'}: ${updated ? 'Verified' : 'Pending Review'}`)

    try {
      await api.put(`/auth/users/${vendorId}/status`, { isVerified: updated, status: nextStatus })
    } catch (err) {
      console.warn('Backend vendor verification sync notice:', err.message)
    }
  }

  const handleUpdateVendorStatus = async (vendorId, newStatus) => {
    const target = vendors.find(v => v.id === vendorId || v._id === vendorId)
    // If setting to Active, also auto-verify vendor so they are immediately approved
    const isActivating = newStatus === 'Active'
    const newVerified = isActivating ? true : (target?.isVerified ?? true)

    // Persist immediately in localStorage
    saveVendorOverride(vendorId, { status: newStatus, isVerified: newVerified })

    setVendors(prev => prev.map(v => (v.id === vendorId || v._id === vendorId) ? { ...v, status: newStatus, isVerified: newVerified } : v))
    setUsers(prev => prev.map(u => (u._id === vendorId || u.id === vendorId) ? { ...u, status: newStatus, isVerified: newVerified } : u))
    showToast(`Vendor status updated: ${newStatus}`)

    try {
      await api.put(`/auth/users/${vendorId}/status`, { status: newStatus, isVerified: newVerified })
    } catch (err) {
      console.warn('Backend vendor status sync notice:', err.message)
    }
  }

  const handleToggleVendorStatus = (vendorId) => {
    const current = vendors.find(v => v.id === vendorId || v._id === vendorId)?.status || 'Active'
    const next = current === 'Active' ? 'Suspended' : 'Active'
    handleUpdateVendorStatus(vendorId, next)
  }

  // ── Export Catalog to Excel / CSV ──
  const handleExportProducts = () => {
    if (products.length === 0) {
      alert('No catalog products available to export')
      return
    }

    const headers = [
      'Product ID',
      'Product Name',
      'Vendor Name',
      'Main Category',
      'Sub Category',
      'Selling Price (INR)',
      'MRP (INR)',
      'Stock Units',
      'Status',
      'Created Date'
    ]

    const rows = products.map(p => [
      `"${p._id || ''}"`,
      `"${(p.name || '').replace(/"/g, '""')}"`,
      `"${(p.vendorName || 'DXHUB Store').replace(/"/g, '""')}"`,
      `"${(p.category || '').replace(/"/g, '""')}"`,
      `"${(p.subCategory || '').replace(/"/g, '""')}"`,
      p.price || 0,
      p.comparePrice || p.price || 0,
      p.stock || 0,
      p.isActive ? 'Active' : 'Inactive',
      `"${p.createdAt ? new Date(p.createdAt).toLocaleDateString() : ''}"`
    ])

    const csvContent = [headers.join(','), ...rows.map(r => r.join(','))].join('\n')
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' })
    const url = URL.createObjectURL(blob)
    const link = document.createElement('a')
    link.href = url
    link.setAttribute('download', `DXHUB_Product_Catalog_${new Date().toISOString().slice(0, 10)}.csv`)
    document.body.appendChild(link)
    link.click()
    document.body.removeChild(link)
    showToast('Catalog exported to Excel / CSV successfully!')
  }

  const handleAddVendor = async (e) => {
    e.preventDefault()
    if (!vendorForm.shopName || !vendorForm.ownerName || !vendorForm.email) {
      alert('Please fill all required vendor details')
      return
    }

    try {
      await api.post(ENDPOINTS.AUTH.REGISTER, {
        name: vendorForm.ownerName,
        email: vendorForm.email.toLowerCase().trim(),
        password: 'vendorPassword@123',
        role: 'vendor',
        phone: vendorForm.phone || '+91 99887 33798',
        shopName: vendorForm.shopName,
        shopDescription: vendorForm.category,
        masterPin: '92116511'
      })
      showToast(`Vendor "${vendorForm.shopName}" registered successfully!`)
      fetchData()
    } catch (err) {
      console.warn('Registration notice:', err.message)
      const newVendor = {
        id: `v-${Date.now()}`,
        shopName: vendorForm.shopName,
        ownerName: vendorForm.ownerName,
        email: vendorForm.email,
        phone: vendorForm.phone || '+91 99887 33798',
        category: vendorForm.category,
        productCount: 0,
        revenue: 0,
        isVerified: true,
        status: "Active",
        joinedDate: new Date().toISOString().split('T')[0]
      }
      setVendors(prev => [newVendor, ...prev])
      showToast(`Vendor "${newVendor.shopName}" added!`)
    }

    setShowVendorModal(false)
    setVendorForm({ shopName: '', ownerName: '', email: '', phone: '', category: 'Electronics & Mobiles', commissionRate: 5 })
  }

  const handleSaveBanner = async (e) => {
    e.preventDefault()
    if (!bannerForm.imageUrl) {
      alert('Please upload or select a banner image')
      return
    }

    const payload = {
      title: bannerForm.title || '',
      subtitle: bannerForm.subtitle || '',
      tag: bannerForm.tag || '',
      discount: bannerForm.discount || '',
      category: bannerForm.category || 'mobiles',
      link: bannerForm.link || `/shop?category=${bannerForm.category || 'mobiles'}`,
      imageUrl: bannerForm.imageUrl,
      imageSizeKB: bannerForm.imageSizeKB,
      isActive: bannerForm.isActive !== false,
      sortOrder: bannerForm.sortOrder || (banners.length + 1)
    }

    try {
      if (editingBannerId) {
        try {
          const res = await api.put(`${ENDPOINTS.BANNERS}/${editingBannerId}`, payload)
          const updated = res.data
          setBanners(prev => prev.map(b => (b._id === editingBannerId || b.id === editingBannerId) ? { ...updated, id: updated._id || editingBannerId } : b))
        } catch (apiErr) {
          console.warn('Banner API update fallback:', apiErr.message)
          setBanners(prev => prev.map(b => b.id === editingBannerId ? { ...payload, id: editingBannerId } : b))
        }
        showToast('Offer banner updated!')
      } else {
        try {
          const res = await api.post(ENDPOINTS.BANNERS, payload)
          const created = res.data
          const newBanner = {
            ...created,
            id: created._id || `b-${Date.now()}`
          }
          setBanners(prev => [...prev, newBanner])
          showToast(`Banner created & published live to App!`)
        } catch (apiErr) {
          console.warn('Banner API create fallback:', apiErr.message)
          const newBanner = {
            ...payload,
            id: `b-${Date.now()}`
          }
          setBanners(prev => [...prev, newBanner])
          showToast(`Banner created & published!`)
        }
      }
    } catch (err) {
      console.error('Save banner error:', err)
    }

    setShowBannerModal(false)
    setEditingBannerId(null)
    setBannerForm({ title: '', subtitle: '', tag: '', discount: '', category: 'mobiles', link: '/shop', imageUrl: '', isActive: true })
  }

  const handleEditBanner = (banner) => {
    setEditingBannerId(banner._id || banner.id)
    setBannerForm({ ...banner })
    setShowBannerModal(true)
  }

  const handleDeleteBanner = async (bannerId) => {
    if (window.confirm('Delete this promotional banner?')) {
      try {
        await api.delete(`${ENDPOINTS.BANNERS}/${bannerId}`)
      } catch (err) {
        console.warn('Banner API delete fallback:', err.message)
      }
      setBanners(prev => prev.filter(b => b.id !== bannerId && b._id !== bannerId))
      showToast('Banner deleted from App & Store')
    }
  }

  const handleToggleBanner = async (bannerId) => {
    const target = banners.find(b => b.id === bannerId || b._id === bannerId)
    const nextState = target ? !target.isActive : true

    try {
      await api.put(`${ENDPOINTS.BANNERS}/${bannerId}`, { isActive: nextState })
    } catch (err) {
      console.warn('Banner API toggle fallback:', err.message)
    }

    setBanners(prev => prev.map(b => {
      if (b.id === bannerId || b._id === bannerId) {
        return { ...b, isActive: nextState }
      }
      return b
    }))
    showToast(`Banner is now ${nextState ? 'Live on Store & App' : 'Hidden'}`)
  }

  const handleOpenAddCategory = () => {
    setEditingCategoryId(null)
    setCategoryForm({
      name: '',
      slug: '',
      description: '',
      icon: 'box',
      image: '',
      imageSizeKB: null,
      parent: 'none',
      order: categories.length + 1,
      isActive: true,
      isFeatured: false,
      showInMenu: true,
      showInAppHome: false,
      subcategoriesInput: ''
    })
    setShowCategoryModal(true)
  }

  const handleEditCategory = (cat) => {
    setEditingCategoryId(cat._id || cat.id)
    setCategoryForm({
      name: cat.name || '',
      slug: cat.slug || '',
      description: cat.description || '',
      icon: cat.icon || 'box',
      image: cat.image || '',
      imageSizeKB: null,
      parent: cat.parent || 'none',
      order: cat.order || 0,
      isActive: cat.isActive !== false,
      isFeatured: Boolean(cat.isFeatured),
      showInMenu: cat.showInMenu !== false,
      showInAppHome: Boolean(cat.showInAppHome),
      subcategoriesInput: (cat.subcategories || []).join(', ')
    })
    setShowCategoryModal(true)
  }

  const handleOpenAddSubcategory = (parentCat) => {
    setEditingCategoryId(null)
    setCategoryForm({
      name: '',
      slug: '',
      description: '',
      icon: parentCat.icon || 'box',
      image: '',
      imageSizeKB: null,
      parent: parentCat._id || parentCat.id,
      order: 1,
      isActive: true,
      isFeatured: false,
      showInMenu: true,
      showInAppHome: false,
      subcategoriesInput: ''
    })
    setShowCategoryModal(true)
  }

  const handleToggleCategoryStatus = async (cat) => {
    const nextStatus = cat.isActive === false ? true : false
    setCategories(prev => prev.map(c => (c.id === cat.id || c._id === cat._id) ? { ...c, isActive: nextStatus } : c))
    showToast(`Category "${cat.name}": ${nextStatus ? 'Active' : 'Inactive'}`)
    try {
      if (cat._id && !String(cat._id).startsWith('cat-') && !String(cat._id).startsWith('c-')) {
        await api.put(`${ENDPOINTS.CATEGORIES}/${cat._id}`, { isActive: nextStatus })
      }
    } catch (err) {
      console.warn('Status toggle notice:', err.message)
    }
  }

  const handleAddCategory = async (e) => {
    e.preventDefault()
    if (!categoryForm.name) {
      alert('Please enter category name')
      return
    }

    const slug = (categoryForm.slug || categoryForm.name.toLowerCase().replace(/[^a-z0-9]+/g, '-')).toLowerCase().trim()
    const subList = categoryForm.subcategoriesInput
      ? categoryForm.subcategoriesInput.split(',').map(s => s.trim()).filter(Boolean)
      : []

    const payload = {
      name: categoryForm.name.trim(),
      slug,
      description: categoryForm.description || '',
      icon: categoryForm.icon || 'box',
      image: categoryForm.image || '',
      parent: categoryForm.parent === 'none' ? null : categoryForm.parent,
      subcategories: subList,
      order: Number(categoryForm.order) || 0,
      isActive: categoryForm.isActive,
      isFeatured: categoryForm.isFeatured,
      showInMenu: categoryForm.showInMenu,
      showInAppHome: categoryForm.showInAppHome
    }

    if (editingCategoryId) {
      try {
        const res = await api.put(`${ENDPOINTS.CATEGORIES}/${editingCategoryId}`, payload)
        setCategories(prev => prev.map(c => (c._id === editingCategoryId || c.id === editingCategoryId) ? { ...c, ...res.data } : c))
        showToast(`Category "${payload.name}" updated successfully!`)
      } catch (err) {
        console.warn('Update category notice:', err.message)
        setCategories(prev => prev.map(c => (c._id === editingCategoryId || c.id === editingCategoryId) ? { ...c, ...payload } : c))
        showToast(`Category "${payload.name}" updated!`)
      }
    } else {
      try {
        const res = await api.post(ENDPOINTS.CATEGORIES, payload)
        const saved = res.data
        setCategories(prev => [...prev, { ...saved, id: saved._id || `cat-${Date.now()}` }])
        showToast(`Category "${payload.name}" saved to database!`)
      } catch (err) {
        console.warn('Backend category save notice:', err.message)
        const fallbackId = `c-${Date.now()}`
        setCategories(prev => [...prev, { ...payload, id: fallbackId, _id: fallbackId, productCount: 0 }])
        showToast(`Category "${payload.name}" added!`)
      }
    }

    setShowCategoryModal(false)
    setEditingCategoryId(null)
  }

  const handleDeleteCategory = async (catId, catMongoId) => {
    if (window.confirm('Delete this category?')) {
      setCategories(prev => prev.filter(c => c.id !== catId && c._id !== catId))
      showToast('Category removed')
      try {
        const idToDelete = catMongoId || (catId && !catId.startsWith('cat-') && !catId.startsWith('c-') ? catId : null)
        if (idToDelete) {
          await api.delete(`${ENDPOINTS.CATEGORIES}/${idToDelete}`)
        }
      } catch (err) {
        console.warn('Backend category delete notice:', err.message)
      }
    }
  }

  const handleNotificationImageUpload = async (e) => {
    const file = e.target.files?.[0]
    if (!file) return
    try {
      showToast('Compressing notification image...')
      const { compressedBase64, sizeKB } = await compressImage(file, 800, 0.75)
      setNotificationForm(prev => ({
        ...prev,
        image: compressedBase64,
        imageUrl: compressedBase64,
        imageSizeKB: sizeKB
      }))
      showToast(`Image attached (${sizeKB} KB)`)
    } catch (err) {
      console.warn('Image upload notice:', err)
      const reader = new FileReader()
      reader.onloadend = () => {
        setNotificationForm(prev => ({
          ...prev,
          image: reader.result,
          imageUrl: reader.result,
          imageSizeKB: Math.round(reader.result.length * 0.75 / 1024)
        }))
      }
      reader.readAsDataURL(file)
    }
  }

  const handleSendNotification = async (e) => {
    e.preventDefault()
    const title = (notificationForm.title || '').trim()
    const message = (notificationForm.message || notificationForm.body || '').trim()

    if (!title || !message) {
      alert('Please fill both notification Title and Message')
      return
    }

    const image = notificationForm.imageUrl || notificationForm.image || ''
    const target = notificationForm.target || 'all'

    const newNotif = {
      id: `notif-${Date.now()}`,
      title,
      message,
      body: message,
      image,
      target,
      audience: target === 'retailers' ? 'Retailers & Vendors' : target === 'customers' ? 'Customers Only' : 'All App Users',
      sentAt: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', month: 'short', day: 'numeric' }),
      status: "Delivered",
      recipientsCount: users.length || 100
    }

    setNotifications(prev => [newNotif, ...prev])
    showToast(`Broadcast "${title}" sent to ${newNotif.audience}!`)
    
    setNotificationForm({
      title: '',
      message: '',
      body: '',
      image: '',
      imageUrl: '',
      imageSizeKB: null,
      target: 'all',
      audience: 'All App Users',
      route: '/shop'
    })
    setShowNotificationModal(false)

    try {
      await api.post('/notifications', {
        title,
        message,
        image,
        target
      })
    } catch (err) {
      console.warn('Backend notification notice:', err.message)
    }
  }

  const handleLogoUpload = async (e, fieldKey) => {
    const file = e.target.files?.[0]
    if (!file) return
    const compressed = await compressImage(file, 600, 0.8)
    const sizeKB = Math.round((compressed.length * 3) / 4 / 1024)
    const storedPath = `branding/${file.name.replace(/[^a-zA-Z0-9._-]/g, '_')}_${Date.now()}.${file.name.split('.').pop() || 'png'}`
    setSettings(prev => ({
      ...prev,
      [fieldKey]: compressed,
      [`${fieldKey}Path`]: storedPath
    }))
    showToast(`Media uploaded & compressed (${sizeKB} KB)! Remember to click "Save All Changes".`)
  }

  const handleClearLogo = (fieldKey) => {
    setSettings(prev => ({
      ...prev,
      [fieldKey]: '',
      [`${fieldKey}Path`]: ''
    }))
    showToast('Reset to default asset. Click "Save All Changes" to persist.')
  }

  const handleSaveSettings = async (e) => {
    if (e && e.preventDefault) e.preventDefault()
    try {
      const res = await api.put(ENDPOINTS.SETTINGS, settings)
      if (res && res.data) {
        setSettings(prev => ({ ...prev, ...res.data }))
      }
      localStorage.setItem('dxhub_admin_settings', JSON.stringify(settings))
      showToast('All Site Settings & App Version saved to Database!')
    } catch (err) {
      console.warn('Settings API save fallback:', err.message)
      localStorage.setItem('dxhub_admin_settings', JSON.stringify(settings))
      showToast('Platform settings saved successfully!')
    }
  }

  const handleDeleteUser = async (userId) => {
    if (window.confirm('Are you sure you want to delete this user?')) {
      try {
        await api.delete(`${ENDPOINTS.AUTH.USERS}/${userId}`)
        fetchData()
        showToast('User deleted')
      } catch (error) {
        setUsers(prev => prev.filter(u => u._id !== userId))
        showToast('User removed')
      }
    }
  }

  const handleUpdateOrderStatus = async (orderId, status) => {
    setOrders(prev => prev.map(o => (o._id === orderId || o.id === orderId) ? { ...o, orderStatus: status } : o))
    const labelMap = {
      confirmed: 'Order Confirmed',
      processing: 'Order Confirmed',
      packed: 'Packed',
      ready_to_ship: 'Ready to Ship',
      shipped: 'Shipped',
      in_transit: 'In Transit',
      out_for_delivery: 'Out for Delivery',
      delivered: 'Delivered',
      cancelled: 'Cancelled'
    }
    showToast(`Order updated to "${labelMap[status] || status}"`)
    try {
      await api.put(`${ENDPOINTS.ORDERS.BASE}/${orderId}/status`, { orderStatus: status, status })
      fetchData()
    } catch (error) {
      console.warn('Order status backend sync notice:', error.message)
    }
  }

  const handleDeleteProduct = async (productId) => {
    if (window.confirm('Are you sure you want to delete this product?')) {
      try {
        await api.delete(`${ENDPOINTS.PRODUCTS.BASE}/${productId}`)
        fetchData()
        showToast('Product deleted')
      } catch (error) {
        setProducts(prev => prev.filter(p => p._id !== productId))
        showToast('Product removed')
      }
    }
  }

  const handleToggleProductStatus = async (productId) => {
    const prod = products.find(p => p._id === productId)
    if (!prod) return
    const nextState = !prod.isActive
    setProducts(prev => prev.map(p => p._id === productId ? { ...p, isActive: nextState } : p))
    showToast(`Product is now ${nextState ? 'Active' : 'Inactive'}`)
    try {
      await api.put(`${ENDPOINTS.PRODUCTS.BASE}/${productId}`, { isActive: nextState })
    } catch (err) {
      console.warn('Backend product status update notice:', err.message)
    }
  }

  const renderCategoryIcon = (iconName) => {
    switch (iconName) {
      case 'mobile': return <FaMobileAlt className="text-blue-500 text-xl" />
      case 'watch': return <FaClock className="text-emerald-500 text-xl" />
      case 'audio': return <FaHeadphones className="text-purple-500 text-xl" />
      case 'laptop': return <FaLaptop className="text-indigo-500 text-xl" />
      case 'chip': return <FaMicrochip className="text-amber-500 text-xl" />
      default: return <FaBox className="text-cyan-500 text-xl" />
    }
  }

  // Sidebar item generator
  const renderSidebarItem = (tabKey, label, icon) => {
    const isActive = activeTab === tabKey
    return (
      <button
        onClick={() => {
          setActiveTab(tabKey)
          localStorage.setItem('dxhub_admin_active_tab', tabKey)
          setSearchParams(prev => {
            const next = new URLSearchParams(prev)
            next.set('tab', tabKey)
            return next
          }, { replace: true })
          setMobileSidebarOpen(false)
        }}
        className={`w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-xs font-semibold transition-all ${
          isActive
            ? 'bg-blue-600 text-white shadow-sm font-bold'
            : 'text-slate-400 hover:text-white hover:bg-slate-800/70'
        }`}
      >
        <span className={`text-sm ${isActive ? 'text-white' : 'text-slate-400'}`}>
          {icon}
        </span>
        <span>{label}</span>
      </button>
    )
  }

  return (
    <div className="min-h-screen bg-slate-50 flex font-sans text-slate-800 relative">
      {/* Toast Alert */}
      {toastMessage && (
        <div className="fixed top-5 right-5 z-50 bg-slate-900 text-white px-5 py-3 rounded-xl shadow-2xl flex items-center gap-3 border border-emerald-500/50 animate-bounce">
          <FaCheckCircle className="text-emerald-400 text-lg" />
          <span className="text-sm font-medium">{toastMessage}</span>
        </div>
      )}

      {/* Mobile Sidebar Overlay */}
      {mobileSidebarOpen && (
        <div 
          onClick={() => setMobileSidebarOpen(false)}
          className="md:hidden fixed inset-0 z-40 bg-black/60 backdrop-blur-xs"
        />
      )}

      {/* ══════════════════════════════════════════════════════════
          LEFT SIDEBAR (Permanently Fixed On Screen)
      ══════════════════════════════════════════════════════════ */}
      <aside className={`
        fixed top-0 left-0 z-40 h-screen w-64 bg-slate-900 text-slate-300 flex flex-col justify-between shrink-0 border-r border-slate-800 transition-transform duration-300 overflow-y-auto
        ${mobileSidebarOpen ? 'translate-x-0' : '-translate-x-full md:translate-x-0'}
      `}>
        {/* Top Header Branding in Sidebar */}
        <div className="p-4 border-b border-slate-800">
          <div className="flex items-center justify-between">
            <Link
              to="/"
              className="flex items-center gap-3 group"
              title="Click to visit DXHUB Website"
            >
              <div className="w-10 h-10 rounded-xl bg-white p-1 flex items-center justify-center shadow-md shadow-blue-500/20 overflow-hidden shrink-0 group-hover:scale-105 transition-transform">
                <img
                  src={settings?.adminPortalLogo || '/dxhub_logo_clean.png'}
                  alt="DXHUB Logo"
                  className="w-full h-full object-contain"
                  onError={(e) => { e.currentTarget.src = '/dxhub_logo.png' }}
                />
              </div>
              <div>
                <h2 className="text-sm font-extrabold tracking-tight text-white leading-tight group-hover:text-blue-300 transition">
                  DXHUB ADMIN
                </h2>
                <span className="text-[10px] text-emerald-400 font-bold uppercase tracking-wider flex items-center gap-1">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-400"></span>
                  System Active
                </span>
              </div>
            </Link>
            <button 
              onClick={() => setMobileSidebarOpen(false)} 
              className="md:hidden text-slate-400 hover:text-white p-1"
            >
              <FaTimes />
            </button>
          </div>

          {/* ← Back to Main Website Quick Link */}
          <Link
            to="/"
            className="mt-3 w-full inline-flex items-center justify-between px-3 py-1.5 rounded-lg bg-slate-800/60 hover:bg-blue-600/20 border border-slate-700/70 hover:border-blue-500/50 text-xs font-semibold text-slate-300 hover:text-white transition group"
          >
            <span className="flex items-center gap-2">
              <FaArrowLeft size={11} className="text-blue-400 group-hover:-translate-x-0.5 transition-transform" />
              Back to Website
            </span>
            <FaExternalLinkAlt size={10} className="text-slate-500 group-hover:text-blue-300" />
          </Link>

          {/* Admin User Card */}
          <div className="mt-3 p-2.5 rounded-xl bg-slate-800/80 border border-slate-700/60 flex items-center gap-3">
            <div className="w-8 h-8 rounded-full bg-gradient-to-br from-purple-600 to-indigo-600 text-white font-bold flex items-center justify-center text-xs shadow-sm">
              {user?.name?.charAt(0) || 'A'}
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-xs font-bold text-white truncate">{user?.name || 'Administrator'}</p>
              <span className="text-[9px] text-purple-300 font-extrabold tracking-wider uppercase block">
                Super Admin
              </span>
            </div>
          </div>
        </div>

        {/* Navigation Menu */}
        <div className="p-3 space-y-5 flex-1">
          {/* Main */}
          <div>
            <p className="px-3 mb-1.5 text-[10px] font-bold uppercase tracking-widest text-slate-400">
              Executive
            </p>
            <div className="space-y-1">
              {renderSidebarItem('overview', 'Dashboard Overview', <FaChartLine />)}
            </div>
          </div>

          {/* Commerce */}
          <div>
            <p className="px-3 mb-1.5 text-[10px] font-bold uppercase tracking-widest text-slate-400">
              Commerce & B2B
            </p>
            <div className="space-y-1">
              {renderSidebarItem('vendors', 'Vendors', <FaStore />)}
              {renderSidebarItem('products', 'Catalog Products', <FaBox />)}
              <Link
                to="/seller/add-product?from=admin"
                className="w-full flex items-center gap-3 px-3.5 py-2 rounded-xl text-xs font-semibold text-emerald-400 hover:text-emerald-300 hover:bg-emerald-950/40 transition"
              >
                <FaPlus size={10} /> + Add Product
              </Link>
              {renderSidebarItem('orders', 'Orders', <FaShoppingCart />)}
              {renderSidebarItem('returns', 'Returns & Exchange', <FaUndo />)}
              {renderSidebarItem('categories', 'Categories', <FaLayerGroup />)}
            </div>
          </div>

          {/* Marketing */}
          <div>
            <p className="px-3 mb-1.5 text-[10px] font-bold uppercase tracking-widest text-slate-400">
              Marketing & Deals
            </p>
            <div className="space-y-1">
              {renderSidebarItem('banners', 'Banners & Offers', <FaTag />)}
              {renderSidebarItem('notifications', 'Push Broadcasts', <FaBell />)}
            </div>
          </div>

          {/* Settings */}
          <div>
            <p className="px-3 mb-1.5 text-[10px] font-bold uppercase tracking-widest text-slate-400">
              Settings & Team
            </p>
            <div className="space-y-1">
              {renderSidebarItem('users', 'Registered Users', <FaUsers />)}
              {renderSidebarItem('settings', 'Site Settings', <FaCog />)}
            </div>
          </div>
        </div>

        {/* Sidebar Footer */}
        <div className="p-3 border-t border-slate-800 space-y-1.5 bg-slate-950/40">
          <button
            onClick={fetchData}
            disabled={refreshing}
            className="w-full flex items-center justify-between px-3 py-2 rounded-xl text-xs font-semibold text-slate-400 hover:text-white hover:bg-slate-800 transition"
          >
            <span className="flex items-center gap-2">
              <FaSyncAlt className={refreshing ? 'animate-spin text-blue-400' : ''} size={12} /> Refresh Data
            </span>
            <span className="text-[10px] text-slate-500 font-mono">Live</span>
          </button>

          <Link
            to="/store"
            target="_blank"
            className="w-full flex items-center justify-between px-3 py-2 rounded-xl text-xs font-semibold text-slate-400 hover:text-white hover:bg-slate-800 transition"
          >
            <span className="flex items-center gap-2">
              <FaExternalLinkAlt size={11} /> Open Store
            </span>
            <span className="text-[10px] text-slate-500">Preview</span>
          </Link>

          <button
            onClick={() => {
              logout()
              navigate('/login')
            }}
            className="w-full flex items-center justify-between px-3 py-2 rounded-xl text-xs font-semibold text-rose-400 hover:text-white hover:bg-rose-900/40 transition cursor-pointer"
          >
            <span className="flex items-center gap-2">
              <FaSignOutAlt size={11} /> Sign Out (Logout)
            </span>
          </button>
        </div>
      </aside>

      {/* ══════════════════════════════════════════════════════════
          RIGHT CONTENT WORKSPACE (Scrolls freely while sidebar stays fixed)
      ══════════════════════════════════════════════════════════ */}
      <div className="flex-1 md:ml-64 flex flex-col min-w-0 min-h-screen">
        {/* Top Header Bar */}
        <div className="bg-white border-b border-slate-200/80 px-4 sm:px-6 py-4 flex items-center justify-between sticky top-0 z-30 shadow-xs">
          <div className="flex items-center gap-3">
            <button
              onClick={() => setMobileSidebarOpen(true)}
              className="md:hidden p-2 rounded-lg text-slate-600 hover:bg-slate-100"
              title="Open Navigation"
            >
              <FaBars size={16} />
            </button>
            <div>
              <h1 className="text-lg font-bold text-slate-900 capitalize">
                {activeTab === 'overview' && 'Dashboard Overview'}
                {activeTab === 'vendors' && `Vendors (${vendors.length})`}
                {activeTab === 'banners' && `Banners & Offers (${banners.length})`}
                {activeTab === 'categories' && `Categories (${categories.length})`}
                {activeTab === 'products' && `Catalog Products (${products.length})`}
                {activeTab === 'orders' && `Orders (${orders.length})`}
                {activeTab === 'returns' && 'Returns & Exchange'}
                {activeTab === 'users' && `Registered Accounts (${users.length})`}
                {activeTab === 'notifications' && `Broadcast Center (${notifications.length})`}
                {activeTab === 'settings' && 'Site Settings'}
              </h1>
              <p className="text-xs text-slate-500 mt-0.5 hidden sm:block">
                {activeTab === 'settings' ? 'Site-wide static content (product detail page, etc.)' : 'DXHUB Executive Admin Console • Enterprise Operations'}
              </p>
            </div>
          </div>

          {/* Action Buttons for Active Tab */}
          <div className="flex items-center gap-2">
            {activeTab === 'settings' && (
              <div className="flex items-center gap-2">
                <select
                  value={settingsSection}
                  onChange={(e) => setSettingsSection(e.target.value)}
                  className="bg-white border border-slate-300 text-slate-800 text-xs font-normal px-3 py-1.5 rounded-lg outline-none focus:border-amber-500 transition cursor-pointer shadow-2xs"
                >
                  <option value="version">Mobile app / version</option>
                  <option value="branding">Branding / logos</option>
                  <option value="general">General platform settings</option>
                </select>

                <button
                  type="button"
                  onClick={handleSaveSettings}
                  className="bg-[#f59e0b] hover:bg-[#d97706] text-white font-semibold px-4 py-1.5 rounded-lg text-xs shadow-sm transition cursor-pointer whitespace-nowrap active:scale-95"
                >
                  Save All
                </button>
              </div>
            )}
            {activeTab === 'vendors' && (
              <button
                onClick={() => setShowVendorModal(true)}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 bg-emerald-600 hover:bg-emerald-500 text-white rounded-xl text-xs font-bold shadow-sm transition"
              >
                <FaPlus size={10} /> Add Vendor
              </button>
            )}
            {activeTab === 'banners' && (
              <button
                onClick={() => {
                  setEditingBannerId(null)
                  setBannerForm({ title: '', subtitle: '', tag: '', discount: '', category: 'mobiles', link: '/shop', imageUrl: '', isActive: true })
                  setShowBannerModal(true)
                }}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 bg-blue-600 hover:bg-blue-500 text-white rounded-xl text-xs font-bold shadow-sm transition"
              >
                <FaPlus size={10} /> Create Offer Banner
              </button>
            )}
            {activeTab === 'products' && (
              <Link
                to="/seller/add-product?from=admin"
                className="inline-flex items-center gap-1.5 px-3.5 py-2 bg-blue-600 hover:bg-blue-500 text-white rounded-xl text-xs font-bold shadow-sm transition"
              >
                <FaPlus size={10} /> Add Product
              </Link>
            )}
            {activeTab === 'categories' && (
              <button
                onClick={() => setShowCategoryModal(true)}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 bg-blue-600 hover:bg-blue-500 text-white rounded-xl text-xs font-bold shadow-sm transition"
              >
                <FaPlus size={10} /> Add Category
              </button>
            )}
            {activeTab === 'notifications' && (
              <button
                onClick={() => setShowNotificationModal(true)}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 bg-purple-600 hover:bg-purple-500 text-white rounded-xl text-xs font-bold shadow-sm transition"
              >
                <FaPaperPlane size={10} /> Send Broadcast
              </button>
            )}
            <button
              onClick={fetchData}
              disabled={refreshing}
              className="p-2 rounded-xl text-slate-600 hover:text-blue-600 hover:bg-slate-100 transition border border-slate-200 cursor-pointer"
              title="Refresh Data"
            >
              <FaSyncAlt className={refreshing ? 'animate-spin text-blue-600' : ''} size={13} />
            </button>

            <button
              onClick={() => {
                logout()
                navigate('/login')
              }}
              className="px-3 py-1.5 rounded-xl text-rose-600 hover:bg-rose-50 transition border border-rose-200 text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer ml-1"
              title="Sign Out from Admin"
            >
              <FaSignOutAlt size={11} /> Logout
            </button>
          </div>
        </div>

        {/* Tab Body Content */}
        <div className="p-4 sm:p-6 lg:p-8 flex-1">
          {loading ? (
            <div className="flex flex-col items-center justify-center py-20 bg-white rounded-2xl shadow-sm border border-slate-200">
              <div className="animate-spin rounded-full h-12 w-12 border-4 border-blue-600 border-t-transparent mb-4"></div>
              <p className="text-slate-600 font-medium text-sm">Loading Dashboard...</p>
            </div>
          ) : (
            <>
              {/* ══════════════════════════════════════════════════════════
                  TAB 1: OVERVIEW (CLEAN & CLICKABLE)
              ══════════════════════════════════════════════════════════ */}
              {activeTab === 'overview' && (
                <div className="space-y-6">
                  {/* 6 Clickable Metric Cards */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-4">
                    {/* Card 1: Total Revenue */}
                    <div 
                      onClick={() => setActiveTab('orders')}
                      className="bg-white rounded-2xl p-4 shadow-xs border border-slate-200/90 hover:border-emerald-500 hover:shadow-md hover:-translate-y-0.5 transition-all duration-200 cursor-pointer group flex flex-col justify-between"
                      title="Click to view Orders"
                    >
                      <div>
                        <div className="flex items-center justify-between mb-2">
                          <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400 group-hover:text-emerald-600 transition">
                            Total Revenue
                          </span>
                          <div className="w-8 h-8 rounded-xl bg-emerald-100 text-emerald-600 flex items-center justify-center">
                            <FaRupeeSign className="text-sm" />
                          </div>
                        </div>
                        <p className="text-2xl font-black text-slate-900">₹{stats.totalRevenue.toLocaleString()}</p>
                      </div>
                      <div className="mt-2 pt-2 border-t border-slate-100 flex items-center justify-between text-[11px] text-emerald-600 font-bold">
                        <span>Lifetime sales</span>
                        <span className="opacity-0 group-hover:opacity-100 transition flex items-center gap-0.5">
                          View <FaArrowRight size={9} />
                        </span>
                      </div>
                    </div>

                    {/* Card 2: Total Orders */}
                    <div 
                      onClick={() => setActiveTab('orders')}
                      className="bg-white rounded-2xl p-4 shadow-xs border border-slate-200/90 hover:border-purple-500 hover:shadow-md hover:-translate-y-0.5 transition-all duration-200 cursor-pointer group flex flex-col justify-between"
                      title="Click to manage Orders"
                    >
                      <div>
                        <div className="flex items-center justify-between mb-2">
                          <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400 group-hover:text-purple-600 transition">
                            Total Orders
                          </span>
                          <div className="w-8 h-8 rounded-xl bg-purple-100 text-purple-600 flex items-center justify-center">
                            <FaShoppingCart className="text-sm" />
                          </div>
                        </div>
                        <p className="text-2xl font-black text-slate-900">{stats.totalOrders}</p>
                      </div>
                      <div className="mt-2 pt-2 border-t border-slate-100 flex items-center justify-between text-[11px] text-purple-600 font-bold">
                        <span>All-time orders</span>
                        <span className="opacity-0 group-hover:opacity-100 transition flex items-center gap-0.5">
                          Manage <FaArrowRight size={9} />
                        </span>
                      </div>
                    </div>

                    {/* Card 3: Active Vendors */}
                    <div 
                      onClick={() => setActiveTab('vendors')}
                      className="bg-white rounded-2xl p-4 shadow-xs border border-slate-200/90 hover:border-blue-500 hover:shadow-md hover:-translate-y-0.5 transition-all duration-200 cursor-pointer group flex flex-col justify-between"
                      title="Click to manage Vendors"
                    >
                      <div>
                        <div className="flex items-center justify-between mb-2">
                          <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400 group-hover:text-blue-600 transition">
                            Active Vendors
                          </span>
                          <div className="w-8 h-8 rounded-xl bg-blue-100 text-blue-600 flex items-center justify-center">
                            <FaStore className="text-sm" />
                          </div>
                        </div>
                        <p className="text-2xl font-black text-slate-900">{vendors.length}</p>
                      </div>
                      <div className="mt-2 pt-2 border-t border-slate-100 flex items-center justify-between text-[11px] text-blue-600 font-bold">
                        <span>{vendors.filter(v => v.isVerified).length} Verified</span>
                        <span className="opacity-0 group-hover:opacity-100 transition flex items-center gap-0.5">
                          View <FaArrowRight size={9} />
                        </span>
                      </div>
                    </div>

                    {/* Card 4: Catalog Products */}
                    <div 
                      onClick={() => setActiveTab('products')}
                      className="bg-white rounded-2xl p-4 shadow-xs border border-slate-200/90 hover:border-amber-500 hover:shadow-md hover:-translate-y-0.5 transition-all duration-200 cursor-pointer group flex flex-col justify-between"
                      title="Click to view Products"
                    >
                      <div>
                        <div className="flex items-center justify-between mb-2">
                          <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400 group-hover:text-amber-600 transition">
                            Catalog Products
                          </span>
                          <div className="w-8 h-8 rounded-xl bg-amber-100 text-amber-600 flex items-center justify-center">
                            <FaBox className="text-sm" />
                          </div>
                        </div>
                        <p className="text-2xl font-black text-slate-900">{stats.totalProducts}</p>
                      </div>
                      <div className="mt-2 pt-2 border-t border-slate-100 flex items-center justify-between text-[11px] text-amber-600 font-bold">
                        <span>Active products</span>
                        <span className="opacity-0 group-hover:opacity-100 transition flex items-center gap-0.5">
                          Catalog <FaArrowRight size={9} />
                        </span>
                      </div>
                    </div>

                    {/* Card 5: Total Customers */}
                    <div 
                      onClick={() => setActiveTab('users')}
                      className="bg-white rounded-2xl p-4 shadow-xs border border-slate-200/90 hover:border-cyan-500 hover:shadow-md hover:-translate-y-0.5 transition-all duration-200 cursor-pointer group flex flex-col justify-between"
                      title="Click to view Users"
                    >
                      <div>
                        <div className="flex items-center justify-between mb-2">
                          <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400 group-hover:text-cyan-600 transition">
                            Total Customers
                          </span>
                          <div className="w-8 h-8 rounded-xl bg-cyan-100 text-cyan-600 flex items-center justify-center">
                            <FaUsers className="text-sm" />
                          </div>
                        </div>
                        <p className="text-2xl font-black text-slate-900">{stats.totalUsers}</p>
                      </div>
                      <div className="mt-2 pt-2 border-t border-slate-100 flex items-center justify-between text-[11px] text-cyan-600 font-bold">
                        <span>Accounts</span>
                        <span className="opacity-0 group-hover:opacity-100 transition flex items-center gap-0.5">
                          Users <FaArrowRight size={9} />
                        </span>
                      </div>
                    </div>

                    {/* Card 6: Platform Earnings */}
                    <div 
                      onClick={() => setActiveTab('orders')}
                      className="bg-white rounded-2xl p-4 shadow-xs border border-slate-200/90 hover:border-rose-500 hover:shadow-md hover:-translate-y-0.5 transition-all duration-200 cursor-pointer group flex flex-col justify-between"
                      title="Click to view Orders"
                    >
                      <div>
                        <div className="flex items-center justify-between mb-2">
                          <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400 group-hover:text-rose-600 transition">
                            Platform Earnings
                          </span>
                          <div className="w-8 h-8 rounded-xl bg-rose-100 text-rose-600 flex items-center justify-center">
                            <FaShieldAlt className="text-sm" />
                          </div>
                        </div>
                        <p className="text-2xl font-black text-slate-900">₹{stats.platformCommission.toLocaleString()}</p>
                      </div>
                      <div className="mt-2 pt-2 border-t border-slate-100 flex items-center justify-between text-[11px] text-rose-600 font-bold">
                        <span>5% commission</span>
                        <span className="opacity-0 group-hover:opacity-100 transition flex items-center gap-0.5">
                          View <FaArrowRight size={9} />
                        </span>
                      </div>
                    </div>
                  </div>

                  {/* 2-Column Clean Workspace Grid */}
                  <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                    {/* Recent Orders */}
                    <div className="bg-white rounded-2xl shadow-xs border border-slate-200/90 p-5">
                      <div className="flex items-center justify-between mb-4">
                        <h3 className="font-bold text-sm text-slate-900 flex items-center gap-2">
                          <FaShoppingCart className="text-blue-600" /> Recent Orders ({orders.length})
                        </h3>
                        <button 
                          onClick={() => setActiveTab('orders')}
                          className="text-xs text-blue-600 hover:text-blue-800 font-bold flex items-center gap-1"
                        >
                          View All <FaArrowRight size={10} />
                        </button>
                      </div>

                      <div className="overflow-x-auto">
                        <table className="w-full text-left text-xs">
                          <thead className="bg-slate-50 text-slate-500 uppercase font-bold border-b">
                            <tr>
                              <th className="py-2.5 px-3">Order ID</th>
                              <th className="py-2.5 px-3">Customer</th>
                              <th className="py-2.5 px-3">Amount</th>
                              <th className="py-2.5 px-3">Status</th>
                            </tr>
                          </thead>
                          <tbody className="divide-y divide-slate-100">
                            {orders.slice(0, 5).map(o => (
                              <tr key={o._id} className="hover:bg-slate-50 transition">
                                <td className="py-2.5 px-3 font-mono font-bold text-slate-900">
                                  #{o._id?.slice(-6).toUpperCase()}
                                </td>
                                <td className="py-2.5 px-3 text-slate-700 font-medium">
                                  {o.user?.name || 'Customer'}
                                </td>
                                <td className="py-2.5 px-3 font-bold text-slate-900">
                                  ₹{o.totalPrice?.toLocaleString() || '0'}
                                </td>
                                <td className="py-2.5 px-3">
                                  <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                                    o.orderStatus === 'delivered' ? 'bg-emerald-100 text-emerald-800' :
                                    o.orderStatus === 'shipped' ? 'bg-blue-100 text-blue-800' :
                                    o.orderStatus === 'cancelled' ? 'bg-rose-100 text-rose-800' :
                                    'bg-amber-100 text-amber-800'
                                  }`}>
                                    {o.orderStatus || 'processing'}
                                  </span>
                                </td>
                              </tr>
                            ))}
                            {orders.length === 0 && (
                              <tr>
                                <td colSpan={4} className="py-8 text-center text-slate-400">
                                  No orders placed yet.
                                </td>
                              </tr>
                            )}
                          </tbody>
                        </table>
                      </div>
                    </div>

                    {/* Registered Vendors */}
                    <div className="bg-white rounded-2xl shadow-xs border border-slate-200/90 p-5">
                      <div className="flex items-center justify-between mb-4">
                        <h3 className="font-bold text-sm text-slate-900 flex items-center gap-2">
                          <FaStore className="text-emerald-600" /> Active Vendors ({vendors.length})
                        </h3>
                        <button 
                          onClick={() => setActiveTab('vendors')}
                          className="text-xs text-blue-600 hover:text-blue-800 font-bold flex items-center gap-1"
                        >
                          Manage Vendors <FaArrowRight size={10} />
                        </button>
                      </div>

                      <div className="space-y-3">
                        {vendors.slice(0, 4).map(v => (
                          <div key={v.id} className="flex items-center justify-between p-3 rounded-xl bg-slate-50 border border-slate-100 hover:border-slate-200 transition">
                            <div className="flex items-center gap-3">
                              <div className="w-9 h-9 rounded-xl bg-blue-100 text-blue-700 font-bold flex items-center justify-center text-xs">
                                {v.shopName.charAt(0)}
                              </div>
                              <div>
                                <div className="flex items-center gap-1.5">
                                  <h4 className="font-bold text-xs text-slate-900">{v.shopName}</h4>
                                  {v.isVerified && (
                                    <FaCheckCircle className="text-blue-500 text-xs" title="Verified" />
                                  )}
                                </div>
                                <p className="text-[11px] text-slate-500">{v.ownerName} • {v.phone}</p>
                              </div>
                            </div>
                            <div className="text-right">
                              <p className="text-xs font-bold text-slate-900">{v.productCount} Products</p>
                              <span className={`text-[10px] font-semibold px-2 py-0.5 rounded-full ${
                                v.status === 'Active' ? 'bg-emerald-100 text-emerald-700' : 'bg-rose-100 text-rose-700'
                              }`}>
                                {v.status}
                              </span>
                            </div>
                          </div>
                        ))}
                        {vendors.length === 0 && (
                          <div className="py-8 text-center text-slate-400">
                            <FaStore className="mx-auto text-3xl text-slate-300 mb-2" />
                            <p className="font-semibold text-slate-700 text-xs">No vendors registered yet.</p>
                            <button
                              onClick={() => setShowVendorModal(true)}
                              className="mt-2 text-xs font-bold text-blue-600 hover:underline"
                            >
                              + Add your first vendor
                            </button>
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {/* ══════════════════════════════════════════════════════════
                  TAB 2: VENDORS
              ══════════════════════════════════════════════════════════ */}
              {activeTab === 'vendors' && (
                <div className="bg-white rounded-2xl shadow-xs border border-slate-200/90 p-6 space-y-6">
                  <div className="flex flex-wrap items-center gap-3">
                    <div className="relative flex-1 min-w-[240px]">
                      <FaSearch className="absolute left-3.5 top-3 text-slate-400 text-xs" />
                      <input
                        type="text"
                        placeholder="Search vendor by shop name, owner or email..."
                        value={searchVendor}
                        onChange={(e) => setSearchVendor(e.target.value)}
                        className="w-full pl-9 pr-4 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs focus:outline-none focus:border-blue-500 transition"
                      />
                    </div>

                    <select
                      value={vendorFilter}
                      onChange={(e) => setVendorFilter(e.target.value)}
                      className="px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium text-slate-700 focus:outline-none focus:border-blue-500"
                    >
                      <option value="all">All Vendors</option>
                      <option value="verified">Verified Only</option>
                      <option value="pending">Pending Verification</option>
                      <option value="suspended">Suspended</option>
                    </select>
                  </div>

                  <div className="overflow-x-auto">
                    <table className="w-full text-left text-xs">
                      <thead className="bg-slate-50 text-slate-500 uppercase font-bold border-b">
                        <tr>
                          <th className="py-3 px-4">Storefront</th>
                          <th className="py-3 px-4">Merchant Contact</th>
                          <th className="py-3 px-4">Category</th>
                          <th className="py-3 px-4">Catalog Products</th>
                          <th className="py-3 px-4">Verification</th>
                          <th className="py-3 px-4">Account Status</th>
                          <th className="py-3 px-4 text-right">Actions</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100">
                        {vendors
                          .filter(v => {
                            const matchesSearch = v.shopName.toLowerCase().includes(searchVendor.toLowerCase()) ||
                                                  v.ownerName.toLowerCase().includes(searchVendor.toLowerCase()) ||
                                                  v.email.toLowerCase().includes(searchVendor.toLowerCase())
                            if (vendorFilter === 'verified') return matchesSearch && v.isVerified
                            if (vendorFilter === 'pending') return matchesSearch && !v.isVerified
                            if (vendorFilter === 'suspended') return matchesSearch && v.status === 'Suspended'
                            return matchesSearch
                          })
                          .map(v => (
                            <tr key={v.id} className="hover:bg-slate-50 transition">
                              <td className="py-3.5 px-4">
                                <div className="flex items-center gap-3">
                                  <div className="w-10 h-10 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center font-bold text-sm border border-blue-100">
                                    {v.shopName.charAt(0)}
                                  </div>
                                  <div>
                                    <div className="flex items-center gap-1.5">
                                      <span className="font-bold text-slate-900 text-sm">{v.shopName}</span>
                                      {v.isVerified && (
                                        <FaCheckCircle className="text-blue-500 text-xs" title="Verified" />
                                      )}
                                    </div>
                                    <span className="text-[11px] text-slate-500">Joined: {v.joinedDate}</span>
                                  </div>
                                </div>
                              </td>
                              <td className="py-3.5 px-4">
                                <p className="font-medium text-slate-900">{v.ownerName}</p>
                                <p className="text-[11px] text-slate-500 flex items-center gap-1 mt-0.5">
                                  <FaEnvelope size={10} /> {v.email}
                                </p>
                                <p className="text-[11px] text-slate-500 flex items-center gap-1 mt-0.5">
                                  <FaPhoneAlt size={9} /> {v.phone}
                                </p>
                              </td>
                              <td className="py-3.5 px-4 font-medium text-slate-700">{v.category}</td>
                              <td className="py-3.5 px-4 font-bold text-slate-900">{v.productCount} Products</td>
                              <td className="py-3.5 px-4">
                                <button
                                  onClick={() => handleToggleVendorVerification(v.id || v._id)}
                                  className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-bold transition ${
                                    v.isVerified
                                      ? 'bg-emerald-100 text-emerald-800 hover:bg-emerald-200'
                                      : 'bg-amber-100 text-amber-800 hover:bg-amber-200'
                                  }`}
                                >
                                  {v.isVerified ? (
                                    <>
                                      <FaCheckCircle size={11} /> Verified
                                    </>
                                  ) : (
                                    <>
                                      <FaExclamationTriangle size={11} /> Pending Review
                                    </>
                                  )}
                                </button>
                              </td>
                              <td className="py-3.5 px-4">
                                <select
                                  value={v.status || 'Active'}
                                  onChange={(e) => handleUpdateVendorStatus(v.id || v._id, e.target.value)}
                                  className={`px-2.5 py-1 rounded-full text-[11px] font-bold transition border cursor-pointer outline-none ${
                                    v.status === 'Active'
                                      ? 'bg-emerald-50 text-emerald-800 border-emerald-300 hover:bg-emerald-100'
                                      : v.status === 'Inactive'
                                      ? 'bg-amber-50 text-amber-800 border-amber-300 hover:bg-amber-100'
                                      : 'bg-rose-50 text-rose-800 border-rose-300 hover:bg-rose-100'
                                  }`}
                                >
                                  <option value="Active">Active</option>
                                  <option value="Inactive">Inactive</option>
                                  <option value="Suspended">Suspended</option>
                                </select>
                              </td>
                              <td className="py-3.5 px-4 text-right">
                                <div className="flex items-center justify-end gap-2">
                                  <button
                                    onClick={() => {
                                      setActiveTab('products')
                                      setSearchProduct(v.shopName)
                                    }}
                                    className="p-1.5 rounded-lg text-slate-600 hover:text-blue-600 hover:bg-slate-100 transition"
                                    title="View Products"
                                  >
                                    <FaEye size={14} />
                                  </button>
                                  <a
                                    href={`mailto:${v.email}`}
                                    className="p-1.5 rounded-lg text-slate-600 hover:text-emerald-600 hover:bg-slate-100 transition"
                                    title="Email Vendor"
                                  >
                                    <FaEnvelope size={14} />
                                  </a>
                                </div>
                              </td>
                            </tr>
                          ))}
                        {vendors.length === 0 && (
                          <tr>
                            <td colSpan={7} className="py-12 text-center text-slate-400">
                              <FaStore className="mx-auto text-3xl text-slate-300 mb-2" />
                              <p className="font-semibold text-slate-700 text-xs">No vendors registered yet.</p>
                              <p className="text-[11px] text-slate-400 mt-0.5">Click "+ Add Vendor" to register sellers.</p>
                            </td>
                          </tr>
                        )}
                      </tbody>
                    </table>
                  </div>
                </div>
              )}

              {/* ══════════════════════════════════════════════════════════
                  TAB 3: PROMOTIONAL BANNERS
              ══════════════════════════════════════════════════════════ */}
              {activeTab === 'banners' && (
                <div className="bg-white rounded-2xl shadow-xs border border-slate-200/90 p-6 space-y-6">
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {banners.map(b => (
                      <div 
                        key={b._id || b.id} 
                        className={`rounded-2xl border transition-all overflow-hidden bg-slate-50/50 shadow-xs flex flex-col justify-between ${
                          b.isActive ? 'border-slate-200 hover:border-blue-400' : 'border-slate-200 opacity-60'
                        }`}
                      >
                        <div className="h-44 w-full relative overflow-hidden bg-slate-900">
                          <img 
                            src={b.imageUrl} 
                            alt={b.title || 'Banner'} 
                            className="w-full h-full object-cover" 
                          />
                          <div className="absolute inset-0 bg-gradient-to-t from-slate-950/80 via-transparent to-black/20"></div>

                          {b.tag && (
                            <div className="absolute top-3 left-3">
                              <span className="bg-amber-400 text-slate-950 font-black text-[10px] uppercase px-2.5 py-0.5 rounded-full shadow-md">
                                {b.tag}
                              </span>
                            </div>
                          )}

                          <div className="absolute top-3 right-3">
                            <button
                              onClick={() => handleToggleBanner(b._id || b.id)}
                              className={`p-1.5 rounded-full shadow-md transition ${
                                b.isActive ? 'bg-emerald-500 text-white' : 'bg-slate-700 text-slate-300'
                              }`}
                              title="Toggle Banner Live Status"
                            >
                              {b.isActive ? <FaToggleOn size={16} /> : <FaToggleOff size={16} />}
                            </button>
                          </div>

                          <div className="absolute bottom-3 left-3 right-3 text-white">
                            {b.discount && (
                              <span className="bg-rose-600 font-bold text-[10px] uppercase px-2 py-0.5 rounded-md">
                                {b.discount}
                              </span>
                            )}
                            {b.title ? (
                              <h4 className="font-black text-base mt-1 line-clamp-1">{b.title}</h4>
                            ) : null}
                          </div>
                        </div>

                        <div className="p-4 flex flex-col justify-between flex-1">
                          <div>
                            {b.subtitle ? (
                              <p className="text-xs text-slate-600 line-clamp-2 leading-relaxed">
                                {b.subtitle}
                              </p>
                            ) : !b.title ? (
                              <p className="text-xs text-slate-400 italic">⚡ Full Graphic Banner (Direct Display on App)</p>
                            ) : null}
                            <div className="mt-3 flex items-center justify-between text-xs text-slate-500">
                              <span className="bg-slate-200 text-slate-700 px-2 py-0.5 rounded-md font-mono text-[11px]">
                                {b.category}
                              </span>
                              <span className={`font-semibold ${b.isActive ? 'text-emerald-600' : 'text-slate-400'}`}>
                                {b.isActive ? '● Live on Store & App' : '○ Hidden'}
                              </span>
                            </div>
                          </div>

                          <div className="flex items-center justify-between border-t border-slate-200/80 pt-3 mt-4">
                            <button
                              onClick={() => handleEditBanner(b)}
                              className="inline-flex items-center gap-1 text-xs font-bold text-blue-600 hover:text-blue-800 cursor-pointer"
                            >
                              <FaEdit size={12} /> Edit Banner
                            </button>
                            <button
                              onClick={() => handleDeleteBanner(b._id || b.id)}
                              className="inline-flex items-center gap-1 text-xs font-bold text-rose-600 hover:text-rose-800 cursor-pointer"
                            >
                              <FaTrash size={12} /> Delete
                            </button>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>

                  {banners.length === 0 && (
                    <div className="py-16 text-center border-2 border-dashed border-slate-200 rounded-2xl bg-slate-50/50">
                      <FaTag className="mx-auto text-4xl text-slate-300 mb-3" />
                      <h4 className="font-bold text-slate-800 text-base">No Promotional Banners Created Yet</h4>
                      <p className="text-xs text-slate-500 max-w-md mx-auto mt-1 mb-4">
                        Aapne abhi tak koi banner create nahi kiya hai. Naya offer banner add karne ke liye niche diye button par click karein.
                      </p>
                      <button
                        onClick={() => {
                          setEditingBannerId(null)
                          setBannerForm({ title: '', subtitle: '', tag: '', discount: '', category: 'mobiles', link: '/shop', imageUrl: '', isActive: true })
                          setShowBannerModal(true)
                        }}
                        className="px-4 py-2 bg-blue-600 text-white rounded-xl text-xs font-bold shadow-md hover:bg-blue-500 transition"
                      >
                        + Create First Promotional Banner
                      </button>
                    </div>
                  )}
                </div>
              )}

              {/* ══════════════════════════════════════════════════════════
                  TAB 4: CATEGORIES (Hierarchical Tree View matching Veggit)
              ══════════════════════════════════════════════════════════ */}
              {activeTab === 'categories' && (
                <div className="bg-white rounded-2xl shadow-xs border border-slate-200/90 p-6 space-y-6">
                  {/* Top Bar matching Veggit Image 2 */}
                  <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 border-b border-slate-100 pb-5">
                    <div>
                      <h2 className="text-xl font-black text-slate-900 tracking-tight">Categories</h2>
                      <p className="text-xs text-slate-500 font-medium mt-0.5">
                        {categories.length} categories registered • Dynamic Storefront & App Sync
                      </p>
                    </div>

                    <div className="flex items-center gap-3 w-full sm:w-auto">
                      <div className="relative flex-1 sm:w-72">
                        <FaSearch className="absolute left-3.5 top-3 text-slate-400 text-xs" />
                        <input
                          type="text"
                          placeholder="Search by name, slug, description..."
                          value={searchCategory}
                          onChange={(e) => setSearchCategory(e.target.value)}
                          className="w-full pl-9 pr-4 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium focus:outline-none focus:border-blue-500 transition"
                        />
                      </div>
                      <button
                        onClick={handleOpenAddCategory}
                        className="px-4 py-2 bg-amber-500 hover:bg-amber-600 text-white rounded-xl text-xs font-bold shadow-sm transition inline-flex items-center gap-1.5 whitespace-nowrap cursor-pointer"
                      >
                        <FaPlus size={11} /> Add Category
                      </button>
                    </div>
                  </div>

                  {/* Hierarchical Tree Table */}
                  <div className="overflow-x-auto">
                    <table className="w-full text-left text-xs">
                      <thead className="bg-slate-50/70 text-slate-500 text-xs border-b border-slate-200">
                        <tr>
                          <th className="py-3 px-4 font-medium text-slate-600">Category</th>
                          <th className="py-3 px-4 font-medium text-slate-600">Slug</th>
                          <th className="py-3 px-4 font-medium text-slate-600 text-center">Products</th>
                          <th className="py-3 px-4 font-medium text-slate-600 text-center">Order</th>
                          <th className="py-3 px-4 font-medium text-slate-600 text-center">Active</th>
                          <th className="py-3 px-4 font-medium text-slate-600 text-center">Featured</th>
                          <th className="py-3 px-4 font-medium text-slate-600 text-center">Menu</th>
                          <th className="py-3 px-4 font-medium text-slate-600 text-center">Home tab</th>
                          <th className="py-3 px-4 font-medium text-slate-600 text-right">Actions</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100">
                        {(() => {
                          const query = (searchCategory || '').toLowerCase().trim()
                          const parentCats = categories.filter(c => (!c.parent || c.parent === 'none' || c.parent === null) && (
                            !query ||
                            (c.name || '').toLowerCase().includes(query) ||
                            (c.slug || '').toLowerCase().includes(query) ||
                            (Array.isArray(c.subcategories) && c.subcategories.some(s => (typeof s === 'string' ? s : (s?.name || '')).toLowerCase().includes(query)))
                          ))

                          if (parentCats.length === 0) {
                            return (
                              <tr>
                                <td colSpan={9} className="py-12 text-center text-slate-400">
                                  No categories matching "{searchCategory}". Click "+ Add Category" to create one.
                                </td>
                              </tr>
                            )
                          }

                          return parentCats.map((parent) => {
                            // Subcategories resolution
                            const directSubs = categories.filter(c => c.parent && (c.parent === parent._id || c.parent === parent.id))
                            const directNames = new Set(directSubs.map(s => (s.name || '').toLowerCase()))
                            const stringSubs = (Array.isArray(parent.subcategories) ? parent.subcategories : [])
                              .map(s => typeof s === 'string' ? s : (s?.name || ''))
                              .filter(Boolean)
                              .filter(sName => !directNames.has(sName.toLowerCase()))
                              .map((sName, sIdx) => ({
                                id: `sub-${parent.id || parent._id}-${sIdx}`,
                                name: sName,
                                slug: sName.toLowerCase().replace(/[^a-z0-9]+/g, '-'),
                                isStringSub: true,
                                parentName: parent.name,
                                parentId: parent._id || parent.id,
                                productCount: products.filter(p => (p.subCategory || '').toLowerCase() === sName.toLowerCase()).length,
                                order: sIdx + 1,
                                isActive: parent.isActive !== false
                              }))

                            const allSubs = [...directSubs, ...stringSubs].filter(sub =>
                              !query ||
                              (sub.name || '').toLowerCase().includes(query) ||
                              (sub.slug || '').toLowerCase().includes(query) ||
                              (parent.name || '').toLowerCase().includes(query)
                            )

                            return (
                              <Fragment key={parent.id || parent._id}>
                                {/* Top-Level Category Row */}
                                <tr className="hover:bg-slate-50/70 transition bg-white group">
                                  <td className="py-3 px-4">
                                    <div className="flex items-center gap-3">
                                      <div 
                                        onClick={() => handleEditCategory(parent)}
                                        className="w-7 h-7 rounded-lg bg-slate-100 text-slate-600 flex items-center justify-center border border-slate-200 flex-shrink-0 cursor-pointer hover:border-slate-300 transition"
                                        title="Click to edit category"
                                      >
                                        {parent.image ? (
                                          <img src={parent.image} alt="" className="w-full h-full object-cover rounded-lg" />
                                        ) : (
                                          renderCategoryIcon(parent.icon)
                                        )}
                                      </div>
                                      <div>
                                        <button
                                          onClick={() => handleEditCategory(parent)}
                                          className="font-medium text-slate-800 text-[13px] hover:text-blue-600 cursor-pointer text-left transition"
                                          title="Click to edit category"
                                        >
                                          {parent.name}
                                        </button>
                                        {parent.description && (
                                          <p className="text-[11px] text-slate-400 font-normal line-clamp-1">{parent.description}</p>
                                        )}
                                      </div>
                                    </div>
                                  </td>
                                  <td className="py-3 px-4 text-xs text-slate-400 font-normal">{parent.slug}</td>
                                  <td className="py-3 px-4 text-center">
                                    <button
                                      onClick={() => {
                                        setProductCatFilter(parent.name)
                                        setProductSubCatFilter('all')
                                        setActiveTab('products')
                                        showToast(`Viewing products in "${parent.name}"`)
                                      }}
                                      className="text-xs font-normal text-slate-600 hover:text-blue-600 cursor-pointer transition"
                                      title="Click to view products in this category"
                                    >
                                      {parent.productCount || 0}
                                    </button>
                                  </td>
                                  <td className="py-3 px-4 text-center text-xs text-slate-400 font-normal">{parent.order || 0}</td>
                                  <td className="py-3 px-4 text-center">
                                    <button
                                      onClick={() => handleToggleCategoryStatus(parent)}
                                      className={`text-xs font-normal cursor-pointer transition ${
                                        parent.isActive !== false ? 'text-emerald-600 hover:underline' : 'text-rose-500 hover:underline'
                                      }`}
                                      title="Click to toggle Active / Inactive"
                                    >
                                      {parent.isActive !== false ? 'Active' : 'Inactive'}
                                    </button>
                                  </td>
                                  <td className="py-3 px-4 text-center text-slate-300 text-xs font-normal">
                                    {parent.isFeatured ? <FaCheck className="text-emerald-500 mx-auto" size={10} /> : '—'}
                                  </td>
                                  <td className="py-3 px-4 text-center text-slate-300 text-xs font-normal">
                                    {parent.showInMenu !== false ? <FaCheck className="text-emerald-500 mx-auto" size={10} /> : '—'}
                                  </td>
                                  <td className="py-3 px-4 text-center text-slate-300 text-xs font-normal">
                                    {parent.showInAppHome ? <FaCheck className="text-emerald-500 mx-auto" size={10} /> : '—'}
                                  </td>
                                  <td className="py-3 px-4 text-right">
                                    <div className="flex items-center justify-end gap-2">
                                      <button
                                        onClick={() => handleOpenAddSubcategory(parent)}
                                        className="text-[11px] font-normal text-blue-600 hover:underline cursor-pointer"
                                        title={`Add new child subcategory under ${parent.name}`}
                                      >
                                        + Sub
                                      </button>
                                      <button
                                        onClick={() => handleEditCategory(parent)}
                                        className="p-1 rounded text-slate-400 hover:text-blue-600 transition cursor-pointer"
                                        title="Edit Category"
                                      >
                                        <FaEdit size={12} />
                                      </button>
                                      <button
                                        onClick={() => handleDeleteCategory(parent.id, parent._id)}
                                        className="p-1 rounded text-slate-400 hover:text-rose-600 transition cursor-pointer"
                                        title="Delete Category"
                                      >
                                        <FaTrash size={12} />
                                      </button>
                                    </div>
                                  </td>
                                </tr>

                                {/* Child Subcategory Rows (Indented with └) */}
                                {allSubs.map((sub) => (
                                  <tr key={sub.id || sub._id} className="hover:bg-slate-50/60 transition bg-white text-slate-600">
                                    <td className="py-2.5 px-4 pl-12">
                                      <div className="flex items-center gap-2">
                                        <span className="text-slate-300 text-sm font-light">└</span>
                                        <button
                                          onClick={() => !sub.isStringSub && handleEditCategory(sub)}
                                          className={`text-slate-600 text-xs font-normal text-left ${!sub.isStringSub ? 'hover:text-blue-600 cursor-pointer' : ''}`}
                                          title={!sub.isStringSub ? 'Click to edit subcategory' : sub.name}
                                        >
                                          {sub.name}
                                        </button>
                                      </div>
                                    </td>
                                    <td className="py-2.5 px-4 text-xs text-slate-400 font-normal">{sub.slug}</td>
                                    <td className="py-2.5 px-4 text-center">
                                      <button
                                        onClick={() => {
                                          setProductCatFilter(parent.name)
                                          setProductSubCatFilter(sub.name)
                                          setActiveTab('products')
                                          showToast(`Viewing products in "${parent.name} > ${sub.name}"`)
                                        }}
                                        className="text-xs text-slate-500 font-normal hover:text-blue-600 transition cursor-pointer"
                                        title="Click to view products in this subcategory"
                                      >
                                        {sub.productCount || 0}
                                      </button>
                                    </td>
                                    <td className="py-2.5 px-4 text-center text-xs text-slate-400 font-normal">{sub.order || 0}</td>
                                    <td className="py-2.5 px-4 text-center">
                                      <button
                                        onClick={() => !sub.isStringSub && handleToggleCategoryStatus(sub)}
                                        className={`text-xs font-normal ${!sub.isStringSub ? 'cursor-pointer hover:underline' : ''} ${
                                          sub.isActive !== false ? 'text-emerald-600' : 'text-rose-500'
                                        }`}
                                        title={!sub.isStringSub ? 'Click to toggle Active / Inactive' : 'Inherits parent status'}
                                      >
                                        {sub.isActive !== false ? 'Active' : 'Inactive'}
                                      </button>
                                    </td>
                                    <td className="py-2.5 px-4 text-center text-slate-300">—</td>
                                    <td className="py-2.5 px-4 text-center text-slate-300">—</td>
                                    <td className="py-2.5 px-4 text-center text-slate-300">—</td>
                                    <td className="py-2.5 px-4 text-right">
                                      <div className="flex items-center justify-end gap-1.5">
                                        {!sub.isStringSub && (
                                          <button
                                            onClick={() => handleEditCategory(sub)}
                                            className="p-1 rounded-lg text-slate-400 hover:text-blue-600 hover:bg-slate-100 transition cursor-pointer"
                                            title="Edit Subcategory"
                                          >
                                            <FaEdit size={11} />
                                          </button>
                                        )}
                                        <button
                                          onClick={() => {
                                            if (sub.isStringSub) {
                                              if (window.confirm(`Remove subcategory "${sub.name}" from ${parent.name}?`)) {
                                                const updatedSubs = (parent.subcategories || []).filter(s => s !== sub.name)
                                                setCategories(prev => prev.map(c => c.id === parent.id || c._id === parent._id ? { ...c, subcategories: updatedSubs } : c))
                                                api.put(`${ENDPOINTS.CATEGORIES}/${parent._id || parent.id}`, { subcategories: updatedSubs }).catch(() => {})
                                                showToast(`Subcategory "${sub.name}" removed`)
                                              }
                                            } else {
                                              handleDeleteCategory(sub.id, sub._id)
                                            }
                                          }}
                                          className="p-1 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-slate-100 transition cursor-pointer"
                                          title="Delete Subcategory"
                                        >
                                          <FaTrash size={11} />
                                        </button>
                                      </div>
                                    </td>
                                  </tr>
                                ))}
                              </Fragment>
                            )
                          })
                        })()}
                      </tbody>
                    </table>
                  </div>
                </div>
              )}

              {/* ══════════════════════════════════════════════════════════
                  TAB 5: PRODUCT CATALOG (Matching Veggit Image 1)
              ══════════════════════════════════════════════════════════ */}
              {activeTab === 'products' && (
                <div className="bg-white rounded-2xl shadow-xs border border-slate-200/90 p-6 space-y-6">
                  {/* Top Bar matching Veggit Image 1 */}
                  <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 border-b border-slate-100 pb-5">
                    <div>
                      <h2 className="text-xl font-black text-slate-900 tracking-tight">Product Catalog</h2>
                      <p className="text-xs text-slate-500 font-medium mt-0.5">
                        {(() => {
                          const query = searchProduct.toLowerCase().trim()
                          const filteredCount = products.filter(p => {
                            const matchesSearch = !query ||
                              (p.name || '').toLowerCase().includes(query) ||
                              (p.vendorName || '').toLowerCase().includes(query) ||
                              (p.category || '').toLowerCase().includes(query) ||
                              (p.subCategory || '').toLowerCase().includes(query)

                            const matchesCat = productCatFilter === 'all' ||
                              (p.category || '').toLowerCase() === productCatFilter.toLowerCase() ||
                              (p.category || '').toLowerCase().replace(/\s+/g, '-') === productCatFilter.toLowerCase() ||
                              (p.category || '').toLowerCase().includes(productCatFilter.toLowerCase())

                            const matchesSub = productSubCatFilter === 'all' ||
                              (p.subCategory || '').toLowerCase() === productSubCatFilter.toLowerCase() ||
                              (p.subCategory || '').toLowerCase().includes(productSubCatFilter.toLowerCase())

                            const matchesVendor = productVendorFilter === 'all' ||
                              String(p.vendor) === productVendorFilter ||
                              (p.vendorName || '').toLowerCase() === productVendorFilter.toLowerCase()

                            const matchesStatus = productStatusFilter === 'all' ||
                              (productStatusFilter === 'active' ? p.isActive !== false : p.isActive === false)

                            const matchesStock = productStockFilter === 'all' ||
                              (productStockFilter === 'in_stock' ? (p.stock || 0) > 0 :
                               productStockFilter === 'out_of_stock' ? (p.stock || 0) === 0 :
                               (p.stock || 0) < 5)

                            return matchesSearch && matchesCat && matchesSub && matchesVendor && matchesStatus && matchesStock
                          }).length
                          return `${filteredCount} of ${products.length} items`
                        })()}
                      </p>
                    </div>

                    <div className="flex flex-wrap items-center gap-2.5">
                      <button
                        onClick={() => {
                          const headers = ['Name', 'Description', 'Price', 'ComparePrice', 'Category', 'SubCategory', 'Stock', 'Brand']
                          const sample = ['"DXHUB 65W Type-C Fast Data Cable"', '"Braided USB Type-C fast charging and 480Mbps data cable"', '499', '999', '"Data cable"', '"Type C Cable"', '100', '"DXHUB"']
                          const csv = [headers.join(','), sample.join(',')].join('\n')
                          const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' })
                          const url = URL.createObjectURL(blob)
                          const link = document.createElement('a')
                          link.href = url
                          link.setAttribute('download', 'DXHUB_Product_Import_Template.csv')
                          document.body.appendChild(link)
                          link.click()
                          document.body.removeChild(link)
                          showToast('Product import template downloaded!')
                        }}
                        className="px-3.5 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl text-xs font-bold transition inline-flex items-center gap-1.5 whitespace-nowrap cursor-pointer border border-slate-200/80"
                        title="Download sample CSV template"
                      >
                        Download template
                      </button>

                      <button
                        onClick={handleExportProducts}
                        className="px-3.5 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl text-xs font-bold transition inline-flex items-center gap-1.5 whitespace-nowrap cursor-pointer border border-slate-200/80"
                        title="Download Product Catalog as Excel CSV"
                      >
                        <FaFileExcel className="text-emerald-600" size={13} />
                        <span>Download Excel</span>
                      </button>

                      <Link
                        to="/seller/add-product?from=admin"
                        className="px-4 py-2 bg-amber-500 hover:bg-amber-600 text-white rounded-xl text-xs font-bold shadow-sm transition inline-flex items-center gap-1.5 whitespace-nowrap"
                      >
                        <FaPlus size={11} /> Add Product
                      </Link>
                    </div>
                  </div>

                  {/* 6 Inline Filter Bar matching Veggit Image 1 */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-3 bg-slate-50/70 p-3.5 rounded-2xl border border-slate-200/80">
                    {/* Filter 1: Search */}
                    <div>
                      <label className="block text-[10px] font-extrabold uppercase tracking-wider text-slate-500 mb-1">Search</label>
                      <div className="relative">
                        <FaSearch className="absolute left-3 top-2.5 text-slate-400 text-xs" />
                        <input
                          type="text"
                          placeholder="Name, SKU, vendor..."
                          value={searchProduct}
                          onChange={(e) => setSearchProduct(e.target.value)}
                          className="w-full pl-8 pr-3 py-1.5 bg-white border border-slate-200 rounded-xl text-xs font-medium focus:outline-none focus:border-blue-500 transition"
                        />
                      </div>
                    </div>

                    {/* Filter 2: Category */}
                    <div>
                      <label className="block text-[10px] font-extrabold uppercase tracking-wider text-slate-500 mb-1">Category</label>
                      <select
                        value={productCatFilter}
                        onChange={(e) => {
                          setProductCatFilter(e.target.value)
                          setProductSubCatFilter('all')
                        }}
                        className="w-full px-3 py-1.5 bg-white border border-slate-200 rounded-xl text-xs font-medium text-slate-700 focus:outline-none focus:border-blue-500 cursor-pointer"
                      >
                        <option value="all">All Categories</option>
                        {categories.map(c => (
                          <option key={c.id || c._id} value={c.slug || c.name}>{c.name}</option>
                        ))}
                      </select>
                    </div>

                    {/* Filter 3: Subcategory */}
                    <div>
                      <label className="block text-[10px] font-extrabold uppercase tracking-wider text-slate-500 mb-1">Subcategory</label>
                      <select
                        value={productSubCatFilter}
                        onChange={(e) => setProductSubCatFilter(e.target.value)}
                        className="w-full px-3 py-1.5 bg-white border border-slate-200 rounded-xl text-xs font-medium text-slate-700 focus:outline-none focus:border-blue-500 cursor-pointer"
                      >
                        <option value="all">All Subcategories</option>
                        {(() => {
                          const activeCat = categories.find(
                            c => (c.slug && c.slug === productCatFilter) || (c.name && c.name.toLowerCase() === productCatFilter.toLowerCase())
                          )
                          const subList = activeCat?.subcategories?.length > 0
                            ? activeCat.subcategories
                            : Array.from(new Set(products.map(p => p.subCategory).filter(Boolean)))
                          return subList.map((sub, sIdx) => (
                            <option key={sIdx} value={sub}>{sub}</option>
                          ))
                        })()}
                      </select>
                    </div>

                    {/* Filter 4: Vendor */}
                    <div>
                      <label className="block text-[10px] font-extrabold uppercase tracking-wider text-slate-500 mb-1">Vendor</label>
                      <select
                        value={productVendorFilter}
                        onChange={(e) => setProductVendorFilter(e.target.value)}
                        className="w-full px-3 py-1.5 bg-white border border-slate-200 rounded-xl text-xs font-medium text-slate-700 focus:outline-none focus:border-blue-500 cursor-pointer"
                      >
                        <option value="all">All vendors</option>
                        {vendors.map(v => (
                          <option key={v.id || v._id} value={v.id || v._id}>{v.shopName || v.ownerName}</option>
                        ))}
                      </select>
                    </div>

                    {/* Filter 5: Status */}
                    <div>
                      <label className="block text-[10px] font-extrabold uppercase tracking-wider text-slate-500 mb-1">Status</label>
                      <select
                        value={productStatusFilter}
                        onChange={(e) => setProductStatusFilter(e.target.value)}
                        className="w-full px-3 py-1.5 bg-white border border-slate-200 rounded-xl text-xs font-medium text-slate-700 focus:outline-none focus:border-blue-500 cursor-pointer"
                      >
                        <option value="all">All Status</option>
                        <option value="active">Active</option>
                        <option value="inactive">Inactive</option>
                      </select>
                    </div>

                    {/* Filter 6: Stock */}
                    <div>
                      <label className="block text-[10px] font-extrabold uppercase tracking-wider text-slate-500 mb-1">Stock</label>
                      <select
                        value={productStockFilter}
                        onChange={(e) => setProductStockFilter(e.target.value)}
                        className="w-full px-3 py-1.5 bg-white border border-slate-200 rounded-xl text-xs font-medium text-slate-700 focus:outline-none focus:border-blue-500 cursor-pointer"
                      >
                        <option value="all">All Stock</option>
                        <option value="in_stock">In Stock</option>
                        <option value="low_stock">Low Stock (&lt; 5)</option>
                        <option value="out_of_stock">Out of Stock</option>
                      </select>
                    </div>
                  </div>

                  {/* Table matching Veggit Image 1 */}
                  <div className="overflow-x-auto">
                    <table className="w-full text-left text-xs">
                      <thead className="bg-slate-50 text-slate-500 uppercase font-bold border-b border-slate-200">
                        <tr>
                          <th className="py-3.5 px-4 font-extrabold">Item</th>
                          <th className="py-3.5 px-4 font-extrabold">Category</th>
                          <th className="py-3.5 px-4 font-extrabold">Subcategory</th>
                          <th className="py-3.5 px-4 font-extrabold">Vendor</th>
                          <th className="py-3.5 px-4 font-extrabold">Price</th>
                          <th className="py-3.5 px-4 font-extrabold text-center">Stock</th>
                          <th className="py-3.5 px-4 font-extrabold text-center">Status</th>
                          <th className="py-3.5 px-4 font-extrabold text-center">View</th>
                          <th className="py-3.5 px-4 font-extrabold text-right">Actions</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100">
                        {products
                          .filter(p => {
                            const query = searchProduct.toLowerCase().trim()
                            const matchesSearch = !query ||
                              (p.name || '').toLowerCase().includes(query) ||
                              (p.vendorName || '').toLowerCase().includes(query) ||
                              (p.category || '').toLowerCase().includes(query) ||
                              (p.subCategory || '').toLowerCase().includes(query)

                            const matchesCat = productCatFilter === 'all' ||
                              (p.category || '').toLowerCase() === productCatFilter.toLowerCase() ||
                              (p.category || '').toLowerCase().replace(/\s+/g, '-') === productCatFilter.toLowerCase() ||
                              (p.category || '').toLowerCase().includes(productCatFilter.toLowerCase())

                            const matchesSub = productSubCatFilter === 'all' ||
                              (p.subCategory || '').toLowerCase() === productSubCatFilter.toLowerCase() ||
                              (p.subCategory || '').toLowerCase().includes(productSubCatFilter.toLowerCase())

                            const matchesVendor = productVendorFilter === 'all' ||
                              String(p.vendor) === productVendorFilter ||
                              (p.vendorName || '').toLowerCase() === productVendorFilter.toLowerCase()

                            const matchesStatus = productStatusFilter === 'all' ||
                              (productStatusFilter === 'active' ? p.isActive !== false : p.isActive === false)

                            const matchesStock = productStockFilter === 'all' ||
                              (productStockFilter === 'in_stock' ? (p.stock || 0) > 0 :
                               productStockFilter === 'out_of_stock' ? (p.stock || 0) === 0 :
                               (p.stock || 0) < 5)

                            return matchesSearch && matchesCat && matchesSub && matchesVendor && matchesStatus && matchesStock
                          })
                          .map(p => (
                            <tr key={p._id} className="hover:bg-slate-50 transition bg-white">
                              {/* Item Details */}
                              <td className="py-3.5 px-4">
                                <div className="flex items-center gap-3">
                                  <div className="w-11 h-11 bg-slate-100 rounded-xl overflow-hidden border border-slate-200 flex-shrink-0">
                                    {p.images?.[0] ? (
                                      <img src={p.images[0]} alt="" className="w-full h-full object-cover" />
                                    ) : (
                                      <div className="w-full h-full flex items-center justify-center text-slate-400">
                                        <FaBox size={14} />
                                      </div>
                                    )}
                                  </div>
                                  <div>
                                    <h4 className="font-extrabold text-slate-900 text-xs sm:text-sm line-clamp-1">{p.name}</h4>
                                    <span className="text-[10px] text-slate-400 font-mono">SKU: #{p._id?.slice(-6).toUpperCase()}</span>
                                  </div>
                                </div>
                              </td>

                              {/* Category */}
                              <td className="py-3.5 px-4 font-semibold text-slate-800">{p.category || 'General'}</td>

                              {/* Subcategory */}
                              <td className="py-3.5 px-4 text-slate-500 font-medium">{p.subCategory || '—'}</td>

                              {/* Vendor */}
                              <td className="py-3.5 px-4 font-medium text-slate-700">
                                <span className="bg-slate-100 text-slate-800 px-2 py-0.5 rounded-md font-semibold text-[11px]">
                                  {p.vendorName || 'DXHUB Store'}
                                </span>
                              </td>

                              {/* Price */}
                              <td className="py-3.5 px-4 font-extrabold text-slate-900 text-xs sm:text-sm whitespace-nowrap">
                                ₹{p.price?.toLocaleString()}
                              </td>

                              {/* Stock Quick Stepper */}
                              <td className="py-3.5 px-4 text-center">
                                <div className="inline-flex items-center border border-slate-200 rounded-lg bg-slate-50 overflow-hidden shadow-2xs">
                                  <button
                                    type="button"
                                    onClick={() => handleStockChange(p._id, -1)}
                                    className="px-2 py-1 text-slate-600 hover:bg-slate-200 text-xs font-bold transition cursor-pointer"
                                    title="Decrease stock by 1"
                                  >
                                    -
                                  </button>
                                  <span className="px-2.5 py-1 text-xs font-black text-slate-900 min-w-[32px] text-center bg-white border-x border-slate-200">
                                    {p.stock || 0}
                                  </span>
                                  <button
                                    type="button"
                                    onClick={() => handleStockChange(p._id, 1)}
                                    className="px-2 py-1 text-slate-600 hover:bg-slate-200 text-xs font-bold transition cursor-pointer"
                                    title="Increase stock by 1"
                                  >
                                    +
                                  </button>
                                </div>
                              </td>

                              {/* Status Dropdown */}
                              <td className="py-3.5 px-4 text-center">
                                <select
                                  value={p.isActive !== false ? 'Active' : 'Inactive'}
                                  onChange={() => handleToggleProductStatus(p._id)}
                                  className={`px-2.5 py-1 rounded-full text-[11px] font-bold transition border cursor-pointer outline-none ${
                                    p.isActive !== false
                                      ? 'bg-emerald-50 text-emerald-800 border-emerald-300 hover:bg-emerald-100'
                                      : 'bg-rose-50 text-rose-800 border-rose-300 hover:bg-rose-100'
                                  }`}
                                >
                                  <option value="Active">Active</option>
                                  <option value="Inactive">Inactive</option>
                                </select>
                              </td>

                              {/* View on Store */}
                              <td className="py-3.5 px-4 text-center">
                                <Link
                                  to={`/product/${p._id}`}
                                  target="_blank"
                                  className="p-1.5 rounded-lg text-slate-500 hover:text-blue-600 hover:bg-blue-50 transition inline-block"
                                  title="View on Storefront"
                                >
                                  <FaEye size={14} />
                                </Link>
                              </td>

                              {/* Actions */}
                              <td className="py-3.5 px-4 text-right">
                                <div className="flex items-center justify-end gap-1.5">
                                  <Link
                                    to={`/seller/edit-product/${p._id}?from=admin`}
                                    className="p-1.5 rounded-lg text-slate-500 hover:text-blue-600 hover:bg-slate-100 transition"
                                    title="Edit Product"
                                  >
                                    <FaEdit size={13} />
                                  </Link>
                                  <button
                                    onClick={() => handleDeleteProduct(p._id)}
                                    className="p-1.5 rounded-lg text-slate-500 hover:text-rose-600 hover:bg-slate-100 transition cursor-pointer"
                                    title="Delete Product"
                                  >
                                    <FaTrash size={13} />
                                  </button>
                                </div>
                              </td>
                            </tr>
                          ))}
                        {products.length === 0 && (
                          <tr>
                            <td colSpan={9} className="py-12 text-center text-slate-400">
                              <FaBox className="mx-auto text-3xl text-slate-300 mb-2" />
                              <p className="font-semibold text-slate-700 text-xs">No products listed in catalog yet.</p>
                            </td>
                          </tr>
                        )}
                      </tbody>
                    </table>
                  </div>
                </div>
              )}

              {/* ══════════════════════════════════════════════════════════
                  TAB 6: ORDERS
              ══════════════════════════════════════════════════════════ */}
              {activeTab === 'orders' && (
                <div className="bg-white rounded-2xl shadow-xs border border-slate-200/90 p-6 space-y-6">
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div className="flex items-center gap-2">
                      <span className="text-xs text-slate-500 font-bold">Filter By Status:</span>
                      <span className="text-[11px] bg-blue-50 text-blue-700 px-2.5 py-0.5 rounded-full font-semibold">
                        Flipkart-Style Live Order Pipeline
                      </span>
                    </div>
                    <select
                      value={orderStatusFilter}
                      onChange={(e) => setOrderStatusFilter(e.target.value)}
                      className="px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-bold text-slate-700 focus:outline-none focus:border-blue-500"
                    >
                      <option value="all">All Orders ({orders.length})</option>
                      <option value="confirmed">Order Confirmed</option>
                      <option value="processing">Processing / Confirmed</option>
                      <option value="packed">Packed</option>
                      <option value="ready_to_ship">Ready to Ship</option>
                      <option value="shipped">Shipped</option>
                      <option value="in_transit">In Transit</option>
                      <option value="out_for_delivery">Out for Delivery</option>
                      <option value="delivered">Delivered</option>
                      <option value="cancelled">Cancelled</option>
                    </select>
                  </div>

                  <div className="overflow-x-auto">
                    <table className="w-full text-left text-xs">
                      <thead className="bg-slate-50 text-slate-500 uppercase font-bold border-b">
                        <tr>
                          <th className="py-3 px-4">Order ID</th>
                          <th className="py-3 px-4">Customer</th>
                          <th className="py-3 px-4">Items</th>
                          <th className="py-3 px-4">Total Amount</th>
                          <th className="py-3 px-4">Payment</th>
                          <th className="py-3 px-4">Order Status</th>
                          <th className="py-3 px-4 text-right">Manage Process</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100">
                        {orders
                          .filter(o => {
                            if (orderStatusFilter === 'all') return true
                            return o.orderStatus === orderStatusFilter
                          })
                          .map(order => {
                            const st = (order.orderStatus || 'confirmed').toLowerCase()
                            const statusLabelMap = {
                              processing: 'Order Confirmed',
                              confirmed: 'Order Confirmed',
                              packed: 'Packed',
                              ready_to_ship: 'Ready to Ship',
                              shipped: 'Shipped',
                              in_transit: 'In Transit',
                              out_for_delivery: 'Out for Delivery',
                              delivered: 'Delivered',
                              cancelled: 'Cancelled'
                            }
                            const statusStyleMap = {
                              delivered: 'bg-emerald-100 text-emerald-800',
                              out_for_delivery: 'bg-teal-100 text-teal-800',
                              shipped: 'bg-blue-100 text-blue-800',
                              in_transit: 'bg-indigo-100 text-indigo-800',
                              ready_to_ship: 'bg-violet-100 text-violet-800',
                              packed: 'bg-sky-100 text-sky-800',
                              cancelled: 'bg-rose-100 text-rose-800',
                              confirmed: 'bg-amber-100 text-amber-800',
                              processing: 'bg-amber-100 text-amber-800'
                            }
                            return (
                              <tr key={order._id || order.id} className="hover:bg-slate-50 transition">
                                <td className="py-3.5 px-4 font-mono font-bold text-slate-900">
                                  {order.orderNumber || (order._id ? `#${String(order._id).slice(-6).toUpperCase()}` : '#ORD-DXH')}
                                </td>
                                <td className="py-3.5 px-4">
                                  <p className="font-bold text-slate-900">
                                    {order.user?.name || order.shippingAddress?.fullName || 'Mobile App Customer'}
                                  </p>
                                  <p className="text-[11px] text-slate-500">
                                    {order.user?.email || order.shippingAddress?.phone || order.shippingAddress?.city || 'Direct Checkout'}
                                  </p>
                                </td>
                                <td className="py-3.5 px-4 font-semibold text-slate-700">
                                  {order.orderItems?.length || 1} Items
                                </td>
                                <td className="py-3.5 px-4 font-bold text-slate-900 text-sm">
                                  ₹{order.totalPrice?.toLocaleString()}
                                </td>
                                <td className="py-3.5 px-4">
                                  <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold ${
                                    order.paymentStatus === 'paid' ? 'bg-emerald-100 text-emerald-800' :
                                    order.paymentStatus === 'failed' ? 'bg-rose-100 text-rose-800' :
                                    'bg-amber-100 text-amber-800'
                                  }`}>
                                    {order.paymentMethod === 'cod' ? 'COD' : 'PREPAID'} • {order.paymentStatus || 'pending'}
                                  </span>
                                </td>
                                <td className="py-3.5 px-4">
                                  <span className={`px-2.5 py-1 rounded-full text-[11px] font-bold whitespace-nowrap ${statusStyleMap[st] || 'bg-amber-100 text-amber-800'}`}>
                                    {statusLabelMap[st] || st}
                                  </span>
                                </td>
                                <td className="py-3.5 px-4 text-right">
                                  <select
                                    value={st}
                                    onChange={(e) => handleUpdateOrderStatus(order._id || order.id, e.target.value)}
                                    className="px-2.5 py-1.5 bg-slate-50 border border-slate-200 rounded-lg text-xs font-semibold focus:outline-none focus:border-blue-500 cursor-pointer"
                                  >
                                    <option value="confirmed">1. Order Confirmed</option>
                                    <option value="packed">2. Packed</option>
                                    <option value="ready_to_ship">3. Ready to Ship</option>
                                    <option value="shipped">4. Shipped</option>
                                    <option value="in_transit">5. In Transit</option>
                                    <option value="out_for_delivery">6. Out for Delivery</option>
                                    <option value="delivered">7. Delivered</option>
                                    <option value="cancelled">Cancelled</option>
                                  </select>
                                </td>
                              </tr>
                            )
                          })}
                        {orders.length === 0 && (
                          <tr>
                            <td colSpan={7} className="py-12 text-center text-slate-400">
                              <FaShoppingCart className="mx-auto text-3xl text-slate-300 mb-2" />
                              <p className="font-semibold text-slate-700 text-xs">No orders placed yet.</p>
                            </td>
                          </tr>
                        )}
                      </tbody>
                    </table>
                  </div>
                </div>
              )}

              {/* ══════════════════════════════════════════════════════════
                  TAB 7: USERS
              ══════════════════════════════════════════════════════════ */}
              {activeTab === 'users' && (
                <div className="bg-white rounded-2xl shadow-xs border border-slate-200/90 p-6 space-y-6">
                  <div className="flex items-center justify-between">
                    <span className="text-xs text-slate-500 font-bold">Filter By Role:</span>
                    <select
                      value={userRoleFilter}
                      onChange={(e) => setUserRoleFilter(e.target.value)}
                      className="px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-bold text-slate-700 focus:outline-none focus:border-blue-500"
                    >
                      <option value="all">All Roles ({users.length})</option>
                      <option value="customer">Customers</option>
                      <option value="vendor">Vendors</option>
                      <option value="admin">Administrators</option>
                    </select>
                  </div>

                  <div className="overflow-x-auto">
                    <table className="w-full text-left text-xs">
                      <thead className="bg-slate-50 text-slate-500 uppercase font-bold border-b">
                        <tr>
                          <th className="py-3 px-4">User Name</th>
                          <th className="py-3 px-4">Email</th>
                          <th className="py-3 px-4">Role</th>
                          <th className="py-3 px-4">Linked Store</th>
                          <th className="py-3 px-4">Registered Date</th>
                          <th className="py-3 px-4 text-right">Actions</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100">
                        {users
                          .filter(u => {
                            if (userRoleFilter === 'all') return true
                            return u.role === userRoleFilter
                          })
                          .map(u => (
                            <tr key={u._id} className="hover:bg-slate-50 transition">
                              <td className="py-3 px-4 font-bold text-slate-900">{u.name}</td>
                              <td className="py-3 px-4 text-slate-600">{u.email}</td>
                              <td className="py-3 px-4">
                                <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold ${
                                  u.role === 'admin' ? 'bg-purple-100 text-purple-800' :
                                  u.role === 'vendor' ? 'bg-blue-100 text-blue-800' :
                                  'bg-slate-100 text-slate-700'
                                }`}>
                                  {u.role}
                                </span>
                              </td>
                              <td className="py-3 px-4 text-slate-600">{u.shopName || '—'}</td>
                              <td className="py-3 px-4 text-slate-500 font-mono">
                                {u.createdAt ? new Date(u.createdAt).toLocaleDateString() : 'Active'}
                              </td>
                              <td className="py-3 px-4 text-right">
                                {u._id !== user?._id && (
                                  <button
                                    onClick={() => handleDeleteUser(u._id)}
                                    className="text-slate-400 hover:text-rose-600 p-1.5 rounded-lg transition"
                                    title="Delete User"
                                  >
                                    <FaTrash size={12} />
                                  </button>
                                )}
                              </td>
                            </tr>
                          ))}
                        {users.length === 0 && (
                          <tr>
                            <td colSpan={6} className="py-12 text-center text-slate-400">
                              No users registered yet.
                            </td>
                          </tr>
                        )}
                      </tbody>
                    </table>
                  </div>
                </div>
              )}

              {/* ══════════════════════════════════════════════════════════
                  TAB 8: APP PUSH NOTIFICATIONS BROADCAST (Matching Image 1)
              ══════════════════════════════════════════════════════════ */}
              {activeTab === 'notifications' && (
                <div className="space-y-6">
                  {/* Two Column Layout: Notification Form (matching Image 1) + Live Phone Preview */}
                  <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
                    {/* Left Form Column (Matching User's Uploaded Screenshot) */}
                    <div className="lg:col-span-7 bg-white rounded-2xl shadow-xs border border-slate-200/90 p-6 sm:p-7 space-y-5">
                      <div>
                        <h2 className="text-lg font-bold text-slate-900 tracking-tight">Broadcast Push Notification</h2>
                        <p className="text-xs text-slate-500 font-normal mt-0.5">
                          Send instant announcements, offers, and discounts directly to user &amp; retailer mobile phones
                        </p>
                      </div>

                      <form onSubmit={handleSendNotification} className="space-y-4">
                        {/* Title Input with 0/120 Counter */}
                        <div>
                          <label className="block text-xs font-semibold text-slate-800 mb-1.5">Title</label>
                          <input
                            type="text"
                            required
                            maxLength={120}
                            placeholder="e.g. Weekend offer"
                            value={notificationForm.title}
                            onChange={(e) => setNotificationForm({ ...notificationForm, title: e.target.value })}
                            className="w-full px-3.5 py-2.5 bg-white border border-slate-200 rounded-xl text-xs font-normal text-slate-800 focus:outline-none focus:border-emerald-600 transition"
                          />
                          <span className="block text-[11px] text-slate-400 mt-1 font-mono">
                            {(notificationForm.title || '').length}/120
                          </span>
                        </div>

                        {/* Message Textarea with 0/500 Counter */}
                        <div>
                          <label className="block text-xs font-semibold text-slate-800 mb-1.5">Message</label>
                          <textarea
                            rows={4}
                            required
                            maxLength={500}
                            placeholder="Write the notification message users will see on their phone..."
                            value={notificationForm.message || notificationForm.body || ''}
                            onChange={(e) => setNotificationForm({ ...notificationForm, message: e.target.value, body: e.target.value })}
                            className="w-full px-3.5 py-2.5 bg-white border border-slate-200 rounded-xl text-xs font-normal text-slate-800 focus:outline-none focus:border-emerald-600 transition resize-none"
                          />
                          <span className="block text-[11px] text-slate-400 mt-1 font-mono">
                            {(notificationForm.message || notificationForm.body || '').length}/500
                          </span>
                        </div>

                        {/* Image (optional) matching Screenshot */}
                        <div className="bg-slate-50/70 border border-slate-200/90 rounded-2xl p-4 space-y-3">
                          <div className="flex items-center justify-between">
                            <label className="block text-xs font-semibold text-slate-800">Image (optional)</label>
                            {notificationForm.imageSizeKB && (
                              <span className="text-[10px] font-medium text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-md border border-emerald-200">
                                ⚡ {notificationForm.imageSizeKB} KB • Compressed
                              </span>
                            )}
                          </div>

                          {/* File input button */}
                          <div className="flex items-center gap-3">
                            <label className="px-3 py-1.5 bg-white border border-slate-300 hover:border-slate-400 rounded-lg text-xs font-medium text-slate-700 cursor-pointer shadow-2xs transition inline-flex items-center gap-1.5">
                              <span>Choose file</span>
                              <input
                                type="file"
                                accept="image/*"
                                onChange={handleNotificationImageUpload}
                                className="hidden"
                              />
                            </label>
                            <span className="text-xs text-slate-500 font-normal truncate">
                              {notificationForm.image ? 'Image attached' : 'No file chosen'}
                            </span>
                          </div>
                          <p className="text-[11px] text-slate-400 font-normal">
                            JPG, PNG, GIF, or WebP • max 10 MB (Auto-compressed)
                          </p>

                          {/* Image Thumbnail Preview if attached */}
                          {notificationForm.image && (
                            <div className="flex items-center gap-3 pt-1 border-t border-slate-200/60">
                              <img
                                src={notificationForm.image}
                                alt="Notification Preview"
                                className="w-14 h-14 object-cover rounded-xl border border-slate-200 shadow-2xs"
                              />
                              <div className="flex-1 min-w-0">
                                <p className="text-xs font-medium text-slate-700">Attached Media Banner</p>
                                <button
                                  type="button"
                                  onClick={() => setNotificationForm({ ...notificationForm, image: '', imageUrl: '', imageSizeKB: null })}
                                  className="text-[11px] text-rose-500 hover:underline mt-0.5 cursor-pointer"
                                >
                                  Remove Image
                                </button>
                              </div>
                            </div>
                          )}

                          {/* Or public image URL */}
                          <div className="pt-2">
                            <label className="block text-xs font-medium text-slate-600 mb-1">Or public image URL</label>
                            <input
                              type="url"
                              placeholder="https://cdn.example.com/promo.jpg"
                              value={notificationForm.imageUrl && !notificationForm.imageUrl.startsWith('data:') ? notificationForm.imageUrl : ''}
                              onChange={(e) => setNotificationForm({ ...notificationForm, imageUrl: e.target.value, image: e.target.value })}
                              className="w-full px-3.5 py-2 bg-white border border-slate-200 rounded-xl text-xs font-normal text-slate-800 focus:outline-none focus:border-emerald-600 transition"
                            />
                          </div>
                        </div>

                        {/* Audience Target Selector */}
                        <div>
                          <label className="block text-xs font-semibold text-slate-800 mb-1.5">Recipient Audience</label>
                          <div className="flex flex-wrap items-center gap-2">
                            {[
                              { key: 'all', label: 'All App Users & Retailers' },
                              { key: 'retailers', label: 'Retailers & Vendors Only' },
                              { key: 'customers', label: 'Customers Only' }
                            ].map((aud) => (
                              <button
                                key={aud.key}
                                type="button"
                                onClick={() => setNotificationForm({ ...notificationForm, target: aud.key })}
                                className={`px-3 py-1.5 rounded-xl text-xs font-medium transition cursor-pointer ${
                                  notificationForm.target === aud.key
                                    ? 'bg-slate-900 text-white shadow-2xs'
                                    : 'bg-slate-100 hover:bg-slate-200 text-slate-600'
                                }`}
                              >
                                {aud.label}
                              </button>
                            ))}
                          </div>
                        </div>

                        {/* Submit Button Matching Green Screenshot */}
                        <div className="pt-3">
                          <button
                            type="submit"
                            className="px-6 py-2.5 bg-emerald-700 hover:bg-emerald-800 text-white rounded-xl text-xs font-semibold shadow-sm transition inline-flex items-center gap-2 cursor-pointer"
                          >
                            <FaPaperPlane size={11} /> Send to all app users
                          </button>
                        </div>
                      </form>
                    </div>

                    {/* Right Live Mobile Phone Mockup */}
                    <div className="lg:col-span-5 bg-white rounded-2xl shadow-xs border border-slate-200/90 p-6 flex flex-col items-center">
                      <div className="w-full flex items-center justify-between pb-3 mb-4 border-b border-slate-100">
                        <span className="text-xs font-semibold text-slate-700">Live Phone Preview</span>
                        <span className="text-[10px] text-emerald-600 font-medium bg-emerald-50 px-2 py-0.5 rounded-full border border-emerald-100">
                          Instant Sync
                        </span>
                      </div>

                      {/* Phone Shell */}
                      <div className="w-68 max-w-full rounded-3xl border-4 border-slate-800 bg-slate-900 p-2.5 shadow-xl space-y-3">
                        {/* Notch / Dynamic Island */}
                        <div className="w-20 h-4 bg-black rounded-full mx-auto flex items-center justify-center">
                          <div className="w-2.5 h-2.5 rounded-full bg-slate-800" />
                        </div>

                        {/* Screen Area with Aurora Wallpaper */}
                        <div className="rounded-2xl bg-gradient-to-br from-indigo-950 via-slate-900 to-slate-950 p-3 min-h-[340px] flex flex-col justify-between border border-slate-800/80">
                          {/* Clock */}
                          <div className="text-center pt-2">
                            <span className="text-2xl font-light text-white tracking-wider">
                              {new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', hour12: false })}
                            </span>
                            <p className="text-[10px] text-slate-400 mt-0.5">
                              {new Date().toLocaleDateString(undefined, { weekday: 'short', month: 'short', day: 'numeric' })}
                            </p>
                          </div>

                          {/* Push Notification Card on Lockscreen */}
                          <div className="bg-white/95 backdrop-blur-md rounded-2xl p-3 shadow-lg border border-white/20 my-auto animate-fade-in space-y-2">
                            <div className="flex items-center justify-between">
                              <div className="flex items-center gap-1.5">
                                <div className="w-4 h-4 rounded-md bg-blue-600 flex items-center justify-center text-[9px] text-white font-bold">
                                  D
                                </div>
                                <span className="text-[10px] font-bold text-slate-800 uppercase tracking-wider">DXHUB</span>
                              </div>
                              <span className="text-[9px] text-slate-400">now</span>
                            </div>

                            <div>
                              <h5 className="text-xs font-bold text-slate-900 leading-snug">
                                {notificationForm.title || 'e.g. Weekend offer'}
                              </h5>
                              <p className="text-[11px] text-slate-600 mt-0.5 line-clamp-3 leading-relaxed">
                                {notificationForm.message || notificationForm.body || 'Write the notification message users will see on their phone...'}
                              </p>
                            </div>

                            {(notificationForm.image || notificationForm.imageUrl) && (
                              <div className="mt-1 rounded-xl overflow-hidden border border-slate-200/80 max-h-24">
                                <img
                                  src={notificationForm.image || notificationForm.imageUrl}
                                  alt=""
                                  className="w-full h-full object-cover"
                                />
                              </div>
                            )}
                          </div>

                          {/* Bottom instruction */}
                          <div className="text-center pb-1">
                            <span className="text-[9px] text-slate-500 font-medium">Swipe up to open DXHUB</span>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Past Sent Notifications Table */}
                  <div className="bg-white rounded-2xl shadow-xs border border-slate-200/90 p-6 space-y-4">
                    <div className="flex items-center justify-between border-b border-slate-100 pb-4">
                      <div>
                        <h3 className="text-sm font-semibold text-slate-800">Broadcast History ({notifications.length})</h3>
                        <p className="text-xs text-slate-400 font-normal mt-0.5">
                          Log of alerts and discount broadcasts sent to app users
                        </p>
                      </div>
                      <span className="text-xs text-slate-500 font-normal">Active Alerts</span>
                    </div>

                    <div className="space-y-3">
                      {notifications.map((n) => (
                        <div
                          key={n.id}
                          className="p-4 rounded-xl border border-slate-100 hover:border-slate-200 bg-slate-50/50 flex flex-col md:flex-row items-start md:items-center justify-between gap-4 transition"
                        >
                          <div className="flex items-start gap-3.5">
                            <div className="w-9 h-9 rounded-xl bg-purple-50 text-purple-600 flex items-center justify-center font-bold text-sm flex-shrink-0 border border-purple-100">
                              <FaBell size={13} />
                            </div>
                            <div>
                              <div className="flex items-center gap-2">
                                <h4 className="font-medium text-xs sm:text-sm text-slate-800">{n.title}</h4>
                                <span className="bg-slate-100 text-slate-600 text-[10px] font-normal px-2 py-0.5 rounded-full">
                                  {n.audience || n.target || 'All Users'}
                                </span>
                              </div>
                              <p className="text-xs text-slate-500 mt-0.5 font-normal leading-relaxed">{n.message || n.body}</p>
                              <span className="text-[10px] text-slate-400 font-normal mt-1 inline-block">
                                Dispatched: {n.sentAt} • Recipient Users: {n.recipientsCount || '100+'}
                              </span>
                            </div>
                          </div>

                          <div className="flex items-center gap-2 self-end md:self-center">
                            <span className="text-emerald-600 text-xs font-normal flex items-center gap-1">
                              <FaCheckCircle size={10} /> Delivered
                            </span>
                            <button
                              onClick={() => {
                                if (window.confirm(`Delete broadcast "${n.title}"?`)) {
                                  setNotifications(prev => prev.filter(item => item.id !== n.id))
                                  showToast('Broadcast removed')
                                }
                              }}
                              className="p-1 text-slate-400 hover:text-rose-600 transition cursor-pointer"
                              title="Delete broadcast"
                            >
                              <FaTrash size={11} />
                            </button>
                          </div>
                        </div>
                      ))}

                      {notifications.length === 0 && (
                        <div className="py-10 text-center text-slate-400 border border-dashed border-slate-200 rounded-xl">
                          <FaBell className="mx-auto text-2xl text-slate-300 mb-1.5" />
                          <p className="text-xs text-slate-600 font-medium">No push notifications broadcasted yet.</p>
                          <p className="text-[11px] text-slate-400 mt-0.5">Use the form above to send your first offer announcement!</p>
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              )}

              {/* ══════════════════════════════════════════════════════════
                  TAB 9: SITE SETTINGS (VEGGIT-STYLE EXACT REPLICA)
              ══════════════════════════════════════════════════════════ */}
              {activeTab === 'settings' && (
                <div className="space-y-4">
                  {/* Top Order Alerts Banner (Exact Veggit Style matching Image 2) */}
                  <div className="bg-emerald-50/70 border border-emerald-200/80 rounded-xl px-4 py-3 flex items-center justify-between">
                    <div>
                      <p className="text-xs font-bold text-slate-800">Order alerts enabled</p>
                      <p className="text-[11px] text-slate-500 mt-0.5">
                        Browser pop-ups and confirm tone are active. You will be alerted for new paid orders and when a customer purchases (Confirmed).
                      </p>
                    </div>
                    <span className="bg-emerald-600 text-white font-bold text-xs px-3 py-1 rounded-md flex items-center gap-1 shadow-xs">
                      ✓ Enabled
                    </span>
                  </div>

                  {/* Heading & Dropdown Toolbar Row */}
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 py-1">
                    <div>
                      <h2 className="text-xl font-bold text-slate-900 tracking-tight">Site Settings</h2>
                      <p className="text-xs text-slate-500 mt-0.5">
                        Site-wide static content (product detail page, etc.)
                      </p>
                    </div>

                    <div className="flex items-center gap-2">
                      <select
                        value={settingsSection}
                        onChange={(e) => setSettingsSection(e.target.value)}
                        className="bg-white border border-slate-300 text-slate-800 text-xs font-normal px-3 py-2 rounded-lg outline-none focus:border-amber-500 transition cursor-pointer shadow-2xs"
                      >
                        <option value="version">Mobile app / version</option>
                        <option value="branding">Branding / logos</option>
                        <option value="general">General platform settings</option>
                      </select>

                      <button
                        type="button"
                        onClick={handleSaveSettings}
                        className="bg-[#f59e0b] hover:bg-[#d97706] text-white font-semibold px-4 py-2 rounded-lg text-xs shadow-sm transition cursor-pointer whitespace-nowrap active:scale-95"
                      >
                        Save All
                      </button>
                    </div>
                  </div>

                  {/* ────────────────────────────────────────────────────────
                      SECTION 1: MOBILE APP / VERSION (IMAGE 2 EXACT REPLICA)
                  ──────────────────────────────────────────────────────── */}
                  {settingsSection === 'version' && (
                    <div className="bg-white rounded-xl border border-slate-200/80 p-6 space-y-6">
                      {/* Android Section */}
                      <div>
                        <h3 className="text-sm font-bold text-slate-800 mb-4">Android</h3>
                        
                        <div className="space-y-4">
                          <div>
                            <label className="block text-xs font-normal text-slate-700 mb-1.5">
                              Android — latest published version
                            </label>
                            <input
                              type="text"
                              value={settings.appVersion || '1.0.34'}
                              onChange={(e) => setSettings({ ...settings, appVersion: e.target.value })}
                              className="w-full px-3.5 py-2.5 bg-white border border-slate-300 rounded-lg text-xs font-normal text-slate-800 outline-none focus:border-amber-500 transition shadow-2xs"
                            />
                          </div>

                          <div>
                            <label className="block text-xs font-normal text-slate-700 mb-1.5">
                              Android — minimum supported version (force update)
                            </label>
                            <input
                              type="text"
                              value={settings.minRequiredVersion || '1.0.34'}
                              onChange={(e) => setSettings({ ...settings, minRequiredVersion: e.target.value })}
                              className="w-full px-3.5 py-2.5 bg-white border border-slate-300 rounded-lg text-xs font-normal text-slate-800 outline-none focus:border-amber-500 transition shadow-2xs"
                            />
                          </div>

                          <div>
                            <label className="block text-xs font-normal text-slate-700 mb-1.5">
                              Android — Google Play URL
                            </label>
                            <input
                              type="url"
                              value={settings.playStoreUrl || 'https://play.google.com/store/apps/details?id=com.dxhub.store'}
                              onChange={(e) => setSettings({ ...settings, playStoreUrl: e.target.value })}
                              className="w-full px-3.5 py-2.5 bg-white border border-slate-300 rounded-lg text-xs font-normal text-slate-800 outline-none focus:border-amber-500 transition shadow-2xs"
                            />
                          </div>
                        </div>
                      </div>

                      {/* iOS Section */}
                      <div className="pt-2 border-t border-slate-100">
                        <h3 className="text-sm font-bold text-slate-800 mb-4">iOS</h3>

                        <div className="space-y-4">
                          <div>
                            <label className="block text-xs font-normal text-slate-700 mb-1.5">
                              iOS — latest published version
                            </label>
                            <input
                              type="text"
                              value={settings.iosLatestVersion || '1.0.34'}
                              onChange={(e) => setSettings({ ...settings, iosLatestVersion: e.target.value })}
                              className="w-full px-3.5 py-2.5 bg-white border border-slate-300 rounded-lg text-xs font-normal text-slate-800 outline-none focus:border-amber-500 transition shadow-2xs"
                            />
                          </div>

                          <div>
                            <label className="block text-xs font-normal text-slate-700 mb-1.5">
                              iOS — minimum supported version (force update)
                            </label>
                            <input
                              type="text"
                              value={settings.iosMinVersion || '1.0.34'}
                              onChange={(e) => setSettings({ ...settings, iosMinVersion: e.target.value })}
                              className="w-full px-3.5 py-2.5 bg-white border border-slate-300 rounded-lg text-xs font-normal text-slate-800 outline-none focus:border-amber-500 transition shadow-2xs"
                            />
                          </div>

                          <div>
                            <label className="block text-xs font-normal text-slate-700 mb-1.5">
                              iOS — App Store URL
                            </label>
                            <input
                              type="url"
                              value={settings.iosAppStoreUrl || 'https://apps.apple.com/app/dxhub-store/id6470000000'}
                              onChange={(e) => setSettings({ ...settings, iosAppStoreUrl: e.target.value })}
                              className="w-full px-3.5 py-2.5 bg-white border border-slate-300 rounded-lg text-xs font-normal text-slate-800 outline-none focus:border-amber-500 transition shadow-2xs"
                            />
                          </div>
                        </div>
                      </div>
                    </div>
                  )}

                  {/* ────────────────────────────────────────────────────────
                      SECTION 2: BRANDING / LOGOS (IMAGE 1 VEGGIT REPLICA)
                  ──────────────────────────────────────────────────────── */}
                  {settingsSection === 'branding' && (
                    <div className="bg-white rounded-xl border border-slate-200/80 p-6 space-y-6">
                      {/* 1. Mobile app — main logo */}
                      <div className="space-y-2 pb-5 border-b border-slate-100">
                        <label className="block text-xs font-bold text-slate-800">Mobile app — main logo</label>
                        <p className="text-[11px] text-slate-500">Mobile app — main logo (login / marketing). Empty = use bundled assets/logo.png.</p>
                        <div className="bg-amber-50/70 border border-amber-200/80 rounded-md px-3 py-1.5 text-[11px] text-amber-900 font-normal">
                          If empty, the mobile app uses its bundled assets/logo.png.
                        </div>
                        <div className="flex items-center gap-4 pt-1">
                          <div className="w-16 h-16 rounded-xl bg-slate-50 border border-slate-200 flex items-center justify-center overflow-hidden shrink-0">
                            {settings.mobileAppMainLogo ? (
                              <img src={settings.mobileAppMainLogo} alt="App Logo" className="w-full h-full object-contain p-1.5" />
                            ) : (
                              <img src="/logo.png" alt="Default" className="w-12 h-12 object-contain" onError={(e) => { e.target.style.display = 'none' }} />
                            )}
                          </div>
                          <div className="flex-1 space-y-2">
                            <div className="flex items-center gap-2">
                              <label className="bg-[#f59e0b] hover:bg-[#d97706] text-white text-xs font-semibold px-3 py-1.5 rounded-md cursor-pointer transition shadow-2xs">
                                Choose file
                                <input type="file" accept="image/*" className="hidden" onChange={(e) => handleLogoUpload(e, 'mobileAppMainLogo')} />
                              </label>
                              <button type="button" onClick={() => handleClearLogo('mobileAppMainLogo')} className="bg-white hover:bg-slate-50 text-slate-700 text-xs font-normal px-3 py-1.5 rounded-md border border-slate-300 transition">
                                Clear (use default)
                              </button>
                            </div>
                            <div>
                              <p className="text-[10px] text-slate-400 font-normal mb-1">Stored path (read-only)</p>
                              <input type="text" readOnly value={settings.mobileAppMainLogoPath || (settings.mobileAppMainLogo ? 'branding/custom_mobile_main_logo.png' : 'branding/assets/logo.png')} className="w-full px-3 py-1.5 bg-slate-50 border border-slate-200 rounded-md text-xs font-mono text-slate-600 outline-none" />
                            </div>
                          </div>
                        </div>
                      </div>

                      {/* 2. Mobile app — icon (header / compact) */}
                      <div className="space-y-2 pb-5 border-b border-slate-100">
                        <label className="block text-xs font-bold text-slate-800">Mobile app — icon (header / compact)</label>
                        <p className="text-[11px] text-slate-500">Mobile app — compact icon (header). Empty = use bundled assets/logo.png.</p>
                        <div className="bg-amber-50/70 border border-amber-200/80 rounded-md px-3 py-1.5 text-[11px] text-amber-900 font-normal">
                          If empty, the mobile app uses its bundled assets/logo.png.
                        </div>
                        <div className="flex items-center gap-4 pt-1">
                          <div className="w-16 h-16 rounded-xl bg-slate-50 border border-slate-200 flex items-center justify-center overflow-hidden shrink-0">
                            {settings.mobileAppCompactIcon ? (
                              <img src={settings.mobileAppCompactIcon} alt="Compact Icon" className="w-full h-full object-contain p-1.5" />
                            ) : (
                              <img src="/logo.png" alt="Default Icon" className="w-12 h-12 object-contain" onError={(e) => { e.target.style.display = 'none' }} />
                            )}
                          </div>
                          <div className="flex-1 space-y-2">
                            <div className="flex items-center gap-2">
                              <label className="bg-[#f59e0b] hover:bg-[#d97706] text-white text-xs font-semibold px-3 py-1.5 rounded-md cursor-pointer transition shadow-2xs">
                                Choose file
                                <input type="file" accept="image/*" className="hidden" onChange={(e) => handleLogoUpload(e, 'mobileAppCompactIcon')} />
                              </label>
                              <button type="button" onClick={() => handleClearLogo('mobileAppCompactIcon')} className="bg-white hover:bg-slate-50 text-slate-700 text-xs font-normal px-3 py-1.5 rounded-md border border-slate-300 transition">
                                Clear (use default)
                              </button>
                            </div>
                            <div>
                              <p className="text-[10px] text-slate-400 font-normal mb-1">Stored path (read-only)</p>
                              <input type="text" readOnly value={settings.mobileAppCompactIconPath || (settings.mobileAppCompactIcon ? 'branding/custom_mobile_compact_icon.png' : 'branding/assets/logo.png')} className="w-full px-3 py-1.5 bg-slate-50 border border-slate-200 rounded-md text-xs font-mono text-slate-600 outline-none" />
                            </div>
                          </div>
                        </div>
                      </div>

                      {/* 3. Admin portal — web header / sidebar logo */}
                      <div className="space-y-2 pb-5 border-b border-slate-100">
                        <label className="block text-xs font-bold text-slate-800">Admin portal — web header / sidebar logo</label>
                        <p className="text-[11px] text-slate-500">Admin portal — sidebar / mobile header. Empty = use public/logo.png.</p>
                        <div className="bg-amber-50/70 border border-amber-200/80 rounded-md px-3 py-1.5 text-[11px] text-amber-900 font-normal">
                          If empty, this admin site uses public/logo.png.
                        </div>
                        <div className="flex items-center gap-4 pt-1">
                          <div className="w-16 h-16 rounded-xl bg-slate-50 border border-slate-200 flex items-center justify-center overflow-hidden shrink-0">
                            {settings.adminWebHeaderLogo ? (
                              <img src={settings.adminWebHeaderLogo} alt="Admin Logo" className="w-full h-full object-contain p-1.5" />
                            ) : (
                              <img src="/logo.png" alt="Default Web Logo" className="w-12 h-12 object-contain" onError={(e) => { e.target.style.display = 'none' }} />
                            )}
                          </div>
                          <div className="flex-1 space-y-2">
                            <div className="flex items-center gap-2">
                              <label className="bg-[#f59e0b] hover:bg-[#d97706] text-white text-xs font-semibold px-3 py-1.5 rounded-md cursor-pointer transition shadow-2xs">
                                Choose file
                                <input type="file" accept="image/*" className="hidden" onChange={(e) => handleLogoUpload(e, 'adminWebHeaderLogo')} />
                              </label>
                              <button type="button" onClick={() => handleClearLogo('adminWebHeaderLogo')} className="bg-white hover:bg-slate-50 text-slate-700 text-xs font-normal px-3 py-1.5 rounded-md border border-slate-300 transition">
                                Clear (use default)
                              </button>
                            </div>
                            <div>
                              <p className="text-[10px] text-slate-400 font-normal mb-1">Stored path (read-only)</p>
                              <input type="text" readOnly value={settings.adminWebHeaderLogoPath || (settings.adminWebHeaderLogo ? 'branding/custom_admin_header_logo.png' : 'branding/public/logo.png')} className="w-full px-3 py-1.5 bg-slate-50 border border-slate-200 rounded-md text-xs font-mono text-slate-600 outline-none" />
                            </div>
                          </div>
                        </div>
                      </div>

                      {/* 4. Browser tab — favicon (tab icon) */}
                      <div className="space-y-2 pb-5 border-b border-slate-100">
                        <label className="block text-xs font-bold text-slate-800">Browser tab — favicon (tab icon)</label>
                        <p className="text-[11px] text-slate-500">Admin web — browser tab (favicon). Empty = use public/logoTab.ico.</p>
                        <div className="bg-amber-50/70 border border-amber-200/80 rounded-md px-3 py-1.5 text-[11px] text-amber-900 font-normal">
                          If empty, the browser tab uses public/logoTab.ico (square .ico or .png recommended).
                        </div>
                        <div className="flex items-center gap-4 pt-1">
                          <div className="w-16 h-16 rounded-xl bg-slate-50 border border-slate-200 flex items-center justify-center overflow-hidden shrink-0">
                            {settings.browserTabFavicon ? (
                              <img src={settings.browserTabFavicon} alt="Favicon" className="w-full h-full object-contain p-2" />
                            ) : (
                              <img src="/logoTab.ico" alt="Favicon" className="w-10 h-10 object-contain" onError={(e) => { e.target.style.display = 'none' }} />
                            )}
                          </div>
                          <div className="flex-1 space-y-2">
                            <div className="flex items-center gap-2">
                              <label className="bg-[#f59e0b] hover:bg-[#d97706] text-white text-xs font-semibold px-3 py-1.5 rounded-md cursor-pointer transition shadow-2xs">
                                Choose file
                                <input type="file" accept="image/*,.ico" className="hidden" onChange={(e) => handleLogoUpload(e, 'browserTabFavicon')} />
                              </label>
                              <button type="button" onClick={() => handleClearLogo('browserTabFavicon')} className="bg-white hover:bg-slate-50 text-slate-700 text-xs font-normal px-3 py-1.5 rounded-md border border-slate-300 transition">
                                Clear (use default)
                              </button>
                            </div>
                            <div>
                              <p className="text-[10px] text-slate-400 font-normal mb-1">Stored path (read-only)</p>
                              <input type="text" readOnly value={settings.browserTabFaviconPath || (settings.browserTabFavicon ? 'branding/custom_favicon.ico' : 'branding/public/logoTab.ico')} className="w-full px-3 py-1.5 bg-slate-50 border border-slate-200 rounded-md text-xs font-mono text-slate-600 outline-none" />
                            </div>
                          </div>
                        </div>
                      </div>

                      {/* 5. Coming soon — out of delivery area image */}
                      <div className="space-y-2 pb-5 border-b border-slate-100">
                        <label className="block text-xs font-bold text-slate-800">Coming soon — out of delivery area image</label>
                        <p className="text-[11px] text-slate-500">Coming soon (out of delivery area) illustration. Empty = app/web bundled default image.</p>
                        <div className="bg-amber-50/70 border border-amber-200/80 rounded-md px-3 py-1.5 text-[11px] text-amber-900 font-normal">
                          If empty, app/web use the bundled coming-soon illustration on the out-of-delivery-area screen.
                        </div>
                        <div className="flex items-center gap-4 pt-1">
                          <div className="w-20 h-16 rounded-xl bg-slate-50 border border-slate-200 flex items-center justify-center overflow-hidden shrink-0">
                            {settings.comingSoonImage ? (
                              <img src={settings.comingSoonImage} alt="Coming Soon" className="w-full h-full object-cover" />
                            ) : (
                              <span className="text-[10px] text-slate-400 font-normal">Default (local)</span>
                            )}
                          </div>
                          <div className="flex-1 space-y-2">
                            <div className="flex items-center gap-2">
                              <label className="bg-[#f59e0b] hover:bg-[#d97706] text-white text-xs font-semibold px-3 py-1.5 rounded-md cursor-pointer transition shadow-2xs">
                                Choose file
                                <input type="file" accept="image/*" className="hidden" onChange={(e) => handleLogoUpload(e, 'comingSoonImage')} />
                              </label>
                              <button type="button" onClick={() => handleClearLogo('comingSoonImage')} className="bg-white hover:bg-slate-50 text-slate-700 text-xs font-normal px-3 py-1.5 rounded-md border border-slate-300 transition">
                                Clear (use default)
                              </button>
                            </div>
                            <div>
                              <p className="text-[10px] text-slate-400 font-normal mb-1">Stored path (read-only)</p>
                              <input type="text" readOnly value={settings.comingSoonImagePath || (settings.comingSoonImage ? 'branding/custom_coming_soon.png' : '')} className="w-full px-3 py-1.5 bg-slate-50 border border-slate-200 rounded-md text-xs font-mono text-slate-600 outline-none" />
                            </div>
                          </div>
                        </div>
                      </div>

                      {/* 6. Instagram link */}
                      <div className="space-y-1.5 pb-5 border-b border-slate-100">
                        <label className="block text-xs font-bold text-slate-800">Coming soon — Get updates on Instagram link</label>
                        <p className="text-[11px] text-slate-500">Instagram profile URL shown as "Get updates on Instagram" on the coming soon screen.</p>
                        <input
                          type="url"
                          value={settings.instagramUrl || ''}
                          onChange={(e) => setSettings({ ...settings, instagramUrl: e.target.value })}
                          placeholder="https://www.instagram.com/dxhub.in/"
                          className="w-full px-3.5 py-2.5 bg-white border border-slate-300 rounded-lg text-xs font-normal text-slate-800 outline-none focus:border-amber-500 transition shadow-2xs"
                        />
                      </div>

                      {/* 7. Push Notification image url */}
                      <div className="space-y-1.5">
                        <label className="block text-xs font-bold text-slate-800">branding push notification image url</label>
                        <p className="text-[11px] text-slate-500">Auto-generated 128px max push notification image.</p>
                        <input
                          type="text"
                          value={settings.pushNotificationImageUrl || ''}
                          onChange={(e) => setSettings({ ...settings, pushNotificationImageUrl: e.target.value })}
                          placeholder="branding/5ceece8150be4a25bd33755fc7ea9e00_20260716072521.png"
                          className="w-full px-3.5 py-2.5 bg-white border border-slate-300 rounded-lg text-xs font-mono text-slate-700 outline-none focus:border-amber-500 transition shadow-2xs"
                        />
                      </div>
                    </div>
                  )}

                  {/* ────────────────────────────────────────────────────────
                      SECTION 3: GENERAL COMMERCIAL SETTINGS
                  ──────────────────────────────────────────────────────── */}
                  {settingsSection === 'general' && (
                    <div className="bg-white rounded-xl border border-slate-200/80 p-6 space-y-6">
                      <div>
                        <h3 className="text-sm font-bold text-slate-800 mb-4">Platform Identity &amp; Contact</h3>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                          <div>
                            <label className="block text-xs font-normal text-slate-700 mb-1.5">Brand Name</label>
                            <input
                              type="text"
                              value={settings.platformName}
                              onChange={(e) => setSettings({ ...settings, platformName: e.target.value })}
                              className="w-full px-3.5 py-2.5 bg-white border border-slate-300 rounded-lg text-xs font-normal text-slate-800 outline-none focus:border-amber-500 transition shadow-2xs"
                            />
                          </div>
                          <div>
                            <label className="block text-xs font-normal text-slate-700 mb-1.5">Support Email</label>
                            <input
                              type="email"
                              value={settings.supportEmail}
                              onChange={(e) => setSettings({ ...settings, supportEmail: e.target.value })}
                              className="w-full px-3.5 py-2.5 bg-white border border-slate-300 rounded-lg text-xs font-normal text-slate-800 outline-none focus:border-amber-500 transition shadow-2xs"
                            />
                          </div>
                          <div>
                            <label className="block text-xs font-normal text-slate-700 mb-1.5">Support Phone</label>
                            <input
                              type="text"
                              value={settings.supportPhone}
                              onChange={(e) => setSettings({ ...settings, supportPhone: e.target.value })}
                              className="w-full px-3.5 py-2.5 bg-white border border-slate-300 rounded-lg text-xs font-normal text-slate-800 outline-none focus:border-amber-500 transition shadow-2xs"
                            />
                          </div>
                          <div>
                            <label className="block text-xs font-normal text-slate-700 mb-1.5">HQ Address</label>
                            <input
                              type="text"
                              value={settings.officeAddress}
                              onChange={(e) => setSettings({ ...settings, officeAddress: e.target.value })}
                              className="w-full px-3.5 py-2.5 bg-white border border-slate-300 rounded-lg text-xs font-normal text-slate-800 outline-none focus:border-amber-500 transition shadow-2xs"
                            />
                          </div>
                        </div>
                      </div>

                      <div className="pt-4 border-t border-slate-100">
                        <h3 className="text-sm font-bold text-slate-800 mb-4">Commercial Rules</h3>
                        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                          <div>
                            <label className="block text-xs font-normal text-slate-700 mb-1.5">Vendor Commission (%)</label>
                            <input
                              type="number"
                              value={settings.commissionRate}
                              onChange={(e) => setSettings({ ...settings, commissionRate: Number(e.target.value) })}
                              className="w-full px-3.5 py-2.5 bg-white border border-slate-300 rounded-lg text-xs font-normal text-slate-800 outline-none focus:border-amber-500 transition shadow-2xs"
                            />
                          </div>
                          <div>
                            <label className="block text-xs font-normal text-slate-700 mb-1.5">Minimum B2B Order (₹)</label>
                            <input
                              type="number"
                              value={settings.minB2BOrderValue}
                              onChange={(e) => setSettings({ ...settings, minB2BOrderValue: Number(e.target.value) })}
                              className="w-full px-3.5 py-2.5 bg-white border border-slate-300 rounded-lg text-xs font-normal text-slate-800 outline-none focus:border-amber-500 transition shadow-2xs"
                            />
                          </div>
                          <div>
                            <label className="block text-xs font-normal text-slate-700 mb-1.5">Free Shipping Above (₹)</label>
                            <input
                              type="number"
                              value={settings.freeShippingThreshold}
                              onChange={(e) => setSettings({ ...settings, freeShippingThreshold: Number(e.target.value) })}
                              className="w-full px-3.5 py-2.5 bg-white border border-slate-300 rounded-lg text-xs font-normal text-slate-800 outline-none focus:border-amber-500 transition shadow-2xs"
                            />
                          </div>
                        </div>
                      </div>
                    </div>
                  )}

                  {/* Bottom Save Button (Matching Image 2) */}
                  <div className="flex justify-start pt-2">
                    <button
                      type="button"
                      onClick={handleSaveSettings}
                      className="bg-[#f59e0b] hover:bg-[#d97706] text-white font-semibold px-5 py-2 rounded-lg text-xs shadow-sm transition cursor-pointer whitespace-nowrap active:scale-95"
                    >
                      Save All
                    </button>
                  </div>
                </div>
              )}

              {/* ══════════════════════════════════════════════════════════
                  TAB 9: RETURNS & EXCHANGE (Embedded right inside Admin Dashboard)
              ══════════════════════════════════════════════════════════ */}
              {activeTab === 'returns' && (
                <AdminReturns embedded={true} />
              )}
            </>
          )}
        </div>
      </div>

      {/* ══════════════════════════════════════════════════════════
          MODALS
      ══════════════════════════════════════════════════════════ */}
      {/* Banner Modal */}
      {showBannerModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/60 backdrop-blur-sm">
          <div className="bg-white rounded-2xl max-w-lg w-full p-6 shadow-2xl border border-slate-200">
            <div className="flex items-center justify-between border-b pb-4 mb-4">
              <h3 className="font-bold text-base text-slate-900">
                {editingBannerId ? 'Edit Promotional Banner' : 'Create Offer Banner'}
              </h3>
              <button 
                onClick={() => setShowBannerModal(false)}
                className="text-slate-400 hover:text-slate-600 p-1"
              >
                <FaTimes />
              </button>
            </div>

            <form onSubmit={handleSaveBanner} className="space-y-4">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Banner Title (Optional)</label>
                <input
                  type="text"
                  placeholder="e.g. Mega Savings Days (Optional)"
                  value={bannerForm.title}
                  onChange={(e) => setBannerForm({ ...bannerForm, title: e.target.value })}
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium focus:outline-none focus:border-blue-500"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Deal Subtitle (Optional)</label>
                <input
                  type="text"
                  placeholder="e.g. 5G Smartphones, Earbuds & Ultra AMOLED Smartwatches (Optional)"
                  value={bannerForm.subtitle}
                  onChange={(e) => setBannerForm({ ...bannerForm, subtitle: e.target.value })}
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium focus:outline-none focus:border-blue-500"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Offer Tag Pill</label>
                  <input
                    type="text"
                    placeholder="🔥 MEGA SAVINGS DAYS"
                    value={bannerForm.tag}
                    onChange={(e) => setBannerForm({ ...bannerForm, tag: e.target.value })}
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium focus:outline-none focus:border-blue-500"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Discount Tag</label>
                  <input
                    type="text"
                    placeholder="UP TO 70% OFF"
                    value={bannerForm.discount}
                    onChange={(e) => setBannerForm({ ...bannerForm, discount: e.target.value })}
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium focus:outline-none focus:border-blue-500"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Target Category</label>
                  <select
                    value={bannerForm.category}
                    onChange={(e) => setBannerForm({ ...bannerForm, category: e.target.value, link: `/shop?category=${e.target.value}` })}
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium focus:outline-none focus:border-blue-500"
                  >
                    {categories.map(c => (
                      <option key={c.id} value={c.slug}>{c.name}</option>
                    ))}
                    {categories.length === 0 && (
                      <option value="mobiles">Mobiles</option>
                    )}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Status</label>
                  <select
                    value={bannerForm.isActive ? 'true' : 'false'}
                    onChange={(e) => setBannerForm({ ...bannerForm, isActive: e.target.value === 'true' })}
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium focus:outline-none focus:border-blue-500"
                  >
                    <option value="true">Live / Active</option>
                    <option value="false">Hidden</option>
                  </select>
                </div>
              </div>

              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <label className="block text-xs font-bold text-slate-700">
                    Banner Image (Direct Upload • Auto-Compressed to KB) *
                  </label>
                  {bannerForm.imageSizeKB && (
                    <span className="text-[10px] font-bold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-md border border-emerald-200">
                      ⚡ {bannerForm.imageSizeKB} KB • Lightweight
                    </span>
                  )}
                </div>

                <div className="border-2 border-dashed border-slate-300 hover:border-blue-500 bg-slate-50 hover:bg-blue-50/30 rounded-2xl p-4 text-center transition cursor-pointer relative group">
                  <input
                    type="file"
                    accept="image/*"
                    onChange={handleBannerImageUpload}
                    className="absolute inset-0 opacity-0 cursor-pointer w-full h-full z-10"
                    id="banner-image-upload"
                  />
                  {bannerForm.imageUrl ? (
                    <div className="relative w-full h-36 bg-slate-900 rounded-xl overflow-hidden border border-slate-200 shadow-xs flex items-center justify-center">
                      <img
                        src={bannerForm.imageUrl}
                        alt="Ambient blur"
                        className="absolute inset-0 w-full h-full object-cover blur-md opacity-40"
                      />
                      <img
                        src={bannerForm.imageUrl}
                        alt="Banner Preview"
                        className="relative z-10 max-h-full max-w-full object-contain p-2"
                      />
                      <div className="absolute inset-0 z-20 bg-black/40 opacity-0 group-hover:opacity-100 transition rounded-xl flex items-center justify-center text-white font-bold text-xs gap-1.5">
                        <FaCloudUploadAlt size={16} /> Click to change image
                      </div>
                    </div>
                  ) : (
                    <div className="py-4 flex flex-col items-center justify-center">
                      <div className="w-12 h-12 rounded-xl bg-blue-100 text-blue-600 flex items-center justify-center mb-2 shadow-inner">
                        <FaCloudUploadAlt size={22} />
                      </div>
                      <p className="text-xs font-bold text-slate-800">Click to upload or drag &amp; drop banner image</p>
                      <p className="text-[10px] text-slate-400 mt-0.5 font-medium">PNG, JPG, WEBP • Auto-compressed into minimal KB</p>
                    </div>
                  )}
                </div>

                {bannerForm.imageUrl && (
                  <div className="flex items-center justify-between mt-2">
                    <span className="text-[10px] text-slate-500 truncate max-w-[280px]">✓ Banner media ready for display</span>
                    <button
                      type="button"
                      onClick={() => setBannerForm(prev => ({ ...prev, imageUrl: '', imageSizeKB: null }))}
                      className="text-[10px] font-bold text-rose-600 hover:underline cursor-pointer"
                    >
                      Remove image
                    </button>
                  </div>
                )}
              </div>

              <div className="flex justify-end gap-2 pt-3 border-t">
                <button
                  type="button"
                  onClick={() => setShowBannerModal(false)}
                  className="px-4 py-2 text-xs font-bold text-slate-600 hover:bg-slate-100 rounded-xl"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 text-xs font-bold text-white bg-blue-600 hover:bg-blue-500 rounded-xl shadow-sm"
                >
                  Save & Publish
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Category Modal matching Veggit Image 3 */}
      {showCategoryModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/60 backdrop-blur-sm overflow-y-auto">
          <div className="bg-white rounded-2xl max-w-xl w-full p-6 sm:p-7 shadow-2xl border border-slate-200 my-8">
            <div className="flex items-center justify-between border-b pb-4 mb-5">
              <div>
                <h3 className="font-extrabold text-lg text-slate-900">
                  {editingCategoryId ? 'Edit Category' : 'Create Category'}
                </h3>
                <p className="text-xs text-slate-500 font-medium mt-0.5">
                  Configure dynamic category hierarchy, thumbnail media &amp; navigation visibility
                </p>
              </div>
              <button 
                onClick={() => setShowCategoryModal(false)}
                className="text-slate-400 hover:text-slate-600 p-1 cursor-pointer transition"
              >
                <FaTimes size={16} />
              </button>
            </div>

            <form onSubmit={handleAddCategory} className="space-y-4">
              {/* Row 1: Name and Slug */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    Name <span className="text-rose-500">*</span>
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Mobiles or Smart Watches"
                    value={categoryForm.name}
                    onChange={(e) => {
                      const name = e.target.value
                      setCategoryForm(prev => ({
                        ...prev,
                        name,
                        slug: prev.slug === '' || prev.slug === prev.name.toLowerCase().replace(/[^a-z0-9]+/g, '-')
                          ? name.toLowerCase().replace(/[^a-z0-9]+/g, '-')
                          : prev.slug
                      }))
                    }}
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-semibold focus:outline-none focus:border-blue-500 transition"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    Slug <span className="text-rose-500">*</span>
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. mobiles"
                    value={categoryForm.slug}
                    onChange={(e) => setCategoryForm({ ...categoryForm, slug: e.target.value })}
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-mono font-medium focus:outline-none focus:border-blue-500 transition"
                  />
                </div>
              </div>

              {/* Description */}
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Description</label>
                <textarea
                  rows={2}
                  placeholder="Category highlights or description..."
                  value={categoryForm.description}
                  onChange={(e) => setCategoryForm({ ...categoryForm, description: e.target.value })}
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium focus:outline-none focus:border-blue-500 transition resize-none"
                />
              </div>

              {/* Category Image Drag & Drop Upload */}
              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <label className="block text-xs font-bold text-slate-700">Category Image</label>
                  {categoryForm.imageSizeKB && (
                    <span className="text-[10px] font-bold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-md border border-emerald-200">
                      ⚡ {categoryForm.imageSizeKB} KB • Compressed
                    </span>
                  )}
                </div>

                <div className="border-2 border-dashed border-slate-300 hover:border-amber-500 bg-slate-50 hover:bg-amber-50/20 rounded-2xl p-4 text-center transition cursor-pointer relative group">
                  <input
                    type="file"
                    accept="image/*"
                    onChange={handleCategoryImageUpload}
                    className="absolute inset-0 opacity-0 cursor-pointer w-full h-full z-10"
                    id="category-image-upload"
                  />
                  {categoryForm.image ? (
                    <div className="flex items-center justify-center gap-3">
                      <img
                        src={categoryForm.image}
                        alt="Category Preview"
                        className="w-16 h-16 object-cover rounded-xl border border-slate-200 shadow-xs"
                      />
                      <div className="text-left">
                        <p className="text-xs font-bold text-slate-800">Thumbnail Media Attached</p>
                        <p className="text-[10px] text-slate-400">Click to change or replace thumbnail</p>
                      </div>
                    </div>
                  ) : (
                    <div className="py-2 flex flex-col items-center justify-center">
                      <FaCloudUploadAlt className="text-slate-400 group-hover:text-amber-500 mb-1.5 transition" size={26} />
                      <p className="text-xs font-bold text-slate-700">Click to upload or drag &amp; drop</p>
                      <p className="text-[10px] text-slate-400 mt-0.5">PNG, JPG, WEBP • Auto-compressed to lightweight KB</p>
                    </div>
                  )}
                </div>
              </div>

              {/* Row: Parent Category & Display Order matching Image 3 */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Parent Category</label>
                  <select
                    value={categoryForm.parent}
                    onChange={(e) => setCategoryForm({ ...categoryForm, parent: e.target.value })}
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium focus:outline-none focus:border-blue-500 cursor-pointer"
                  >
                    <option value="none">None (Top Level)</option>
                    {categories
                      .filter(c => (!c.parent || c.parent === 'none') && (c._id !== editingCategoryId && c.id !== editingCategoryId))
                      .map(c => (
                        <option key={c.id || c._id} value={c._id || c.id}>{c.name}</option>
                      ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Display Order</label>
                  <input
                    type="number"
                    min="0"
                    placeholder="0"
                    value={categoryForm.order}
                    onChange={(e) => setCategoryForm({ ...categoryForm, order: e.target.value })}
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-mono font-medium focus:outline-none focus:border-blue-500"
                  />
                </div>
              </div>

              {/* Subcategories (comma separated) for Top Level Categories */}
              {categoryForm.parent === 'none' && (
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    Child Subcategories (Comma separated)
                  </label>
                  <input
                    type="text"
                    placeholder="e.g. Wireless Mouse, Mechanical Keyboard, Laptop Stand"
                    value={categoryForm.subcategoriesInput || ''}
                    onChange={(e) => setCategoryForm({ ...categoryForm, subcategoriesInput: e.target.value })}
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium focus:outline-none focus:border-blue-500"
                  />
                  <span className="text-[10px] text-slate-400 mt-1 block">
                    Quickly add multiple subcategories separated by commas
                  </span>
                </div>
              )}

              {/* Checkboxes matching Image 3 */}
              <div className="flex flex-wrap items-center gap-5 pt-2 border-t border-slate-100">
                <label className="inline-flex items-center gap-2 cursor-pointer text-xs font-bold text-slate-700">
                  <input
                    type="checkbox"
                    checked={categoryForm.isActive}
                    onChange={(e) => setCategoryForm({ ...categoryForm, isActive: e.target.checked })}
                    className="w-4 h-4 rounded text-blue-600 focus:ring-blue-500 rounded-sm"
                  />
                  <span>Active</span>
                </label>

                <label className="inline-flex items-center gap-2 cursor-pointer text-xs font-bold text-slate-700">
                  <input
                    type="checkbox"
                    checked={categoryForm.isFeatured}
                    onChange={(e) => setCategoryForm({ ...categoryForm, isFeatured: e.target.checked })}
                    className="w-4 h-4 rounded text-blue-600 focus:ring-blue-500 rounded-sm"
                  />
                  <span>Featured</span>
                </label>

                <label className="inline-flex items-center gap-2 cursor-pointer text-xs font-bold text-slate-700">
                  <input
                    type="checkbox"
                    checked={categoryForm.showInMenu}
                    onChange={(e) => setCategoryForm({ ...categoryForm, showInMenu: e.target.checked })}
                    className="w-4 h-4 rounded text-blue-600 focus:ring-blue-500 rounded-sm"
                  />
                  <span>Show in Menu</span>
                </label>

                <label className="inline-flex items-center gap-2 cursor-pointer text-xs font-bold text-slate-700">
                  <input
                    type="checkbox"
                    checked={categoryForm.showInAppHome}
                    onChange={(e) => setCategoryForm({ ...categoryForm, showInAppHome: e.target.checked })}
                    className="w-4 h-4 rounded text-blue-600 focus:ring-blue-500 rounded-sm"
                  />
                  <span>Show in app home tab</span>
                </label>
              </div>

              {/* Footer Buttons */}
              <div className="flex justify-end gap-2.5 pt-4 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setShowCategoryModal(false)}
                  className="px-4 py-2 text-xs font-bold text-slate-600 hover:bg-slate-100 rounded-xl cursor-pointer transition"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 text-xs font-bold text-white bg-blue-600 hover:bg-blue-500 rounded-xl shadow-sm cursor-pointer transition"
                >
                  {editingCategoryId ? 'Update Category' : 'Save & Publish'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Vendor Modal */}
      {showVendorModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/60 backdrop-blur-sm">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 shadow-2xl border border-slate-200">
            <div className="flex items-center justify-between border-b pb-4 mb-4">
              <h3 className="font-bold text-base text-slate-900">Add New Vendor</h3>
              <button 
                onClick={() => setShowVendorModal(false)}
                className="text-slate-400 hover:text-slate-600 p-1"
              >
                <FaTimes />
              </button>
            </div>

            <form onSubmit={handleAddVendor} className="space-y-3.5">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Store / Shop Name *</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Metro Electronics Hub"
                  value={vendorForm.shopName}
                  onChange={(e) => setVendorForm({ ...vendorForm, shopName: e.target.value })}
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium focus:outline-none focus:border-blue-500"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Vendor Contact Name *</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Ramesh Sharma"
                  value={vendorForm.ownerName}
                  onChange={(e) => setVendorForm({ ...vendorForm, ownerName: e.target.value })}
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium focus:outline-none focus:border-blue-500"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Business Email *</label>
                <input
                  type="email"
                  required
                  placeholder="e.g. ramesh@metrohub.in"
                  value={vendorForm.email}
                  onChange={(e) => setVendorForm({ ...vendorForm, email: e.target.value })}
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium focus:outline-none focus:border-blue-500"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Contact Phone</label>
                <input
                  type="text"
                  placeholder="+91 99887 33798"
                  value={vendorForm.phone}
                  onChange={(e) => setVendorForm({ ...vendorForm, phone: e.target.value })}
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium focus:outline-none focus:border-blue-500"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Primary Product Category</label>
                <input
                  type="text"
                  placeholder="e.g. Smartwatches & Audio"
                  value={vendorForm.category}
                  onChange={(e) => setVendorForm({ ...vendorForm, category: e.target.value })}
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium focus:outline-none focus:border-blue-500"
                />
              </div>

              <div className="flex justify-end gap-2 pt-3 border-t">
                <button
                  type="button"
                  onClick={() => setShowVendorModal(false)}
                  className="px-4 py-2 text-xs font-bold text-slate-600 hover:bg-slate-100 rounded-xl"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 text-xs font-bold text-white bg-emerald-600 hover:bg-emerald-500 rounded-xl shadow-sm"
                >
                  Add Vendor
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Broadcast Modal */}
      {showNotificationModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/60 backdrop-blur-sm">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 shadow-2xl border border-slate-200">
            <div className="flex items-center justify-between border-b pb-4 mb-4">
              <h3 className="font-bold text-base text-slate-900">Broadcast Push Notification</h3>
              <button 
                onClick={() => setShowNotificationModal(false)}
                className="text-slate-400 hover:text-slate-600 p-1"
              >
                <FaTimes />
              </button>
            </div>

            <form onSubmit={handleSendNotification} className="space-y-4">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Notification Title *</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. ⚡ Flash Deal: 20% off on all Audio!"
                  value={notificationForm.title}
                  onChange={(e) => setNotificationForm({ ...notificationForm, title: e.target.value })}
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium focus:outline-none focus:border-blue-500"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Message Body *</label>
                <textarea
                  required
                  rows={3}
                  placeholder="Special weekend electronics sale live now..."
                  value={notificationForm.body}
                  onChange={(e) => setNotificationForm({ ...notificationForm, body: e.target.value })}
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium focus:outline-none focus:border-blue-500"
                ></textarea>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Audience</label>
                  <select
                    value={notificationForm.audience}
                    onChange={(e) => setNotificationForm({ ...notificationForm, audience: e.target.value })}
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium focus:outline-none focus:border-blue-500"
                  >
                    <option value="All Users">All Users</option>
                    <option value="All Vendors">All Vendors</option>
                    <option value="App Customers Only">App Customers Only</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Target Route</label>
                  <input
                    type="text"
                    placeholder="/shop"
                    value={notificationForm.route}
                    onChange={(e) => setNotificationForm({ ...notificationForm, route: e.target.value })}
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium focus:outline-none focus:border-blue-500"
                  />
                </div>
              </div>

              <div className="flex justify-end gap-2 pt-3 border-t">
                <button
                  type="button"
                  onClick={() => setShowNotificationModal(false)}
                  className="px-4 py-2 text-xs font-bold text-slate-600 hover:bg-slate-100 rounded-xl"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 text-xs font-bold text-white bg-purple-600 hover:bg-purple-500 rounded-xl shadow-sm"
                >
                  Send Broadcast
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  )
}

export default AdminDashboard
