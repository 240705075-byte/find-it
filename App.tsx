import { Ionicons } from '@expo/vector-icons';
import * as ImagePicker from 'expo-image-picker';
import React, { useEffect, useRef, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  Animated,
  FlatList,
  Image,
  Linking,
  PanResponder,
  Platform,
  SafeAreaView,
  ScrollView,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { supabase } from './lib/supabase';
import api from './services/api';
import styles from './styles/appStyles';
import { ItemStatus, LostFoundItem, NewLostFoundItem, UserProfile } from './types/item';
import { getApiErrorMessage } from './utils/errorHelper';

interface ApiProductResponse {
  id: number;
  title: string;
  price: number;
  description: string;
  category: string;
  image: string;
}

interface FlashMessage {
  text: string;
  type: 'success' | 'error';
}

interface ChatBubble {
  id: string;
  senderName: string;
  text: string;
  time: string;
}

interface ChatThread {
  id: string;
  itemId: number;
  itemTitle: string;
  partnerName: string;
  partnerPhone: string;
  messages: ChatBubble[];
}

type AuthScreen = 'splash' | 'main' | 'login' | 'register' | 'forgot' | 'app';
type AppTab = 'beranda' | 'cari' | 'laporan' | 'profil';
type SubScreen = null | 'detail' | 'hubungi' | 'satpam' | 'chat_room';

const TAB_KEYS: AppTab[] = ['beranda', 'cari', 'laporan', 'profil'];

const DEFAULT_IMAGE = 'https://fakestoreapi.com/img/81fPKd-2AYL._AC_SL1500_.jpg';
const LOKASI_KAMPUS = [
  'Gedung FST',
  'Perpustakaan Pusat',
  'Kantin Utama',
  'Masjid Kampus',
  'Pos Satpam Gerbang',
];

// ================= EFEK LIQUID GLASS (BLUE SAPPHIRE & FROSTED ICE) =================
const liquidGlassPanel: any = Platform.select({
  web: {
    background:
      'linear-gradient(145deg, rgba(255, 255, 255, 0.78) 0%, rgba(235, 244, 255, 0.62) 100%)',
    backgroundColor: 'rgba(245, 250, 255, 0.74)',
    backdropFilter: 'blur(24px) saturate(195%)',
    WebkitBackdropFilter: 'blur(24px) saturate(195%)',
    borderWidth: 1,
    borderTopColor: 'rgba(255, 255, 255, 0.95)',
    borderLeftColor: 'rgba(255, 255, 255, 0.75)',
    borderRightColor: 'rgba(147, 197, 253, 0.35)',
    borderBottomColor: 'rgba(147, 197, 253, 0.30)',
    boxShadow:
      '0 10px 28px rgba(15, 23, 42, 0.08), inset 0 1.5px 2px rgba(255, 255, 255, 0.9)',
  },
  default: {
    backgroundColor: 'rgba(248, 251, 255, 0.92)',
    borderWidth: 1,
    borderTopColor: 'rgba(255, 255, 255, 0.95)',
    borderBottomColor: 'rgba(191, 219, 254, 0.5)',
    elevation: 4,
  },
});

const liquidGlassBlueBtn: any = Platform.select({
  web: {
    background:
      'linear-gradient(155deg, rgba(37, 99, 235, 0.88) 0%, rgba(29, 78, 216, 0.78) 100%)',
    backgroundColor: 'rgba(37, 99, 235, 0.86)',
    backdropFilter: 'blur(18px) saturate(210%)',
    WebkitBackdropFilter: 'blur(18px) saturate(210%)',
    borderWidth: 1,
    borderTopColor: 'rgba(255, 255, 255, 0.72)',
    borderLeftColor: 'rgba(219, 234, 254, 0.55)',
    borderRightColor: 'rgba(96, 165, 250, 0.35)',
    borderBottomColor: 'rgba(30, 64, 175, 0.35)',
    boxShadow:
      '0 8px 20px rgba(37, 99, 235, 0.32), inset 0 1.5px 2px rgba(255, 255, 255, 0.55)',
  },
  default: {
    backgroundColor: 'rgba(37, 99, 235, 0.92)',
    borderWidth: 1,
    borderTopColor: 'rgba(255, 255, 255, 0.65)',
    borderBottomColor: 'rgba(30, 64, 175, 0.4)',
    elevation: 3,
  },
});

const liquidGlassGreenBtn: any = Platform.select({
  web: {
    background:
      'linear-gradient(155deg, rgba(5, 150, 105, 0.88) 0%, rgba(4, 120, 87, 0.78) 100%)',
    backgroundColor: 'rgba(5, 150, 105, 0.86)',
    backdropFilter: 'blur(18px) saturate(210%)',
    WebkitBackdropFilter: 'blur(18px) saturate(210%)',
    borderWidth: 1,
    borderTopColor: 'rgba(255, 255, 255, 0.72)',
    borderLeftColor: 'rgba(209, 250, 229, 0.55)',
    borderBottomColor: 'rgba(6, 95, 70, 0.35)',
    boxShadow:
      '0 8px 20px rgba(5, 150, 105, 0.28), inset 0 1.5px 2px rgba(255, 255, 255, 0.5)',
  },
  default: {
    backgroundColor: 'rgba(5, 150, 105, 0.92)',
    borderWidth: 1,
    borderTopColor: 'rgba(255, 255, 255, 0.6)',
    elevation: 3,
  },
});

const liquidGlassOutlineBtn: any = Platform.select({
  web: {
    background:
      'linear-gradient(155deg, rgba(255, 255, 255, 0.82) 0%, rgba(239, 246, 255, 0.65) 100%)',
    backgroundColor: 'rgba(255, 255, 255, 0.76)',
    backdropFilter: 'blur(16px) saturate(190%)',
    WebkitBackdropFilter: 'blur(16px) saturate(190%)',
    borderWidth: 1,
    borderTopColor: 'rgba(255, 255, 255, 0.95)',
    borderLeftColor: 'rgba(219, 234, 254, 0.7)',
    borderRightColor: 'rgba(147, 197, 253, 0.45)',
    borderBottomColor: 'rgba(147, 197, 253, 0.45)',
    boxShadow:
      '0 4px 14px rgba(15, 23, 42, 0.06), inset 0 1px 1.5px rgba(255, 255, 255, 0.95)',
  },
  default: {
    backgroundColor: 'rgba(255, 255, 255, 0.9)',
    borderWidth: 1,
    borderColor: '#BFDBFE',
    elevation: 2,
  },
});

const liquidGlassDangerBtn: any = Platform.select({
  web: {
    background:
      'linear-gradient(155deg, rgba(254, 226, 226, 0.85) 0%, rgba(254, 202, 202, 0.72) 100%)',
    backgroundColor: 'rgba(254, 226, 226, 0.82)',
    backdropFilter: 'blur(16px) saturate(190%)',
    WebkitBackdropFilter: 'blur(16px) saturate(190%)',
    borderWidth: 1,
    borderTopColor: 'rgba(255, 255, 255, 0.85)',
    borderBottomColor: 'rgba(248, 113, 113, 0.4)',
    boxShadow:
      '0 4px 12px rgba(220, 38, 38, 0.14), inset 0 1px 1.5px rgba(255, 255, 255, 0.8)',
  },
  default: {
    backgroundColor: '#FEE2E2',
    borderWidth: 1,
    borderColor: '#FCA5A5',
  },
});

const liquidIndicatorStyle: any = Platform.select({
  web: {
    background:
      'linear-gradient(145deg, rgba(59, 130, 246, 0.88) 0%, rgba(29, 78, 216, 0.76) 100%)',
    backdropFilter: 'blur(20px) saturate(240%)',
    WebkitBackdropFilter: 'blur(20px) saturate(240%)',
    borderWidth: 1,
    borderTopColor: 'rgba(255, 255, 255, 0.92)',
    borderLeftColor: 'rgba(219, 234, 254, 0.7)',
    borderRightColor: 'rgba(147, 197, 253, 0.45)',
    borderBottomColor: 'rgba(30, 64, 175, 0.35)',
    boxShadow:
      '0 8px 20px rgba(37, 99, 235, 0.36), inset 0 1.5px 3px rgba(255, 255, 255, 0.75)',
  },
  default: {
    backgroundColor: 'rgba(37, 99, 235, 0.92)',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.75)',
    elevation: 4,
  },
});

// Komponen Tombol Membal (Spring Scale) dengan Sentuhan Liquid Glass
function LiquidButton({
  children,
  onPress,
  disabled,
  style,
}: {
  children: React.ReactNode;
  onPress?: () => void;
  disabled?: boolean;
  style?: any;
}) {
  const scaleAnim = useRef(new Animated.Value(1)).current;

  const handlePressIn = () => {
    Animated.spring(scaleAnim, {
      toValue: 0.93,
      friction: 6,
      tension: 180,
      useNativeDriver: false,
    }).start();
  };

  const handlePressOut = () => {
    Animated.spring(scaleAnim, {
      toValue: 1,
      friction: 4,
      tension: 130,
      useNativeDriver: false,
    }).start();
  };

  return (
    <TouchableOpacity
      activeOpacity={0.9}
      disabled={disabled}
      onPressIn={handlePressIn}
      onPressOut={handlePressOut}
      onPress={onPress}
    >
      <Animated.View style={[style, { transform: [{ scale: scaleAnim }] }]}>
        {children}
      </Animated.View>
    </TouchableOpacity>
  );
}

