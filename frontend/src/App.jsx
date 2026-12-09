import React, { useState, useEffect } from 'react';
import { 
  Tent, 
  Calendar, 
  ShoppingCart, 
  FileSpreadsheet, 
  FileText, 
  Upload, 
  Download, 
  Activity, 
  Search, 
  Trash2, 
  CheckCircle2, 
  AlertCircle,
  Clock,
  MapPin,
  Thermometer,
  Droplets,
  CloudRain,
  Sun,
  User,
  Phone,
  Mail,
  RefreshCw,
  LogIn,
  LogOut,
  Shield,
  Lock,
  UserCheck,
  Save,
  Check,
  ChevronLeft,
  ChevronRight,
  ChevronsLeft,
  ChevronsRight,
  Eye,
  EyeOff,
  KeyRound,
  X,
  Truck,
  CreditCard,
  QrCode,
  ExternalLink,
  Plus,
  Edit
} from 'lucide-react';
import AiCampingChatbot from './AiCampingChatbot';

const rawApiBase = (import.meta.env.VITE_API_BASE || 'http://localhost:5000/api').trim().replace(/\/+$/, '');
const API_BASE = rawApiBase.endsWith('/api') ? rawApiBase : `${rawApiBase}/api`;

const removeVietnameseTones = (str) => {
  if (!str) return '';
  return String(str)
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/đ/g, 'd')
    .replace(/Đ/g, 'D')
    .toLowerCase()
    .trim();
};