export default function App() {
  // 1. State Navigasi & Autentikasi Supabase (Login, Daftar, Lupa Sandi)
  const [authScreen, setAuthScreen] = useState<AuthScreen>('splash');
  const [activeTab, setActiveTab] = useState<AppTab>('beranda');
  const [subScreen, setSubScreen] = useState<SubScreen>(null);
  const [selectedItem, setSelectedItem] = useState<LostFoundItem | null>(null);
  const [authLoading, setAuthLoading] = useState<boolean>(false);

  // ================= BOTTOM BAR LIQUID GLASS MENGIKUTI JARI =================
  const [barWidth, setBarWidth] = useState<number>(340);
  const barWidthRef = useRef<number>(340);
  const tabAnimX = useRef(new Animated.Value(0)).current;
  const tabScale = useRef(new Animated.Value(1)).current;
  const currentTabIdxRef = useRef<number>(0);

  const itemWidth = Math.max(62, (barWidth - 16) / 4);

  useEffect(() => {
    barWidthRef.current = barWidth;
    const w = Math.max(62, (barWidth - 16) / 4);
    tabAnimX.setValue(currentTabIdxRef.current * w);
  }, [barWidth]);

  const switchTabSmooth = (nextTab: AppTab) => {
    const idx = TAB_KEYS.indexOf(nextTab);
    currentTabIdxRef.current = idx;
    setActiveTab(nextTab);

    const w = Math.max(62, (barWidthRef.current - 16) / 4);
    Animated.parallel([
      Animated.spring(tabScale, {
        toValue: 1,
        friction: 5,
        tension: 120,
        useNativeDriver: false,
      }),
      Animated.spring(tabAnimX, {
        toValue: idx * w,
        friction: 6,
        tension: 100,
        useNativeDriver: false,
      }),
    ]).start();
  };

  const bottomBarPanResponder = useRef(
    PanResponder.create({
      onStartShouldSetPanResponder: () => false,
      onMoveShouldSetPanResponder: (_, gesture) => Math.abs(gesture.dx) > 4,
      onPanResponderGrant: () => {
        Animated.spring(tabScale, {
          toValue: 1.1,
          friction: 6,
          tension: 150,
          useNativeDriver: false,
        }).start();
      },
      onPanResponderMove: (_, gesture) => {
        const w = Math.max(62, (barWidthRef.current - 16) / 4);
        const maxOffset = w * 3;
        const baseOffset = currentTabIdxRef.current * w;
        const nextX = Math.max(0, Math.min(maxOffset, baseOffset + gesture.dx));
        tabAnimX.setValue(nextX);

        const hoveredIdx = Math.round(nextX / w);
        const hoveredTab = TAB_KEYS[hoveredIdx];
        if (hoveredTab) {
          setActiveTab(hoveredTab);
        }
      },
      onPanResponderRelease: (_, gesture) => {
        const w = Math.max(62, (barWidthRef.current - 16) / 4);
        const maxOffset = w * 3;
        const baseOffset = currentTabIdxRef.current * w;
        const finalX = Math.max(0, Math.min(maxOffset, baseOffset + gesture.dx));
        const targetIdx = Math.round(finalX / w);
        const targetTab = TAB_KEYS[targetIdx] || 'beranda';
        switchTabSmooth(targetTab);
      },
    })
  ).current;

  const [user, setUser] = useState<UserProfile>({
    name: 'Muhammad Naufal',
    nim: '240705075',
    email: '240705075@student.ar-raniry.ac.id',
    phone: '0812-3456-7890',
  });

  const [authName, setAuthName] = useState('');
  const [authNim, setAuthNim] = useState('');
  const [authEmail, setAuthEmail] = useState('');
  const [authPhone, setAuthPhone] = useState('');
  const [authPassword, setAuthPassword] = useState('');
  const [authNewPassword, setAuthNewPassword] = useState('');
  const [authError, setAuthError] = useState<string | null>(null);

  const [isEditingProfile, setIsEditingProfile] = useState<boolean>(false);
  const [editProfileName, setEditProfileName] = useState<string>(user.name);
  const [editProfilePhone, setEditProfilePhone] = useState<string>(user.phone);

  // 2. State Data REST API (GET, POST, PUT, DELETE)
  const [items, setItems] = useState<LostFoundItem[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [submitting, setSubmitting] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);

  // 3. State Flash Notification
  const [flash, setFlash] = useState<FlashMessage | null>(null);
  const flashTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  // 4. State Beranda & Pencarian
  const [homeCategory, setHomeCategory] = useState<string>('Semua');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [statusFilter, setStatusFilter] = useState<'Semua' | ItemStatus>('Semua');

  // 5. State Form Laporan Saya
  const [title, setTitle] = useState<string>('');
  const [category, setCategory] = useState<string>('Barang Pribadi');
  const [location, setLocation] = useState<string>('Gedung FST');
  const [reporterPhone, setReporterPhone] = useState<string>(user.phone);
  const [status, setStatus] = useState<ItemStatus>('Hilang');
  const [description, setDescription] = useState<string>('');
  const [imageUri, setImageUri] = useState<string>('');
  const [editingId, setEditingId] = useState<number | null>(null);

  // 6. State Hubungi Pelapor, Ruang Chat 2 Arah & Pos Satpam
  const [contactMessage, setContactMessage] = useState<string>('');
  const [activeThreadId, setActiveThreadId] = useState<string | null>(null);
  const [replyText, setReplyText] = useState<string>('');

  const [chatThreads, setChatThreads] = useState<ChatThread[]>([
    {
      id: 'thread-init-1',
      itemId: 1,
      itemTitle: 'Fjallraven - Foldsack No. 1 Backpack',
      partnerName: 'Rizky Pratama',
      partnerPhone: '0812-6500-9988',
      messages: [
        {
          id: 'm-1',
          senderName: 'Rizky Pratama',
          text: 'Halo bang, tas ransel biru ini tadi saya lihat tertinggal di ruang baca FST.',
          time: '14:20 WIB',
        },
      ],
    },
  ]);

  const [officerName, setOfficerName] = useState<string>('Pak Hendra (Pos Gerbang Utama)');
  const [handoverNote, setHandoverNote] = useState<string>('');

  const getCurrentTime = (): string => {
    const now = new Date();
    const hh = String(now.getHours()).padStart(2, '0');
    const mm = String(now.getMinutes()).padStart(2, '0');
    return `${hh}:${mm} WIB`;
  };

  const showFlash = (text: string, type: 'success' | 'error' = 'success'): void => {
    if (flashTimer.current) clearTimeout(flashTimer.current);
    setFlash({ text, type });
    flashTimer.current = setTimeout(() => {
      setFlash(null);
    }, 3500);
  };

  const resetForm = (): void => {
    setTitle('');
    setCategory('Barang Pribadi');
    setLocation('Gedung FST');
    setReporterPhone(user.phone);
    setStatus('Hilang');
    setDescription('');
    setImageUri('');
    setEditingId(null);
  };

  const resetAuthInputs = (): void => {
    setAuthName('');
    setAuthNim('');
    setAuthEmail('');
    setAuthPhone('');
    setAuthPassword('');
    setAuthNewPassword('');
    setAuthError(null);
  };

  useEffect(() => {
    const timer = setTimeout(() => {
      setAuthScreen('main');
    }, 1500);
    return () => clearTimeout(timer);
  }, []);

  // ================= LOGIN EMAIL / NIM DARI SUPABASE =================
  const handleLogin = async (): Promise<void> => {
    const identifier = authEmail.trim().toLowerCase();
    const pass = authPassword.trim();

    if (!identifier || !pass) {
      setAuthError('Email/NIM dan kata sandi wajib diisi.');
      return;
    }

    setAuthLoading(true);
    setAuthError(null);

    try {
      const { data: matchedAccount, error: dbError } = await supabase
        .from('users')
        .select('*')
        .or(`email.eq."${identifier}",nim.eq."${identifier}"`)
        .eq('password', pass)
        .maybeSingle();

      if (dbError) {
        setAuthError('Gagal terhubung ke server: ' + dbError.message);
        return;
      }

      if (!matchedAccount) {
        setAuthError('Akun tidak ditemukan atau kata sandi salah. Silakan daftar terlebih dahulu.');
        return;
      }

      setUser({
        name: matchedAccount.name,
        nim: matchedAccount.nim,
        email: matchedAccount.email,
        phone: matchedAccount.phone,
      });
      setReporterPhone(matchedAccount.phone);
      setEditProfileName(matchedAccount.name);
      setEditProfilePhone(matchedAccount.phone);
      resetAuthInputs();
      switchTabSmooth('beranda');
      setAuthScreen('app');
      showFlash(`Selamat datang kembali, ${matchedAccount.name}!`);
    } catch {
      setAuthError('Terjadi kesalahan jaringan saat masuk.');
    } finally {
      setAuthLoading(false);
    }
  };

  // ================= DAFTAR AKUN BARU KE SUPABASE =================
  const handleRegister = async (): Promise<void> => {
    const cleanName = authName.trim();
    const cleanNim = authNim.trim();
    const cleanEmail = authEmail.trim().toLowerCase();
    const cleanPhone = authPhone.trim();
    const cleanPass = authPassword.trim();

    if (!cleanName || !cleanNim || !cleanEmail || !cleanPhone || !cleanPass) {
      setAuthError('Semua kolom wajib diisi untuk mendaftarkan akun.');
      return;
    }

    if (cleanPass.length < 6) {
      setAuthError('Kata sandi minimal harus 6 karakter.');
      return;
    }

    setAuthLoading(true);
    setAuthError(null);

    try {
      const { data: existing, error: checkError } = await supabase
        .from('users')
        .select('id')
        .or(`email.eq."${cleanEmail}",nim.eq."${cleanNim}"`)
        .maybeSingle();

      if (checkError) {
        setAuthError('Gagal memeriksa akun: ' + checkError.message);
        return;
      }

      if (existing) {
        setAuthError('Email atau NIM sudah terdaftar. Silakan langsung masuk.');
        return;
      }

      const { error: insertError } = await supabase.from('users').insert([
        {
          name: cleanName,
          nim: cleanNim,
          email: cleanEmail,
          phone: cleanPhone,
          password: cleanPass,
        },
      ]);

      if (insertError) {
        setAuthError('Gagal mendaftarkan akun: ' + insertError.message);
        return;
      }

      resetAuthInputs();
      setAuthEmail(cleanEmail);
      setAuthScreen('login');
      showFlash('Pendaftaran tersimpan di cloud! Silakan masuk dengan akun baru.');
    } catch {
      setAuthError('Terjadi kesalahan jaringan saat mendaftar.');
    } finally {
      setAuthLoading(false);
    }
  };

  // ================= LUPA SANDI =================
  const handleResetPassword = async (): Promise<void> => {
    const cleanEmail = authEmail.trim().toLowerCase();
    const cleanNim = authNim.trim();
    const newPass = authNewPassword.trim();

    if (!cleanEmail || !cleanNim || !newPass) {
      setAuthError('Email, NIM, dan kata sandi baru wajib diisi.');
      return;
    }

    if (newPass.length < 6) {
      setAuthError('Kata sandi baru minimal 6 karakter.');
      return;
    }

    setAuthLoading(true);
    setAuthError(null);

    try {
      const { data: matchedUser, error: findError } = await supabase
        .from('users')
        .select('id, email')
        .eq('email', cleanEmail)
        .eq('nim', cleanNim)
        .maybeSingle();

      if (findError) {
        setAuthError('Gagal memverifikasi data: ' + findError.message);
        return;
      }

      if (!matchedUser) {
        setAuthError('Kombinasi Email dan NIM tidak cocok dengan akun terdaftar.');
        return;
      }

      const { error: updateError } = await supabase
        .from('users')
        .update({ password: newPass })
        .eq('id', matchedUser.id);

      if (updateError) {
        setAuthError('Gagal memperbarui kata sandi: ' + updateError.message);
        return;
      }

      resetAuthInputs();
      setAuthEmail(cleanEmail);
      setAuthScreen('login');
      showFlash('Kata sandi berhasil diperbarui! Silakan masuk dengan sandi baru.');
    } catch {
      setAuthError('Terjadi kesalahan jaringan saat memperbarui sandi.');
    } finally {
      setAuthLoading(false);
    }
  };

  const upsertChatMessage = (
    item: LostFoundItem,
    sender: string,
    text: string
  ): string => {
    const existing = chatThreads.find(
      (t) => t.itemId === item.id && t.partnerName === item.reporterName
    );
    const bubble: ChatBubble = {
      id: String(Date.now()),
      senderName: sender,
      text,
      time: getCurrentTime(),
    };

    if (existing) {
      setChatThreads((prev) =>
        prev.map((t) =>
          t.id === existing.id ? { ...t, messages: [...t.messages, bubble] } : t
        )
      );
      return existing.id;
    }

    const newThreadId = `thread-${Date.now()}`;
    const newThread: ChatThread = {
      id: newThreadId,
      itemId: item.id,
      itemTitle: item.title,
      partnerName: item.reporterName,
      partnerPhone: item.reporterPhone,
      messages: [bubble],
    };
    setChatThreads((prev) => [newThread, ...prev]);
    return newThreadId;
  };

  const pickImage = async (): Promise<void> => {
    const permissionResult = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (!permissionResult.granted) {
      showFlash('Izin akses galeri diperlukan untuk memilih foto.', 'error');
      return;
    }

    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ['images'],
      allowsEditing: true,
      aspect: [4, 3],
      quality: 0.7,
    });

    if (!result.canceled && result.assets.length > 0) {
      setImageUri(result.assets[0].uri);
    }
  };

  const openWhatsApp = async (phone: string, text: string): Promise<void> => {
    const cleaned = phone.replace(/[^0-9]/g, '');
    const waNumber = cleaned.startsWith('0') ? `62${cleaned.slice(1)}` : cleaned;
    const url = `https://wa.me/${waNumber}?text=${encodeURIComponent(text)}`;
    const supported = await Linking.canOpenURL(url);
    if (supported) {
      await Linking.openURL(url);
    } else {
      showFlash('WhatsApp tidak terpasang di perangkat ini.', 'error');
    }
  };

  // [GET] Ambil daftar barang
  const fetchItems = async (signal?: AbortSignal): Promise<void> => {
    setLoading(true);
    setError(null);
    try {
      const res = await api.get<ApiProductResponse[]>('/products', {
        params: { limit: 8 },
        signal,
      });

      const mappedItems: LostFoundItem[] = res.data.map((prod, index) => ({
        id: prod.id,
        title: prod.title,
        category: prod.category,
        description: prod.description,
        location: LOKASI_KAMPUS[index % LOKASI_KAMPUS.length],
        status: index % 3 === 0 ? 'Hilang' : index % 3 === 1 ? 'Ditemukan' : 'Di Pos Satpam',
        reporterName: index === 0 ? user.name : `Pelapor #${prod.id}`,
        reporterPhone: index === 0 ? user.phone : `0812-6500-112${index}`,
        image: prod.image,
        date: '11 Des 2026',
        isMine: index === 0,
      }));

      setItems(mappedItems);
    } catch (err) {
      const msg = getApiErrorMessage(err);
      if (msg) {
        setError(msg);
        showFlash(msg, 'error');
      }
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    const controller = new AbortController();
    fetchItems(controller.signal);
    return () => {
      controller.abort();
      if (flashTimer.current) clearTimeout(flashTimer.current);
    };
  }, []);

  // [POST & PUT] Simpan Laporan Baru atau Perbarui Laporan
  const handleSaveReport = async (): Promise<void> => {
    if (!title.trim() || !description.trim() || !location.trim() || !reporterPhone.trim()) {
      showFlash('Mohon lengkapi nama barang, lokasi, nomor WA, dan deskripsi.', 'error');
      return;
    }

    const currentItem = editingId !== null ? items.find((i) => i.id === editingId) : undefined;
    setSubmitting(true);

    try {
      if (editingId !== null && currentItem) {
        const updatedImage = imageUri || currentItem.image;
        const payload = {
          title: title.trim(),
          price: 0,
          description: description.trim(),
          category: category.trim(),
          image: updatedImage,
        };

        await api.put(`/products/${editingId}`, payload);

        setItems((prev) =>
          prev.map((item) =>
            item.id === editingId
              ? {
                  ...item,
                  title: title.trim(),
                  category: category.trim(),
                  location: location.trim(),
                  reporterPhone: reporterPhone.trim(),
                  status,
                  description: description.trim(),
                  image: updatedImage,
                }
              : item
          )
        );
        resetForm();
        showFlash(`Perubahan pada laporan #${editingId} berhasil disimpan.`);
      } else {
        const finalImage = imageUri || DEFAULT_IMAGE;
        const newPayload: NewLostFoundItem = {
          title: title.trim(),
          category: category.trim() || 'Umum',
          description: description.trim(),
          location: location.trim(),
          status,
          reporterName: user.name,
          reporterPhone: reporterPhone.trim(),
          image: finalImage,
          date: 'Hari ini',
          isMine: true,
        };

        const res = await api.post<{ id: number }>('/products', {
          title: newPayload.title,
          price: 0,
          description: newPayload.description,
          category: newPayload.category,
          image: newPayload.image,
        });

        const isDuplicate = items.some((i) => i.id === res.data.id);
        const safeId = isDuplicate ? Date.now() : res.data.id;

        setItems((prev) => [{ ...newPayload, id: safeId }, ...prev]);
        resetForm();
        showFlash('Laporan baru berhasil ditambahkan ke katalog.');
      }
    } catch (err) {
      const msg = getApiErrorMessage(err);
      if (msg) showFlash(msg, 'error');
    } finally {
      setSubmitting(false);
    }
  };

  const startEdit = (item: LostFoundItem): void => {
    setEditingId(item.id);
    setTitle(item.title);
    setCategory(item.category);
    setLocation(item.location);
    setReporterPhone(item.reporterPhone);
    setStatus(item.status);
    setDescription(item.description);
    setImageUri(item.image);
    switchTabSmooth('laporan');
    setSubScreen(null);
  };

  // [DELETE] Hapus Laporan
  const handleDelete = async (id: number): Promise<void> => {
    try {
      await api.delete(`/products/${id}`);
      setItems((prev) => prev.filter((item) => item.id !== id));
      if (editingId === id) resetForm();
      if (selectedItem?.id === id) setSubScreen(null);
      showFlash(`Laporan #${id} berhasil dihapus dari daftar.`);
    } catch (err) {
      const msg = getApiErrorMessage(err);
      if (msg) showFlash(msg, 'error');
    }
  };

  // [PUT] Serahkan Barang ke Pos Satpam
  const handleHandoverToSecurity = async (): Promise<void> => {
    if (!selectedItem) return;
    setSubmitting(true);
    try {
      await api.put(`/products/${selectedItem.id}`, {
        title: selectedItem.title,
        price: 0,
        description: selectedItem.description,
        category: selectedItem.category,
        image: selectedItem.image,
      });

      const updatedItem: LostFoundItem = {
        ...selectedItem,
        status: 'Di Pos Satpam',
        location: officerName,
        description: `${selectedItem.description}\n[Catatan Pos Satpam: ${
          handoverNote.trim() || 'Barang telah dititipkan ke petugas piket.'
        }]`,
      };

      setItems((prev) => prev.map((i) => (i.id === selectedItem.id ? updatedItem : i)));
      setSelectedItem(updatedItem);
      setHandoverNote('');
      setSubScreen('detail');
      showFlash('Status barang diperbarui: Diserahkan ke Pos Satpam.');
    } catch (err) {
      const msg = getApiErrorMessage(err);
      if (msg) showFlash(msg, 'error');
    } finally {
      setSubmitting(false);
    }
  };

  const renderStatusBadge = (itemStatus: ItemStatus) => {
    const boxStyle =
      itemStatus === 'Hilang'
        ? styles.statusHilang
        : itemStatus === 'Ditemukan'
        ? styles.statusDitemukan
        : styles.statusSatpam;
    const textStyle =
      itemStatus === 'Hilang'
        ? styles.statusTextHilang
        : itemStatus === 'Ditemukan'
        ? styles.statusTextDitemukan
        : styles.statusTextSatpam;

    return (
      <View style={[styles.statusBadge, boxStyle]}>
        <Text style={textStyle}>{itemStatus}</Text>
      </View>
    );
  };

  // ================= LAYAR 1: LOADING / SPLASH PAGE =================
  if (authScreen === 'splash') {
    return (
      <View style={styles.splashContainer}>
        <View style={[styles.splashLogoBox, liquidGlassBlueBtn]}>
          <Ionicons name="search" size={40} color="#FFFFFF" />
        </View>
        <Text style={styles.splashTitle}>Find It</Text>
        <Text style={styles.splashSub}>
          Aplikasi Pelaporan Barang Hilang & Temuan Kampus
        </Text>
        <ActivityIndicator size="small" color="#60A5FA" style={{ marginTop: 24 }} />
      </View>
    );
  }

  // ================= LAYAR MAIN (WELCOME) =================
  if (authScreen === 'main') {
    return (
      <SafeAreaView style={styles.safeArea}>
        <View style={[styles.container, styles.authContainer]}>
          <View style={[styles.authBadge, liquidGlassOutlineBtn]}>
            <Text style={styles.authBadgeText}>Find It • Lost & Found</Text>
          </View>
          <Text style={styles.authTitle}>Temukan Kembali Barangmu Lebih Cepat</Text>
          <Text style={styles.authSubtitle}>
            Laporkan barang hilang, umumkan barang temuan, atau titipkan langsung ke Pos Satpam kampus secara transparan.
          </Text>

          <LiquidButton
            style={[styles.btnBlue, liquidGlassBlueBtn, { marginBottom: 12 }]}
            onPress={() => {
              resetAuthInputs();
              setAuthScreen('login');
            }}
          >
            <Text style={styles.btnText}>Masuk ke Akun</Text>
          </LiquidButton>

          <LiquidButton
            style={[styles.btnOutline, liquidGlassOutlineBtn]}
            onPress={() => {
              resetAuthInputs();
              setAuthScreen('register');
            }}
          >
            <Text style={styles.btnOutlineText}>Daftar Akun Baru</Text>
          </LiquidButton>
        </View>
      </SafeAreaView>
    );
  }

  // ================= LAYAR MASUK (LOGIN + LUPA SANDI) =================
  if (authScreen === 'login') {
    return (
      <SafeAreaView style={styles.safeArea}>
        <ScrollView contentContainerStyle={[styles.container, styles.authContainer]}>
          <View style={[styles.detailCard, liquidGlassPanel, { margin: 0 }]}>
            <Text style={styles.authTitle}>Masuk ke Find It</Text>
            <Text style={styles.authSubtitle}>
              Masukkan Email atau NIM beserta kata sandi akun yang sudah terdaftar.
            </Text>

            {flash && (
              <View
                style={[
                  styles.flashBar,
                  { marginHorizontal: 0, marginTop: 0, marginBottom: 14 },
                  flash.type === 'error' ? styles.flashError : styles.flashSuccess,
                ]}
              >
                <Text
                  style={[
                    styles.flashText,
                    { color: flash.type === 'error' ? '#991B1B' : '#065F46' },
                  ]}
                >
                  {flash.text}
                </Text>
              </View>
            )}

            {authError && (
              <View
                style={[
                  styles.flashBar,
                  styles.flashError,
                  { marginHorizontal: 0, marginTop: 0, marginBottom: 14 },
                ]}
              >
                <View style={[styles.flashDot, { backgroundColor: '#EF4444' }]} />
                <Text style={[styles.flashText, { color: '#991B1B' }]}>{authError}</Text>
              </View>
            )}

            <Text style={styles.label}>Email / NIM</Text>
            <TextInput
              style={styles.input}
              placeholder="Contoh: 240705075@student.ar-raniry.ac.id"
              value={authEmail}
              onChangeText={(val) => {
                setAuthEmail(val);
                if (authError) setAuthError(null);
              }}
              autoCapitalize="none"
            />

            <View
              style={{
                flexDirection: 'row',
                justifyContent: 'space-between',
                alignItems: 'center',
              }}
            >
              <Text style={styles.label}>Kata Sandi</Text>
              <TouchableOpacity
                onPress={() => {
                  setAuthError(null);
                  setAuthPassword('');
                  setAuthNewPassword('');
                  setAuthScreen('forgot');
                }}
              >
                <Text style={{ fontSize: 12, color: '#2563EB', fontWeight: '700' }}>
                  Lupa Kata Sandi?
                </Text>
              </TouchableOpacity>
            </View>

            <TextInput
              style={styles.input}
              placeholder="Masukkan kata sandi..."
              secureTextEntry
              value={authPassword}
              onChangeText={(val) => {
                setAuthPassword(val);
                if (authError) setAuthError(null);
              }}
            />

            <Text style={{ fontSize: 11.5, color: '#64748B', marginBottom: 12 }}>
              Akun Demo: <Text style={{ fontWeight: '700' }}>240705075</Text> • Sandi:{' '}
              <Text style={{ fontWeight: '700' }}>123456</Text>
            </Text>

            <LiquidButton
              style={[
                styles.btnBlue,
                liquidGlassBlueBtn,
                { marginBottom: 16 },
                authLoading && styles.btnDisabled,
              ]}
              disabled={authLoading}
              onPress={handleLogin}
            >
              <Text style={styles.btnText}>
                {authLoading ? 'Memeriksa Akun...' : 'Masuk Sekarang'}
              </Text>
            </LiquidButton>

            <TouchableOpacity
              onPress={() => {
                resetAuthInputs();
                setAuthScreen('register');
              }}
            >
              <Text style={{ textAlign: 'center', color: '#2563EB', fontWeight: '600' }}>
                Belum punya akun? Daftar di sini
              </Text>
            </TouchableOpacity>
          </View>
        </ScrollView>
      </SafeAreaView>
    );
  }

  // ================= LAYAR LUPA KATA SANDI =================
  if (authScreen === 'forgot') {
    return (
      <SafeAreaView style={styles.safeArea}>
        <ScrollView contentContainerStyle={[styles.container, styles.authContainer]}>
          <View style={[styles.detailCard, liquidGlassPanel, { margin: 0 }]}>
            <Text style={styles.authTitle}>Atur Ulang Kata Sandi</Text>
            <Text style={styles.authSubtitle}>
              Verifikasi Email dan NIM akunmu yang terdaftar untuk membuat kata sandi baru.
            </Text>

            {authError && (
              <View
                style={[
                  styles.flashBar,
                  styles.flashError,
                  { marginHorizontal: 0, marginTop: 0, marginBottom: 14 },
                ]}
              >
                <View style={[styles.flashDot, { backgroundColor: '#EF4444' }]} />
                <Text style={[styles.flashText, { color: '#991B1B' }]}>{authError}</Text>
              </View>
            )}

            <Text style={styles.label}>Email Terdaftar</Text>
            <TextInput
              style={styles.input}
              placeholder="email@student.ar-raniry.ac.id"
              value={authEmail}
              onChangeText={(val) => {
                setAuthEmail(val);
                if (authError) setAuthError(null);
              }}
              autoCapitalize="none"
            />

            <Text style={styles.label}>NIM Terdaftar</Text>
            <TextInput
              style={styles.input}
              placeholder="Contoh: 240705075"
              value={authNim}
              onChangeText={(val) => {
                setAuthNim(val);
                if (authError) setAuthError(null);
              }}
            />

            <Text style={styles.label}>Kata Sandi Baru</Text>
            <TextInput
              style={styles.input}
              placeholder="Minimal 6 karakter baru..."
              secureTextEntry
              value={authNewPassword}
              onChangeText={(val) => {
                setAuthNewPassword(val);
                if (authError) setAuthError(null);
              }}
            />

            <LiquidButton
              style={[
                styles.btnBlue,
                liquidGlassBlueBtn,
                { marginTop: 6, marginBottom: 14 },
                authLoading && styles.btnDisabled,
              ]}
              disabled={authLoading}
              onPress={handleResetPassword}
            >
              <Text style={styles.btnText}>
                {authLoading ? 'Menyimpan Sandi...' : 'Simpan Kata Sandi Baru'}
              </Text>
            </LiquidButton>

            <TouchableOpacity
              onPress={() => {
                setAuthError(null);
                setAuthScreen('login');
              }}
            >
              <Text style={{ textAlign: 'center', color: '#2563EB', fontWeight: '600' }}>
                Kembali ke Halaman Masuk
              </Text>
            </TouchableOpacity>
          </View>
        </ScrollView>
      </SafeAreaView>
    );
  }

  // ================= LAYAR DAFTAR (REGISTER SUPABASE) =================
  if (authScreen === 'register') {
    return (
      <SafeAreaView style={styles.safeArea}>
        <ScrollView contentContainerStyle={[styles.container, styles.authContainer]}>
          <View style={[styles.detailCard, liquidGlassPanel, { margin: 0 }]}>
            <Text style={styles.authTitle}>Daftar Akun Find It</Text>
            <Text style={styles.authSubtitle}>
              Lengkapi seluruh data diri di bawah agar akun tersimpan di cloud dan bisa dipakai di perangkat mana saja.
            </Text>

            {authError && (
              <View
                style={[
                  styles.flashBar,
                  styles.flashError,
                  { marginHorizontal: 0, marginTop: 0, marginBottom: 14 },
                ]}
              >
                <View style={[styles.flashDot, { backgroundColor: '#EF4444' }]} />
                <Text style={[styles.flashText, { color: '#991B1B' }]}>{authError}</Text>
              </View>
            )}

            <Text style={styles.label}>Nama Lengkap</Text>
            <TextInput
              style={styles.input}
              placeholder="Nama lengkap sesuai KTM..."
              value={authName}
              onChangeText={(val) => {
                setAuthName(val);
                if (authError) setAuthError(null);
              }}
            />
            <Text style={styles.label}>NIM</Text>
            <TextInput
              style={styles.input}
              placeholder="Contoh: 240705075"
              value={authNim}
              onChangeText={(val) => {
                setAuthNim(val);
                if (authError) setAuthError(null);
              }}
            />
            <Text style={styles.label}>Nomor WhatsApp</Text>
            <TextInput
              style={styles.input}
              placeholder="Contoh: 0812-3456-7890"
              value={authPhone}
              onChangeText={(val) => {
                setAuthPhone(val);
                if (authError) setAuthError(null);
              }}
              keyboardType="phone-pad"
            />
            <Text style={styles.label}>Email</Text>
            <TextInput
              style={styles.input}
              placeholder="email@student.ar-raniry.ac.id"
              value={authEmail}
              onChangeText={(val) => {
                setAuthEmail(val);
                if (authError) setAuthError(null);
              }}
              autoCapitalize="none"
            />
            <Text style={styles.label}>Kata Sandi</Text>
            <TextInput
              style={styles.input}
              placeholder="Minimal 6 karakter"
              secureTextEntry
              value={authPassword}
              onChangeText={(val) => {
                setAuthPassword(val);
                if (authError) setAuthError(null);
              }}
            />
            <LiquidButton
              style={[
                styles.btnBlue,
                liquidGlassBlueBtn,
                { marginTop: 8, marginBottom: 14 },
                authLoading && styles.btnDisabled,
              ]}
              disabled={authLoading}
              onPress={handleRegister}
            >
              <Text style={styles.btnText}>
                {authLoading ? 'Mendaftarkan...' : 'Daftar Akun Sekarang'}
              </Text>
            </LiquidButton>
            <TouchableOpacity
              onPress={() => {
                resetAuthInputs();
                setAuthScreen('login');
              }}
            >
              <Text style={{ textAlign: 'center', color: '#2563EB', fontWeight: '600' }}>
                Sudah punya akun? Masuk
              </Text>
            </TouchableOpacity>
          </View>
        </ScrollView>
      </SafeAreaView>
    );
  }

  // Kalkulasi Statistik & Filter Data
  const countHilang = items.filter((i) => i.status === 'Hilang').length;
  const countDitemukan = items.filter((i) => i.status === 'Ditemukan').length;
  const countSatpam = items.filter((i) => i.status === 'Di Pos Satpam').length;

  const homeCategories = ['Semua', ...Array.from(new Set(items.map((i) => i.category)))];
  const homeFilteredItems = items.filter(
    (item) => homeCategory === 'Semua' || item.category === homeCategory
  );

  const searchFilteredItems = items.filter((item) => {
    const matchStatus = statusFilter === 'Semua' || item.status === statusFilter;
    const q = searchQuery.toLowerCase();
    const matchQuery =
      item.title.toLowerCase().includes(q) ||
      item.location.toLowerCase().includes(q) ||
      item.category.toLowerCase().includes(q);
    return matchStatus && matchQuery;
  });

  const myItems = items.filter((item) => item.isMine);
  const activeThread = chatThreads.find((t) => t.id === activeThreadId) || null;

  // ================= SUB-LAYAR: RUANG CHAT 2 ARAH =================
  if (subScreen === 'chat_room' && activeThread) {
    return (
      <SafeAreaView style={styles.safeArea}>
        <View style={styles.container}>
          <View style={[styles.topHeader, liquidGlassPanel]}>
            <LiquidButton
              onPress={() => setSubScreen(null)}
              style={{ flexDirection: 'row', alignItems: 'center', gap: 8, flex: 1 }}
            >
              <Ionicons name="arrow-back" size={20} color="#0F172A" />
              <View style={{ flex: 1 }}>
                <Text style={styles.heading} numberOfLines={1}>
                  {activeThread.partnerName}
                </Text>
                <Text style={styles.subheading} numberOfLines={1}>
                  Barang: {activeThread.itemTitle}
                </Text>
              </View>
            </LiquidButton>

            <LiquidButton
              style={[
                liquidGlassOutlineBtn,
                {
                  paddingHorizontal: 12,
                  paddingVertical: 8,
                  borderRadius: 12,
                  flexDirection: 'row',
                  alignItems: 'center',
                  gap: 5,
                },
              ]}
              onPress={() =>
                openWhatsApp(
                  activeThread.partnerPhone,
                  `Halo ${activeThread.partnerName}, melanjutkan chat dari Find It terkait "${activeThread.itemTitle}".`
                )
              }
            >
              <Ionicons name="logo-whatsapp" size={16} color="#059669" />
              <Text style={{ fontSize: 11.5, fontWeight: '700', color: '#059669' }}>
                WhatsApp
              </Text>
            </LiquidButton>
          </View>

          <ScrollView contentContainerStyle={{ padding: 16, paddingBottom: 110 }}>
            <View
              style={[
                liquidGlassPanel,
                {
                  padding: 10,
                  borderRadius: 12,
                  marginBottom: 14,
                },
              ]}
            >
              <Text style={{ fontSize: 11.5, color: '#1E40AF', textAlign: 'center' }}>
                Percakapan langsung terkait laporan{' '}
                <Text style={{ fontWeight: '700' }}>{activeThread.itemTitle}</Text>
              </Text>
            </View>

            {activeThread.messages.map((msg) => {
              const isMe = msg.senderName === user.name;
              return (
                <View
                  key={msg.id}
                  style={[
                    isMe ? liquidGlassBlueBtn : liquidGlassPanel,
                    {
                      alignSelf: isMe ? 'flex-end' : 'flex-start',
                      maxWidth: '82%',
                      padding: 12,
                      borderRadius: 16,
                      marginBottom: 10,
                    },
                  ]}
                >
                  <Text
                    style={{
                      fontSize: 10.5,
                      fontWeight: '700',
                      color: isMe ? '#BFDBFE' : '#2563EB',
                      marginBottom: 3,
                    }}
                  >
                    {msg.senderName}
                  </Text>
                  <Text
                    style={{
                      fontSize: 13.5,
                      color: isMe ? '#FFFFFF' : '#0F172A',
                      lineHeight: 19,
                    }}
                  >
                    {msg.text}
                  </Text>
                  <Text
                    style={{
                      fontSize: 10,
                      color: isMe ? '#DBEAFE' : '#64748B',
                      marginTop: 4,
                      textAlign: 'right',
                    }}
                  >
                    {msg.time}
                  </Text>
                </View>
              );
            })}
          </ScrollView>

          <View
            style={[
              liquidGlassPanel,
              {
                position: 'absolute',
                bottom: 0,
                left: 0,
                right: 0,
                padding: 10,
                flexDirection: 'row',
                alignItems: 'center',
                gap: 8,
              },
            ]}
          >
            <TextInput
              style={[styles.input, { flex: 1, marginBottom: 0, borderRadius: 20 }]}
              placeholder={`Balas pesan ke ${activeThread.partnerName}...`}
              value={replyText}
              onChangeText={setReplyText}
            />
            <LiquidButton
              style={[
                liquidGlassBlueBtn,
                {
                  width: 44,
                  height: 44,
                  borderRadius: 22,
                  justifyContent: 'center',
                  alignItems: 'center',
                },
              ]}
              onPress={() => {
                if (!replyText.trim()) return;
                const newBubble: ChatBubble = {
                  id: String(Date.now()),
                  senderName: user.name,
                  text: replyText.trim(),
                  time: getCurrentTime(),
                };
                setChatThreads((prev) =>
                  prev.map((t) =>
                    t.id === activeThread.id
                      ? { ...t, messages: [...t.messages, newBubble] }
                      : t
                  )
                );
                setReplyText('');
              }}
            >
              <Ionicons name="send" size={18} color="#FFFFFF" />
            </LiquidButton>
          </View>
        </View>
      </SafeAreaView>
    );
  }

  // ================= SUB-LAYAR: DETAIL BARANG, HUBUNGI PELAPOR, POS SATPAM =================
  if (subScreen && selectedItem) {
    return (
      <SafeAreaView style={styles.safeArea}>
        <View style={styles.container}>
          <View style={[styles.topHeader, liquidGlassPanel]}>
            <LiquidButton
              onPress={() =>
                setSubScreen(subScreen === 'detail' ? null : 'detail')
              }
              style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}
            >
              <Ionicons name="arrow-back" size={20} color="#0F172A" />
              <Text style={styles.heading}>
                {subScreen === 'detail'
                  ? 'Detail Barang'
                  : subScreen === 'hubungi'
                  ? 'Hubungi Pelapor / Penemu'
                  : 'Serahkan ke Pos Satpam'}
              </Text>
            </LiquidButton>
          </View>

          {flash && (
            <View
              style={[
                styles.flashBar,
                flash.type === 'error' ? styles.flashError : styles.flashSuccess,
              ]}
            >
              <View
                style={[
                  styles.flashDot,
                  { backgroundColor: flash.type === 'error' ? '#EF4444' : '#10B981' },
                ]}
              />
              <Text
                style={[
                  styles.flashText,
                  { color: flash.type === 'error' ? '#991B1B' : '#065F46' },
                ]}
              >
                {flash.text}
              </Text>
            </View>
          )}

          <ScrollView contentContainerStyle={{ paddingBottom: 32 }}>
            {subScreen === 'detail' && (
              <View style={[styles.detailCard, liquidGlassPanel]}>
                <View style={styles.detailImageBox}>
                  <Image
                    source={{ uri: selectedItem.image }}
                    style={styles.thumb}
                    resizeMode="contain"
                  />
                </View>

                <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
                  <Text style={styles.categoryBadge}>{selectedItem.category}</Text>
                  {renderStatusBadge(selectedItem.status)}
                </View>

                <Text style={styles.detailTitle}>{selectedItem.title}</Text>
                <Text style={[styles.cardBody, { marginBottom: 14 }]}>
                  {selectedItem.description}
                </Text>

                <View style={styles.detailRow}>
                  <Text style={styles.detailLabel}>Lokasi Terakhir</Text>
                  <Text style={styles.detailValue}>{selectedItem.location}</Text>
                </View>
                <View style={styles.detailRow}>
                  <Text style={styles.detailLabel}>Tanggal Laporan</Text>
                  <Text style={styles.detailValue}>{selectedItem.date}</Text>
                </View>
                <View style={styles.detailRow}>
                  <Text style={styles.detailLabel}>Pelapor / Penemu</Text>
                  <Text style={styles.detailValue}>{selectedItem.reporterName}</Text>
                </View>
                <View style={styles.detailRow}>
                  <Text style={styles.detailLabel}>Nomor WhatsApp</Text>
                  <Text style={styles.detailValue}>{selectedItem.reporterPhone}</Text>
                </View>

                <View style={{ gap: 10, marginTop: 18 }}>
                  <LiquidButton
                    style={[styles.btnBlue, liquidGlassBlueBtn]}
                    onPress={() => setSubScreen('hubungi')}
                  >
                    <Text style={styles.btnText}>Hubungi Pelapor / Penemu</Text>
                  </LiquidButton>

                  {selectedItem.status !== 'Di Pos Satpam' && (
                    <LiquidButton
                      style={[styles.btnGreen, liquidGlassGreenBtn]}
                      onPress={() => setSubScreen('satpam')}
                    >
                      <Text style={styles.btnText}>Serahkan ke Pos Satpam</Text>
                    </LiquidButton>
                  )}

                  <LiquidButton
                    style={[styles.btnOutline, liquidGlassOutlineBtn]}
                    onPress={() => startEdit(selectedItem)}
                  >
                    <Text style={styles.btnOutlineText}>Edit Laporan Ini</Text>
                  </LiquidButton>
                </View>
              </View>
            )}

            {subScreen === 'hubungi' && (
              <View style={[styles.detailCard, liquidGlassPanel]}>
                <Text style={styles.formTitle}>Chat dengan {selectedItem.reporterName}</Text>
                <Text style={[styles.cardMeta, { marginTop: 4, marginBottom: 14 }]}>
                  Nomor WhatsApp: {selectedItem.reporterPhone}
                </Text>
                <Text style={styles.label}>Pesan Konfirmasi Kepemilikan / Penemuan</Text>
                <TextInput
                  style={[styles.input, styles.textArea]}
                  placeholder="Halo, saya melihat laporan barang ini di Find It. Ciri-ciri barang..."
                  value={contactMessage}
                  onChangeText={setContactMessage}
                  multiline
                />

                <LiquidButton
                  style={[styles.btnBlue, liquidGlassBlueBtn, { marginBottom: 10 }]}
                  onPress={() => {
                    if (!contactMessage.trim()) {
                      showFlash('Tulis pesan terlebih dahulu sebelum mengirim.', 'error');
                      return;
                    }
                    const threadId = upsertChatMessage(
                      selectedItem,
                      user.name,
                      contactMessage.trim()
                    );
                    setContactMessage('');
                    setActiveThreadId(threadId);
                    setSubScreen('chat_room');
                  }}
                >
                  <Text style={styles.btnText}>Kirim & Buka Ruang Chat</Text>
                </LiquidButton>

                <LiquidButton
                  style={[styles.btnGreen, liquidGlassGreenBtn]}
                  onPress={() => {
                    const textToSend =
                      contactMessage.trim() ||
                      `Halo ${selectedItem.reporterName}, saya menghubungi terkait laporan "${selectedItem.title}" di aplikasi Find It.`;
                    openWhatsApp(selectedItem.reporterPhone, textToSend);
                  }}
                >
                  <Text style={styles.btnText}>Lanjut Chat via WhatsApp</Text>
                </LiquidButton>
              </View>
            )}

            {subScreen === 'satpam' && (
              <View style={[styles.detailCard, liquidGlassPanel]}>
                <Text style={styles.formTitle}>Berita Acara Serah Terima Pos Satpam</Text>
                <Text style={[styles.cardMeta, { marginTop: 4, marginBottom: 14 }]}>
                  Barang akan diamankan di pos keamanan kampus dan status laporan otomatis diperbarui.
                </Text>
                <Text style={styles.label}>Pos & Petugas Penerima</Text>
                <TextInput
                  style={styles.input}
                  value={officerName}
                  onChangeText={setOfficerName}
                />
                <Text style={styles.label}>Catatan Kondisi Barang</Text>
                <TextInput
                  style={[styles.input, styles.textArea]}
                  placeholder="Contoh: Ditemukan di meja baca lantai 2 dalam keadaan utuh..."
                  value={handoverNote}
                  onChangeText={setHandoverNote}
                  multiline
                />
                <LiquidButton
                  style={[styles.btnGreen, liquidGlassGreenBtn, submitting && styles.btnDisabled]}
                  disabled={submitting}
                  onPress={handleHandoverToSecurity}
                >
                  <Text style={styles.btnText}>
                    {submitting ? 'Memproses...' : 'Konfirmasi Penyerahan'}
                  </Text>
                </LiquidButton>
              </View>
            )}
          </ScrollView>
        </View>
      </SafeAreaView>
    );
  }

  // ================= LAYAR UTAMA DENGAN LIQUID GLASS DRAGGABLE BAR =================
  return (
    <SafeAreaView style={styles.safeArea}>
      <View style={styles.container}>
        {activeTab === 'beranda' ? (
          <View style={[styles.topHeader, liquidGlassPanel]}>
            <View>
              <Text style={styles.subheading}>Selamat datang kembali 👋</Text>
              <Text style={styles.heading}>{user.name}</Text>
            </View>
            <View style={{ flexDirection: 'row', gap: 10 }}>
              <LiquidButton
                style={[styles.iconCircleBtn, liquidGlassOutlineBtn]}
                onPress={() => switchTabSmooth('cari')}
              >
                <Ionicons name="search" size={19} color="#0F172A" />
              </LiquidButton>
              <LiquidButton
                style={[styles.iconCircleBtn, liquidGlassOutlineBtn]}
                onPress={() => switchTabSmooth('profil')}
              >
                <Ionicons name="notifications-outline" size={20} color="#0F172A" />
                {chatThreads.length > 0 && <View style={styles.notifDot} />}
              </LiquidButton>
            </View>
          </View>
        ) : (
          <View style={[styles.topHeader, liquidGlassPanel]}>
            <View>
              <Text style={styles.heading}>
                {activeTab === 'cari'
                  ? 'Pencarian Barang'
                  : activeTab === 'laporan'
                  ? 'Laporan Saya'
                  : 'Profil & Kotak Masuk'}
              </Text>
              <Text style={styles.subheading}>
                {activeTab === 'cari'
                  ? `${searchFilteredItems.length} hasil ditemukan`
                  : activeTab === 'laporan'
                  ? `${myItems.length} laporan aktif milik Anda`
                  : `${chatThreads.length} percakapan aktif`}
              </Text>
            </View>
            <LiquidButton
              style={[styles.iconCircleBtn, liquidGlassOutlineBtn]}
              onPress={() => fetchItems()}
            >
              <Ionicons name="refresh" size={19} color="#2563EB" />
            </LiquidButton>
          </View>
        )}

        {flash && (
          <View
            style={[
              styles.flashBar,
              flash.type === 'error' ? styles.flashError : styles.flashSuccess,
            ]}
          >
            <View
              style={[
                styles.flashDot,
                { backgroundColor: flash.type === 'error' ? '#EF4444' : '#10B981' },
              ]}
            />
            <Text
              style={[
                styles.flashText,
                { color: flash.type === 'error' ? '#991B1B' : '#065F46' },
              ]}
            >
              {flash.text}
            </Text>
            <TouchableOpacity onPress={() => setFlash(null)}>
              <Text
                style={[
                  styles.flashClose,
                  { color: flash.type === 'error' ? '#DC2626' : '#059669' },
                ]}
              >
                X
              </Text>
            </TouchableOpacity>
          </View>
        )}

        {/* ================= TAB 1: BERANDA MEWAH ================= */}
        {activeTab === 'beranda' && (
          loading ? (
            <View style={styles.loaderBox}>
              <ActivityIndicator size="large" color="#0F172A" />
              <Text style={styles.loaderText}>Memuat dashboard Find It...</Text>
            </View>
          ) : error ? (
            <View style={[styles.emptyBox, liquidGlassPanel, { marginHorizontal: 16, marginTop: 20 }]}>
              <Text style={[styles.emptyTitle, { color: '#DC2626' }]}>{error}</Text>
              <LiquidButton
                style={[styles.btnBlue, liquidGlassBlueBtn, { marginTop: 12, paddingHorizontal: 20 }]}
                onPress={() => fetchItems()}
              >
                <Text style={styles.btnText}>Coba Lagi</Text>
              </LiquidButton>
            </View>
          ) : (
            <FlatList
              data={homeFilteredItems}
              keyExtractor={(item) => String(item.id)}
              contentContainerStyle={[styles.listContent, { paddingBottom: 110 }]}
              ListHeaderComponent={
                <View>
                  <View style={styles.heroBanner}>
                    <View style={styles.heroTopRow}>
                      <View style={{ flex: 1 }}>
                        <View style={styles.heroPill}>
                          <Text style={styles.heroPillText}>FIND IT CAMPUS HUB</Text>
                        </View>
                        <Text style={styles.heroTitle}>
                          Pantau & Temukan Barang Hilang di Sekitarmu
                        </Text>
                      </View>
                      <Ionicons name="shield-checkmark" size={34} color="#60A5FA" />
                    </View>

                    <View style={styles.heroStatsGrid}>
                      <View style={styles.heroStatItem}>
                        <Text style={[styles.heroStatNum, { color: '#FCA5A5' }]}>
                          {countHilang}
                        </Text>
                        <Text style={styles.heroStatLabel}>Dicari / Hilang</Text>
                      </View>
                      <View style={styles.heroStatDivider} />
                      <View style={styles.heroStatItem}>
                        <Text style={[styles.heroStatNum, { color: '#6EE7B7' }]}>
                          {countDitemukan}
                        </Text>
                        <Text style={styles.heroStatLabel}>Ditemukan</Text>
                      </View>
                      <View style={styles.heroStatDivider} />
                      <View style={styles.heroStatItem}>
                        <Text style={[styles.heroStatNum, { color: '#93C5FD' }]}>
                          {countSatpam}
                        </Text>
                        <Text style={styles.heroStatLabel}>Di Pos Satpam</Text>
                      </View>
                    </View>

                    <View style={styles.heroActionRow}>
                      <LiquidButton
                        style={[styles.heroBtnPrimary, liquidGlassBlueBtn]}
                        onPress={() => {
                          resetForm();
                          setStatus('Hilang');
                          switchTabSmooth('laporan');
                        }}
                      >
                        <Ionicons name="add-circle-outline" size={17} color="#FFFFFF" />
                        <Text style={styles.heroBtnText}>Buat Laporan</Text>
                      </LiquidButton>
                      <LiquidButton
                        style={styles.heroBtnSecondary}
                        onPress={() => {
                          setStatusFilter('Di Pos Satpam');
                          switchTabSmooth('cari');
                        }}
                      >
                        <Ionicons name="location-outline" size={17} color="#FFFFFF" />
                        <Text style={styles.heroBtnText}>Cek Pos Satpam</Text>
                      </LiquidButton>
                    </View>
                  </View>

                  <View style={styles.quickGrid}>
                    <LiquidButton
                      style={[styles.quickCard, liquidGlassPanel]}
                      onPress={() => {
                        resetForm();
                        setStatus('Hilang');
                        switchTabSmooth('laporan');
                      }}
                    >
                      <View style={[styles.quickIconBox, { backgroundColor: '#FEF2F2' }]}>
                        <Ionicons name="alert-circle" size={21} color="#DC2626" />
                      </View>
                      <Text style={styles.quickLabel}>Lapor Hilang</Text>
                    </LiquidButton>

                    <LiquidButton
                      style={[styles.quickCard, liquidGlassPanel]}
                      onPress={() => {
                        resetForm();
                        setStatus('Ditemukan');
                        switchTabSmooth('laporan');
                      }}
                    >
                      <View style={[styles.quickIconBox, { backgroundColor: '#ECFDF5' }]}>
                        <Ionicons name="checkmark-circle" size={21} color="#059669" />
                      </View>
                      <Text style={styles.quickLabel}>Lapor Temuan</Text>
                    </LiquidButton>

                    <LiquidButton
                      style={[styles.quickCard, liquidGlassPanel]}
                      onPress={() => {
                        setStatusFilter('Di Pos Satpam');
                        switchTabSmooth('cari');
                      }}
                    >
                      <View style={[styles.quickIconBox, { backgroundColor: '#EFF6FF' }]}>
                        <Ionicons name="shield" size={20} color="#2563EB" />
                      </View>
                      <Text style={styles.quickLabel}>Pos Satpam</Text>
                    </LiquidButton>

                    <LiquidButton
                      style={[styles.quickCard, liquidGlassPanel]}
                      onPress={() => switchTabSmooth('profil')}
                    >
                      <View style={[styles.quickIconBox, { backgroundColor: '#F5F3FF' }]}>
                        <Ionicons name="chatbubbles" size={20} color="#7C3AED" />
                      </View>
                      <Text style={styles.quickLabel}>Kotak Masuk</Text>
                    </LiquidButton>
                  </View>

                  <View style={styles.sectionHeaderRow}>
                    <Text style={styles.sectionTitle}>Sorotan Laporan Mendesak</Text>
                    <TouchableOpacity onPress={() => switchTabSmooth('cari')}>
                      <Text style={styles.sectionLink}>Lihat Semua</Text>
                    </TouchableOpacity>
                  </View>

                  <ScrollView
                    horizontal
                    showsHorizontalScrollIndicator={false}
                    style={{ marginBottom: 18 }}
                  >
                    {items.slice(0, 4).map((feat) => (
                      <LiquidButton
                        key={feat.id}
                        style={[styles.featuredCard, liquidGlassPanel]}
                        onPress={() => {
                          setSelectedItem(feat);
                          setSubScreen('detail');
                        }}
                      >
                        <View style={styles.featuredImgBox}>
                          <Image
                            source={{ uri: feat.image }}
                            style={styles.thumb}
                            resizeMode="cover"
                          />
                        </View>
                        <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
                          {renderStatusBadge(feat.status)}
                          <Text style={{ fontSize: 10.5, color: '#64748B' }}>{feat.date}</Text>
                        </View>
                        <Text style={styles.featuredTitle} numberOfLines={1}>
                          {feat.title}
                        </Text>
                        <Text style={styles.cardMeta} numberOfLines={1}>
                          📍 {feat.location}
                        </Text>
                      </LiquidButton>
                    ))}
                  </ScrollView>

                  <View style={styles.sectionHeaderRow}>
                    <Text style={styles.sectionTitle}>Laporan Terbaru</Text>
                    <Text style={styles.cardMeta}>{homeFilteredItems.length} item</Text>
                  </View>

                  <ScrollView
                    horizontal
                    showsHorizontalScrollIndicator={false}
                    style={{ marginBottom: 12 }}
                  >
                    {homeCategories.map((cat) => (
                      <LiquidButton
                        key={cat}
                        style={[
                          styles.filterChip,
                          homeCategory === cat ? liquidGlassBlueBtn : liquidGlassOutlineBtn,
                          { marginRight: 8 },
                        ]}
                        onPress={() => setHomeCategory(cat)}
                      >
                        <Text
                          style={[
                            styles.filterChipText,
                            { textTransform: 'capitalize' },
                            homeCategory === cat && styles.filterChipTextActive,
                          ]}
                        >
                          {cat}
                        </Text>
                      </LiquidButton>
                    ))}
                  </ScrollView>
                </View>
              }
              renderItem={({ item }) => (
                <LiquidButton
                  style={[styles.card, liquidGlassPanel]}
                  onPress={() => {
                    setSelectedItem(item);
                    setSubScreen('detail');
                  }}
                >
                  <View style={styles.thumbBox}>
                    <Image
                      source={{ uri: item.image }}
                      style={styles.thumb}
                      resizeMode="cover"
                    />
                  </View>
                  <View style={styles.info}>
                    <View>
                      <View style={styles.cardTopRow}>
                        <Text style={styles.categoryBadge}>{item.category}</Text>
                        {renderStatusBadge(item.status)}
                      </View>
                      <Text style={styles.cardTitle} numberOfLines={1}>
                        {item.title}
                      </Text>
                      <Text style={styles.cardMeta}>
                        📍 {item.location} • {item.date}
                      </Text>
                      <Text style={styles.cardBody} numberOfLines={2}>
                        {item.description}
                      </Text>
                    </View>
                  </View>
                </LiquidButton>
              )}
            />
          )
        )}

        {/* ================= TAB 2: PENCARIAN BARANG ================= */}
        {activeTab === 'cari' && (
          <View style={{ flex: 1 }}>
            <View style={styles.searchBox}>
              <View style={[styles.searchInputWrapper, liquidGlassPanel]}>
                <Ionicons name="search" size={18} color="#64748B" />
                <TextInput
                  style={styles.searchInput}
                  placeholder="Ketik nama barang, lokasi, atau kategori..."
                  placeholderTextColor="#94A3B8"
                  value={searchQuery}
                  onChangeText={setSearchQuery}
                />
                {searchQuery.length > 0 && (
                  <TouchableOpacity onPress={() => setSearchQuery('')}>
                    <Ionicons name="close-circle" size={18} color="#94A3B8" />
                  </TouchableOpacity>
                )}
              </View>
            </View>

            <View style={styles.filterRow}>
              {(['Semua', 'Hilang', 'Ditemukan', 'Di Pos Satpam'] as const).map((st) => (
                <LiquidButton
                  key={st}
                  style={[
                    styles.filterChip,
                    statusFilter === st ? liquidGlassBlueBtn : liquidGlassOutlineBtn,
                  ]}
                  onPress={() => setStatusFilter(st)}
                >
                  <Text
                    style={[
                      styles.filterChipText,
                      statusFilter === st && styles.filterChipTextActive,
                    ]}
                  >
                    {st}
                  </Text>
                </LiquidButton>
              ))}
            </View>

            <FlatList
              data={searchFilteredItems}
              keyExtractor={(item) => String(item.id)}
              contentContainerStyle={[styles.listContent, { paddingBottom: 110 }]}
              ListEmptyComponent={
                <View style={[styles.emptyBox, liquidGlassPanel]}>
                  <Text style={styles.emptyTitle}>Barang tidak ditemukan</Text>
                  <Text style={styles.emptySub}>
                    Coba kata kunci lain atau ubah filter status di atas.
                  </Text>
                </View>
              }
              renderItem={({ item }) => (
                <LiquidButton
                  style={[styles.card, liquidGlassPanel]}
                  onPress={() => {
                    setSelectedItem(item);
                    setSubScreen('detail');
                  }}
                >
                  <View style={styles.thumbBox}>
                    <Image
                      source={{ uri: item.image }}
                      style={styles.thumb}
                      resizeMode="cover"
                    />
                  </View>
                  <View style={styles.info}>
                    <View>
                      <View style={styles.cardTopRow}>
                        <Text style={styles.categoryBadge}>{item.category}</Text>
                        {renderStatusBadge(item.status)}
                      </View>
                      <Text style={styles.cardTitle} numberOfLines={1}>
                        {item.title}
                      </Text>
                      <Text style={styles.cardMeta}>
                        📍 {item.location} • {item.date}
                      </Text>
                      <Text style={styles.cardBody} numberOfLines={2}>
                        {item.description}
                      </Text>
                    </View>
                  </View>
                </LiquidButton>
              )}
            />
          </View>
        )}

        {/* ================= TAB 3: LAPORAN SAYA ================= */}
        {activeTab === 'laporan' && (
          <FlatList
            data={myItems}
            keyExtractor={(item) => String(item.id)}
            contentContainerStyle={[styles.listContent, { paddingBottom: 110 }]}
            ListHeaderComponent={
              <View style={[styles.formCard, liquidGlassPanel]}>
                <View style={styles.formTitleRow}>
                  <Text style={styles.formTitle}>
                    {editingId !== null
                      ? `Edit Laporan #${editingId}`
                      : 'Buat Laporan Baru'}
                  </Text>
                  {editingId !== null && (
                    <View style={styles.statusSatpam}>
                      <Text style={styles.statusTextSatpam}>Mode Edit</Text>
                    </View>
                  )}
                </View>

                <LiquidButton style={[styles.imagePickerBox, liquidGlassOutlineBtn]} onPress={pickImage}>
                  {imageUri ? (
                    <>
                      <Image
                        source={{ uri: imageUri }}
                        style={styles.imagePreview}
                        resizeMode="cover"
                      />
                      <Text style={styles.imagePickerText}>Ketuk untuk ganti foto</Text>
                    </>
                  ) : (
                    <View style={{ alignItems: 'center', paddingVertical: 10 }}>
                      <Ionicons name="camera-outline" size={28} color="#2563EB" />
                      <Text style={[styles.imagePickerText, { marginTop: 4 }]}>
                        + Pilih Foto Barang dari Galeri
                      </Text>
                    </View>
                  )}
                </LiquidButton>

                <TextInput
                  style={styles.input}
                  placeholder="Nama barang (misal: Dompet Kulit Hitam)..."
                  value={title}
                  onChangeText={setTitle}
                />

                <View style={styles.inputRow}>
                  <TextInput
                    style={[styles.input, styles.halfInput]}
                    placeholder="Kategori..."
                    value={category}
                    onChangeText={setCategory}
                  />
                  <TextInput
                    style={[styles.input, styles.halfInput]}
                    placeholder="Lokasi..."
                    value={location}
                    onChangeText={setLocation}
                  />
                </View>

                <TextInput
                  style={styles.input}
                  placeholder="Nomor WhatsApp aktif (misal: 0812-3456-7890)..."
                  value={reporterPhone}
                  onChangeText={setReporterPhone}
                  keyboardType="phone-pad"
                />

                <View style={{ flexDirection: 'row', gap: 8, marginBottom: 10 }}>
                  {(['Hilang', 'Ditemukan', 'Di Pos Satpam'] as ItemStatus[]).map((st) => (
                    <LiquidButton
                      key={st}
                      style={[
                        styles.filterChip,
                        status === st ? liquidGlassBlueBtn : liquidGlassOutlineBtn,
                      ]}
                      onPress={() => setStatus(st)}
                    >
                      <Text
                        style={[
                          styles.filterChipText,
                          status === st && styles.filterChipTextActive,
                        ]}
                      >
                        {st}
                      </Text>
                    </LiquidButton>
                  ))}
                </View>

                <TextInput
                  style={styles.input}
                  placeholder="Ciri-ciri khusus & kronologi..."
                  value={description}
                  onChangeText={setDescription}
                />

                <View style={{ flexDirection: 'row', gap: 8 }}>
                  <LiquidButton
                    style={[
                      styles.btnBlue,
                      liquidGlassBlueBtn,
                      { flex: 1 },
                      submitting && styles.btnDisabled,
                    ]}
                    disabled={submitting}
                    onPress={handleSaveReport}
                  >
                    <Text style={styles.btnText}>
                      {submitting
                        ? 'Menyimpan...'
                        : editingId !== null
                        ? 'Simpan Perubahan'
                        : 'Kirim Laporan'}
                    </Text>
                  </LiquidButton>

                  {editingId !== null && (
                    <LiquidButton
                      style={[styles.btnOutline, liquidGlassOutlineBtn, { paddingHorizontal: 16 }]}
                      onPress={resetForm}
                    >
                      <Text style={styles.btnOutlineText}>Batal</Text>
                    </LiquidButton>
                  )}
                </View>
              </View>
            }
            ListEmptyComponent={
              <View style={[styles.emptyBox, liquidGlassPanel]}>
                <Text style={styles.emptyTitle}>Belum ada laporan Anda</Text>
                <Text style={styles.emptySub}>
                  Gunakan formulir di atas untuk melaporkan barang hilang atau temuan.
                </Text>
              </View>
            }
            renderItem={({ item }) => (
              <View style={[styles.card, liquidGlassPanel]}>
                <View style={styles.thumbBox}>
                  <Image
                    source={{ uri: item.image }}
                    style={styles.thumb}
                    resizeMode="cover"
                  />
                </View>
                <View style={styles.info}>
                  <View>
                    <View style={styles.cardTopRow}>
                      <Text style={styles.categoryBadge}>{item.location}</Text>
                      {renderStatusBadge(item.status)}
                    </View>
                    <Text style={styles.cardTitle} numberOfLines={1}>
                      {item.title}
                    </Text>
                    <Text style={styles.cardMeta}>📱 WA: {item.reporterPhone}</Text>
                    <Text style={styles.cardBody} numberOfLines={2}>
                      {item.description}
                    </Text>
                  </View>

                  <View style={styles.actions}>
                    <LiquidButton
                      style={[styles.btnEdit, liquidGlassOutlineBtn]}
                      onPress={() => startEdit(item)}
                    >
                      <Text style={styles.editText}>Edit</Text>
                    </LiquidButton>
                    <LiquidButton
                      style={[styles.btnDelete, liquidGlassDangerBtn]}
                      onPress={() =>
                        Alert.alert(
                          'Hapus Laporan',
                          `Yakin ingin menghapus "${item.title}"?`,
                          [
                            { text: 'Batal', style: 'cancel' },
                            {
                              text: 'Hapus',
                              style: 'destructive',
                              onPress: () => handleDelete(item.id),
                            },
                          ]
                        )
                      }
                    >
                      <Text style={styles.delText}>Hapus</Text>
                    </LiquidButton>
                  </View>
                </View>
              </View>
            )}
          />
        )}

        {/* ================= TAB 4: PROFIL & KOTAK MASUK ================= */}
        {activeTab === 'profil' && (
          <ScrollView contentContainerStyle={{ paddingBottom: 115 }}>
            <View style={[styles.detailCard, liquidGlassPanel]}>
              <View style={{ alignItems: 'center', marginBottom: 16 }}>
                <View
                  style={[
                    liquidGlassOutlineBtn,
                    {
                      width: 68,
                      height: 68,
                      borderRadius: 34,
                      justifyContent: 'center',
                      alignItems: 'center',
                      marginBottom: 10,
                    },
                  ]}
                >
                  <Ionicons name="person" size={32} color="#2563EB" />
                </View>
                <Text style={styles.authTitle}>{user.name}</Text>
                <Text style={styles.cardMeta}>NIM: {user.nim}</Text>
              </View>

              {isEditingProfile ? (
                <View style={{ marginBottom: 8 }}>
                  <Text style={styles.label}>Nama Lengkap</Text>
                  <TextInput
                    style={styles.input}
                    value={editProfileName}
                    onChangeText={setEditProfileName}
                    placeholder="Nama lengkap..."
                  />
                  <Text style={styles.label}>Nomor WhatsApp</Text>
                  <TextInput
                    style={styles.input}
                    value={editProfilePhone}
                    onChangeText={setEditProfilePhone}
                    placeholder="Nomor WhatsApp..."
                    keyboardType="phone-pad"
                  />
                  <View style={{ flexDirection: 'row', gap: 8, marginTop: 4 }}>
                    <LiquidButton
                      style={[styles.btnBlue, liquidGlassBlueBtn, { flex: 1 }]}
                      onPress={async () => {
                        if (!editProfileName.trim() || !editProfilePhone.trim()) {
                          showFlash('Nama dan Nomor WA tidak boleh kosong.', 'error');
                          return;
                        }
                        const newPhone = editProfilePhone.trim();
                        const newName = editProfileName.trim();

                        const { error: updateErr } = await supabase
                          .from('users')
                          .update({ name: newName, phone: newPhone })
                          .eq('nim', user.nim);

                        if (updateErr) {
                          showFlash('Gagal update ke cloud: ' + updateErr.message, 'error');
                          return;
                        }

                        setUser((prev) => ({
                          ...prev,
                          name: newName,
                          phone: newPhone,
                        }));
                        setReporterPhone(newPhone);
                        setItems((prev) =>
                          prev.map((item) =>
                            item.isMine
                              ? { ...item, reporterName: newName, reporterPhone: newPhone }
                              : item
                          )
                        );
                        setIsEditingProfile(false);
                        showFlash('Profil & Nomor WhatsApp diperbarui di cloud!');
                      }}
                    >
                      <Text style={styles.btnText}>Simpan Profil</Text>
                    </LiquidButton>
                    <LiquidButton
                      style={[styles.btnOutline, liquidGlassOutlineBtn, { paddingHorizontal: 16 }]}
                      onPress={() => {
                        setEditProfileName(user.name);
                        setEditProfilePhone(user.phone);
                        setIsEditingProfile(false);
                      }}
                    >
                      <Text style={styles.btnOutlineText}>Batal</Text>
                    </LiquidButton>
                  </View>
                </View>
              ) : (
                <>
                  <View style={styles.detailRow}>
                    <Text style={styles.detailLabel}>Email Kampus</Text>
                    <Text style={styles.detailValue}>{user.email}</Text>
                  </View>
                  <View style={styles.detailRow}>
                    <Text style={styles.detailLabel}>Nomor WhatsApp</Text>
                    <Text style={styles.detailValue}>{user.phone}</Text>
                  </View>
                  <View style={styles.detailRow}>
                    <Text style={styles.detailLabel}>Total Laporan Saya</Text>
                    <Text style={styles.detailValue}>{myItems.length} Laporan</Text>
                  </View>

                  <LiquidButton
                    style={[styles.btnOutline, liquidGlassOutlineBtn, { marginTop: 16 }]}
                    onPress={() => {
                      setEditProfileName(user.name);
                      setEditProfilePhone(user.phone);
                      setIsEditingProfile(true);
                    }}
                  >
                    <Text style={styles.btnOutlineText}>Edit Nama & Nomor WhatsApp</Text>
                  </LiquidButton>
                </>
              )}

              <LiquidButton
                style={[
                  styles.btnDelete,
                  liquidGlassDangerBtn,
                  { marginTop: 12, paddingVertical: 12, alignItems: 'center' },
                ]}
                onPress={() => {
                  resetAuthInputs();
                  setAuthScreen('main');
                }}
              >
                <Text style={[styles.delText, { fontSize: 13.5 }]}>Keluar dari Akun</Text>
              </LiquidButton>
            </View>

            <View style={[styles.detailCard, liquidGlassPanel, { marginTop: 0 }]}>
              <Text style={[styles.formTitle, { marginBottom: 4 }]}>
                Kotak Masuk & Chat ({chatThreads.length})
              </Text>
              <Text style={[styles.cardMeta, { marginBottom: 12 }]}>
                Ketuk percakapan di bawah untuk membalas pesan secara langsung.
              </Text>

              {chatThreads.map((thread) => {
                const lastMsg = thread.messages[thread.messages.length - 1];
                return (
                  <LiquidButton
                    key={thread.id}
                    style={[
                      liquidGlassOutlineBtn,
                      {
                        padding: 13,
                        borderRadius: 14,
                        marginBottom: 10,
                      },
                    ]}
                    onPress={() => {
                      setActiveThreadId(thread.id);
                      setSubScreen('chat_room');
                    }}
                  >
                    <View
                      style={{
                        flexDirection: 'row',
                        justifyContent: 'space-between',
                        alignItems: 'center',
                        marginBottom: 4,
                      }}
                    >
                      <Text style={{ fontSize: 13.5, fontWeight: '800', color: '#0F172A' }}>
                        {thread.partnerName}
                      </Text>
                      <Text style={{ fontSize: 11, color: '#64748B' }}>
                        {lastMsg?.time}
                      </Text>
                    </View>

                    <Text
                      style={{
                        fontSize: 11.5,
                        fontWeight: '700',
                        color: '#2563EB',
                        marginBottom: 4,
                      }}
                      numberOfLines={1}
                    >
                      📦 {thread.itemTitle}
                    </Text>

                    <Text
                      style={{ fontSize: 12.5, color: '#334155', marginBottom: 8 }}
                      numberOfLines={2}
                    >
                      <Text style={{ fontWeight: '700' }}>{lastMsg?.senderName}: </Text>
                      {lastMsg?.text}
                    </Text>

                    <View
                      style={{
                        flexDirection: 'row',
                        justifyContent: 'space-between',
                        alignItems: 'center',
                        paddingTop: 8,
                        borderTopWidth: 1,
                        borderTopColor: '#E2E8F0',
                      }}
                    >
                      <Text style={{ fontSize: 11.5, color: '#64748B' }}>
                        {thread.messages.length} pesan dalam obrolan
                      </Text>
                      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 4 }}>
                        <Ionicons name="chatbubble-ellipses" size={14} color="#2563EB" />
                        <Text
                          style={{ fontSize: 12, fontWeight: '700', color: '#2563EB' }}
                        >
                          Balas Chat
                        </Text>
                      </View>
                    </View>
                  </LiquidButton>
                );
              })}
            </View>
          </ScrollView>
        )}

        {/* ================= FLOATING LIQUID GLASS BOTTOM BAR (MENGIKUTI JARI) ================= */}
        <View
          {...bottomBarPanResponder.panHandlers}
          onLayout={(e) => setBarWidth(e.nativeEvent.layout.width)}
          style={[
            liquidGlassPanel,
            {
              position: 'absolute',
              bottom: 14,
              left: 14,
              right: 14,
              flexDirection: 'row',
              alignItems: 'center',
              paddingVertical: 7,
              paddingHorizontal: 8,
              borderRadius: 30,
            },
            Platform.OS === 'web' ? ({ touchAction: 'none', userSelect: 'none' } as any) : {},
          ]}
        >
          {/* Kapsul Indikator Liquid Glass yang Bergeser Mengikuti Jari */}
          <Animated.View
            pointerEvents="none"
            style={[
              liquidIndicatorStyle,
              {
                position: 'absolute',
                left: 8,
                top: 6,
                bottom: 6,
                borderRadius: 24,
                width: itemWidth,
                transform: [{ translateX: tabAnimX }, { scale: tabScale }],
              },
            ]}
          />

          <TouchableOpacity
            style={{
              flex: 1,
              alignItems: 'center',
              justifyContent: 'center',
              paddingVertical: 6,
              borderRadius: 22,
              gap: 3,
              zIndex: 2,
            }}
            activeOpacity={0.85}
            onPress={() => switchTabSmooth('beranda')}
          >
            <Ionicons
              name={activeTab === 'beranda' ? 'home' : 'home-outline'}
              size={20}
              color={activeTab === 'beranda' ? '#FFFFFF' : '#475569'}
            />
            <Text
              style={{
                fontSize: 10.5,
                fontWeight: activeTab === 'beranda' ? '800' : '600',
                color: activeTab === 'beranda' ? '#FFFFFF' : '#475569',
              }}
            >
              Beranda
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={{
              flex: 1,
              alignItems: 'center',
              justifyContent: 'center',
              paddingVertical: 6,
              borderRadius: 22,
              gap: 3,
              zIndex: 2,
            }}
            activeOpacity={0.85}
            onPress={() => switchTabSmooth('cari')}
          >
            <Ionicons
              name={activeTab === 'cari' ? 'search' : 'search-outline'}
              size={20}
              color={activeTab === 'cari' ? '#FFFFFF' : '#475569'}
            />
            <Text
              style={{
                fontSize: 10.5,
                fontWeight: activeTab === 'cari' ? '800' : '600',
                color: activeTab === 'cari' ? '#FFFFFF' : '#475569',
              }}
            >
              Pencarian
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={{
              flex: 1,
              alignItems: 'center',
              justifyContent: 'center',
              paddingVertical: 6,
              borderRadius: 22,
              gap: 3,
              zIndex: 2,
            }}
            activeOpacity={0.85}
            onPress={() => switchTabSmooth('laporan')}
          >
            <Ionicons
              name={activeTab === 'laporan' ? 'document-text' : 'document-text-outline'}
              size={20}
              color={activeTab === 'laporan' ? '#FFFFFF' : '#475569'}
            />
            <Text
              style={{
                fontSize: 10.5,
                fontWeight: activeTab === 'laporan' ? '800' : '600',
                color: activeTab === 'laporan' ? '#FFFFFF' : '#475569',
              }}
            >
              Laporan Saya
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={{
              flex: 1,
              alignItems: 'center',
              justifyContent: 'center',
              paddingVertical: 6,
              borderRadius: 22,
              gap: 3,
              zIndex: 2,
            }}
            activeOpacity={0.85}
            onPress={() => switchTabSmooth('profil')}
          >
            <Ionicons
              name={activeTab === 'profil' ? 'person' : 'person-outline'}
              size={20}
              color={activeTab === 'profil' ? '#FFFFFF' : '#475569'}
            />
            <Text
              style={{
                fontSize: 10.5,
                fontWeight: activeTab === 'profil' ? '800' : '600',
                color: activeTab === 'profil' ? '#FFFFFF' : '#475569',
              }}
            >
              Profil
            </Text>
          </TouchableOpacity>
        </View>
      </View>
    </SafeAreaView>
  );
}