export default function App() {
  const [currentUser, setCurrentUser] = useState(() => {
    try {
      const saved = localStorage.getItem('currentUser');
      return saved ? JSON.parse(saved) : null;
    } catch {
      return null;
    }
  });

  const [activeTab, setActiveTab] = useState(() => {
    try {
      const savedTab = localStorage.getItem('activeTab');
      const savedUserStr = localStorage.getItem('currentUser');
      const user = savedUserStr ? JSON.parse(savedUserStr) : null;
      const isPrivileged = user && (user.vaiTro === 'Admin' || user.vaiTro === 'Staff');
      if ((savedTab === 'admin' || savedTab === 'pdf') && !isPrivileged) {
        return 'customer';
      }
      if (savedTab === 'history' && user?.vaiTro !== 'Customer') {
        return isPrivileged ? 'pdf' : 'customer';
      }
      return savedTab || (isPrivileged ? 'pdf' : 'customer');
    } catch {
      return 'customer';
    }
  });

  useEffect(() => {
    try {
      localStorage.setItem('activeTab', activeTab);
    } catch {}
  }, [activeTab]);

  const [thietBiList, setThietBiList] = useState([]);
  const [selectedCat, setSelectedCat] = useState('ALL');
  const [searchQuery, setSearchQuery] = useState('');
  const [loading, setLoading] = useState(false);
  const [viewingProduct, setViewingProduct] = useState(null);

  const [showAuthModal, setShowAuthModal] = useState(false);
  const [authMode, setAuthMode] = useState('login'); // 'login' | 'register' | 'forgot'
  const [authEmail, setAuthEmail] = useState('');
  const [authMatKhau, setAuthMatKhau] = useState('');
  const [authHoTen, setAuthHoTen] = useState('');
  const [authSdt, setAuthSdt] = useState('');
  const [authError, setAuthError] = useState('');
  const [authLoading, setAuthLoading] = useState(false);

  const [showLoginPassword, setShowLoginPassword] = useState(false);
  const [showRegisterPassword, setShowRegisterPassword] = useState(false);
  const [showForgotPassword, setShowForgotPassword] = useState(false);

  const [forgotEmail, setForgotEmail] = useState('');
  const [forgotMatKhauMoi, setForgotMatKhauMoi] = useState('');
  const [forgotSuccess, setForgotSuccess] = useState('');
  const [forgotLoading, setForgotLoading] = useState(false);

  const [orderSuccess, setOrderSuccess] = useState(null);

  const [ngayNhan, setNgayNhan] = useState(() => {
    const today = new Date();
    return today.toISOString().split('T')[0];
  });
  const [ngayTra, setNgayTra] = useState(() => {
    const next3Days = new Date();
    next3Days.setDate(next3Days.getDate() + 3);
    return next3Days.toISOString().split('T')[0];
  });

  const [hoTenKhach, setHoTenKhach] = useState(() => (currentUser?.vaiTro === 'Customer' ? currentUser.hoTen : ''));
  const [sdtKhach, setSdtKhach] = useState(() => (currentUser?.vaiTro === 'Customer' ? (currentUser.soDienThoai || '') : ''));
  const [emailKhach, setEmailKhach] = useState(() => (currentUser?.vaiTro === 'Customer' ? (currentUser.email || '') : ''));
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSavingInfo, setIsSavingInfo] = useState(false);
  const [saveInfoSuccess, setSaveInfoSuccess] = useState('');
  const [sdtError, setSdtError] = useState('');
  const [authSdtError, setAuthSdtError] = useState('');

  const handleSdtKhachChange = (e) => {
    const rawVal = e.target.value;
    const onlyDigits = rawVal.replace(/\D/g, '');

    if (rawVal.length > 10 || onlyDigits.length > 10) {
      setSdtError('Số điện thoại chỉ được phép nhập tối đa 10 chữ số!');
      setSdtKhach(onlyDigits.slice(0, 10));
    } else {
      setSdtError('');
      setSdtKhach(onlyDigits);
    }
  };

  const handleAuthSdtChange = (e) => {
    const rawVal = e.target.value;
    const onlyDigits = rawVal.replace(/\D/g, '');

    if (rawVal.length > 10 || onlyDigits.length > 10) {
      setAuthSdtError('Số điện thoại chỉ được phép nhập tối đa 10 chữ số!');
      setAuthSdt(onlyDigits.slice(0, 10));
    } else {
      setAuthSdtError('');
      setAuthSdt(onlyDigits);
    }
  };

  useEffect(() => {
    if (currentUser?.vaiTro === 'Customer') {
      if (currentUser.hoTen) setHoTenKhach(currentUser.hoTen);
      if (currentUser.email) setEmailKhach(currentUser.email);
      if (currentUser.soDienThoai) setSdtKhach(currentUser.soDienThoai);
      if (activeTab === 'admin' || activeTab === 'pdf') {
        setActiveTab('customer');
      }
    } else if (currentUser?.vaiTro === 'Staff') {
      setHoTenKhach('');
      setEmailKhach('');
      setSdtKhach('');
      if (activeTab === 'history' || activeTab === 'admin') {
        setActiveTab('pdf');
      }
    } else if (currentUser?.vaiTro === 'Admin') {
      setHoTenKhach('');
      setEmailKhach('');
      setSdtKhach('');
      if (activeTab === 'history') {
        setActiveTab('admin');
      }
    } else {
      if (activeTab === 'history' || activeTab === 'admin' || activeTab === 'pdf') {
        setActiveTab('customer');
      }
    }
  }, [currentUser]);

  useEffect(() => {
    if (currentUser?.vaiTro === 'Staff' && activeTab === 'admin') {
      setActiveTab('pdf');
    }
  }, [currentUser, activeTab]);

  const [cart, setCart] = useState([]);
  const [showCartModal, setShowCartModal] = useState(false);

  const [uploadFile, setUploadFile] = useState(null);
  const [uploadStatus, setUploadStatus] = useState(null);

  const [modalThietBi, setModalThietBi] = useState({
    isOpen: false,
    mode: 'create', // 'create' | 'edit'
    loading: false,
    error: '',
    data: {
      maThietBi: '',
      tenThietBi: '',
      maDanhMuc: 'LEU',
      donGiaThueNgay: 50000,
      tienCoc: 200000,
      soLuongKho: 10,
      tinhTrang: 'Mới 100%',
      moTaKyThuat: '',
    }
  });

  const [danhSachDon, setDanhSachDon] = useState([]);
  const [pdfMaDon, setPdfMaDon] = useState('');
  const [adminOrderPage, setAdminOrderPage] = useState(1);
  const [adminOrderSearch, setAdminOrderSearch] = useState('');
  const [adminOrderStatusFilter, setAdminOrderStatusFilter] = useState('ALL');

  const [iotData, setIotData] = useState(null);
  const [iotHistory, setIotHistory] = useState([]);

  const [deliveryMethod, setDeliveryMethod] = useState('TAI_TRAM'); // 'TAI_TRAM' | 'GHN_EXPRESS'
  const [deliveryLocation, setDeliveryLocation] = useState('HO_TRI_AN');
  const [ghnInfo, setGhnInfo] = useState({
    phiVanChuyen: 0,
    donViVanChuyen: 'Nhận trực tiếp tại Trạm dã ngoại (Khu 1)',
    thoiGianGiaoDuKien: 'Nhận ngay tại quầy',
    maVanDonGhn: 'TAI_TRAM'
  });
  const [paymentMethod, setPaymentMethod] = useState('VNPAY'); // 'VNPAY' | 'TAI_QUAY'
  const [vnpayModal, setVnpayModal] = useState({ isOpen: false, paymentUrl: '', maDon: '', soTien: 0 });
  const [vnpayResultModal, setVnpayResultModal] = useState(null);

  const [lichSuList, setLichSuList] = useState([]);
  const [lichSuLoading, setLichSuLoading] = useState(false);
  const [lichSuSearch, setLichSuSearch] = useState('');

  const loadLichSu = async (searchOverride) => {
    setLichSuLoading(true);
    try {
      let url = `${API_BASE}/donthue/lich-su`;
      if (currentUser?.id) {
        url += `?nguoiDungId=${currentUser.id}`;
      } else {
        const queryTerm = (searchOverride !== undefined ? searchOverride : lichSuSearch).trim();
        if (queryTerm) {
          url += `?soDienThoai=${encodeURIComponent(queryTerm)}&email=${encodeURIComponent(queryTerm)}`;
        } else if (emailKhach || sdtKhach) {
          url += `?soDienThoai=${encodeURIComponent(sdtKhach)}&email=${encodeURIComponent(emailKhach)}`;
        }
      }

      const res = await fetch(url);
      if (res.ok) {
        const data = await res.json();
        setLichSuList(data);
      }
    } catch (err) {
      console.error('Lỗi tải lịch sử đơn thuê:', err);
    } finally {
      setLichSuLoading(false);
    }
  };

  useEffect(() => {
    if (activeTab === 'history') {
      loadLichSu();
    }
  }, [activeTab, currentUser]);

  const isAdminOrStaff = currentUser && (currentUser.vaiTro === 'Admin' || currentUser.vaiTro === 'Staff');

  const parseUtcDate = (dateStr) => {
    if (!dateStr) return null;
    const cleanStr = dateStr.endsWith('Z') ? dateStr : `${dateStr}Z`;
    const parsed = new Date(cleanStr);
    return isNaN(parsed.getTime()) ? new Date(dateStr) : parsed;
  };

  const tinhSoNgayThue = () => {
    const start = new Date(ngayNhan);
    const end = new Date(ngayTra);
    const diffTime = end - start;
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    return diffDays > 0 ? diffDays : 1;
  };

  const soNgayThue = tinhSoNgayThue();

  const loadThietBi = async () => {
    setLoading(true);
    try {
      const res = await fetch(`${API_BASE}/thietbi`);
      if (res.ok) {
        const data = await res.json();
        setThietBiList(data);
      }
    } catch (err) {
      console.error('Lỗi tải dữ liệu thiết bị:', err);
    } finally {
      setLoading(false);
    }
  };

  const [updatingMaDon, setUpdatingMaDon] = useState(null);

  const loadDanhSachDon = async () => {
    try {
      const res = await fetch(`${API_BASE}/donthue?limit=100`);
      if (res.ok) {
        const data = await res.json();
        setDanhSachDon(data);
      }
    } catch (err) {
      console.error('Lỗi tải danh sách đơn thuê:', err);
    }
  };

  const handleCapNhatTrangThaiDon = async (maDon, trangThaiMoi, ghiChu) => {
    setUpdatingMaDon(maDon);
    try {
      const res = await fetch(`${API_BASE}/donthue/${maDon}/trang-thai`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          trangThai: trangThaiMoi,
          ghiChu: ghiChu || (trangThaiMoi === 'DangThue' 
            ? 'Nhân viên đã xác nhận bàn giao đầy đủ thiết bị và nhận tiền cọc.' 
            : 'Đã nghiệm thu thiết bị hoạt động tốt và hoàn trả đủ tiền cọc.')
        })
      });
      if (res.ok) {
        await loadDanhSachDon();
        if (activeTab === 'history' || currentUser?.vaiTro === 'Customer') {
          await loadLichSu();
        }
        alert(trangThaiMoi === 'DangThue' 
          ? `Đã xác nhận bàn giao đơn ${maDon} thành công!` 
          : `Đã nghiệm thu và hoàn trả tiền cọc đơn ${maDon} thành công!`);
      } else {
        const err = await res.json();
        alert(err.thongBao || 'Lỗi khi cập nhật trạng thái đơn thuê!');
      }
    } catch (err) {
      console.error('Lỗi cập nhật trạng thái đơn:', err);
      alert('Không thể kết nối đến máy chủ Backend!');
    } finally {
      setUpdatingMaDon(null);
    }
  };

  const loadIotData = async () => {
    try {
      const res = await fetch(`${API_BASE}/dulieucambien/moi-nhat?maTram=campsite1`);
      if (res.ok) {
        const data = await res.json();
        setIotData(data);
      }
    } catch (err) {
      console.error('Lỗi tải dữ liệu IoT:', err);
    }
  };

  const loadIotHistory = async () => {
    try {
      const res = await fetch(`${API_BASE}/dulieucambien/nhat-ky?limit=15`);
      if (res.ok) {
        const data = await res.json();
        setIotHistory(data);
      }
    } catch (err) {
      console.error('Lỗi tải lịch sử IoT:', err);
    }
  };

  const fetchGhnFee = async (method, location, cartItems) => {
    if (method === 'TAI_TRAM') {
      setGhnInfo({
        phiVanChuyen: 0,
        donViVanChuyen: 'Nhận trực tiếp tại Trạm dã ngoại (Khu 1)',
        thoiGianGiaoDuKien: 'Nhận ngay khi check-in tại quầy',
        maVanDonGhn: 'TAI_TRAM'
      });
      return;
    }

    try {
      const tongLuongMon = (cartItems || cart).reduce((acc, c) => acc + (c.soLuong || 1), 0);
      const estWeightGram = Math.max(2500, tongLuongMon * 1500);

      const res = await fetch(`${API_BASE}/giaohang/tinh-phi`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          khuVuc: location || deliveryLocation,
          tongTrongLuongGram: estWeightGram
        })
      });
      if (res.ok) {
        const data = await res.json();
        setGhnInfo(data);
      }
    } catch (err) {
      console.error('Lỗi tính phí GHN:', err);
    }
  };

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    if (params.has('vnp_ResponseCode') || params.get('vnpay') === 'result') {
      const queryStr = window.location.search;
      fetch(`${API_BASE}/thanhtoan/vnpay-kiem-tra${queryStr}`)
        .then(res => res.json())
        .then(result => {
          setVnpayResultModal(result);
          loadDanhSachDon();
          loadLichSu();
          window.history.replaceState({}, document.title, window.location.pathname);
        })
        .catch(err => {
          console.error('Lỗi xác thực VNPAY:', err);
        });
    }
  }, []);

  useEffect(() => {
    loadThietBi();
    loadDanhSachDon();
    loadIotData();
    loadIotHistory();
    const interval = setInterval(() => {
      loadIotData();
      loadIotHistory();
    }, 2000);
    return () => clearInterval(interval);
  }, []);

  const addToCart = (item) => {
    if (isAdminOrStaff) {
      alert('Tài khoản Quản trị viên/Nhân viên không thể tự thuê thiết bị của hệ thống!\nVui lòng đăng xuất hoặc sử dụng tài khoản Khách hàng.');
      return;
    }
    setCart((prev) => {
      const existing = prev.find((x) => x.maThietBi === item.maThietBi);
      if (existing) {
        return prev.map((x) =>
          x.maThietBi === item.maThietBi ? { ...x, soLuong: x.soLuong + 1 } : x
        );
      }
      return [...prev, { ...item, soLuong: 1 }];
    });
  };

  const updateQuantity = (maThietBi, delta) => {
    setCart((prev) =>
      prev
        .map((x) => {
          if (x.maThietBi === maThietBi) {
            const newQty = x.soLuong + delta;
            return newQty > 0 ? { ...x, soLuong: newQty } : null;
          }
          return x;
        })
        .filter(Boolean)
    );
  };

  const tongTienThue = cart.reduce(
    (sum, x) => sum + x.donGiaThueNgay * x.soLuong * soNgayThue,
    0
  );
  const tongTienCoc = cart.reduce((sum, x) => sum + x.tienCoc * x.soLuong, 0);
  const phiGhnHienTai = deliveryMethod === 'GHN_EXPRESS' ? (ghnInfo.phiVanChuyen || 0) : 0;
  const tongThanhToan = tongTienThue + tongTienCoc + phiGhnHienTai;

  const handleLogin = async (e) => {
    if (e) e.preventDefault();
    if (!authEmail.trim() || !authMatKhau) {
      setAuthError('Vui lòng nhập Email và Mật khẩu!');
      return;
    }

    setAuthError('');
    setAuthLoading(true);
    try {
      const res = await fetch(`${API_BASE}/xacthuc/dang-nhap`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: authEmail.trim(), matKhau: authMatKhau })
      });
      const data = await res.json();
      if (res.ok) {
        localStorage.setItem('currentUser', JSON.stringify(data));
        setCurrentUser(data);
        if (data.vaiTro === 'Customer') {
          if (data.hoTen) setHoTenKhach(data.hoTen);
          if (data.email) setEmailKhach(data.email);
          if (data.soDienThoai) setSdtKhach(data.soDienThoai);
        } else {
          setHoTenKhach('');
          setEmailKhach('');
          setSdtKhach('');
        }
        setShowAuthModal(false);
        setAuthEmail('');
        setAuthMatKhau('');
        if (data.vaiTro === 'Admin' || data.vaiTro === 'Staff') {
          setActiveTab('admin');
        } else {
          setActiveTab('customer');
        }
      } else {
        setAuthError(data.thongBao || 'Email hoặc mật khẩu không chính xác!');
      }
    } catch (err) {
      setAuthError('Không thể kết nối đến máy chủ Backend!');
    } finally {
      setAuthLoading(false);
    }
  };

  const handleQuenMatKhau = async (e) => {
    if (e) e.preventDefault();
    if (!forgotEmail.trim() || !forgotMatKhauMoi) {
      setAuthError('Vui lòng nhập Email và Mật khẩu mới!');
      return;
    }
    if (forgotMatKhauMoi.length < 6) {
      setAuthError('Mật khẩu mới tối thiểu 6 ký tự!');
      return;
    }

    setAuthError('');
    setForgotLoading(true);
    try {
      const res = await fetch(`${API_BASE}/xacthuc/quen-mat-khau`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          email: forgotEmail.trim(),
          matKhauMoi: forgotMatKhauMoi
        })
      });
      const data = await res.json();
      if (res.ok) {
        setForgotSuccess(data.thongBao || 'Đặt lại mật khẩu thành công!');
        setAuthEmail(forgotEmail.trim());
        setTimeout(() => {
          setAuthMode('login');
          setForgotSuccess('');
          setForgotMatKhauMoi('');
        }, 1800);
      } else {
        setAuthError(data.thongBao || 'Lỗi khi khôi phục mật khẩu!');
      }
    } catch (err) {
      setAuthError('Không thể kết nối đến máy chủ Backend!');
    } finally {
      setForgotLoading(false);
    }
  };

  const handleRegister = async (e) => {
    if (e) e.preventDefault();
    if (!authHoTen.trim() || !authEmail.trim() || !authMatKhau || !authSdt.trim()) {
      setAuthError('Vui lòng điền đầy đủ các trường thông tin!');
      return;
    }

    const cleanAuthPhone = authSdt.trim().replace(/\D/g, '');
    if (cleanAuthPhone.length !== 10) {
      setAuthError(cleanAuthPhone.length > 10 
        ? 'Số điện thoại chỉ được phép có tối đa 10 chữ số!' 
        : 'Số điện thoại phải gồm đúng 10 chữ số (VD: 0917123456)!');
      return;
    }

    setAuthError('');
    setAuthLoading(true);
    try {
      const res = await fetch(`${API_BASE}/xacthuc/dang-ky`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          hoTen: authHoTen.trim(),
          email: authEmail.trim(),
          soDienThoai: authSdt.trim(),
          matKhau: authMatKhau,
          vaiTro: 'Customer'
        })
      });
      const data = await res.json();
      if (res.ok) {
        localStorage.setItem('currentUser', JSON.stringify(data));
        setCurrentUser(data);
        setHoTenKhach(data.hoTen);
        setEmailKhach(data.email);
        setSdtKhach(authSdt.trim());
        setShowAuthModal(false);
        setAuthEmail('');
        setAuthMatKhau('');
        setAuthHoTen('');
        setAuthSdt('');
        alert('Đăng ký tài khoản thành công!');
      } else {
        setAuthError(data.thongBao || 'Đăng ký không thành công!');
      }
    } catch (err) {
      setAuthError('Không thể kết nối đến máy chủ Backend!');
    } finally {
      setAuthLoading(false);
    }
  };

  const handleSaveCustomerInfo = async () => {
    if (!hoTenKhach.trim() || !sdtKhach.trim()) {
      alert('Vui lòng nhập đầy đủ Họ và tên và Số điện thoại!');
      return;
    }

    const cleanPhone = sdtKhach.trim().replace(/\D/g, '');
    if (cleanPhone.length !== 10) {
      const msg = cleanPhone.length > 10 
        ? 'Số điện thoại chỉ được phép nhập tối đa 10 chữ số!' 
        : 'Số điện thoại phải gồm đúng 10 chữ số (VD: 0917123456)!';
      setSdtError(msg);
      alert(msg);
      return;
    }

    setIsSavingInfo(true);
    setSaveInfoSuccess('');

    try {
      const targetEmail = emailKhach.trim() || currentUser?.email;
      const token = currentUser?.token;
      const headers = { 'Content-Type': 'application/json' };
      if (token) headers['Authorization'] = `Bearer ${token}`;

      await fetch(`${API_BASE}/xacthuc/cap-nhat-thong-tin`, {
        method: 'PUT',
        headers,
        body: JSON.stringify({
          hoTen: hoTenKhach.trim(),
          soDienThoai: cleanPhone,
          email: targetEmail
        })
      });

      if (currentUser) {
        const updatedUser = {
          ...currentUser,
          hoTen: hoTenKhach.trim(),
          soDienThoai: cleanPhone,
          email: targetEmail || currentUser.email
        };
        setCurrentUser(updatedUser);
        localStorage.setItem('currentUser', JSON.stringify(updatedUser));
      }

      setSaveInfoSuccess('Đã lưu thông tin thành công!');
      setTimeout(() => setSaveInfoSuccess(''), 3000);
    } catch (err) {
      console.error('Lỗi khi lưu thông tin:', err);
      if (currentUser) {
        const updatedUser = {
          ...currentUser,
          hoTen: hoTenKhach.trim(),
          soDienThoai: sdtKhach.trim()
        };
        setCurrentUser(updatedUser);
        localStorage.setItem('currentUser', JSON.stringify(updatedUser));
      }
      setSaveInfoSuccess('Đã lưu thông tin vào phiên làm việc!');
      setTimeout(() => setSaveInfoSuccess(''), 3000);
    } finally {
      setIsSavingInfo(false);
    }
  };

  const handleLogout = () => {
    localStorage.removeItem('currentUser');
    setCurrentUser(null);
    setHoTenKhach('');
    setEmailKhach('');
    setSdtKhach('');
    setActiveTab('customer');
  };

  const handleXacNhanThue = async () => {
    if (isAdminOrStaff) {
      alert('Tài khoản Quản trị viên/Nhân viên không thể tự đặt thuê sản phẩm của chính mình!');
      return;
    }
    if (!currentUser) {
      alert('Quý khách vui lòng tạo tài khoản hoặc đăng nhập để tiếp tục đặt thuê thiết bị!');
      setShowAuthModal(true);
      return;
    }
    if (!hoTenKhach.trim() || !sdtKhach.trim()) {
      alert('Vui lòng nhập đầy đủ Họ tên và Số điện thoại khách hàng!');
      return;
    }

    const cleanRentPhone = sdtKhach.trim().replace(/\D/g, '');
    if (cleanRentPhone.length !== 10) {
      const msg = cleanRentPhone.length > 10 
        ? 'Số điện thoại chỉ được phép có tối đa 10 chữ số!' 
        : 'Số điện thoại phải gồm đúng 10 chữ số (VD: 0917123456)!';
      setSdtError(msg);
      alert(msg);
      return;
    }

    if (cart.length === 0) {
      alert('Giỏ hàng đang trống! Vui lòng chọn ít nhất 1 thiết bị.');
      return;
    }

    setIsSubmitting(true);
    try {
      const payload = {
        hoTenKhachHang: hoTenKhach.trim(),
        soDienThoai: cleanRentPhone,
        email: emailKhach.trim(),
        ngayBatDau: ngayNhan,
        ngayKetThuc: ngayTra,
        phuongThucThanhToan: paymentMethod, // 'VNPAY' hoặc 'TAI_QUAY'
        danhSachMon: cart.map((x) => ({
          maThietBi: x.maThietBi,
          soLuong: x.soLuong
        }))
      };

      const res = await fetch(`${API_BASE}/donthue`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });

      const resData = await res.json();
      if (res.ok) {
        setPdfMaDon(resData.maDon);
        setCart([]);
        setShowCartModal(false);
        loadDanhSachDon();
        loadLichSu();

        const tongTienCocThue = Number(resData.tongTienThue) + Number(resData.tongTienCoc) + (deliveryMethod === 'GHN_EXPRESS' ? ghnInfo.phiVanChuyen : 0);

        if (paymentMethod === 'VNPAY') {
          try {
            const vnpRes = await fetch(`${API_BASE}/thanhtoan/vnpay-tao-url`, {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({
                maDon: resData.maDon,
                soTien: tongTienCocThue,
                noiDung: `Thanh toan coc don ${resData.maDon}`,
                returnUrl: `${window.location.origin}?vnpay=result`
              })
            });

            if (vnpRes.ok) {
              const vnpData = await vnpRes.json();
              setVnpayModal({
                isOpen: true,
                paymentUrl: vnpData.paymentUrl,
                maDon: resData.maDon,
                soTien: tongTienCocThue
              });
              return;
            }
          } catch (vnpErr) {
            console.error('Lỗi gọi VNPAY:', vnpErr);
          }
        }

        if (isAdminOrStaff) {
          alert(`Tạo đơn thuê thành công!\nMã đơn: ${resData.maDon}\nKhách hàng: ${resData.khachHang}\nTổng cọc: ${Number(resData.tongTienCoc).toLocaleString('vi-VN')} đ`);
          setActiveTab('pdf');
        } else {
          setOrderSuccess(resData);
        }
      } else {
        alert(resData.thongBao || 'Lỗi khi tạo đơn thuê!');
      }
    } catch (err) {
      alert('Không thể kết nối đến Backend!');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleMoLaiThanhToanVnpay = async (don) => {
    const tongTienCocThue = Number(don.tongTienThue) + Number(don.tongTienCoc);
    try {
      const vnpRes = await fetch(`${API_BASE}/thanhtoan/vnpay-tao-url`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          maDon: don.maDon,
          soTien: tongTienCocThue,
          noiDung: `Thanh toan coc don ${don.maDon}`,
          returnUrl: `${window.location.origin}?vnpay=result`
        })
      });

      if (vnpRes.ok) {
        const vnpData = await vnpRes.json();
        setVnpayModal({
          isOpen: true,
          paymentUrl: vnpData.paymentUrl,
          maDon: don.maDon,
          soTien: tongTienCocThue
        });
      } else {
        alert('Không thể tạo liên kết thanh toán VNPAY. Vui lòng thử lại!');
      }
    } catch (err) {
      console.error('Lỗi khởi tạo lại VNPAY:', err);
      alert('Lỗi kết nối máy chủ thanh toán!');
    }
  };

  const handleUploadExcel = async (e) => {
    e.preventDefault();
    if (!uploadFile) {
      alert('Vui lòng chọn tệp tin Excel (.xlsx)');
      return;
    }

    const formData = new FormData();
    formData.append('file', uploadFile);

    setUploadStatus({ type: 'loading', msg: 'Đang xử lý tệp Excel...' });
    try {
      const res = await fetch(`${API_BASE}/thietbi/import-excel`, {
        method: 'POST',
        body: formData,
      });
      const result = await res.json();
      if (res.ok) {
        setUploadStatus({
          type: 'success',
          msg: `Nạp dữ liệu thành công! Đã thêm mới: ${result.soLuongThemMoi}, Cập nhật: ${result.soLuongCapNhat}`,
        });
        loadThietBi();
      } else {
        setUploadStatus({ type: 'error', msg: result.thongBao || 'Lỗi khi nạp file!' });
      }
    } catch (err) {
      setUploadStatus({ type: 'error', msg: 'Không thể kết nối đến Backend!' });
    }
  };

  const handleOpenThemMoi = () => {
    const maxIndex = thietBiList.reduce((max, item) => {
      const match = item.maThietBi.match(/^TB(\d+)$/i);
      if (match) {
        const num = parseInt(match[1], 10);
        return num > max ? num : max;
      }
      return max;
    }, 0);
    const nextCode = `TB${String(maxIndex + 1).padStart(3, '0')}`;

    setModalThietBi({
      isOpen: true,
      mode: 'create',
      loading: false,
      error: '',
      data: {
        maThietBi: nextCode,
        tenThietBi: '',
        maDanhMuc: 'LEU',
        donGiaThueNgay: 50000,
        tienCoc: 200000,
        soLuongKho: 10,
        tinhTrang: 'Mới 100%',
        moTaKyThuat: '',
      }
    });
  };

  const handleOpenChinhSua = (item) => {
    setModalThietBi({
      isOpen: true,
      mode: 'edit',
      loading: false,
      error: '',
      data: {
        maThietBi: item.maThietBi,
        tenThietBi: item.tenThietBi,
        maDanhMuc: item.maDanhMuc || 'LEU',
        donGiaThueNgay: Number(item.donGiaThueNgay) || 0,
        tienCoc: Number(item.tienCoc) || 0,
        soLuongKho: item.soLuongKho || 0,
        tinhTrang: item.tinhTrang || 'Mới 100%',
        moTaKyThuat: item.moTaKyThuat || '',
      }
    });
  };

  const handleSaveThietBi = async (e) => {
    e.preventDefault();
    const { mode, data } = modalThietBi;
    if (!data.maThietBi.trim() || !data.tenThietBi.trim()) {
      setModalThietBi((prev) => ({ ...prev, error: 'Vui lòng nhập đầy đủ mã thiết bị và tên thiết bị!' }));
      return;
    }

    setModalThietBi((prev) => ({ ...prev, loading: true, error: '' }));
    try {
      const url = mode === 'create' ? `${API_BASE}/thietbi` : `${API_BASE}/thietbi/${encodeURIComponent(data.maThietBi)}`;
      const method = mode === 'create' ? 'POST' : 'PUT';
      const res = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data)
      });
      const resData = await res.json();
      if (res.ok) {
        alert(mode === 'create' ? `Đã thêm mới thiết bị ${data.maThietBi} thành công!` : `Đã cập nhật thông tin thiết bị ${data.maThietBi} thành công!`);
        setModalThietBi((prev) => ({ ...prev, isOpen: false, loading: false }));
        loadThietBi();
      } else {
        setModalThietBi((prev) => ({ ...prev, loading: false, error: resData.thongBao || 'Lỗi khi lưu dữ liệu thiết bị!' }));
      }
    } catch (err) {
      setModalThietBi((prev) => ({ ...prev, loading: false, error: 'Không thể kết nối đến máy chủ Backend!' }));
    }
  };

  const handleXoaThietBi = async (item) => {
    const confirmXoa = window.confirm(`Bạn có chắc chắn muốn xóa thiết bị:\n[${item.maThietBi}] - ${item.tenThietBi} không?`);
    if (!confirmXoa) return;

    try {
      const res = await fetch(`${API_BASE}/thietbi/${encodeURIComponent(item.maThietBi)}`, {
        method: 'DELETE'
      });
      const resData = await res.json();
      if (res.ok) {
        alert(resData.thongBao || `Đã xóa thiết bị ${item.maThietBi} thành công!`);
        loadThietBi();
      } else {
        alert(resData.thongBao || 'Không thể xóa thiết bị!');
      }
    } catch (err) {
      alert('Lỗi kết nối khi xóa thiết bị!');
    }
  };

  const handleDonRac = async () => {
    const confirmDon = window.confirm('Hệ thống sẽ quét và dọn dẹp các mã thiết bị rác và danh mục rác do nạp nhầm file Excel.\nBạn có chắc chắn muốn tiến hành?');
    if (!confirmDon) return;

    try {
      const res = await fetch(`${API_BASE}/thietbi/xoa-rac`, { method: 'POST' });
      const resData = await res.json();
      alert(resData.thongBao || 'Đã dọn dẹp dữ liệu rác thành công!');
      loadThietBi();
    } catch (err) {
      alert('Lỗi khi gọi lệnh dọn dẹp dữ liệu rác!');
    }
  };

  const filteredProducts = thietBiList.filter((item) => {
    const matchCat = selectedCat === 'ALL' || item.maDanhMuc === selectedCat;
    const matchSearch =
      item.tenThietBi.toLowerCase().includes(searchQuery.toLowerCase()) ||
      item.maThietBi.toLowerCase().includes(searchQuery.toLowerCase());
    return matchCat && matchSearch;
  });

  const getProductImage = (param) => {
    const key = (typeof param === 'string' ? param : (param?.maDanhMuc || param?.maThietBi || '')).toUpperCase();
    if (key.includes('LEU') || key.includes('TB001')) {
      return '/images/leu_4_nguoi.jpg';
    }
    if (key.includes('TUI_NGU') || key.includes('TB002') || key.includes('NATUREHIKE')) {
      return '/images/tui_ngu_naturehike.jpg';
    }
    if (key.includes('BEP') || key.includes('TB003')) {
      return '/images/bep_ga_mini.jpg';
    }
    if (key.includes('DEN') || key.includes('TB004')) {
      return '/images/den_bao_vintage.jpg';
    }
    if (key.includes('BAN_GHE') || key.includes('TB005')) {
      return '/images/ban_ghe_da_ngoai.png';
    }
    return '/images/leu_4_nguoi.jpg';
  };

  return (
    <div>
      <header className="header">
        <div className="container header-content">
          <div className="logo-area" onClick={() => setActiveTab('customer')}>
            <div className="logo-badge">
              <Tent size={22} strokeWidth={2.2} />
            </div>
            <div className="logo-text">
              <h1>Trạm dã ngoại và IoT</h1>
              <p>Hệ thống thuê thiết bị dã ngoại và giám sát vi khí hậu</p>
            </div>
          </div>

          <nav className="nav-tabs">
            <button
              className={`tab-btn ${activeTab === 'customer' ? 'active' : ''}`}
              onClick={() => setActiveTab('customer')}
            >
              <Tent size={16} /> Thuê thiết bị
            </button>

            {currentUser?.vaiTro === 'Customer' && (
              <button
                className={`tab-btn ${activeTab === 'history' ? 'active' : ''}`}
                onClick={() => setActiveTab('history')}
              >
                <Clock size={16} /> Lịch sử đơn thuê
              </button>
            )}

            <button
              className={`tab-btn ${activeTab === 'iot' ? 'active' : ''}`}
              onClick={() => setActiveTab('iot')}
            >
              <Activity size={16} /> Thời tiết bãi trại (IoT)
            </button>

            {currentUser?.vaiTro === 'Admin' && (
              <button
                className={`tab-btn ${activeTab === 'admin' ? 'active' : ''}`}
                onClick={() => setActiveTab('admin')}
                style={{ borderLeft: '1px solid #cbd5e1', paddingLeft: '14px' }}
              >
                <FileSpreadsheet size={16} /> Quản lý kho và Excel
              </button>
            )}

            {isAdminOrStaff && (
              <button
                className={`tab-btn ${activeTab === 'pdf' ? 'active' : ''}`}
                onClick={() => setActiveTab('pdf')}
                style={currentUser?.vaiTro !== 'Admin' ? { borderLeft: '1px solid #cbd5e1', paddingLeft: '14px' } : {}}
              >
                <FileText size={16} /> Quản lý đơn thuê và PDF
              </button>
            )}
          </nav>

          <div className="header-actions">
            {!isAdminOrStaff && (
              <button className="cart-btn" onClick={() => setShowCartModal(true)}>
                <ShoppingCart size={18} />
                <span>Giỏ hàng</span>
                {cart.length > 0 && <span className="cart-count">{cart.length}</span>}
              </button>
            )}

            {currentUser ? (
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-end', lineHeight: 1.2 }}>
                  <span style={{ fontSize: '0.85rem', fontWeight: 700, color: '#0f172a' }}>
                    {currentUser.hoTen}
                  </span>
                  <span style={{ 
                    fontSize: '0.7rem', 
                    fontWeight: 700, 
                    padding: '2px 8px', 
                    borderRadius: '4px',
                    backgroundColor: currentUser.vaiTro === 'Admin' ? '#dbeafe' : currentUser.vaiTro === 'Staff' ? '#fef3c7' : '#ecfdf5',
                    color: currentUser.vaiTro === 'Admin' ? '#1d4ed8' : currentUser.vaiTro === 'Staff' ? '#b45309' : '#047857'
                  }}>
                    {currentUser.vaiTro === 'Admin' ? 'Quản trị viên' : currentUser.vaiTro === 'Staff' ? 'Nhân viên' : 'Khách hàng'}
                  </span>
                </div>
                <button 
                  onClick={handleLogout}
                  className="btn-secondary"
                  title="Đăng xuất khỏi hệ thống"
                  style={{ padding: '8px 10px', borderRadius: '8px' }}
                >
                  <LogOut size={16} />
                </button>
              </div>
            ) : (
              <button 
                className="btn-primary" 
                onClick={() => { setShowAuthModal(true); setAuthError(''); }}
                style={{ padding: '8px 14px', fontSize: '0.85rem', display: 'flex', alignItems: 'center', gap: '6px' }}
              >
                <LogIn size={16} />
                <span>Đăng nhập</span>
              </button>
            )}
          </div>
        </div>
      </header>

      <main className="container" style={{ paddingTop: '20px' }}>
        {isAdminOrStaff && (activeTab === 'admin' || activeTab === 'pdf') && (
          <div style={{ 
            background: '#eff6ff', 
            border: '1px solid #bfdbfe', 
            borderRadius: '8px', 
            padding: '12px 18px', 
            marginBottom: '20px',
            display: 'flex',
            alignItems: 'center',
            gap: '12px',
            fontSize: '0.85rem',
            color: '#1e40af'
          }}>
            <Shield size={20} color="#2563eb" />
            <span>
              {currentUser.vaiTro === 'Admin' ? (
                <>
                  <strong>Khu vực Quản trị viên (Admin):</strong> Bạn có toàn quyền quản lý kho, nhập/xuất tệp tin Excel ClosedXML, thêm/sửa/xóa thiết bị và giám sát toàn bộ đơn thuê hệ thống.
                </>
              ) : (
                <>
                  <strong>Khu vực Nhân viên kiểm kê (Staff):</strong> Bạn có quyền tiếp nhận đơn thuê, xác nhận bàn giao thiết bị thực tế, kiểm tra tình trạng hoàn trả và lập biên bản đối soát hoàn cọc PDF.
                </>
              )}
            </span>
          </div>
        )}

        {activeTab === 'admin' && currentUser?.vaiTro !== 'Admin' && (
          <div style={{ textAlign: 'center', padding: '60px 20px', background: 'white', borderRadius: 'var(--radius)', border: '1px solid var(--border)', margin: '20px 0' }}>
            <Lock size={48} color="#ef4444" style={{ margin: '0 auto 16px' }} />
            <h3 style={{ fontSize: '1.25rem', fontWeight: 700, marginBottom: '8px' }}>Yêu cầu quyền Quản trị viên</h3>
            <p style={{ color: 'var(--text-muted)', marginBottom: '20px', maxWidth: '460px', margin: '0 auto 20px' }}>
              Chức năng Quản lý kho qua file Excel và Thêm/Sửa/Xóa thiết bị chỉ dành riêng cho Quản trị viên. Nhân viên kiểm kê vui lòng làm việc tại tab Quản lý đơn thuê và PDF.
            </p>
            <button 
              className="btn-primary" 
              onClick={() => setActiveTab(isAdminOrStaff ? 'pdf' : 'customer')}
              style={{ display: 'inline-flex', margin: '0 auto' }}
            >
              {isAdminOrStaff ? <FileText size={16} /> : <Tent size={16} />}
              <span>{isAdminOrStaff ? 'Chuyển đến Quản lý đơn thuê và PDF' : 'Về trang Thuê thiết bị'}</span>
            </button>
          </div>
        )}

        {!isAdminOrStaff && activeTab === 'pdf' && (
          <div style={{ textAlign: 'center', padding: '60px 20px', background: 'white', borderRadius: 'var(--radius)', border: '1px solid var(--border)', margin: '20px 0' }}>
            <Lock size={48} color="#ef4444" style={{ margin: '0 auto 16px' }} />
            <h3 style={{ fontSize: '1.25rem', fontWeight: 700, marginBottom: '8px' }}>Yêu cầu quyền Nhân viên hoặc Quản trị viên</h3>
            <p style={{ color: 'var(--text-muted)', marginBottom: '20px', maxWidth: '420px', margin: '0 auto 20px' }}>
              Chức năng Quản lý đơn thuê và lập biên bản PDF chỉ dành riêng cho Quản trị viên và Nhân viên hệ thống.
            </p>
            <button 
              className="btn-primary" 
              onClick={() => setShowAuthModal(true)}
              style={{ display: 'inline-flex', margin: '0 auto' }}
            >
              <LogIn size={16} /> Đăng nhập bằng tài khoản Quản trị / Nhân viên
            </button>
          </div>
        )}
        {activeTab === 'customer' && (
          <div>
            {isAdminOrStaff && (
              <div style={{ background: '#fef3c7', border: '1px solid #fde68a', color: '#92400e', padding: '12px 16px', borderRadius: '8px', fontSize: '0.85rem', marginBottom: '16px', display: 'flex', alignItems: 'center', gap: '10px' }}>
                <AlertCircle size={18} color="#b45309" />
                <span>
                  Bạn đang đăng nhập với tài khoản <strong>{currentUser.vaiTro === 'Admin' ? 'Quản trị viên' : 'Nhân viên'}</strong>. Quản trị viên quản lý kho hàng và không thể tự đặt thuê sản phẩm của chính mình.
                </span>
              </div>
            )}

            <div className="hero-booking-bar">
              <div className="date-picker-group">
                <div className="date-item">
                  <label>Ngày nhận thiết bị</label>
                  <input
                    type="date"
                    value={ngayNhan}
                    onChange={(e) => setNgayNhan(e.target.value)}
                  />
                </div>
                <div className="date-item">
                  <label>Ngày hoàn trả</label>
                  <input
                    type="date"
                    value={ngayTra}
                    onChange={(e) => setNgayTra(e.target.value)}
                  />
                </div>
                <div className="duration-pill">
                  <Clock size={14} style={{ display: 'inline', marginRight: 4 }} />
                  Thời gian thuê: <strong>{soNgayThue} ngày</strong>
                </div>
              </div>

              <div style={{ fontSize: '0.875rem', color: 'var(--text-muted)' }}>
                Địa điểm nhận: <strong>Trạm bãi cắm trại Hồ Trị An (Khu 1)</strong>
              </div>
            </div>

            <div className="filter-row">
              <div className="cat-pills">
                <button
                  className={`cat-pill ${selectedCat === 'ALL' ? 'active' : ''}`}
                  onClick={() => setSelectedCat('ALL')}
                >
                  Tất cả ({thietBiList.length})
                </button>
                <button
                  className={`cat-pill ${selectedCat === 'LEU' ? 'active' : ''}`}
                  onClick={() => setSelectedCat('LEU')}
                >
                  Lều cắm trại
                </button>
                <button
                  className={`cat-pill ${selectedCat === 'TUI_NGU' ? 'active' : ''}`}
                  onClick={() => setSelectedCat('TUI_NGU')}
                >
                  Túi ngủ và đệm
                </button>
                <button
                  className={`cat-pill ${selectedCat === 'BEP' ? 'active' : ''}`}
                  onClick={() => setSelectedCat('BEP')}
                >
                  Bếp dã ngoại
                </button>
                <button
                  className={`cat-pill ${selectedCat === 'DEN' ? 'active' : ''}`}
                  onClick={() => setSelectedCat('DEN')}
                >
                  Đèn bão LED
                </button>
                <button
                  className={`cat-pill ${selectedCat === 'BAN_GHE' ? 'active' : ''}`}
                  onClick={() => setSelectedCat('BAN_GHE')}
                >
                  Bàn ghế gấp
                </button>
              </div>

              <div>
                <input
                  type="text"
                  className="search-input"
                  placeholder="Tìm kiếm thiết bị..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                />
              </div>
            </div>

            {loading ? (
              <p style={{ textAlign: 'center', padding: '40px' }}>Đang tải danh sách thiết bị...</p>
            ) : (
              <div className="product-grid">
                {filteredProducts.map((item) => (
                  <div key={item.maThietBi} className="card">
                    <div 
                      className="card-image-box" 
                      onClick={() => setViewingProduct(item)}
                      style={{ cursor: 'pointer' }}
                      title="Bấm để xem chi tiết thiết bị"
                    >
                      <img src={getProductImage(item.maDanhMuc)} alt={item.tenThietBi} />
                      <span className="card-cat-badge">{item.maDanhMuc}</span>
                      <span className="card-status-badge">{item.tinhTrang}</span>
                    </div>

                    <div className="card-body">
                      <span className="card-code">Mã: {item.maThietBi}</span>
                      <h3 
                        className="card-title" 
                        onClick={() => setViewingProduct(item)}
                        style={{ cursor: 'pointer' }}
                        title="Bấm để xem chi tiết thiết bị"
                      >
                        {item.tenThietBi}
                      </h3>
                      <p className="card-desc">{item.moTaKyThuat}</p>

                      <div className="card-price-box">
                        <div className="price-item">
                          <span>Giá thuê</span>
                          <strong>{Number(item.donGiaThueNgay).toLocaleString('vi-VN')} đ/ngày</strong>
                        </div>
                        <div className="price-item" style={{ textAlign: 'right' }}>
                          <span>Tiền cọc</span>
                          <strong style={{ color: 'var(--primary)' }}>
                            {Number(item.tienCoc).toLocaleString('vi-VN')} đ
                          </strong>
                        </div>
                      </div>

                      <div className="card-actions" style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '8px', marginTop: '12px' }}>
                        <button 
                          type="button"
                          className="btn-detail"
                          onClick={() => setViewingProduct(item)}
                          style={{
                            display: 'inline-flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            gap: '5px',
                            padding: '9px 10px',
                            borderRadius: '8px',
                            border: '1px solid #cbd5e1',
                            background: '#ffffff',
                            color: '#1e293b',
                            fontSize: '0.825rem',
                            fontWeight: 600,
                            cursor: 'pointer',
                            transition: 'all 0.15s ease'
                          }}
                        >
                          <Eye size={15} /> Xem chi tiết
                        </button>
                        {isAdminOrStaff ? (
                          <button 
                            className="btn-secondary" 
                            disabled 
                            style={{ opacity: 0.7, cursor: 'not-allowed', fontSize: '0.75rem', background: '#f8fafc', padding: '9px 6px' }}
                            title="Quản trị viên quản lý kho, không thể tự thuê thiết bị"
                          >
                            <Shield size={13} style={{ display: 'inline', marginRight: 2 }} />
                            Quản trị
                          </button>
                        ) : (
                          <button 
                            className="btn-primary" 
                            onClick={() => addToCart(item)}
                            style={{
                              display: 'inline-flex',
                              alignItems: 'center',
                              justifyContent: 'center',
                              gap: '5px',
                              padding: '9px 10px',
                              fontSize: '0.825rem',
                              fontWeight: 600
                            }}
                          >
                            <ShoppingCart size={15} /> Thêm vào giỏ
                          </button>
                        )}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {activeTab === 'admin' && (
          <div>
            <div className="admin-header-actions">
              <div>
                <h2 style={{ fontSize: '1.25rem', fontWeight: 700 }}>
                  Quản lý danh mục và nhập/xuất kho tệp tin Excel
                </h2>
                <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>
                  Hỗ trợ tải lên file Excel (.xlsx) để nạp danh mục hàng loạt hoặc xuất báo cáo kho
                </p>
              </div>

              <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
                <button
                  type="button"
                  className="btn-primary"
                  onClick={handleOpenThemMoi}
                  style={{ display: 'inline-flex', alignItems: 'center', gap: '6px' }}
                >
                  <Plus size={16} /> Thêm thiết bị mới
                </button>
                <a
                  href={`${API_BASE}/thietbi/tai-file-mau-excel`}
                  download
                  className="btn-secondary"
                  style={{ textDecoration: 'none' }}
                >
                  <Download size={16} /> Tải file mẫu Excel
                </a>
                <a
                  href={`${API_BASE}/thietbi/export-excel`}
                  download
                  className="btn-secondary"
                  style={{ textDecoration: 'none' }}
                >
                  <FileSpreadsheet size={16} /> Xuất kho ra Excel
                </a>
                <button
                  type="button"
                  onClick={handleDonRac}
                  className="btn-secondary"
                  style={{ color: '#b91c1c', borderColor: '#fca5a5', background: '#fef2f2' }}
                  title="Dọn dẹp các mã thiết bị rác do nạp nhầm file Excel"
                >
                  <Trash2 size={16} /> Dọn rác
                </button>
              </div>
            </div>

            <div
              style={{
                background: '#ffffff',
                border: '1px solid var(--border)',
                borderRadius: 'var(--radius)',
                padding: '20px',
                marginBottom: '24px',
              }}
            >
              <h3 style={{ fontSize: '1rem', fontWeight: 600, marginBottom: '12px' }}>
                Nạp danh mục thiết bị từ file Excel (.xlsx)
              </h3>
              <form onSubmit={handleUploadExcel} style={{ display: 'flex', gap: '12px', flexWrap: 'wrap', alignItems: 'center' }}>
                <input
                  type="file"
                  accept=".xlsx"
                  onChange={(e) => setUploadFile(e.target.files[0])}
                  style={{ border: '1px solid var(--border)', padding: '8px 12px', borderRadius: '8px' }}
                />
                <button type="submit" className="btn-primary">
                  <Upload size={16} /> Tiến hành nạp dữ liệu
                </button>
              </form>

              {uploadStatus && (
                <div
                  style={{
                    marginTop: '12px',
                    padding: '10px 14px',
                    borderRadius: '8px',
                    fontSize: '0.875rem',
                    background:
                      uploadStatus.type === 'success'
                        ? '#ecfdf5'
                        : uploadStatus.type === 'error'
                        ? '#fef2f2'
                        : '#f8fafc',
                    color:
                      uploadStatus.type === 'success'
                        ? '#047857'
                        : uploadStatus.type === 'error'
                        ? '#b91c1c'
                        : '#334155',
                  }}
                >
                  {uploadStatus.msg}
                </div>
              )}
            </div>

            <div style={{ overflowX: 'auto', background: '#fff', borderRadius: 'var(--radius)', border: '1px solid var(--border)', boxShadow: '0 1px 3px rgba(0,0,0,0.05)' }}>
              <table className="admin-table" style={{ margin: 0, width: '100%' }}>
                <thead>
                  <tr>
                    <th>Mã TB</th>
                    <th>Tên thiết bị</th>
                    <th>Danh mục</th>
                    <th>Giá thuê/ngày</th>
                    <th>Tiền cọc</th>
                    <th>Tồn kho</th>
                    <th>Tình trạng</th>
                    <th>Mô tả kỹ thuật</th>
                    <th style={{ textAlign: 'center' }}>Thao tác</th>
                  </tr>
                </thead>
                <tbody>
                  {thietBiList.map((item) => (
                    <tr key={item.maThietBi}>
                      <td><strong>{item.maThietBi}</strong></td>
                      <td>{item.tenThietBi}</td>
                      <td><span className="card-cat-badge" style={{ position: 'static' }}>{item.maDanhMuc}</span></td>
                      <td>{Number(item.donGiaThueNgay).toLocaleString('vi-VN')} đ</td>
                      <td><strong style={{ color: 'var(--primary)' }}>{Number(item.tienCoc).toLocaleString('vi-VN')} đ</strong></td>
                      <td>
                        <span style={{
                          fontWeight: 700,
                          color: item.soLuongKho > 5 ? '#059669' : item.soLuongKho > 0 ? '#d97706' : '#dc2626'
                        }}>
                          {item.soLuongKho}
                        </span>
                      </td>
                      <td>{item.tinhTrang}</td>
                      <td style={{ maxWidth: '240px', fontSize: '0.8rem', color: 'var(--text-muted)' }}>{item.moTaKyThuat}</td>
                      <td style={{ textAlign: 'center', whiteSpace: 'nowrap' }}>
                        <div style={{ display: 'inline-flex', gap: '6px' }}>
                          <button
                            type="button"
                            onClick={() => handleOpenChinhSua(item)}
                            title="Chỉnh sửa thông tin thiết bị"
                            style={{
                              padding: '6px 10px',
                              borderRadius: '6px',
                              border: '1px solid #bfdbfe',
                              background: '#eff6ff',
                              color: '#1d4ed8',
                              cursor: 'pointer',
                              display: 'inline-flex',
                              alignItems: 'center',
                              gap: '4px',
                              fontSize: '0.75rem',
                              fontWeight: 600
                            }}
                          >
                            <Edit size={14} /> Sửa
                          </button>
                          <button
                            type="button"
                            onClick={() => handleXoaThietBi(item)}
                            title="Xóa thiết bị này"
                            style={{
                              padding: '6px 10px',
                              borderRadius: '6px',
                              border: '1px solid #fecaca',
                              background: '#fef2f2',
                              color: '#dc2626',
                              cursor: 'pointer',
                              display: 'inline-flex',
                              alignItems: 'center',
                              gap: '4px',
                              fontSize: '0.75rem',
                              fontWeight: 600
                            }}
                          >
                            <Trash2 size={14} /> Xóa
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                  {thietBiList.length === 0 && (
                    <tr>
                      <td colSpan={9} style={{ textAlign: 'center', padding: '30px', color: 'var(--text-muted)' }}>
                        Chưa có thiết bị nào trong kho. Vui lòng bấm "Thêm thiết bị mới" hoặc tải file Excel lên.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>

            {modalThietBi.isOpen && (
              <div className="modal-overlay" onClick={() => setModalThietBi((prev) => ({ ...prev, isOpen: false }))}>
                <div className="modal-content" style={{ maxWidth: '540px' }} onClick={(e) => e.stopPropagation()}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px', borderBottom: '1px solid var(--border)', paddingBottom: '12px' }}>
                    <h3 style={{ fontSize: '1.15rem', fontWeight: 700, margin: 0, color: '#0f172a' }}>
                      {modalThietBi.mode === 'create' ? 'Thêm thiết bị mới vào kho' : `Chỉnh sửa thiết bị [${modalThietBi.data.maThietBi}]`}
                    </h3>
                    <button
                      type="button"
                      onClick={() => setModalThietBi((prev) => ({ ...prev, isOpen: false }))}
                      style={{ border: 'none', background: 'transparent', cursor: 'pointer', color: 'var(--text-muted)' }}
                    >
                      <X size={20} />
                    </button>
                  </div>

                  {modalThietBi.error && (
                    <div style={{ background: '#fef2f2', border: '1px solid #fecaca', color: '#b91c1c', padding: '10px 14px', borderRadius: '8px', fontSize: '0.85rem', marginBottom: '14px', display: 'flex', alignItems: 'center', gap: '8px' }}>
                      <AlertCircle size={16} />
                      <span>{modalThietBi.error}</span>
                    </div>
                  )}

                  <form onSubmit={handleSaveThietBi} style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 2fr', gap: '12px' }}>
                      <div>
                        <label style={{ display: 'block', fontSize: '0.8rem', fontWeight: 600, marginBottom: '4px' }}>Mã thiết bị *</label>
                        <input
                          type="text"
                          value={modalThietBi.data.maThietBi}
                          disabled={modalThietBi.mode === 'edit'}
                          onChange={(e) => setModalThietBi((prev) => ({ ...prev, data: { ...prev.data, maThietBi: e.target.value.toUpperCase() } }))}
                          placeholder="VD: TB006"
                          required
                          style={{
                            width: '100%',
                            padding: '8px 10px',
                            borderRadius: '6px',
                            border: '1px solid var(--border)',
                            background: modalThietBi.mode === 'edit' ? '#f1f5f9' : '#fff',
                            cursor: modalThietBi.mode === 'edit' ? 'not-allowed' : 'text'
                          }}
                        />
                      </div>
                      <div>
                        <label style={{ display: 'block', fontSize: '0.8rem', fontWeight: 600, marginBottom: '4px' }}>Tên thiết bị *</label>
                        <input
                          type="text"
                          value={modalThietBi.data.tenThietBi}
                          onChange={(e) => setModalThietBi((prev) => ({ ...prev, data: { ...prev.data, tenThietBi: e.target.value } }))}
                          placeholder="VD: Lều phượt 2 người chống nước"
                          required
                          style={{ width: '100%', padding: '8px 10px', borderRadius: '6px', border: '1px solid var(--border)' }}
                        />
                      </div>
                    </div>

                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
                      <div>
                        <label style={{ display: 'block', fontSize: '0.8rem', fontWeight: 600, marginBottom: '4px' }}>Danh mục</label>
                        <select
                          value={modalThietBi.data.maDanhMuc}
                          onChange={(e) => setModalThietBi((prev) => ({ ...prev, data: { ...prev.data, maDanhMuc: e.target.value } }))}
                          style={{ width: '100%', padding: '8px 10px', borderRadius: '6px', border: '1px solid var(--border)' }}
                        >
                          <option value="LEU">LEU - Lều cắm trại</option>
                          <option value="TUI_NGU">TUI_NGU - Túi ngủ và Đệm hơi</option>
                          <option value="BEP">BEP - Bếp ga và Nấu nướng</option>
                          <option value="DEN">DEN - Đèn chiếu sáng</option>
                          <option value="BAN_GHE">BAN_GHE - Bàn ghế dã ngoại</option>
                        </select>
                      </div>
                      <div>
                        <label style={{ display: 'block', fontSize: '0.8rem', fontWeight: 600, marginBottom: '4px' }}>Số lượng tồn kho</label>
                        <input
                          type="number"
                          min="0"
                          value={modalThietBi.data.soLuongKho}
                          onChange={(e) => setModalThietBi((prev) => ({ ...prev, data: { ...prev.data, soLuongKho: parseInt(e.target.value) || 0 } }))}
                          style={{ width: '100%', padding: '8px 10px', borderRadius: '6px', border: '1px solid var(--border)' }}
                        />
                      </div>
                    </div>

                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
                      <div>
                        <label style={{ display: 'block', fontSize: '0.8rem', fontWeight: 600, marginBottom: '4px' }}>Đơn giá thuê/ngày (VNĐ)</label>
                        <input
                          type="number"
                          min="0"
                          step="5000"
                          value={modalThietBi.data.donGiaThueNgay}
                          onChange={(e) => setModalThietBi((prev) => ({ ...prev, data: { ...prev.data, donGiaThueNgay: parseFloat(e.target.value) || 0 } }))}
                          style={{ width: '100%', padding: '8px 10px', borderRadius: '6px', border: '1px solid var(--border)' }}
                        />
                      </div>
                      <div>
                        <label style={{ display: 'block', fontSize: '0.8rem', fontWeight: 600, marginBottom: '4px' }}>Tiền cọc thiết bị (VNĐ)</label>
                        <input
                          type="number"
                          min="0"
                          step="10000"
                          value={modalThietBi.data.tienCoc}
                          onChange={(e) => setModalThietBi((prev) => ({ ...prev, data: { ...prev.data, tienCoc: parseFloat(e.target.value) || 0 } }))}
                          style={{ width: '100%', padding: '8px 10px', borderRadius: '6px', border: '1px solid var(--border)' }}
                        />
                      </div>
                    </div>

                    <div>
                      <label style={{ display: 'block', fontSize: '0.8rem', fontWeight: 600, marginBottom: '4px' }}>Tình trạng thiết bị</label>
                      <input
                        type="text"
                        value={modalThietBi.data.tinhTrang}
                        onChange={(e) => setModalThietBi((prev) => ({ ...prev, data: { ...prev.data, tinhTrang: e.target.value } }))}
                        placeholder="VD: Mới 100%, Mới 95%..."
                        style={{ width: '100%', padding: '8px 10px', borderRadius: '6px', border: '1px solid var(--border)' }}
                      />
                    </div>

                    <div>
                      <label style={{ display: 'block', fontSize: '0.8rem', fontWeight: 600, marginBottom: '4px' }}>Mô tả kỹ thuật</label>
                      <textarea
                        rows={3}
                        value={modalThietBi.data.moTaKyThuat}
                        onChange={(e) => setModalThietBi((prev) => ({ ...prev, data: { ...prev.data, moTaKyThuat: e.target.value } }))}
                        placeholder="Thông số kỹ thuật, khả năng chống thấm nước, kích thước gấp gọn..."
                        style={{ width: '100%', padding: '8px 10px', borderRadius: '6px', border: '1px solid var(--border)', resize: 'vertical' }}
                      />
                    </div>

                    <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '10px', marginTop: '10px', borderTop: '1px solid var(--border)', paddingTop: '14px' }}>
                      <button
                        type="button"
                        className="btn-secondary"
                        onClick={() => setModalThietBi((prev) => ({ ...prev, isOpen: false }))}
                        disabled={modalThietBi.loading}
                      >
                        Hủy bỏ
                      </button>
                      <button
                        type="submit"
                        className="btn-primary"
                        disabled={modalThietBi.loading}
                      >
                        {modalThietBi.loading ? 'Đang lưu...' : (modalThietBi.mode === 'create' ? 'Tạo thiết bị' : 'Lưu thay đổi')}
                      </button>
                    </div>
                  </form>
                </div>
              </div>
            )}
          </div>
        )}

        {activeTab === 'pdf' && (() => {
          const DON_THUE_PER_PAGE = 10;

          const filteredOrders = danhSachDon.filter((d) => {
            const rawQ = adminOrderSearch.trim().toLowerCase();
            if (!rawQ) {
              return adminOrderStatusFilter === 'ALL' || d.trangThai === adminOrderStatusFilter;
            }

            const normQ = removeVietnameseTones(rawQ);
            const cleanDigits = rawQ.replace(/\D/g, '');
            const isFullEmailQuery = rawQ.includes('@');

            const kh = d.khachHang || {};
            const hoTenNorm = removeVietnameseTones(kh.hoTen || '');
            const emailStr = (kh.email ? String(kh.email) : '').toLowerCase();
            const emailUsername = emailStr.split('@')[0] || '';
            const sdtClean = (kh.soDienThoai ? String(kh.soDienThoai) : '').replace(/\D/g, '');
            const maDonStr = (d.maDon ? String(d.maDon) : '').toLowerCase();

            const nameWords = hoTenNorm.split(/\s+/).filter(Boolean);
            const matchName = hoTenNorm.startsWith(normQ) || nameWords.some(w => w.startsWith(normQ));

            const matchEmail = isFullEmailQuery 
              ? emailStr.includes(rawQ) 
              : (rawQ.length >= 3 && emailUsername.startsWith(rawQ));

            const matchPhone = cleanDigits.length >= 2 && sdtClean.includes(cleanDigits);

            const matchMaDon = (rawQ.startsWith('hd') && maDonStr.includes(rawQ)) || 
                               (cleanDigits.length >= 3 && maDonStr.includes(cleanDigits));

            const matchSearch = matchName || matchEmail || matchPhone || matchMaDon;
            const matchStatus = adminOrderStatusFilter === 'ALL' || d.trangThai === adminOrderStatusFilter;
            return matchSearch && matchStatus;
          });

          const totalOrders = filteredOrders.length;
          const totalPages = Math.ceil(totalOrders / DON_THUE_PER_PAGE) || 1;
          const currentPage = Math.min(Math.max(adminOrderPage, 1), totalPages);
          const startIndex = (currentPage - 1) * DON_THUE_PER_PAGE;
          const currentOrders = filteredOrders.slice(startIndex, startIndex + DON_THUE_PER_PAGE);

          const countChoThanhToan = danhSachDon.filter(x => x.trangThai === 'ChoThanhToan').length;
          const countChoXacNhan = danhSachDon.filter(x => x.trangThai === 'ChoXacNhan').length;
          const countDangThue = danhSachDon.filter(x => x.trangThai === 'DangThue').length;
          const countHoanThanh = danhSachDon.filter(x => x.trangThai === 'HoanThanh').length;

          return (
            <div>
              <div className="admin-header-actions" style={{ marginBottom: '16px' }}>
                <div>
                  <h2 style={{ fontSize: '1.25rem', fontWeight: 700, color: '#0f172a', display: 'flex', alignItems: 'center', gap: '8px' }}>
                    <FileText size={22} color="#059669" />
                    Quản lý đơn thuê và bàn giao thiết bị
                  </h2>
                  <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>
                    Nhân viên kiểm tra thông tin khách đặt, bấm xác nhận bàn giao thiết bị và đối soát hoàn trả cọc
                  </p>
                </div>

                <div style={{ display: 'flex', gap: '8px', alignItems: 'center', flexWrap: 'wrap' }}>
                  <button 
                    onClick={loadDanhSachDon}
                    className="btn-secondary" 
                    title="Làm mới danh sách đơn"
                    style={{ padding: '8px 14px', display: 'inline-flex', alignItems: 'center', gap: '6px', fontSize: '0.85rem' }}
                  >
                    <RefreshCw size={15} /> Làm mới
                  </button>
                </div>
              </div>

              <div style={{ background: '#ffffff', border: '1px solid var(--border)', borderRadius: '12px', padding: '16px', marginBottom: '24px', boxShadow: '0 1px 3px rgba(0,0,0,0.04)' }}>
                <div style={{
                  background: '#f8fafc',
                  border: '1px solid var(--border)',
                  borderRadius: '10px',
                  padding: '14px',
                  marginBottom: '16px',
                  display: 'flex',
                  flexDirection: 'column',
                  gap: '12px'
                }}>
                  <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap', alignItems: 'center' }}>
                    <div style={{ position: 'relative', flex: 1, minWidth: '280px' }}>
                      <Search size={18} style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)', color: '#64748b' }} />
                      <input
                        type="text"
                        value={adminOrderSearch}
                        onChange={(e) => {
                          setAdminOrderSearch(e.target.value);
                          setAdminOrderPage(1);
                        }}
                        autoComplete="off"
                        spellCheck="false"
                        placeholder="Tìm theo Tên khách hàng, Số điện thoại (10 số), Email hoặc Mã đơn..."
                        style={{
                          width: '100%',
                          padding: '10px 38px 10px 38px',
                          borderRadius: '8px',
                          border: '1px solid #cbd5e1',
                          fontSize: '0.875rem',
                          outline: 'none',
                          background: '#ffffff'
                        }}
                        onFocus={(e) => (e.target.style.borderColor = '#059669')}
                        onBlur={(e) => (e.target.style.borderColor = '#cbd5e1')}
                      />
                      {adminOrderSearch && (
                        <button
                          type="button"
                          onClick={() => {
                            setAdminOrderSearch('');
                            setAdminOrderPage(1);
                          }}
                          title="Xóa tìm kiếm"
                          style={{
                            position: 'absolute',
                            right: '10px',
                            top: '50%',
                            transform: 'translateY(-50%)',
                            background: 'none',
                            border: 'none',
                            color: '#64748b',
                            cursor: 'pointer',
                            padding: '4px',
                            display: 'flex',
                            alignItems: 'center'
                          }}
                        >
                          <X size={16} />
                        </button>
                      )}
                    </div>
                  </div>

                  <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap', alignItems: 'center' }}>
                    <span style={{ fontSize: '0.8rem', fontWeight: 600, color: 'var(--text-muted)' }}>Trạng thái đơn:</span>
                    
                    <button
                      type="button"
                      onClick={() => { setAdminOrderStatusFilter('ALL'); setAdminOrderPage(1); }}
                      style={{
                        padding: '5px 12px',
                        borderRadius: '6px',
                        border: adminOrderStatusFilter === 'ALL' ? '1px solid #059669' : '1px solid #cbd5e1',
                        background: adminOrderStatusFilter === 'ALL' ? '#059669' : '#ffffff',
                        color: adminOrderStatusFilter === 'ALL' ? '#ffffff' : '#0f172a',
                        fontSize: '0.8rem',
                        fontWeight: 600,
                        cursor: 'pointer',
                        transition: 'all 0.15s ease'
                      }}
                    >
                      Tất cả ({danhSachDon.length})
                    </button>

                    <button
                      type="button"
                      onClick={() => { setAdminOrderStatusFilter('ChoXacNhan'); setAdminOrderPage(1); }}
                      style={{
                        padding: '5px 12px',
                        borderRadius: '6px',
                        border: adminOrderStatusFilter === 'ChoXacNhan' ? '1px solid #d97706' : '1px solid #cbd5e1',
                        background: adminOrderStatusFilter === 'ChoXacNhan' ? '#fef3c7' : '#ffffff',
                        color: adminOrderStatusFilter === 'ChoXacNhan' ? '#92400e' : '#0f172a',
                        fontSize: '0.8rem',
                        fontWeight: 600,
                        cursor: 'pointer',
                        transition: 'all 0.15s ease'
                      }}
                    >
                      Chờ xác nhận và bàn giao ({countChoXacNhan})
                    </button>

                    <button
                      type="button"
                      onClick={() => { setAdminOrderStatusFilter('ChoThanhToan'); setAdminOrderPage(1); }}
                      style={{
                        padding: '5px 12px',
                        borderRadius: '6px',
                        border: adminOrderStatusFilter === 'ChoThanhToan' ? '1px solid #ea580c' : '1px solid #cbd5e1',
                        background: adminOrderStatusFilter === 'ChoThanhToan' ? '#fff7ed' : '#ffffff',
                        color: adminOrderStatusFilter === 'ChoThanhToan' ? '#c2410c' : '#0f172a',
                        fontSize: '0.8rem',
                        fontWeight: 600,
                        cursor: 'pointer',
                        transition: 'all 0.15s ease'
                      }}
                    >
                      Chờ thanh toán ({countChoThanhToan})
                    </button>

                    <button
                      type="button"
                      onClick={() => { setAdminOrderStatusFilter('DangThue'); setAdminOrderPage(1); }}
                      style={{
                        padding: '5px 12px',
                        borderRadius: '6px',
                        border: adminOrderStatusFilter === 'DangThue' ? '1px solid #059669' : '1px solid #cbd5e1',
                        background: adminOrderStatusFilter === 'DangThue' ? '#ecfdf5' : '#ffffff',
                        color: adminOrderStatusFilter === 'DangThue' ? '#047857' : '#0f172a',
                        fontSize: '0.8rem',
                        fontWeight: 600,
                        cursor: 'pointer',
                        transition: 'all 0.15s ease'
                      }}
                    >
                      Đang thuê đồ ({countDangThue})
                    </button>

                    <button
                      type="button"
                      onClick={() => { setAdminOrderStatusFilter('HoanThanh'); setAdminOrderPage(1); }}
                      style={{
                        padding: '5px 12px',
                        borderRadius: '6px',
                        border: adminOrderStatusFilter === 'HoanThanh' ? '1px solid #0284c7' : '1px solid #cbd5e1',
                        background: adminOrderStatusFilter === 'HoanThanh' ? '#eff6ff' : '#ffffff',
                        color: adminOrderStatusFilter === 'HoanThanh' ? '#1d4ed8' : '#0f172a',
                        fontSize: '0.8rem',
                        fontWeight: 600,
                        cursor: 'pointer',
                        transition: 'all 0.15s ease'
                      }}
                    >
                      Đã hoàn tất và hoàn cọc ({countHoanThanh})
                    </button>
                  </div>
                </div>

                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '12px', flexWrap: 'wrap', gap: '8px' }}>
                  <h3 style={{ fontSize: '1rem', fontWeight: 700, color: '#0f172a' }}>
                    Kết quả: {totalOrders} đơn {adminOrderSearch ? `(Tìm kiếm: "${adminOrderSearch}")` : ''}
                  </h3>
                  <span style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>
                    Bấm <strong>Xác nhận bàn giao</strong> khi giao đồ cho khách, bấm <strong>Nghiệm thu và hoàn cọc</strong> khi khách trả đồ
                  </span>
                </div>

                {filteredOrders.length === 0 ? (
                  <div style={{ textAlign: 'center', padding: '40px 20px', color: 'var(--text-muted)' }}>
                    <Search size={36} color="#94a3b8" style={{ margin: '0 auto 10px' }} />
                    <p style={{ fontSize: '0.95rem', fontWeight: 600, color: '#1e293b', marginBottom: '4px' }}>
                      Không tìm thấy đơn đặt thuê nào phù hợp!
                    </p>
                    <p style={{ fontSize: '0.825rem' }}>
                      Thử kiểm tra lại số điện thoại, họ tên hoặc mã đơn cần tìm.
                    </p>
                  </div>
                ) : (
                  <div style={{ overflowX: 'auto' }}>
                    <table className="admin-table" style={{ width: '100%', fontSize: '0.85rem' }}>
                      <thead>
                        <tr>
                          <th>Mã đơn và ngày đặt</th>
                          <th>Khách hàng</th>
                          <th>Thiết bị thuê và số lượng</th>
                          <th>Thời gian thuê</th>
                          <th style={{ textAlign: 'right' }}>Tổng cọc / Tiền thuê</th>
                          <th style={{ textAlign: 'center' }}>Trạng thái</th>
                          <th style={{ textAlign: 'center' }}>Thao tác của nhân viên</th>
                        </tr>
                      </thead>
                      <tbody>
                        {currentOrders.map((d) => (
                          <tr key={d.maDon}>
                            <td>
                              <strong style={{ color: '#0f172a', display: 'block' }}>{d.maDon}</strong>
                              <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
                                {new Date(d.ngayTao).toLocaleString('vi-VN')}
                              </span>
                            </td>
                            <td>
                              <strong style={{ color: '#1e293b', display: 'block' }}>
                                {d.khachHang?.hoTen || 'Khách vãng lai'}
                              </strong>
                              <span style={{ fontSize: '0.78rem', color: '#047857', display: 'block', fontWeight: 600 }}>
                                {d.khachHang?.soDienThoai || 'Chưa có SĐT'}
                              </span>
                              <span style={{ fontSize: '0.72rem', color: 'var(--text-muted)' }}>
                                {d.khachHang?.email}
                              </span>
                            </td>
                            <td style={{ maxWidth: '240px' }}>
                              {d.chiTietDonThues && d.chiTietDonThues.length > 0 ? (
                                <ul style={{ listStyle: 'none', padding: 0, margin: 0 }}>
                                  {d.chiTietDonThues.map((ct) => (
                                    <li key={ct.id} style={{ fontSize: '0.8rem', marginBottom: '3px' }}>
                                      • <strong>{ct.thietBi?.tenThietBi || ct.maThietBi}</strong> (x{ct.soLuong})
                                    </li>
                                  ))}
                                </ul>
                              ) : (
                                <span style={{ color: 'var(--text-muted)' }}>Không có chi tiết</span>
                              )}
                            </td>
                            <td style={{ whiteSpace: 'nowrap' }}>
                              <div style={{ fontSize: '0.8rem' }}>
                                Từ: {new Date(d.ngayBatDau).toLocaleDateString('vi-VN')}
                              </div>
                              <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
                                Đến: {new Date(d.ngayKetThuc).toLocaleDateString('vi-VN')}
                              </div>
                            </td>
                            <td style={{ textAlign: 'right', whiteSpace: 'nowrap' }}>
                              <div style={{ fontWeight: 700, color: '#047857' }}>
                                Cọc: {Number(d.tongTienCoc).toLocaleString('vi-VN')} đ
                              </div>
                              <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
                                Thuê: {Number(d.tongTienThue).toLocaleString('vi-VN')} đ
                              </div>
                            </td>
                            <td style={{ textAlign: 'center', whiteSpace: 'nowrap' }}>
                              <span style={{
                                fontSize: '0.75rem',
                                fontWeight: 700,
                                padding: '3px 10px',
                                borderRadius: '999px',
                                display: 'inline-block',
                                background: d.trangThai === 'HoanThanh' 
                                  ? '#ecfdf5' 
                                  : d.trangThai === 'DangThue' 
                                  ? '#ecfdf5' 
                                  : d.trangThai === 'ChoThanhToan'
                                  ? '#fff7ed'
                                  : '#fef3c7',
                                color: d.trangThai === 'HoanThanh' 
                                  ? '#047857' 
                                  : d.trangThai === 'DangThue' 
                                  ? '#059669' 
                                  : d.trangThai === 'ChoThanhToan'
                                  ? '#c2410c'
                                  : '#b45309',
                                border: d.trangThai === 'DangThue' 
                                  ? '1px solid #a7f3d0' 
                                  : (d.trangThai === 'ChoThanhToan' ? '1px solid #fed7aa' : 'none')
                              }}>
                                {d.trangThai === 'HoanThanh' 
                                  ? 'Đã hoàn tất và hoàn cọc' 
                                  : d.trangThai === 'DangThue' 
                                  ? 'Đã xác nhận bàn giao' 
                                  : d.trangThai === 'ChoThanhToan'
                                  ? 'Chờ khách cọc VNPAY'
                                  : 'Chờ xác nhận và bàn giao'}
                              </span>
                            </td>
                            <td style={{ textAlign: 'center', whiteSpace: 'nowrap' }}>
                              <div style={{ display: 'flex', gap: '6px', justifyContent: 'center', alignItems: 'center', flexWrap: 'wrap' }}>
                                {d.trangThai === 'ChoThanhToan' && (
                                  <span style={{
                                    fontSize: '0.75rem',
                                    fontWeight: 600,
                                    color: '#c2410c',
                                    background: '#fff7ed',
                                    border: '1px dashed #fdba74',
                                    padding: '4px 8px',
                                    borderRadius: '6px',
                                    display: 'inline-flex',
                                    alignItems: 'center',
                                    gap: '4px'
                                  }}>
                                    <QrCode size={13} /> Chờ khách quét mã QR
                                  </span>
                                )}

                                {d.trangThai === 'ChoXacNhan' && (
                                  <button
                                    type="button"
                                    onClick={() => handleCapNhatTrangThaiDon(d.maDon, 'DangThue')}
                                    disabled={updatingMaDon === d.maDon}
                                    title="Xác nhận bàn giao thiết bị cho khách"
                                    style={{
                                      background: '#059669',
                                      color: '#ffffff',
                                      border: 'none',
                                      padding: '5px 10px',
                                      borderRadius: '6px',
                                      fontSize: '0.78rem',
                                      fontWeight: 700,
                                      cursor: updatingMaDon === d.maDon ? 'not-allowed' : 'pointer',
                                      display: 'inline-flex',
                                      alignItems: 'center',
                                      gap: '4px',
                                      boxShadow: '0 1px 2px rgba(5,150,105,0.3)'
                                    }}
                                  >
                                    <Check size={14} />
                                    <span>{updatingMaDon === d.maDon ? 'Đang duyệt...' : 'Xác nhận bàn giao'}</span>
                                  </button>
                                )}

                                {d.trangThai === 'DangThue' && (
                                  <button
                                    type="button"
                                    onClick={() => handleCapNhatTrangThaiDon(d.maDon, 'HoanThanh')}
                                    disabled={updatingMaDon === d.maDon}
                                    title="Khách trả đồ: Nghiệm thu và hoàn trả tiền cọc"
                                    style={{
                                      background: '#0284c7',
                                      color: '#ffffff',
                                      border: 'none',
                                      padding: '5px 10px',
                                      borderRadius: '6px',
                                      fontSize: '0.78rem',
                                      fontWeight: 700,
                                      cursor: updatingMaDon === d.maDon ? 'not-allowed' : 'pointer',
                                      display: 'inline-flex',
                                      alignItems: 'center',
                                      gap: '4px'
                                    }}
                                  >
                                    <CheckCircle2 size={14} />
                                    <span>{updatingMaDon === d.maDon ? 'Đang xử lý...' : 'Nghiệm thu và hoàn cọc'}</span>
                                  </button>
                                )}

                                <a
                                  href={`${API_BASE}/bienban/xuat-pdf/${d.maDon}`}
                                  target="_blank"
                                  rel="noreferrer"
                                  className="btn-secondary"
                                  title="Xem biên bản PDF trong tab mới"
                                  style={{
                                    padding: '5px 10px',
                                    fontSize: '0.78rem',
                                    textDecoration: 'none',
                                    display: 'inline-flex',
                                    alignItems: 'center',
                                    gap: '4px'
                                  }}
                                >
                                  <FileText size={13} />
                                  <span>Xem PDF</span>
                                </a>

                                <a
                                  href={`${API_BASE}/bienban/xuat-pdf/${d.maDon}?download=true`}
                                  download
                                  className="btn-secondary"
                                  title="Tải file PDF về máy"
                                  style={{
                                    padding: '5px 8px',
                                    fontSize: '0.78rem',
                                    textDecoration: 'none',
                                    display: 'inline-flex',
                                    alignItems: 'center',
                                    gap: '3px'
                                  }}
                                >
                                  <Download size={13} />
                                  <span>Tải</span>
                                </a>
                              </div>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}

                {totalOrders > 0 && (
                  <div style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    marginTop: '16px',
                    paddingTop: '14px',
                    borderTop: '1px solid #f1f5f9',
                    flexWrap: 'wrap',
                    gap: '12px'
                  }}>
                    <div style={{ fontSize: '0.825rem', color: 'var(--text-muted)' }}>
                      Hiển thị đơn <strong>{startIndex + 1}</strong> - <strong>{Math.min(startIndex + DON_THUE_PER_PAGE, totalOrders)}</strong> trong tổng số <strong>{totalOrders}</strong> đơn (10 đơn/trang)
                    </div>

                    <div style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
                      <button
                        type="button"
                        onClick={() => setAdminOrderPage(1)}
                        disabled={currentPage === 1}
                        className="btn-secondary"
                        title="Về trang đầu tiên (10 đơn mới nhất)"
                        style={{
                          padding: '6px 8px',
                          fontSize: '0.8rem',
                          borderRadius: '6px',
                          opacity: currentPage === 1 ? 0.45 : 1,
                          cursor: currentPage === 1 ? 'not-allowed' : 'pointer'
                        }}
                      >
                        <ChevronsLeft size={15} />
                      </button>

                      <button
                        type="button"
                        onClick={() => setAdminOrderPage((p) => Math.max(p - 1, 1))}
                        disabled={currentPage === 1}
                        className="btn-secondary"
                        title="Trang trước"
                        style={{
                          padding: '6px 10px',
                          fontSize: '0.8rem',
                          borderRadius: '6px',
                          display: 'inline-flex',
                          alignItems: 'center',
                          gap: '3px',
                          opacity: currentPage === 1 ? 0.45 : 1,
                          cursor: currentPage === 1 ? 'not-allowed' : 'pointer'
                        }}
                      >
                        <ChevronLeft size={15} />
                        <span>Trước</span>
                      </button>

                      {Array.from({ length: totalPages }, (_, i) => i + 1).map((pageNum) => (
                        <button
                          key={pageNum}
                          type="button"
                          onClick={() => setAdminOrderPage(pageNum)}
                          style={{
                            padding: '6px 11px',
                            borderRadius: '6px',
                            border: pageNum === currentPage ? '1px solid #059669' : '1px solid var(--border)',
                            background: pageNum === currentPage ? '#059669' : '#ffffff',
                            color: pageNum === currentPage ? '#ffffff' : '#0f172a',
                            fontWeight: pageNum === currentPage ? 700 : 500,
                            fontSize: '0.8rem',
                            cursor: 'pointer',
                            minWidth: '32px'
                          }}
                        >
                          {pageNum}
                        </button>
                      ))}

                      <button
                        type="button"
                        onClick={() => setAdminOrderPage((p) => Math.min(p + 1, totalPages))}
                        disabled={currentPage === totalPages}
                        className="btn-secondary"
                        title="Trang kế tiếp (10 đơn trước đó)"
                        style={{
                          padding: '6px 10px',
                          fontSize: '0.8rem',
                          borderRadius: '6px',
                          display: 'inline-flex',
                          alignItems: 'center',
                          gap: '3px',
                          opacity: currentPage === totalPages ? 0.45 : 1,
                          cursor: currentPage === totalPages ? 'not-allowed' : 'pointer'
                        }}
                      >
                        <span>Sau</span>
                        <ChevronRight size={15} />
                      </button>

                      <button
                        type="button"
                        onClick={() => setAdminOrderPage(totalPages)}
                        disabled={currentPage === totalPages}
                        className="btn-secondary"
                        title="Đến trang cuối cùng"
                        style={{
                          padding: '6px 8px',
                          fontSize: '0.8rem',
                          borderRadius: '6px',
                          opacity: currentPage === totalPages ? 0.45 : 1,
                          cursor: currentPage === totalPages ? 'not-allowed' : 'pointer'
                        }}
                      >
                        <ChevronsRight size={15} />
                      </button>
                    </div>
                  </div>
                )}
              </div>
            </div>
          );
        })()}

        {activeTab === 'iot' && (() => {
          const iotDate = iotData ? parseUtcDate(iotData.thoiGianDo) : null;
          const diffSeconds = typeof iotData?.secondsAgo === 'number'
            ? iotData.secondsAgo
            : (iotDate ? Math.floor((new Date() - iotDate) / 1000) : 999999);
          const isIotOnline = diffSeconds >= -5 && diffSeconds < 15;

          return (
            <div>
              <div className="admin-header-actions" style={{ marginBottom: '16px' }}>
                <div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '10px', flexWrap: 'wrap' }}>
                    <h2 style={{ fontSize: '1.25rem', fontWeight: 700 }}>
                      Giám sát Trạm vi khí hậu IoT bãi trại
                    </h2>
                    <span style={{ 
                      fontSize: '0.75rem', 
                      fontWeight: 700, 
                      padding: '3px 10px', 
                      borderRadius: '20px',
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: '6px',
                      backgroundColor: isIotOnline ? '#ecfdf5' : '#f1f5f9',
                      color: isIotOnline ? '#047857' : '#64748b',
                      border: `1px solid ${isIotOnline ? '#a7f3d0' : '#cbd5e1'}`
                    }}>
                      <span style={{ 
                        width: '8px', 
                        height: '8px', 
                        borderRadius: '50%', 
                        backgroundColor: isIotOnline ? '#10b981' : '#94a3b8' 
                      }} />
                      {isIotOnline ? 'Trực tuyến (Thời gian thực)' : 'Ngoại tuyến (Bản ghi gần nhất)'}
                    </span>
                  </div>
                  <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)', marginTop: '4px' }}>
                    Dữ liệu được cập nhật tự động từ vi điều khiển ESP32 qua giao thức MQTT HiveMQ
                  </p>
                </div>
              </div>

              {!isIotOnline && (
                <div style={{ 
                  background: '#f8fafc', 
                  border: '1px dashed #cbd5e1', 
                  padding: '10px 14px', 
                  borderRadius: '8px', 
                  fontSize: '0.825rem', 
                  color: '#475569', 
                  marginBottom: '16px',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '8px'
                }}>
                  <Clock size={16} color="#64748b" />
                  <span>
                    <strong>Lưu ý:</strong> Trạm cảm biến Wokwi hiện đang tắt hoặc chưa truyền tin mới. Hệ thống đang hiển thị <strong>bản ghi gần nhất đã lưu trong CSDL SQL Server</strong>. Khi bạn bật mô phỏng ESP32 trong Wokwi, trạng thái sẽ tự động chuyển sang <strong>Trực tuyến</strong>.
                  </span>
                </div>
              )}

              {iotData ? (
                <div>
                  <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: '16px', marginBottom: '20px' }}>
                    <div style={{ background: 'white', padding: '20px', borderRadius: 'var(--radius)', border: '1px solid var(--border)' }}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px' }}>
                        <span style={{ fontSize: '0.85rem', color: 'var(--text-muted)', fontWeight: 600 }}>Nhiệt độ hiện tại</span>
                        <Thermometer size={22} color="#ef4444" />
                      </div>
                      <h3 style={{ fontSize: '1.8rem', fontWeight: 800, color: '#0f172a' }}>{iotData.nhietDo}°C</h3>
                      <p style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginTop: '4px' }}>Cảm biến DHT22</p>
                    </div>

                    <div style={{ background: 'white', padding: '20px', borderRadius: 'var(--radius)', border: '1px solid var(--border)' }}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px' }}>
                        <span style={{ fontSize: '0.85rem', color: 'var(--text-muted)', fontWeight: 600 }}>Độ ẩm không khí</span>
                        <Droplets size={22} color="#0284c7" />
                      </div>
                      <h3 style={{ fontSize: '1.8rem', fontWeight: 800, color: '#0f172a' }}>{iotData.doAm}%</h3>
                      <p style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginTop: '4px' }}>Ngưỡng lý tưởng: 40 - 70%</p>
                    </div>

                    <div style={{ background: 'white', padding: '20px', borderRadius: 'var(--radius)', border: '1px solid var(--border)' }}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px' }}>
                        <span style={{ fontSize: '0.85rem', color: 'var(--text-muted)', fontWeight: 600 }}>Cảnh báo mưa</span>
                        {iotData.coMua ? <CloudRain size={22} color="#0284c7" /> : <Sun size={22} color="#f59e0b" />}
                      </div>
                      <h3 style={{ fontSize: '1.5rem', fontWeight: 800, color: iotData.coMua ? '#0284c7' : '#15803d' }}>
                        {iotData.coMua ? 'Đang có mưa' : 'Không có mưa'}
                      </h3>
                      <p style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginTop: '4px' }}>Cảm biến biến trở ADC GPIO 34</p>
                    </div>

                    <div style={{ background: 'white', padding: '20px', borderRadius: 'var(--radius)', border: '1px solid var(--border)' }}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px' }}>
                        <span style={{ fontSize: '0.85rem', color: 'var(--text-muted)', fontWeight: 600 }}>Mã trạm quan trắc</span>
                        <MapPin size={22} color="#059669" />
                      </div>
                      <h3 style={{ fontSize: '1.5rem', fontWeight: 800, color: '#0f172a' }}>{iotData.maTram}</h3>
                      <p style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginTop: '4px' }}>
                        Cập nhật lúc: {iotDate ? iotDate.toLocaleTimeString('vi-VN') : '--:--:--'}
                      </p>
                    </div>
                  </div>

                  <div style={{
                    background: iotData.coMua ? '#eff6ff' : (iotData.nhietDo > 33 ? '#fffbeb' : '#ecfdf5'),
                    border: `1px solid ${iotData.coMua ? '#bfdbfe' : (iotData.nhietDo > 33 ? '#fde68a' : '#a7f3d0')}`,
                    borderRadius: '12px',
                    padding: '16px',
                    marginBottom: '20px'
                  }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '8px' }}>
                      <Shield size={20} color={iotData.coMua ? '#1d4ed8' : (iotData.nhietDo > 33 ? '#d97706' : '#047857')} />
                      <h4 style={{ fontSize: '0.95rem', fontWeight: 700, margin: 0, color: '#0f172a' }}>
                        Khuyến nghị an toàn dã ngoại theo điều kiện vi khí hậu
                      </h4>
                    </div>
                    <p style={{ fontSize: '0.85rem', color: '#334155', margin: 0, lineHeight: 1.5 }}>
                      {iotData.coMua 
                        ? 'Khu vực bãi cắm trại đang có mưa ẩm. Khuyến nghị quý khách sử dụng lều chống thấm PU3000mm, căng thêm bạt phủ tăng che mưa (tarp) và cắm cọc neo dây chắc chắn đề phòng gió mạnh.'
                        : (iotData.nhietDo < 22 
                            ? `Nhiệt độ hiện trường se lạnh (${iotData.nhietDo}°C). Quý khách nên mang theo túi ngủ dày Naturehike, áo khoác gió và chuẩn bị bếp sưởi / trà ấm ban đêm.`
                            : (iotData.nhietDo > 33
                                ? `Nhiệt độ ngoài trời khá cao (${iotData.nhietDo}°C). Khuyến nghị dựng lều dưới tán cây râm mát, bổ sung đủ nước điện giải và trang bị quạt tích điện dã ngoại.`
                                : `Điều kiện vi khí hậu bãi trại rất lý tưởng (${iotData.nhietDo}°C, độ ẩm ${iotData.doAm}%, trời khô ráo). Hoàn hảo cho các hoạt động dựng lều cắm trại, đốt lửa và nướng BBQ ngoài trời!`
                              )
                          )
                      }
                    </p>
                  </div>

                  <div style={{ background: '#ffffff', border: '1px solid var(--border)', borderRadius: '12px', padding: '18px', marginBottom: '20px', boxShadow: '0 1px 3px rgba(0,0,0,0.04)' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '14px', flexWrap: 'wrap', gap: '8px' }}>
                      <div>
                        <h4 style={{ fontSize: '1rem', fontWeight: 700, color: '#0f172a', margin: '0 0 2px 0' }}>
                          Biểu đồ biến thiên vi khí hậu thời gian thực (15 lượt đo gần nhất)
                        </h4>
                        <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
                          Theo dõi xu hướng nhiệt độ (°C) và độ ẩm (%) từ trạm IoT ESP32
                        </span>
                      </div>
                      <div style={{ display: 'flex', gap: '14px', alignItems: 'center', fontSize: '0.8rem', fontWeight: 600 }}>
                        <span style={{ display: 'inline-flex', alignItems: 'center', gap: '6px', color: '#ef4444' }}>
                          <span style={{ width: '12px', height: '4px', background: '#ef4444', borderRadius: '2px' }} /> Nhiệt độ (°C)
                        </span>
                        <span style={{ display: 'inline-flex', alignItems: 'center', gap: '6px', color: '#0284c7' }}>
                          <span style={{ width: '12px', height: '4px', background: '#0284c7', borderRadius: '2px' }} /> Độ ẩm (%)
                        </span>
                      </div>
                    </div>

                    {iotHistory.length > 1 ? (
                      <div style={{ width: '100%', height: '180px', position: 'relative' }}>
                        {(() => {
                          const pts = [...iotHistory].reverse();
                          const maxTemp = Math.max(...pts.map(p => p.nhietDo), 40);
                          const minTemp = Math.min(...pts.map(p => p.nhietDo), 15);
                          const tempRange = (maxTemp - minTemp) || 1;

                          const tempPath = pts.map((p, idx) => {
                            const x = (idx / (pts.length - 1)) * 560 + 20;
                            const y = 150 - ((p.nhietDo - minTemp) / tempRange) * 110;
                            return `${idx === 0 ? 'M' : 'L'} ${x.toFixed(1)} ${y.toFixed(1)}`;
                          }).join(' ');

                          const humPath = pts.map((p, idx) => {
                            const x = (idx / (pts.length - 1)) * 560 + 20;
                            const y = 150 - (p.doAm / 100) * 110;
                            return `${idx === 0 ? 'M' : 'L'} ${x.toFixed(1)} ${y.toFixed(1)}`;
                          }).join(' ');

                          return (
                            <svg viewBox="0 0 600 170" style={{ width: '100%', height: '100%', overflow: 'visible' }}>
                              <line x1="20" y1="40" x2="580" y2="40" stroke="#f1f5f9" strokeDasharray="3 3" />
                              <line x1="20" y1="95" x2="580" y2="95" stroke="#f1f5f9" strokeDasharray="3 3" />
                              <line x1="20" y1="150" x2="580" y2="150" stroke="#e2e8f0" />

                              <path d={tempPath} fill="none" stroke="#ef4444" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
                              <path d={humPath} fill="none" stroke="#0284c7" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />

                              {pts.map((p, idx) => {
                                const x = (idx / (pts.length - 1)) * 560 + 20;
                                const yTemp = 150 - ((p.nhietDo - minTemp) / tempRange) * 110;
                                const yHum = 150 - (p.doAm / 100) * 110;
                                return (
                                  <g key={p.id || idx}>
                                    <circle cx={x} cy={yTemp} r="3.5" fill="#ef4444" stroke="#ffffff" strokeWidth="1.5" />
                                    <circle cx={x} cy={yHum} r="3.5" fill="#0284c7" stroke="#ffffff" strokeWidth="1.5" />
                                  </g>
                                );
                              })}
                            </svg>
                          );
                        })()}
                      </div>
                    ) : (
                      <div style={{ textAlign: 'center', padding: '30px', color: '#94a3b8', fontSize: '0.85rem' }}>
                        Đang thu thập các chuỗi dữ liệu tiếp theo từ trạm ESP32 để vẽ biểu đồ...
                      </div>
                    )}
                  </div>

                  <div style={{ background: '#ffffff', border: '1px solid var(--border)', borderRadius: '12px', padding: '16px', boxShadow: '0 1px 3px rgba(0,0,0,0.04)' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '12px' }}>
                      <h4 style={{ fontSize: '0.95rem', fontWeight: 700, color: '#0f172a', margin: 0 }}>
                        Nhật ký đo đạc vi khí hậu bãi trại gần đây
                      </h4>
                      <button
                        onClick={loadIotHistory}
                        className="btn-secondary"
                        style={{ padding: '4px 10px', fontSize: '0.78rem', display: 'inline-flex', alignItems: 'center', gap: '4px' }}
                      >
                        <RefreshCw size={13} /> Cập nhật
                      </button>
                    </div>

                    <div style={{ overflowX: 'auto' }}>
                      <table className="admin-table" style={{ width: '100%', fontSize: '0.825rem' }}>
                        <thead>
                          <tr>
                            <th>Thời gian đo</th>
                            <th>Mã trạm</th>
                            <th>Nhiệt độ</th>
                            <th>Độ ẩm</th>
                            <th>Cảm biến mưa</th>
                            <th>Đánh giá dã ngoại</th>
                          </tr>
                        </thead>
                        <tbody>
                          {iotHistory.slice(0, 8).map((log) => {
                            const d = parseUtcDate(log.thoiGianDo);
                            return (
                              <tr key={log.id}>
                                <td>{d ? d.toLocaleTimeString('vi-VN') : '--:--:--'}</td>
                                <td><strong>{log.maTram}</strong></td>
                                <td style={{ color: '#ef4444', fontWeight: 700 }}>{log.nhietDo}°C</td>
                                <td style={{ color: '#0284c7', fontWeight: 700 }}>{log.doAm}%</td>
                                <td>
                                  <span style={{
                                    fontSize: '0.75rem',
                                    padding: '2px 8px',
                                    borderRadius: '12px',
                                    fontWeight: 600,
                                    background: log.coMua ? '#eff6ff' : '#ecfdf5',
                                    color: log.coMua ? '#1d4ed8' : '#047857'
                                  }}>
                                    {log.coMua ? 'Có mưa' : 'Không mưa'}
                                  </span>
                                </td>
                                <td>
                                  {log.coMua ? 'Cần bạt phủ chống thấm' : (log.nhietDo < 22 ? 'Se lạnh, cần túi ngủ' : 'Thời tiết lý tưởng')}
                                </td>
                              </tr>
                            );
                          })}
                        </tbody>
                      </table>
                    </div>
                  </div>
                </div>
              ) : (
                <p style={{ padding: '20px', background: 'white', borderRadius: '8px', border: '1px solid var(--border)' }}>
                  Đang chờ gói tin MQTT từ vi điều khiển ESP32 gửi về máy chủ...
                </p>
              )}
            </div>
          );
        })()}

        {activeTab === 'history' && currentUser?.vaiTro === 'Customer' && (
          <div>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px', flexWrap: 'wrap', gap: '12px' }}>
              <div>
                <h2 style={{ fontSize: '1.4rem', fontWeight: 700, color: '#0f172a', marginBottom: '4px', display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <Clock size={24} color="#047857" />
                  Lịch sử đặt thuê và giỏ hàng
                </h2>
                <p style={{ fontSize: '0.875rem', color: 'var(--text-muted)' }}>
                  Theo dõi trạng thái đơn hàng, đối soát trang thiết bị và xuất biên bản bàn giao hoàn cọc
                </p>
              </div>

              <div style={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
                <input
                  type="text"
                  value={lichSuSearch}
                  onChange={(e) => setLichSuSearch(e.target.value)}
                  placeholder="Nhập SĐT hoặc Email để tìm..."
                  style={{ padding: '8px 12px', border: '1px solid var(--border)', borderRadius: '8px', fontSize: '0.85rem', width: '220px' }}
                />
                <button
                  onClick={() => loadLichSu(lichSuSearch)}
                  className="btn-primary"
                  style={{ padding: '8px 14px', fontSize: '0.85rem', display: 'inline-flex', alignItems: 'center', gap: '6px' }}
                >
                  <Search size={14} /> Tra cứu
                </button>
                <button
                  onClick={() => loadLichSu()}
                  className="btn-secondary"
                  title="Làm mới lịch sử"
                  style={{ padding: '8px 10px', fontSize: '0.85rem' }}
                >
                  <RefreshCw size={14} />
                </button>
              </div>
            </div>

            {currentUser && (
              <div style={{ background: '#f8fafc', border: '1px solid var(--border)', padding: '10px 14px', borderRadius: '8px', marginBottom: '16px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '8px', fontSize: '0.85rem' }}>
                <div>
                  Khách hàng: <strong>{currentUser.hoTen}</strong> | Email: <strong>{currentUser.email}</strong> | SĐT: <strong>{currentUser.soDienThoai || 'Chưa cập nhật'}</strong>
                </div>
                <span style={{ fontSize: '0.75rem', color: '#047857', fontWeight: 600 }}>
                  Hiển thị tất cả đơn đặt của tài khoản
                </span>
              </div>
            )}

            {lichSuLoading ? (
              <div style={{ textAlign: 'center', padding: '60px 20px', background: 'white', borderRadius: '12px', border: '1px solid var(--border)' }}>
                <Clock size={32} color="#94a3b8" style={{ margin: '0 auto 12px' }} />
                <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem' }}>Đang tải lịch sử các đơn đặt thuê...</p>
              </div>
            ) : lichSuList.length === 0 ? (
              <div style={{ textAlign: 'center', padding: '60px 20px', background: 'white', borderRadius: '12px', border: '1px solid var(--border)' }}>
                <ShoppingCart size={44} color="#94a3b8" style={{ margin: '0 auto 12px' }} />
                <h3 style={{ fontSize: '1.1rem', fontWeight: 700, color: '#1e293b', marginBottom: '6px' }}>
                  Không tìm thấy đơn đặt thuê nào!
                </h3>
                <p style={{ color: 'var(--text-muted)', fontSize: '0.875rem', marginBottom: '16px' }}>
                  {currentUser ? 'Bạn chưa có đơn đặt thuê thiết bị nào trong hệ thống.' : 'Hãy nhập số điện thoại hoặc email đã dùng khi đặt thuê để tra cứu đơn.'}
                </p>
                <button
                  className="btn-primary"
                  onClick={() => setActiveTab('customer')}
                  style={{ padding: '8px 18px', fontSize: '0.875rem', display: 'inline-flex', alignItems: 'center', gap: '6px' }}
                >
                  <Tent size={16} /> Thuê thiết bị ngay
                </button>
              </div>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                {lichSuList.map((don) => (
                  <div 
                    key={don.maDon} 
                    style={{ 
                      background: 'white', 
                      borderRadius: '12px', 
                      border: '1px solid var(--border)', 
                      padding: '20px', 
                      boxShadow: '0 1px 3px rgba(0,0,0,0.04)' 
                    }}
                  >
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: '10px', borderBottom: '1px solid #f1f5f9', paddingBottom: '12px', marginBottom: '14px' }}>
                      <div>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '6px' }}>
                          <span style={{ fontSize: '1.05rem', fontWeight: 800, color: '#0f172a' }}>
                            {don.maDon}
                          </span>
                          <span style={{ 
                            fontSize: '0.75rem', 
                            fontWeight: 700, 
                            padding: '3px 10px', 
                            borderRadius: '999px',
                            background: don.trangThai === 'HoanThanh' 
                              ? '#ecfdf5' 
                              : don.trangThai === 'DangThue' 
                              ? '#ecfdf5' 
                              : don.trangThai === 'ChoThanhToan'
                              ? '#fff7ed'
                              : '#fef3c7',
                            color: don.trangThai === 'HoanThanh' 
                              ? '#047857' 
                              : don.trangThai === 'DangThue' 
                              ? '#059669' 
                              : don.trangThai === 'ChoThanhToan'
                              ? '#c2410c'
                              : '#b45309',
                            border: don.trangThai === 'DangThue' 
                              ? '1px solid #a7f3d0' 
                              : (don.trangThai === 'ChoThanhToan' ? '1px solid #fed7aa' : 'none')
                          }}>
                            {don.trangThai === 'HoanThanh' 
                              ? 'Đã hoàn tất và hoàn cọc' 
                              : don.trangThai === 'DangThue' 
                              ? 'Xác nhận thành công (Đang thuê đồ)' 
                              : don.trangThai === 'ChoThanhToan'
                              ? 'Chờ thanh toán cọc (VNPAY)'
                              : 'Chờ nhân viên bàn giao'}
                          </span>
                        </div>
                        <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)', display: 'flex', gap: '16px', flexWrap: 'wrap' }}>
                          <span><strong>Ngày đặt:</strong> {new Date(don.ngayTao).toLocaleString('vi-VN')}</span>
                          <span><strong>Thời gian thuê:</strong> {new Date(don.ngayBatDau).toLocaleDateString('vi-VN')} - {new Date(don.ngayKetThuc).toLocaleDateString('vi-VN')}</span>
                          <span><strong>Khách nhận:</strong> {don.khachHang?.hoTen || 'Khách thuê'} ({don.khachHang?.soDienThoai})</span>
                        </div>
                      </div>

                      <div style={{ display: 'flex', gap: '8px', alignItems: 'center', flexWrap: 'wrap' }}>
                        {don.trangThai === 'ChoThanhToan' && (
                          <button
                            type="button"
                            onClick={() => handleMoLaiThanhToanVnpay(don)}
                            className="btn-primary"
                            style={{ 
                              padding: '6px 14px', 
                              fontSize: '0.8rem', 
                              display: 'inline-flex', 
                              alignItems: 'center', 
                              gap: '6px',
                              backgroundColor: '#0284c7',
                              borderColor: '#0284c7'
                            }}
                            title="Mở cổng thanh toán VNPAY Sandbox để quét mã QR hoặc nhập thẻ ATM"
                          >
                            <QrCode size={15} />
                            <span>Thanh toán VNPAY (Quét mã QR)</span>
                          </button>
                        )}
                        <a
                          href={`${API_BASE}/bienban/xuat-pdf/${don.maDon}`}
                          target="_blank"
                          rel="noreferrer"
                          className="btn-secondary"
                          style={{ padding: '6px 12px', fontSize: '0.8rem', display: 'inline-flex', alignItems: 'center', gap: '6px' }}
                        >
                          <FileText size={14} /> Xem biên bản
                        </a>
                        <a
                          href={`${API_BASE}/bienban/xuat-pdf/${don.maDon}?download=true`}
                          className="btn-primary"
                          style={{ padding: '6px 12px', fontSize: '0.8rem', display: 'inline-flex', alignItems: 'center', gap: '6px' }}
                        >
                          <Download size={14} /> Tải PDF
                        </a>
                      </div>
                    </div>

                    <div style={{ overflowX: 'auto', marginBottom: '14px' }}>
                      <table style={{ width: '100%', fontSize: '0.85rem', borderCollapse: 'collapse' }}>
                        <thead>
                          <tr style={{ background: '#f8fafc', color: 'var(--text-muted)', textAlign: 'left', borderBottom: '1px solid var(--border)' }}>
                            <th style={{ padding: '8px 10px' }}>Thiết bị</th>
                            <th style={{ padding: '8px 10px', textAlign: 'center' }}>Số lượng</th>
                            <th style={{ padding: '8px 10px', textAlign: 'right' }}>Đơn giá thuê</th>
                            <th style={{ padding: '8px 10px', textAlign: 'right' }}>Tiền cọc bàn giao</th>
                          </tr>
                        </thead>
                        <tbody>
                          {don.chiTietDonThues?.map((item) => (
                            <tr key={item.id} style={{ borderBottom: '1px solid #f1f5f9' }}>
                              <td style={{ padding: '10px' }}>
                                <span style={{ fontWeight: 600, color: '#1e293b' }}>
                                  {item.thietBi?.tenThietBi || item.maThietBi}
                                </span>
                                <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)', display: 'block' }}>
                                  Mã: {item.maThietBi}
                                </span>
                              </td>
                              <td style={{ padding: '10px', textAlign: 'center', fontWeight: 600 }}>
                                {item.soLuong}
                              </td>
                              <td style={{ padding: '10px', textAlign: 'right' }}>
                                {Number(item.donGiaThue).toLocaleString('vi-VN')} đ/ngày
                              </td>
                              <td style={{ padding: '10px', textAlign: 'right', fontWeight: 600, color: '#047857' }}>
                                {Number(item.tienCoc * item.soLuong).toLocaleString('vi-VN')} đ
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>

                    <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '20px', fontSize: '0.85rem', background: '#f8fafc', padding: '10px 14px', borderRadius: '8px', flexWrap: 'wrap' }}>
                      <div>Tiền thuê: <strong>{Number(don.tongTienThue).toLocaleString('vi-VN')} đ</strong></div>
                      <div>Tiền cọc bàn giao: <strong style={{ color: '#047857' }}>{Number(don.tongTienCoc).toLocaleString('vi-VN')} đ</strong></div>
                      <div>Tổng chi phí: <strong style={{ color: '#b91c1c', fontSize: '0.95rem' }}>{Number(don.tongTienThue + don.tongTienCoc).toLocaleString('vi-VN')} đ</strong></div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
      </main>

      {showCartModal && (
        <div className="modal-overlay" onClick={() => setShowCartModal(false)}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h2 style={{ fontSize: '1.15rem', fontWeight: 700 }}>Thông tin đặt thuê và giỏ hàng</h2>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                {currentUser?.vaiTro === 'Customer' && (
                  <button
                    type="button"
                    onClick={() => {
                      setShowCartModal(false);
                      setActiveTab('history');
                    }}
                    className="btn-secondary"
                    style={{ padding: '5px 10px', fontSize: '0.75rem', display: 'inline-flex', alignItems: 'center', gap: '5px', borderRadius: '6px' }}
                  >
                    <Clock size={13} />
                    <span>Lịch sử đơn</span>
                  </button>
                )}
                <button className="modal-close" onClick={() => setShowCartModal(false)}>
                  &times;
                </button>
              </div>
            </div>

            <div style={{ background: '#f8fafc', padding: '14px', borderRadius: '8px', marginBottom: '16px', border: '1px solid var(--border)' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '10px' }}>
                <h4 style={{ fontSize: '0.85rem', fontWeight: 700, margin: 0, color: '#0f172a' }}>
                  THÔNG TIN KHÁCH HÀNG THUÊ ĐỒ
                </h4>
                {saveInfoSuccess && (
                  <span style={{ fontSize: '0.75rem', color: '#047857', fontWeight: 600, display: 'flex', alignItems: 'center', gap: '4px' }}>
                    <CheckCircle2 size={13} />
                    {saveInfoSuccess}
                  </span>
                )}
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px', marginBottom: '10px' }}>
                <div>
                  <label style={{ fontSize: '0.75rem', fontWeight: 600, color: 'var(--text-muted)', display: 'block', marginBottom: '4px' }}>
                    Họ và tên *
                  </label>
                  <input
                    type="text"
                    value={hoTenKhach}
                    onChange={(e) => setHoTenKhach(e.target.value)}
                    placeholder="VD: Nguyễn Văn A"
                    style={{ width: '100%', padding: '8px 10px', border: '1px solid var(--border)', borderRadius: '6px', fontSize: '0.85rem' }}
                  />
                </div>
                <div>
                  <label style={{ fontSize: '0.75rem', fontWeight: 600, color: 'var(--text-muted)', display: 'block', marginBottom: '4px' }}>
                    Số điện thoại * (10 số)
                  </label>
                  <input
                    type="tel"
                    value={sdtKhach}
                    onChange={handleSdtKhachChange}
                    placeholder="VD: 0917123456"
                    style={{ 
                      width: '100%', 
                      padding: '8px 10px', 
                      border: sdtError ? '1px solid #ef4444' : '1px solid var(--border)', 
                      borderRadius: '6px', 
                      fontSize: '0.85rem',
                      outline: 'none'
                    }}
                  />
                  {sdtError && (
                    <span style={{ fontSize: '0.72rem', color: '#dc2626', fontWeight: 500, display: 'block', marginTop: '4px' }}>
                      {sdtError}
                    </span>
                  )}
                </div>
              </div>
              <div style={{ marginBottom: '12px' }}>
                <label style={{ fontSize: '0.75rem', fontWeight: 600, color: 'var(--text-muted)', display: 'block', marginBottom: '4px' }}>
                  Email nhận thông báo
                </label>
                <input
                  type="email"
                  value={emailKhach}
                  onChange={(e) => setEmailKhach(e.target.value)}
                  placeholder="VD: khachhang@camping.vn"
                  style={{ width: '100%', padding: '8px 10px', border: '1px solid var(--border)', borderRadius: '6px', fontSize: '0.85rem' }}
                />
              </div>

              <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
                <button
                  type="button"
                  onClick={handleSaveCustomerInfo}
                  disabled={isSavingInfo}
                  style={{
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: '6px',
                    padding: '6px 14px',
                    fontSize: '0.8rem',
                    fontWeight: 600,
                    borderRadius: '6px',
                    background: '#047857',
                    color: '#ffffff',
                    border: 'none',
                    cursor: isSavingInfo ? 'not-allowed' : 'pointer',
                    boxShadow: '0 1px 2px rgba(0,0,0,0.06)'
                  }}
                >
                  <Save size={14} />
                  <span>{isSavingInfo ? 'Đang lưu...' : 'Lưu thông tin'}</span>
                </button>
              </div>
            </div>

            {cart.length === 0 ? (
              <div style={{ textAlign: 'center', padding: '30px 10px' }}>
                <p style={{ color: 'var(--text-muted)', marginBottom: '14px', fontSize: '0.9rem' }}>
                  Giỏ hàng của bạn đang trống! Hãy thêm thiết bị từ trang chủ.
                </p>
                {currentUser?.vaiTro === 'Customer' ? (
                  <button
                    type="button"
                    onClick={() => {
                      setShowCartModal(false);
                      setActiveTab('history');
                    }}
                    className="btn-secondary"
                    style={{ display: 'inline-flex', alignItems: 'center', gap: '6px', fontSize: '0.85rem', padding: '8px 16px', borderRadius: '6px' }}
                  >
                    <Clock size={16} />
                    <span>Xem lịch sử các đơn đã đặt</span>
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={() => setShowCartModal(false)}
                    className="btn-primary"
                    style={{ display: 'inline-flex', alignItems: 'center', gap: '6px', fontSize: '0.85rem', padding: '8px 18px', borderRadius: '6px' }}
                  >
                    <Tent size={16} />
                    <span>Xem thiết bị cho thuê</span>
                  </button>
                )}
              </div>
            ) : (
              <div>
                <h4 style={{ fontSize: '0.85rem', fontWeight: 700, marginBottom: '8px', color: '#0f172a' }}>
                  DANH SÁCH THIẾT BỊ ĐÃ CHỌN
                </h4>
                <div style={{ marginBottom: '16px', maxHeight: '180px', overflowY: 'auto' }}>
                  {cart.map((item) => (
                    <div key={item.maThietBi} className="cart-item-row">
                      <div>
                        <h4 style={{ fontSize: '0.9rem', fontWeight: 600 }}>{item.tenThietBi}</h4>
                        <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
                          Thuê: {Number(item.donGiaThueNgay).toLocaleString('vi-VN')} đ/ngày | Cọc: {Number(item.tienCoc).toLocaleString('vi-VN')} đ
                        </span>
                      </div>

                      <div className="qty-control">
                        <button className="qty-btn" onClick={() => updateQuantity(item.maThietBi, -1)}>-</button>
                        <span style={{ fontSize: '0.85rem', fontWeight: 600 }}>{item.soLuong}</span>
                        <button className="qty-btn" onClick={() => updateQuantity(item.maThietBi, 1)}>+</button>
                      </div>
                    </div>
                  ))}
                </div>

                <div style={{ background: '#f8fafc', border: '1px solid var(--border)', borderRadius: '8px', padding: '12px', marginBottom: '14px' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '6px', marginBottom: '8px' }}>
                    <Truck size={16} color="#059669" />
                    <span style={{ fontSize: '0.825rem', fontWeight: 700, color: '#0f172a' }}>
                      Hình thức nhận thiết bị và vận chuyển (GHN Sandbox)
                    </span>
                  </div>

                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '8px', marginBottom: '8px' }}>
                    <button
                      type="button"
                      onClick={() => {
                        setDeliveryMethod('TAI_TRAM');
                        fetchGhnFee('TAI_TRAM', deliveryLocation, cart);
                      }}
                      style={{
                        padding: '8px 10px',
                        borderRadius: '6px',
                        border: deliveryMethod === 'TAI_TRAM' ? '2px solid #059669' : '1px solid #cbd5e1',
                        background: deliveryMethod === 'TAI_TRAM' ? '#ecfdf5' : '#ffffff',
                        color: deliveryMethod === 'TAI_TRAM' ? '#047857' : '#334155',
                        fontSize: '0.78rem',
                        fontWeight: 600,
                        cursor: 'pointer',
                        textAlign: 'left'
                      }}
                    >
                      <div style={{ fontWeight: 700 }}>Nhận tại Trạm (Khu 1)</div>
                      <div style={{ fontSize: '0.7rem', color: '#059669' }}>Miễn phí (0 đ)</div>
                    </button>

                    <button
                      type="button"
                      onClick={() => {
                        setDeliveryMethod('GHN_EXPRESS');
                        fetchGhnFee('GHN_EXPRESS', deliveryLocation, cart);
                      }}
                      style={{
                        padding: '8px 10px',
                        borderRadius: '6px',
                        border: deliveryMethod === 'GHN_EXPRESS' ? '2px solid #0284c7' : '1px solid #cbd5e1',
                        background: deliveryMethod === 'GHN_EXPRESS' ? '#f0f9ff' : '#ffffff',
                        color: deliveryMethod === 'GHN_EXPRESS' ? '#0369a1' : '#334155',
                        fontSize: '0.78rem',
                        fontWeight: 600,
                        cursor: 'pointer',
                        textAlign: 'left'
                      }}
                    >
                      <div style={{ fontWeight: 700 }}>Giao tận bãi (GHN)</div>
                      <div style={{ fontSize: '0.7rem', color: '#0284c7' }}>Tính phí tự động</div>
                    </button>
                  </div>

                  {deliveryMethod === 'GHN_EXPRESS' && (
                    <div style={{ background: '#ffffff', border: '1px solid #bfdbfe', borderRadius: '6px', padding: '10px', marginTop: '6px' }}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '6px' }}>
                        <label style={{ fontSize: '0.75rem', fontWeight: 600, color: '#334155' }}>Điểm giao bãi cắm trại:</label>
                        <select
                          value={deliveryLocation}
                          onChange={(e) => {
                            const newLoc = e.target.value;
                            setDeliveryLocation(newLoc);
                            fetchGhnFee('GHN_EXPRESS', newLoc, cart);
                          }}
                          style={{ fontSize: '0.78rem', padding: '4px 8px', borderRadius: '4px', border: '1px solid #cbd5e1' }}
                        >
                          <option value="HO_TRI_AN">Bãi cắm trại Hồ Trị An (Đồng Nai)</option>
                          <option value="MA_DA">Bìa rừng Mã Đà (Chiến khu Đ)</option>
                          <option value="NUI_BA_DEN">Chân núi Bà Đen (Tây Ninh)</option>
                        </select>
                      </div>
                      <div style={{ fontSize: '0.72rem', color: '#64748b', display: 'flex', justifyContent: 'space-between' }}>
                        <span>Thời gian giao: <strong>{ghnInfo.thoiGianGiaoDuKien}</strong></span>
                        <span style={{ color: '#0284c7', fontWeight: 700 }}>Cước: {Number(ghnInfo.phiVanChuyen).toLocaleString('vi-VN')} đ</span>
                      </div>
                    </div>
                  )}
                </div>

                <div style={{ background: '#f8fafc', border: '1px solid var(--border)', borderRadius: '8px', padding: '12px', marginBottom: '14px' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '6px', marginBottom: '8px' }}>
                    <CreditCard size={16} color="#0284c7" />
                    <span style={{ fontSize: '0.825rem', fontWeight: 700, color: '#0f172a' }}>
                      Phương thức đặt cọc và thanh toán (VNPAY Sandbox)
                    </span>
                  </div>

                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '8px' }}>
                    <button
                      type="button"
                      onClick={() => setPaymentMethod('VNPAY')}
                      style={{
                        padding: '8px 10px',
                        borderRadius: '6px',
                        border: paymentMethod === 'VNPAY' ? '2px solid #059669' : '1px solid #cbd5e1',
                        background: paymentMethod === 'VNPAY' ? '#ecfdf5' : '#ffffff',
                        color: paymentMethod === 'VNPAY' ? '#047857' : '#334155',
                        fontSize: '0.78rem',
                        fontWeight: 600,
                        cursor: 'pointer',
                        textAlign: 'left',
                        display: 'flex',
                        alignItems: 'center',
                        gap: '6px'
                      }}
                    >
                      <QrCode size={18} color="#059669" />
                      <div>
                        <div style={{ fontWeight: 700 }}>VNPAY Sandbox</div>
                        <div style={{ fontSize: '0.68rem', color: '#059669' }}>QR / ATM / Visa Test</div>
                      </div>
                    </button>

                    <button
                      type="button"
                      onClick={() => setPaymentMethod('TAI_QUAY')}
                      style={{
                        padding: '8px 10px',
                        borderRadius: '6px',
                        border: paymentMethod === 'TAI_QUAY' ? '2px solid #64748b' : '1px solid #cbd5e1',
                        background: paymentMethod === 'TAI_QUAY' ? '#f1f5f9' : '#ffffff',
                        color: paymentMethod === 'TAI_QUAY' ? '#0f172a' : '#334155',
                        fontSize: '0.78rem',
                        fontWeight: 600,
                        cursor: 'pointer',
                        textAlign: 'left'
                      }}
                    >
                      <div style={{ fontWeight: 700 }}>Đặt cọc tại quầy</div>
                      <div style={{ fontSize: '0.68rem', color: '#64748b' }}>Thanh toán khi nhận đồ</div>
                    </button>
                  </div>
                </div>

                <div style={{ background: '#f1f5f9', padding: '14px', borderRadius: '8px', marginBottom: '18px' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '6px', fontSize: '0.85rem' }}>
                    <span>Thời gian thuê:</span>
                    <strong>{soNgayThue} ngày ({ngayNhan} đến {ngayTra})</strong>
                  </div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '6px', fontSize: '0.85rem' }}>
                    <span>Tiền thuê tạm tính:</span>
                    <span>{tongTienThue.toLocaleString('vi-VN')} đ</span>
                  </div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '6px', fontSize: '0.85rem' }}>
                    <span>Tiền cọc bảo đảm (Hoàn trả sau):</span>
                    <strong>{tongTienCoc.toLocaleString('vi-VN')} đ</strong>
                  </div>
                  {deliveryMethod === 'GHN_EXPRESS' && (
                    <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '10px', fontSize: '0.85rem', color: '#0284c7' }}>
                      <span>Phí giao hàng tận nơi (GHN Express):</span>
                      <strong>+{Number(ghnInfo.phiVanChuyen).toLocaleString('vi-VN')} đ</strong>
                    </div>
                  )}
                  <div style={{ display: 'flex', justifyContent: 'space-between', borderTop: '1px solid #cbd5e1', paddingTop: '10px', fontSize: '1rem', fontWeight: 700 }}>
                    <span>Tổng thanh toán ban đầu:</span>
                    <span style={{ color: 'var(--primary)', fontSize: '1.15rem' }}>
                      {tongThanhToan.toLocaleString('vi-VN')} đ
                    </span>
                  </div>
                </div>

                <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                  {isAdminOrStaff ? (
                    <div style={{ width: '100%', background: '#fef2f2', border: '1px solid #fecaca', color: '#b91c1c', padding: '12px', borderRadius: '8px', fontSize: '0.85rem', textAlign: 'center' }}>
                      <AlertCircle size={16} style={{ display: 'inline', marginRight: 6, verticalAlign: 'middle' }} />
                      Tài khoản Quản trị viên/Nhân viên không thể tự đặt thuê thiết bị.
                    </div>
                  ) : !currentUser ? (
                    <div style={{ width: '100%' }}>
                      <div style={{ 
                        background: '#eff6ff', 
                        border: '1px solid #bfdbfe', 
                        borderRadius: '8px', 
                        padding: '10px 14px', 
                        marginBottom: '10px', 
                        fontSize: '0.85rem', 
                        color: '#1e40af',
                        display: 'flex',
                        alignItems: 'center',
                        gap: '8px'
                      }}>
                        <AlertCircle size={18} color="#2563eb" style={{ flexShrink: 0 }} />
                        <span>Bạn chưa đăng nhập. Vui lòng tạo tài khoản hoặc đăng nhập để tiếp tục thuê thiết bị!</span>
                      </div>
                      <button
                        type="button"
                        className="btn-primary"
                        onClick={() => {
                          alert('Vui lòng tạo tài khoản hoặc đăng nhập để tiến hành đặt thuê thiết bị!');
                          setShowAuthModal(true);
                          setAuthMode('login');
                        }}
                        style={{ width: '100%', padding: '12px', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px' }}
                      >
                        <LogIn size={18} />
                        <span>Đăng nhập / Tạo tài khoản để thuê thiết bị</span>
                      </button>
                    </div>
                  ) : (
                    <button
                      className="btn-primary"
                      onClick={handleXacNhanThue}
                      disabled={isSubmitting}
                      style={{ padding: '12px' }}
                    >
                      <CheckCircle2 size={18} />
                      {isSubmitting ? 'Đang tạo đơn thuê và biên bản...' : 'Xác nhận đặt thuê và xem biên bản'}
                    </button>
                  )}
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {showAuthModal && (
        <div className="modal-overlay" onClick={() => setShowAuthModal(false)}>
          <div className="modal-content" style={{ maxWidth: '440px' }} onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h2 style={{ fontSize: '1.15rem', fontWeight: 700 }}>
                {authMode === 'login' ? 'Đăng nhập hệ thống' : authMode === 'register' ? 'Đăng ký tài khoản mới' : 'Khôi phục và đặt lại mật khẩu'}
              </h2>
              <button className="modal-close" onClick={() => setShowAuthModal(false)}>
                &times;
              </button>
            </div>

            {authMode !== 'forgot' && (
              <div className="auth-switch-tabs">
                <button
                  type="button"
                  className={`auth-tab-btn ${authMode === 'login' ? 'active' : ''}`}
                  onClick={() => { setAuthMode('login'); setAuthError(''); setForgotSuccess(''); }}
                >
                  Đăng nhập
                </button>
                <button
                  type="button"
                  className={`auth-tab-btn ${authMode === 'register' ? 'active' : ''}`}
                  onClick={() => { setAuthMode('register'); setAuthError(''); setForgotSuccess(''); }}
                >
                  Đăng ký mới
                </button>
              </div>
            )}

            {authError && (
              <div style={{ background: '#fef2f2', border: '1px solid #fecaca', color: '#b91c1c', padding: '10px 12px', borderRadius: '8px', fontSize: '0.85rem', marginBottom: '14px', display: 'flex', alignItems: 'center', gap: '8px' }}>
                <AlertCircle size={16} />
                <span>{authError}</span>
              </div>
            )}

            {forgotSuccess && (
              <div style={{ background: '#ecfdf5', border: '1px solid #a7f3d0', color: '#047857', padding: '10px 12px', borderRadius: '8px', fontSize: '0.85rem', marginBottom: '14px', display: 'flex', alignItems: 'center', gap: '8px' }}>
                <CheckCircle2 size={16} />
                <span>{forgotSuccess}</span>
              </div>
            )}

            {authMode === 'login' ? (
              <form onSubmit={handleLogin}>
                <div className="auth-form-group">
                  <label>Địa chỉ Email</label>
                  <input
                    type="email"
                    className="auth-input"
                    value={authEmail}
                    onChange={(e) => setAuthEmail(e.target.value)}
                    placeholder="VD: khachhang@camping.vn"
                    required
                  />
                </div>

                <div className="auth-form-group">
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '4px' }}>
                    <label style={{ margin: 0 }}>Mật khẩu</label>
                    <button
                      type="button"
                      onClick={() => {
                        setAuthMode('forgot');
                        setForgotEmail(authEmail);
                        setAuthError('');
                        setForgotSuccess('');
                      }}
                      style={{ background: 'none', border: 'none', color: '#047857', fontSize: '0.78rem', fontWeight: 600, cursor: 'pointer', padding: 0 }}
                    >
                      Quên mật khẩu?
                    </button>
                  </div>
                  <div style={{ position: 'relative' }}>
                    <input
                      type={showLoginPassword ? 'text' : 'password'}
                      className="auth-input"
                      value={authMatKhau}
                      onChange={(e) => setAuthMatKhau(e.target.value)}
                      placeholder="Nhập mật khẩu..."
                      style={{ paddingRight: '40px' }}
                      required
                    />
                    <button
                      type="button"
                      onClick={() => setShowLoginPassword((prev) => !prev)}
                      title={showLoginPassword ? 'Ẩn mật khẩu' : 'Hiện mật khẩu'}
                      style={{
                        position: 'absolute',
                        right: '10px',
                        top: '50%',
                        transform: 'translateY(-50%)',
                        background: 'none',
                        border: 'none',
                        cursor: 'pointer',
                        color: '#64748b',
                        display: 'flex',
                        alignItems: 'center',
                        padding: '4px'
                      }}
                    >
                      {showLoginPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                    </button>
                  </div>
                </div>

                <button
                  type="submit"
                  className="btn-primary"
                  disabled={authLoading}
                  style={{ width: '100%', padding: '12px', marginTop: '12px' }}
                >
                  <LogIn size={16} />
                  {authLoading ? 'Đang xác thực thông tin...' : 'Đăng nhập'}
                </button>
              </form>
            ) : authMode === 'register' ? (
              <form onSubmit={handleRegister}>
                <div className="auth-form-group">
                  <label>Họ và tên *</label>
                  <input
                    type="text"
                    className="auth-input"
                    value={authHoTen}
                    onChange={(e) => setAuthHoTen(e.target.value)}
                    placeholder="VD: Nguyễn Văn A"
                    required
                  />
                </div>

                <div className="auth-form-group">
                  <label>Số điện thoại * (10 số)</label>
                  <input
                    type="tel"
                    className="auth-input"
                    value={authSdt}
                    onChange={handleAuthSdtChange}
                    placeholder="VD: 0917123456"
                    style={{ borderColor: authSdtError ? '#ef4444' : undefined }}
                    required
                  />
                  {authSdtError && (
                    <span style={{ fontSize: '0.75rem', color: '#dc2626', fontWeight: 500, display: 'block', marginTop: '4px' }}>
                      {authSdtError}
                    </span>
                  )}
                </div>

                <div className="auth-form-group">
                  <label>Địa chỉ Email *</label>
                  <input
                    type="email"
                    className="auth-input"
                    value={authEmail}
                    onChange={(e) => setAuthEmail(e.target.value)}
                    placeholder="VD: khachhang@camping.vn"
                    required
                  />
                </div>

                <div className="auth-form-group">
                  <label>Mật khẩu tạo mới * (tối thiểu 6 ký tự)</label>
                  <div style={{ position: 'relative' }}>
                    <input
                      type={showRegisterPassword ? 'text' : 'password'}
                      className="auth-input"
                      value={authMatKhau}
                      onChange={(e) => setAuthMatKhau(e.target.value)}
                      placeholder="Tối thiểu 6 ký tự..."
                      style={{ paddingRight: '40px' }}
                      required
                    />
                    <button
                      type="button"
                      onClick={() => setShowRegisterPassword((prev) => !prev)}
                      title={showRegisterPassword ? 'Ẩn mật khẩu' : 'Hiện mật khẩu'}
                      style={{
                        position: 'absolute',
                        right: '10px',
                        top: '50%',
                        transform: 'translateY(-50%)',
                        background: 'none',
                        border: 'none',
                        cursor: 'pointer',
                        color: '#64748b',
                        display: 'flex',
                        alignItems: 'center',
                        padding: '4px'
                      }}
                    >
                      {showRegisterPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                    </button>
                  </div>
                </div>

                <button
                  type="submit"
                  className="btn-primary"
                  disabled={authLoading}
                  style={{ width: '100%', padding: '12px', marginTop: '8px' }}
                >
                  <UserCheck size={16} />
                  {authLoading ? 'Đang tạo tài khoản...' : 'Đăng ký tài khoản'}
                </button>
              </form>
            ) : (
              /* authMode === 'forgot' */
              <form onSubmit={handleQuenMatKhau}>
                <div style={{ marginBottom: '14px', fontSize: '0.85rem', color: 'var(--text-muted)' }}>
                  Nhập địa chỉ Email tài khoản đã đăng ký và thiết lập mật khẩu mới:
                </div>

                <div className="auth-form-group">
                  <label>Địa chỉ Email tài khoản *</label>
                  <input
                    type="email"
                    className="auth-input"
                    value={forgotEmail}
                    onChange={(e) => setForgotEmail(e.target.value)}
                    placeholder="VD: khachhang@camping.vn"
                    required
                  />
                </div>

                <div className="auth-form-group">
                  <label>Mật khẩu mới * (tối thiểu 6 ký tự)</label>
                  <div style={{ position: 'relative' }}>
                    <input
                      type={showForgotPassword ? 'text' : 'password'}
                      className="auth-input"
                      value={forgotMatKhauMoi}
                      onChange={(e) => setForgotMatKhauMoi(e.target.value)}
                      placeholder="Nhập mật khẩu mới..."
                      style={{ paddingRight: '40px' }}
                      required
                    />
                    <button
                      type="button"
                      onClick={() => setShowForgotPassword((prev) => !prev)}
                      title={showForgotPassword ? 'Ẩn mật khẩu' : 'Hiện mật khẩu'}
                      style={{
                        position: 'absolute',
                        right: '10px',
                        top: '50%',
                        transform: 'translateY(-50%)',
                        background: 'none',
                        border: 'none',
                        cursor: 'pointer',
                        color: '#64748b',
                        display: 'flex',
                        alignItems: 'center',
                        padding: '4px'
                      }}
                    >
                      {showForgotPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                    </button>
                  </div>
                </div>

                <button
                  type="submit"
                  className="btn-primary"
                  disabled={forgotLoading}
                  style={{ width: '100%', padding: '12px', marginTop: '12px', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px' }}
                >
                  <KeyRound size={16} />
                  {forgotLoading ? 'Đang cập nhật mật khẩu...' : 'Xác nhận đặt lại mật khẩu'}
                </button>

                <div style={{ textAlign: 'center', marginTop: '14px' }}>
                  <button
                    type="button"
                    onClick={() => { setAuthMode('login'); setAuthError(''); setForgotSuccess(''); }}
                    style={{ background: 'none', border: 'none', color: '#047857', fontSize: '0.85rem', fontWeight: 600, cursor: 'pointer' }}
                  >
                    Quay lại Đăng nhập
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      )}

      {orderSuccess && (
        <div className="modal-overlay" onClick={() => setOrderSuccess(null)}>
          <div className="modal-content" style={{ maxWidth: '800px' }} onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <CheckCircle2 size={24} color="#059669" />
                <h2 style={{ fontSize: '1.2rem', fontWeight: 700, color: '#0f172a' }}>
                  Đặt thuê thiết bị thành công!
                </h2>
              </div>
              <button className="modal-close" onClick={() => setOrderSuccess(null)}>
                &times;
              </button>
            </div>

            <div style={{ background: '#ecfdf5', border: '1px solid #a7f3d0', borderRadius: '8px', padding: '14px', marginBottom: '16px' }}>
              <p style={{ fontSize: '0.9rem', color: '#065f46', marginBottom: '8px' }}>
                Cảm ơn quý khách <strong>{orderSuccess.khachHang}</strong>! Đơn thuê thiết bị dã ngoại của bạn đã được tiếp nhận và biên bản bàn giao tạm tính đã được khởi tạo.
              </p>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: '8px', fontSize: '0.85rem' }}>
                <div><strong>Mã đơn thuê:</strong> <span style={{ color: '#059669', fontWeight: 700 }}>{orderSuccess.maDon}</span></div>
                <div><strong>Số điện thoại:</strong> {orderSuccess.soDienThoai}</div>
                <div><strong>Tiền cọc hoàn trả:</strong> {Number(orderSuccess.tongTienCoc).toLocaleString('vi-VN')} đ</div>
                <div><strong>Tổng thanh toán:</strong> {Number(orderSuccess.tongThanhToan).toLocaleString('vi-VN')} đ</div>
              </div>
            </div>

            <div style={{ marginBottom: '12px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '8px' }}>
              <h4 style={{ fontSize: '0.9rem', fontWeight: 700, color: '#0f172a' }}>
                BIÊN BẢN BÀN GIAO THIẾT BỊ VÀ ĐỐI SOÁT HOÀN CỌC (PDF)
              </h4>
              <a
                href={`${API_BASE}/bienban/xuat-pdf/${orderSuccess.maDon}?download=true`}
                download
                className="btn-primary"
                style={{ textDecoration: 'none', padding: '6px 14px', fontSize: '0.8rem' }}
              >
                <Download size={14} /> Tải biên bản PDF về máy
              </a>
            </div>

            <div style={{ border: '1px solid var(--border)', borderRadius: '8px', overflow: 'hidden', height: '450px' }}>
              <iframe
                title="KhachHangBienBanPreview"
                src={`${API_BASE}/bienban/xuat-pdf/${orderSuccess.maDon}`}
                style={{ width: '100%', height: '100%', border: 'none' }}
              />
            </div>

            <div style={{ marginTop: '16px', display: 'flex', justifyContent: 'flex-end', gap: '8px' }}>
              {currentUser?.vaiTro === 'Customer' ? (
                <button
                  className="btn-primary"
                  onClick={() => {
                    setOrderSuccess(null);
                    setActiveTab('history');
                  }}
                  style={{ display: 'inline-flex', alignItems: 'center', gap: '6px' }}
                >
                  <Clock size={16} /> Xem lịch sử đơn thuê
                </button>
              ) : (
                <button
                  className="btn-primary"
                  onClick={() => {
                    setOrderSuccess(null);
                    setShowAuthModal(true);
                  }}
                  style={{ display: 'inline-flex', alignItems: 'center', gap: '6px' }}
                >
                  <LogIn size={16} /> Đăng nhập để theo dõi đơn
                </button>
              )}
              <button className="btn-secondary" onClick={() => setOrderSuccess(null)}>
                Đóng và tiếp tục thuê đồ
              </button>
            </div>
          </div>
        </div>
      )}

      {vnpayModal.isOpen && (
        <div className="modal-overlay" onClick={() => setVnpayModal({ ...vnpayModal, isOpen: false })}>
          <div className="modal-content" style={{ maxWidth: '580px' }} onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <QrCode size={24} color="#0284c7" />
                <h2 style={{ fontSize: '1.2rem', fontWeight: 700, color: '#0f172a' }}>
                  Cổng thanh toán trực tuyến VNPAY Sandbox
                </h2>
              </div>
              <button className="modal-close" onClick={() => setVnpayModal({ ...vnpayModal, isOpen: false })}>
                &times;
              </button>
            </div>

            <div style={{ background: '#f0fdf4', border: '1px solid #bbf7d0', borderRadius: '8px', padding: '14px', marginBottom: '14px' }}>
              <p style={{ fontSize: '0.875rem', color: '#166534', margin: '0 0 8px 0' }}>
                Đơn thuê <strong>{vnpayModal.maDon}</strong> đã được khởi tạo thành công! Vui lòng hoàn tất thanh toán tiền cọc để hệ thống kích hoạt chuẩn bị thiết bị.
              </p>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <span style={{ fontSize: '0.85rem', color: '#374151' }}>Số tiền thanh toán cọc và tiền thuê:</span>
                <span style={{ fontSize: '1.25rem', fontWeight: 800, color: '#059669' }}>
                  {Number(vnpayModal.soTien).toLocaleString('vi-VN')} đ
                </span>
              </div>
            </div>

            <div style={{ background: '#f8fafc', border: '1px dashed #cbd5e1', borderRadius: '8px', padding: '12px', marginBottom: '16px', fontSize: '0.8rem' }}>
              <div style={{ fontWeight: 700, color: '#334155', marginBottom: '6px', display: 'flex', alignItems: 'center', gap: '6px' }}>
                <CreditCard size={15} color="#0284c7" />
                <span>Thông tin thẻ ATM thử nghiệm VNPAY Sandbox:</span>
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '6px', color: '#475569' }}>
                <div>Ngân hàng: <strong>NCB (Mặc định)</strong></div>
                <div>Số thẻ: <strong>9704198526191432198</strong></div>
                <div>Tên chủ thẻ: <strong>NGUYEN VAN A</strong></div>
                <div>Ngày phát hành: <strong>07/15</strong></div>
                <div style={{ gridColumn: '1 / -1' }}>Mã xác thực OTP: <strong>123456</strong></div>
              </div>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
              <a
                href={vnpayModal.paymentUrl}
                target="_blank"
                rel="noreferrer"
                className="btn-primary"
                style={{
                  textDecoration: 'none',
                  padding: '12px',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: '8px',
                  fontSize: '0.95rem',
                  fontWeight: 700,
                  backgroundColor: '#0284c7',
                  borderColor: '#0284c7'
                }}
              >
                <QrCode size={20} />
                <span>Mở Cổng VNPAY Sandbox (Quét mã QR / Thẻ ATM NCB)</span>
                <ExternalLink size={16} />
              </a>

              <button
                type="button"
                className="btn-secondary"
                onClick={() => {
                  setVnpayModal({ ...vnpayModal, isOpen: false });
                  setActiveTab('history');
                }}
                style={{ padding: '8px', fontSize: '0.8rem' }}
              >
                Đóng và xem lịch sử đơn thuê
              </button>
            </div>
          </div>
        </div>
      )}

      {vnpayResultModal && (
        <div className="modal-overlay" onClick={() => setVnpayResultModal(null)}>
          <div className="modal-content" style={{ maxWidth: '520px' }} onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                {vnpayResultModal.thanhCong ? (
                  <CheckCircle2 size={24} color="#059669" />
                ) : (
                  <AlertCircle size={24} color="#dc2626" />
                )}
                <h2 style={{ fontSize: '1.2rem', fontWeight: 700, color: '#0f172a' }}>
                  {vnpayResultModal.thanhCong ? 'Thanh toán cọc VNPAY thành công!' : 'Kết quả thanh toán VNPAY'}
                </h2>
              </div>
              <button className="modal-close" onClick={() => setVnpayResultModal(null)}>
                &times;
              </button>
            </div>

            <div style={{
              background: vnpayResultModal.thanhCong ? '#ecfdf5' : '#fef2f2',
              border: `1px solid ${vnpayResultModal.thanhCong ? '#a7f3d0' : '#fecaca'}`,
              borderRadius: '8px',
              padding: '14px',
              marginBottom: '16px',
              fontSize: '0.875rem'
            }}>
              <p style={{ margin: '0 0 10px 0', color: vnpayResultModal.thanhCong ? '#065f46' : '#991b1b', fontWeight: 600 }}>
                {vnpayResultModal.thongBao}
              </p>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '4px', fontSize: '0.825rem', color: '#334155' }}>
                <div>Mã đơn thuê: <strong>{vnpayResultModal.maDon}</strong></div>
                {vnpayResultModal.maGiaoDichVnpay && (
                  <div>Mã giao dịch VNPAY: <strong>{vnpayResultModal.maGiaoDichVnpay}</strong></div>
                )}
                {vnpayResultModal.soTien > 0 && (
                  <div>Số tiền đã thanh toán: <strong>{Number(vnpayResultModal.soTien).toLocaleString('vi-VN')} đ</strong></div>
                )}
              </div>
            </div>

            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '8px' }}>
              {vnpayResultModal.thanhCong && (
                <a
                  href={`${API_BASE}/bienban/xuat-pdf/${vnpayResultModal.maDon}?download=true`}
                  download
                  className="btn-primary"
                  style={{ textDecoration: 'none', padding: '8px 14px', fontSize: '0.85rem', display: 'inline-flex', alignItems: 'center', gap: '6px' }}
                >
                  <Download size={15} /> Tải biên bản PDF
                </a>
              )}
              <button
                type="button"
                className="btn-secondary"
                onClick={() => {
                  setVnpayResultModal(null);
                  setActiveTab('history');
                }}
                style={{ padding: '8px 14px', fontSize: '0.85rem' }}
              >
                Về Lịch sử đơn thuê
              </button>
            </div>
          </div>
        </div>
      )}

      {viewingProduct && (
        <div className="modal-overlay" onClick={() => setViewingProduct(null)}>
          <div 
            className="modal-content" 
            style={{ maxWidth: '780px', width: '94%', maxHeight: '90vh', overflowY: 'auto' }} 
            onClick={(e) => e.stopPropagation()}
          >
            <div className="modal-header" style={{ paddingBottom: '12px', borderBottom: '1px solid #e2e8f0' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <Eye size={20} color="#059669" />
                <h2 style={{ fontSize: '1.2rem', fontWeight: 700, color: '#0f172a' }}>
                  Chi tiết thiết bị
                </h2>
              </div>
              <button 
                type="button" 
                className="modal-close" 
                onClick={() => setViewingProduct(null)}
                style={{ background: 'none', border: 'none', cursor: 'pointer', padding: '4px', color: '#64748b' }}
              >
                <X size={20} />
              </button>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: 'minmax(260px, 320px) 1fr', gap: '22px', alignItems: 'start', padding: '16px 0' }}>
              <div style={{ background: '#ffffff', border: '1px solid #e2e8f0', borderRadius: '12px', padding: '16px', textAlign: 'center' }}>
                <div style={{ height: '240px', display: 'flex', alignItems: 'center', justifyContent: 'center', background: '#f8fafc', borderRadius: '8px', overflow: 'hidden' }}>
                  <img 
                    src={getProductImage(viewingProduct.maDanhMuc)} 
                    alt={viewingProduct.tenThietBi} 
                    style={{ maxWidth: '100%', maxHeight: '100%', objectFit: 'contain' }}
                  />
                </div>
                <div style={{ display: 'flex', justifyContent: 'center', gap: '8px', marginTop: '12px', flexWrap: 'wrap' }}>
                  <span style={{ background: '#f1f5f9', color: '#334155', fontSize: '0.75rem', fontWeight: 700, padding: '4px 8px', borderRadius: '6px' }}>
                    Mã: {viewingProduct.maThietBi}
                  </span>
                  <span style={{ background: '#ecfdf5', color: '#047857', fontSize: '0.75rem', fontWeight: 700, padding: '4px 8px', borderRadius: '6px' }}>
                    {viewingProduct.tinhTrang || 'Mới 100%'}
                  </span>
                  <span style={{ background: '#eff6ff', color: '#1d4ed8', fontSize: '0.75rem', fontWeight: 700, padding: '4px 8px', borderRadius: '6px' }}>
                    Sẵn kho: {viewingProduct.soLuongKho} cái
                  </span>
                </div>
              </div>

              <div>
                <h3 style={{ fontSize: '1.25rem', fontWeight: 800, color: '#0f172a', margin: '0 0 10px 0' }}>
                  {viewingProduct.tenThietBi}
                </h3>

                <div style={{ background: '#f8fafc', border: '1px solid #e2e8f0', borderRadius: '8px', padding: '12px 14px', marginBottom: '14px' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '6px' }}>
                    <span style={{ fontSize: '0.85rem', color: '#64748b' }}>Giá thuê ngày:</span>
                    <strong style={{ fontSize: '1.1rem', color: '#0f172a' }}>
                      {Number(viewingProduct.donGiaThueNgay).toLocaleString('vi-VN')} đ/ngày
                    </strong>
                  </div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <span style={{ fontSize: '0.85rem', color: '#64748b' }}>Tiền cọc bảo đảm:</span>
                    <strong style={{ fontSize: '1.1rem', color: '#059669' }}>
                      {Number(viewingProduct.tienCoc).toLocaleString('vi-VN')} đ
                    </strong>
                  </div>
                  <div style={{ fontSize: '0.75rem', color: '#059669', marginTop: '6px' }}>
                    * Tiền cọc được đối soát và hoàn trả 100% ngay khi quý khách bàn giao lại thiết bị.
                  </div>
                </div>

                <div style={{ marginBottom: '12px' }}>
                  <h4 style={{ fontSize: '0.88rem', fontWeight: 700, color: '#1e293b', margin: '0 0 4px 0' }}>
                    Mô tả kỹ thuật:
                  </h4>
                  <p style={{ fontSize: '0.85rem', color: '#475569', lineHeight: 1.5, margin: 0 }}>
                    {viewingProduct.moTaKyThuat}
                  </p>
                </div>

                <div style={{ marginBottom: '14px' }}>
                  <h4 style={{ fontSize: '0.88rem', fontWeight: 700, color: '#1e293b', margin: '0 0 6px 0' }}>
                    Đặc tính và phụ kiện đi kèm:
                  </h4>
                  <ul style={{ margin: 0, paddingLeft: '18px', fontSize: '0.825rem', color: '#475569', lineHeight: 1.6 }}>
                    {viewingProduct.maDanhMuc === 'LEU' && (
                      <>
                        <li>Sức chứa: Phù hợp 3 - 4 người nằm thoải mái.</li>
                        <li>Chống thấm nước PU3000mm, 2 lớp thoáng khí chống côn trùng.</li>
                        <li>Phụ kiện: Khung lều hợp kim nhôm, 8 cọc neo đất, 4 dây giằng gió, túi vải bọc.</li>
                      </>
                    )}
                    {viewingProduct.maDanhMuc === 'TUI_NGU' && (
                      <>
                        <li>Khả năng giữ ấm: Thích hợp nhiệt độ ban đêm từ 5 - 15 độ C.</li>
                        <li>Chất liệu: Vải dù polyester 190T chống ẩm sương đêm, lót bông nén 150g/m2.</li>
                        <li>Phụ kiện: Túi nén du lịch dây rút, có thể mở bung làm chăn đắp 2 người.</li>
                      </>
                    )}
                    {viewingProduct.maDanhMuc === 'BEP' && (
                      <>
                        <li>Công suất: 3500W ngọn lửa xanh đều, tiết kiệm nhiên liệu.</li>
                        <li>Đánh lửa: Đánh lửa điện tử magneto một chạm, dây dẫn bọc inox có van chỉnh.</li>
                        <li>Phụ kiện: Hộp nhựa bảo vệ chống va đập, kèm đầu chuyển bình ga du lịch.</li>
                      </>
                    )}
                    {viewingProduct.maDanhMuc === 'DEN' && (
                      <>
                        <li>Pin sạc: Dung lượng 5200mAh, thời gian chiếu sáng từ 12 - 24 giờ.</li>
                        <li>Ánh sáng: Ánh sáng vàng ấm dịu mắt, có núm xoay điều chỉnh độ sáng vô cấp.</li>
                        <li>Phụ kiện: Cáp sạc USB Type-C, quai treo inox tiện treo cành cây hoặc nóc lều.</li>
                      </>
                    )}
                    {viewingProduct.maDanhMuc === 'BAN_GHE' && (
                      <>
                        <li>Quy cách: Gồm 1 bàn nhôm cuốn (95 x 55 x 50 cm) và 6 ghế xếp dã ngoại.</li>
                        <li>Tải trọng: Bàn chịu lực 50kg, mỗi ghế chịu tải 120kg khung thép sơn tĩnh điện.</li>
                        <li>Phụ kiện: Túi xách đựng trọn bộ, dễ dàng cất sau cốp xe hơi hoặc xe máy.</li>
                      </>
                    )}
                  </ul>
                </div>

                <div style={{ background: '#ecfdf5', border: '1px solid #a7f3d0', borderRadius: '8px', padding: '10px 12px', marginBottom: '16px', fontSize: '0.78rem', color: '#065f46' }}>
                  <strong>Quy định nhận và trả đồ:</strong> Quý khách kiểm tra thiết bị khi nhận tại quầy hoặc qua GHN Express. Sau chuyến đi, nhân viên kiểm kê sẽ nghiệm thu và hoàn trả 100% tiền cọc.
                </div>

                <div style={{ display: 'flex', gap: '10px', justifyContent: 'flex-end', paddingTop: '8px', borderTop: '1px solid #f1f5f9' }}>
                  <button 
                    type="button" 
                    className="btn-secondary" 
                    onClick={() => setViewingProduct(null)}
                    style={{ padding: '8px 16px', fontSize: '0.85rem' }}
                  >
                    Đóng
                  </button>
                  {!isAdminOrStaff && (
                    <button 
                      type="button" 
                      className="btn-primary" 
                      onClick={() => {
                        addToCart(viewingProduct);
                        setViewingProduct(null);
                      }}
                      style={{ padding: '8px 16px', fontSize: '0.85rem', display: 'inline-flex', alignItems: 'center', gap: '6px' }}
                    >
                      <ShoppingCart size={15} /> Thêm vào giỏ hàng
                    </button>
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {!isAdminOrStaff && (
        <AiCampingChatbot iotData={iotData} thietBiList={thietBiList} />
      )}
    </div>
  );
}
