const express = require('express');
const session = require('express-session');
const bcrypt = require('bcryptjs');
const { v4: uuidv4 } = require('uuid');
const methodOverride = require('method-override');
const path = require('path');
const multer = require('multer');
const fs = require('fs');

const app = express();
const PORT = process.env.PORT || 3000;

// ─── Storage ──────────────────────────────────────────────────────────────────
const uploadDir = path.join(__dirname, 'public', 'uploads');
if (!fs.existsSync(uploadDir)) fs.mkdirSync(uploadDir, { recursive: true });

const storage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, uploadDir),
  filename: (req, file, cb) => cb(null, Date.now() + '-' + file.originalname)
});
const upload = multer({ storage });

// ─── In-memory Database ────────────────────────────────────────────────────────
let db = {
  users: [
    { id: 'u1', name: 'Admin MotoShop', email: 'admin@motoshop.vn', password: bcrypt.hashSync('admin123', 10), role: 'admin', phone: '0901234567', avatar: '', locked: false, createdAt: new Date('2024-01-01') },
    { id: 'u2', name: 'Nguyễn Văn A', email: 'user@motoshop.vn', password: bcrypt.hashSync('user123', 10), role: 'user', phone: '0912345678', avatar: '', locked: false, createdAt: new Date('2024-03-15') },
    { id: 'u3', name: 'Trần Thị B', email: 'tranb@gmail.com', password: bcrypt.hashSync('user123', 10), role: 'user', phone: '0923456789', avatar: '', locked: false, createdAt: new Date('2024-05-10') }
  ],
  addresses: [
    { id: 'a1', userId: 'u2', name: 'Nguyễn Văn A', phone: '0912345678', address: '123 Nguyễn Huệ', ward: 'Bến Nghé', district: 'Quận 1', city: 'TP. Hồ Chí Minh', isDefault: true }
  ],
  categories: [
    { id: 'c1', name: 'Xe Đua', slug: 'xe-dua', icon: '🏎️', description: 'Xe đua tốc độ cao' },
    { id: 'c2', name: 'Xe Địa Hình', slug: 'xe-dia-hinh', icon: '🏍️', description: 'Xe off-road mạnh mẽ' },
    { id: 'c3', name: 'Xe Tay Ga', slug: 'xe-tay-ga', icon: '🛵', description: 'Xe tay ga tiện lợi' },
    { id: 'c4', name: 'Xe Côn', slug: 'xe-con', icon: '🏍️', description: 'Xe số côn tay thể thao' },
    { id: 'c5', name: 'Xe Điện', slug: 'xe-dien', icon: '⚡', description: 'Xe điện thân thiện môi trường' }
  ],
  brands: [
    { id: 'b1', name: 'Honda', slug: 'honda', logo: '' },
    { id: 'b2', name: 'Yamaha', slug: 'yamaha', logo: '' },
    { id: 'b3', name: 'Suzuki', slug: 'suzuki', logo: '' },
    { id: 'b4', name: 'Kawasaki', slug: 'kawasaki', logo: '' },
    { id: 'b5', name: 'Ducati', slug: 'ducati', logo: '' },
    { id: 'b6', name: 'BMW', slug: 'bmw', logo: '' }
  ],
  products: [
    { id: 'p1', name: 'Honda CBR600RR', slug: 'honda-cbr600rr', categoryId: 'c1', brandId: 'b1', price: 285000000, salePrice: 265000000, stock: 5, sold: 42, images: ['cbr600rr.jpg'], description: 'Siêu xe Honda CBR600RR với động cơ 600cc mạnh mẽ, thiết kế thể thao đỉnh cao. Trang bị công nghệ Racing mới nhất.', specs: { engine: '599cc, 4 xi-lanh thẳng hàng', power: '120 HP', torque: '66 Nm', weight: '187 kg', topSpeed: '260 km/h' }, featured: true, isNew: true, active: true, createdAt: new Date('2024-06-01') },
    { id: 'p2', name: 'Yamaha R1', slug: 'yamaha-r1', categoryId: 'c1', brandId: 'b2', price: 520000000, salePrice: 499000000, stock: 3, sold: 28, images: ['r1.jpg'], description: 'Huyền thoại Yamaha YZF-R1 với công nghệ MotoGP trực tiếp áp dụng. Hệ thống điện tử tiên tiến nhất phân khúc.', specs: { engine: '998cc, 4 xi-lanh', power: '200 HP', torque: '113 Nm', weight: '199 kg', topSpeed: '299 km/h' }, featured: true, isNew: false, active: true, createdAt: new Date('2024-05-15') },
    { id: 'p3', name: 'Kawasaki KX450', slug: 'kawasaki-kx450', categoryId: 'c2', brandId: 'b4', price: 185000000, salePrice: null, stock: 8, sold: 19, images: ['kx450.jpg'], description: 'Vua địa hình Kawasaki KX450, chinh phục mọi địa hình khắc nghiệt. Khung thép nhẹ, hệ thống treo dài.', specs: { engine: '449cc, đơn xi-lanh', power: '55 HP', torque: '49 Nm', weight: '110 kg', topSpeed: '130 km/h' }, featured: true, isNew: true, active: true, createdAt: new Date('2024-07-01') },
    { id: 'p4', name: 'Honda Air Blade 160', slug: 'honda-air-blade-160', categoryId: 'c3', brandId: 'b1', price: 52000000, salePrice: 49500000, stock: 25, sold: 156, images: ['airblade.jpg'], description: 'Honda Air Blade 160 thế hệ mới với động cơ eSP+ tiết kiệm nhiên liệu. Thiết kế sporty, công nghệ Smart Key.', specs: { engine: '157cc, đơn xi-lanh', power: '15.5 HP', torque: '14.7 Nm', weight: '115 kg', topSpeed: '115 km/h' }, featured: true, isNew: true, active: true, createdAt: new Date('2024-07-10') },
    { id: 'p5', name: 'Yamaha Exciter 155', slug: 'yamaha-exciter-155', categoryId: 'c4', brandId: 'b2', price: 48500000, salePrice: 46000000, stock: 18, sold: 203, images: ['exciter.jpg'], description: 'Yamaha Exciter 155 VVA - Không có đối thủ! Động cơ VVA 155cc, phanh ABS, đèn LED full.', specs: { engine: '155cc, VVA', power: '18.9 HP', torque: '14.7 Nm', weight: '119 kg', topSpeed: '130 km/h' }, featured: false, isNew: false, active: true, createdAt: new Date('2024-04-01') },
    { id: 'p6', name: 'Ducati Panigale V4', slug: 'ducati-panigale-v4', categoryId: 'c1', brandId: 'b5', price: 980000000, salePrice: 950000000, stock: 2, sold: 7, images: ['panigale.jpg'], description: 'Siêu phẩm Ducati Panigale V4 - Đỉnh cao công nghệ Ý. Động cơ Desmosedici Stradale V4.', specs: { engine: '1103cc, V4', power: '214 HP', torque: '124 Nm', weight: '198 kg', topSpeed: '305 km/h' }, featured: true, isNew: false, active: true, createdAt: new Date('2024-02-20') },
    { id: 'p7', name: 'VinFast Feliz S', slug: 'vinfast-feliz-s', categoryId: 'c5', brandId: 'b1', price: 28500000, salePrice: 25000000, stock: 30, sold: 89, images: ['feliz.jpg'], description: 'Xe máy điện VinFast Feliz S, phạm vi 150km/lần sạc. Thân thiện môi trường, tiết kiệm chi phí vận hành.', specs: { engine: 'Motor điện', power: '4 kW', torque: '140 Nm', weight: '88 kg', topSpeed: '90 km/h' }, featured: false, isNew: true, active: true, createdAt: new Date('2024-07-15') },
    { id: 'p8', name: 'BMW S1000RR', slug: 'bmw-s1000rr', categoryId: 'c1', brandId: 'b6', price: 750000000, salePrice: null, stock: 2, sold: 11, images: ['s1000rr.jpg'], description: 'BMW S1000RR – siêu mô tô Đức với công nghệ điện tử toàn diện. ShiftCam, Launch Control, ABS Pro.', specs: { engine: '999cc, 4 xi-lanh', power: '210 HP', torque: '113 Nm', weight: '197 kg', topSpeed: '299 km/h' }, featured: true, isNew: false, active: true, createdAt: new Date('2024-03-10') },
    { id: 'p9', name: 'Suzuki GSX-R1000', slug: 'suzuki-gsx-r1000', categoryId: 'c1', brandId: 'b3', price: 468000000, salePrice: 445000000, stock: 4, sold: 15, images: ['gsxr.jpg'], description: 'Suzuki GSX-R1000 - Born on the racetrack. Thiết kế khí động học cùng công nghệ MotoGP.', specs: { engine: '999.8cc, 4 xi-lanh', power: '202 HP', torque: '117 Nm', weight: '203 kg', topSpeed: '299 km/h' }, featured: false, isNew: false, active: true, createdAt: new Date('2024-01-15') },
    { id: 'p10', name: 'Honda Winner X 150', slug: 'honda-winner-x-150', categoryId: 'c4', brandId: 'b1', price: 46900000, salePrice: 44500000, stock: 22, sold: 178, images: ['winner.jpg'], description: 'Honda Winner X 150 - Phong cách thể thao, mạnh mẽ với động cơ 150cc, phanh ABS tùy chọn.', specs: { engine: '149.16cc, đơn xi-lanh', power: '14.8 HP', torque: '13.6 Nm', weight: '118 kg', topSpeed: '120 km/h' }, featured: false, isNew: false, active: true, createdAt: new Date('2024-06-20') }
  ],
  reviews: [
    { id: 'r1', productId: 'p1', userId: 'u2', rating: 5, comment: 'Xe tuyệt vời, mạnh mẽ và đẹp. Rất hài lòng với sản phẩm!', createdAt: new Date('2024-06-15') },
    { id: 'r2', productId: 'p4', userId: 'u2', rating: 4, comment: 'Air Blade đi rất ngon, tiết kiệm xăng. Giá hơi cao nhưng xứng đáng.', createdAt: new Date('2024-07-20') }
  ],
  orders: [
    { id: 'o1', userId: 'u2', orderCode: 'MS240001', items: [{ productId: 'p4', name: 'Honda Air Blade 160', price: 49500000, qty: 1 }], subtotal: 49500000, discount: 2000000, shipping: 500000, total: 48000000, couponCode: 'SALE10', address: { name: 'Nguyễn Văn A', phone: '0912345678', address: '123 Nguyễn Huệ, Quận 1, TP.HCM' }, shippingMethod: 'standard', status: 'completed', paymentMethod: 'cod', createdAt: new Date('2024-07-01') },
    { id: 'o2', userId: 'u2', orderCode: 'MS240002', items: [{ productId: 'p1', name: 'Honda CBR600RR', price: 265000000, qty: 1 }], subtotal: 265000000, discount: 0, shipping: 0, total: 265000000, couponCode: null, address: { name: 'Nguyễn Văn A', phone: '0912345678', address: '123 Nguyễn Huệ, Quận 1, TP.HCM' }, shippingMethod: 'express', status: 'shipping', paymentMethod: 'transfer', createdAt: new Date('2024-07-15') }
  ],
  coupons: [
    { id: 'cp1', code: 'SALE10', type: 'percent', value: 10, minOrder: 10000000, maxDiscount: 5000000, usageLimit: 100, usedCount: 45, active: true, expiresAt: new Date('2024-12-31') },
    { id: 'cp2', code: 'NEWUSER', type: 'fixed', value: 500000, minOrder: 5000000, maxDiscount: null, usageLimit: 50, usedCount: 12, active: true, expiresAt: new Date('2024-12-31') },
    { id: 'cp3', code: 'FREESHIP', type: 'shipping', value: 100, minOrder: 20000000, maxDiscount: null, usageLimit: 200, usedCount: 88, active: true, expiresAt: new Date('2024-11-30') }
  ],
  posts: [
    { id: 'post1', title: 'Top 10 Xe Mô Tô Đáng Mua Nhất Năm 2024', slug: 'top-10-xe-mo-to-2024', thumbnail: '', excerpt: 'Khám phá những mẫu xe mô tô được đánh giá cao nhất trong năm 2024, từ xe côn tay đến superbike hạng nặng.', content: '<p>Năm 2024 chứng kiến sự ra mắt của nhiều mẫu xe mô tô đột phá...</p>', category: 'review', author: 'Admin MotoShop', views: 1234, active: true, createdAt: new Date('2024-07-01') },
    { id: 'post2', title: 'Hướng Dẫn Bảo Dưỡng Xe Mô Tô Đúng Cách', slug: 'bao-duong-xe-mo-to', thumbnail: '', excerpt: 'Những kinh nghiệm bảo dưỡng xe mô tô giúp xe luôn hoạt động tốt và tiết kiệm chi phí sửa chữa.', content: '<p>Bảo dưỡng định kỳ là yếu tố quan trọng để xe mô tô hoạt động bền bỉ...</p>', category: 'tips', author: 'Admin MotoShop', views: 856, active: true, createdAt: new Date('2024-07-10') },
    { id: 'post3', title: 'Yamaha R1 2024 - Siêu Phẩm MotoGP Đường Phố', slug: 'yamaha-r1-2024-review', thumbnail: '', excerpt: 'Đánh giá chi tiết Yamaha R1 2024 - những thay đổi đáng chú ý và cảm giác lái thực tế.', content: '<p>Yamaha R1 2024 đến với những nâng cấp đáng kể về hệ thống điện tử...</p>', category: 'review', author: 'Admin MotoShop', views: 2103, active: true, createdAt: new Date('2024-07-18') },
    { id: 'post4', title: 'Xu Hướng Xe Điện 2024: VinFast và Tương Lai', slug: 'xe-dien-2024-vinfast', thumbnail: '', excerpt: 'Xe điện đang dần thay thế xe xăng, cùng khám phá những mẫu xe điện nổi bật nhất hiện nay.', content: '<p>Xu hướng xe điện đang ngày càng phổ biến tại Việt Nam...</p>', category: 'news', author: 'Admin MotoShop', views: 678, active: true, createdAt: new Date('2024-07-20') }
  ],
  favorites: [],
  carts: []
};

// ─── Middleware ────────────────────────────────────────────────────────────────
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(methodOverride('_method'));
app.use(express.static(path.join(__dirname, 'public')));
app.use(session({ secret: 'motoshop-secret-2024', resave: false, saveUninitialized: false, cookie: { maxAge: 7 * 24 * 60 * 60 * 1000 } }));

// ─── View Engine ───────────────────────────────────────────────────────────────
app.set('view engine', 'html');
app.engine('html', require('fs').readFileSync ? (filePath, options, cb) => {
  try {
    let html = require('fs').readFileSync(filePath, 'utf8');
    // simple template rendering
    html = html.replace(/\{\{([^}]+)\}\}/g, (m, key) => {
      const keys = key.trim().split('.');
      let val = options;
      for (const k of keys) val = val?.[k];
      return val ?? '';
    });
    cb(null, html);
  } catch (e) { cb(e); }
} : null);
app.set('views', path.join(__dirname, 'views'));

// ─── Auth Middleware ───────────────────────────────────────────────────────────
const authMiddleware = (req, res, next) => {
  if (!req.session.userId) return res.redirect('/login?redirect=' + req.originalUrl);
  next();
};
const adminMiddleware = (req, res, next) => {
  const user = db.users.find(u => u.id === req.session.userId);
  if (!user || user.role !== 'admin') return res.redirect('/');
  next();
};

// ─── Helpers ──────────────────────────────────────────────────────────────────
const formatVND = (n) => new Intl.NumberFormat('vi-VN').format(n) + ' ₫';
const getUser = (req) => db.users.find(u => u.id === req.session.userId) || null;
const getCart = (req) => {
  if (!req.session.userId) return req.session.cart || [];
  return db.carts.filter(c => c.userId === req.session.userId);
};
const getCartCount = (req) => getCart(req).reduce((s, i) => s + i.qty, 0);

// ─── Routes ────────────────────────────────────────────────────────────────────

// API: Get DB state (for SPA usage)
app.get('/api/db', (req, res) => {
  const user = getUser(req);
  res.json({
    categories: db.categories,
    brands: db.brands,
    products: db.products,
    posts: db.posts,
    cart: getCart(req),
    favorites: user ? db.favorites.filter(f => f.userId === user.id).map(f => f.productId) : [],
    user: user ? { id: user.id, name: user.name, email: user.email, role: user.role, phone: user.phone, avatar: user.avatar } : null,
    cartCount: getCartCount(req)
  });
});

// AUTH
app.post('/api/auth/login', (req, res) => {
  const { email, password } = req.body;
  const user = db.users.find(u => u.email === email);
  if (!user || !bcrypt.compareSync(password, user.password)) return res.json({ ok: false, msg: 'Email hoặc mật khẩu không đúng' });
  if (user.locked) return res.json({ ok: false, msg: 'Tài khoản đã bị khóa' });
  req.session.userId = user.id;
  res.json({ ok: true, user: { id: user.id, name: user.name, role: user.role }, redirect: user.role === 'admin' ? '/admin' : '/' });
});

app.post('/api/auth/register', (req, res) => {
  const { name, email, password, phone } = req.body;
  if (db.users.find(u => u.email === email)) return res.json({ ok: false, msg: 'Email đã được sử dụng' });
  const user = { id: uuidv4(), name, email, password: bcrypt.hashSync(password, 10), role: 'user', phone, avatar: '', locked: false, createdAt: new Date() };
  db.users.push(user);
  req.session.userId = user.id;
  res.json({ ok: true, user: { id: user.id, name: user.name, role: user.role } });
});

app.post('/api/auth/logout', (req, res) => {
  req.session.destroy();
  res.json({ ok: true });
});

// PRODUCTS API
app.get('/api/products', (req, res) => {
  let products = db.products.filter(p => p.active);
  const { category, brand, search, sort, featured, isNew, limit } = req.query;
  if (category) products = products.filter(p => {
    const cat = db.categories.find(c => c.id === category || c.slug === category);
    return cat && p.categoryId === cat.id;
  });
  if (brand) products = products.filter(p => {
    const b = db.brands.find(b => b.id === brand || b.slug === brand);
    return b && p.brandId === b.id;
  });
  if (search) products = products.filter(p => p.name.toLowerCase().includes(search.toLowerCase()));
  if (featured === 'true') products = products.filter(p => p.featured);
  if (isNew === 'true') products = products.filter(p => p.isNew);
  if (sort === 'price_asc') products.sort((a, b) => (a.salePrice || a.price) - (b.salePrice || b.price));
  else if (sort === 'price_desc') products.sort((a, b) => (b.salePrice || b.price) - (a.salePrice || a.price));
  else if (sort === 'bestseller') products.sort((a, b) => b.sold - a.sold);
  else if (sort === 'newest') products.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
  if (limit) products = products.slice(0, parseInt(limit));
  res.json(products.map(p => ({
    ...p,
    categoryName: db.categories.find(c => c.id === p.categoryId)?.name,
    brandName: db.brands.find(b => b.id === p.brandId)?.name,
    priceFormatted: formatVND(p.salePrice || p.price),
    originalPriceFormatted: p.salePrice ? formatVND(p.price) : null,
    discountPercent: p.salePrice ? Math.round((1 - p.salePrice / p.price) * 100) : 0
  })));
});

app.get('/api/products/:id', (req, res) => {
  const p = db.products.find(p => p.id === req.params.id || p.slug === req.params.id);
  if (!p) return res.status(404).json({ msg: 'Không tìm thấy sản phẩm' });
  const user = getUser(req);
  const reviews = db.reviews.filter(r => r.productId === p.id).map(r => ({
    ...r,
    userName: db.users.find(u => u.id === r.userId)?.name || 'Ẩn danh'
  }));
  const avgRating = reviews.length ? (reviews.reduce((s, r) => s + r.rating, 0) / reviews.length).toFixed(1) : 0;
  const canReview = user ? db.orders.some(o => o.userId === user.id && o.status === 'completed' && o.items.some(i => i.productId === p.id) && !db.reviews.some(r => r.productId === p.id && r.userId === user.id)) : false;
  res.json({
    ...p,
    categoryName: db.categories.find(c => c.id === p.categoryId)?.name,
    brandName: db.brands.find(b => b.id === p.brandId)?.name,
    priceFormatted: formatVND(p.salePrice || p.price),
    originalPriceFormatted: p.salePrice ? formatVND(p.price) : null,
    discountPercent: p.salePrice ? Math.round((1 - p.salePrice / p.price) * 100) : 0,
    reviews, avgRating, canReview,
    isFavorite: user ? db.favorites.some(f => f.userId === user.id && f.productId === p.id) : false
  });
});

// REVIEWS
app.post('/api/reviews', authMiddleware, (req, res) => {
  const { productId, rating, comment } = req.body;
  const user = getUser(req);
  const canReview = db.orders.some(o => o.userId === user.id && o.status === 'completed' && o.items.some(i => i.productId === productId) && !db.reviews.some(r => r.productId === productId && r.userId === user.id));
  if (!canReview) return res.json({ ok: false, msg: 'Bạn cần mua sản phẩm để đánh giá' });
  const review = { id: uuidv4(), productId, userId: user.id, rating: parseInt(rating), comment, createdAt: new Date() };
  db.reviews.push(review);
  res.json({ ok: true, review: { ...review, userName: user.name } });
});

// FAVORITES
app.post('/api/favorites/:productId', authMiddleware, (req, res) => {
  const user = getUser(req);
  const { productId } = req.params;
  const idx = db.favorites.findIndex(f => f.userId === user.id && f.productId === productId);
  if (idx >= 0) { db.favorites.splice(idx, 1); return res.json({ ok: true, isFavorite: false }); }
  db.favorites.push({ id: uuidv4(), userId: user.id, productId });
  res.json({ ok: true, isFavorite: true });
});

app.get('/api/favorites', authMiddleware, (req, res) => {
  const user = getUser(req);
  const favProductIds = db.favorites.filter(f => f.userId === user.id).map(f => f.productId);
  const products = db.products.filter(p => favProductIds.includes(p.id)).map(p => ({
    ...p,
    priceFormatted: formatVND(p.salePrice || p.price),
    originalPriceFormatted: p.salePrice ? formatVND(p.price) : null
  }));
  res.json(products);
});

// CART
app.get('/api/cart', (req, res) => {
  const cart = getCart(req);
  const items = cart.map(c => {
    const p = db.products.find(p => p.id === c.productId);
    return p ? { ...c, product: { ...p, priceFormatted: formatVND(p.salePrice || p.price) } } : null;
  }).filter(Boolean);
  const subtotal = items.reduce((s, i) => s + (i.product.salePrice || i.product.price) * i.qty, 0);
  res.json({ items, subtotal, subtotalFormatted: formatVND(subtotal) });
});

app.post('/api/cart', (req, res) => {
  const { productId, qty = 1 } = req.body;
  const product = db.products.find(p => p.id === productId);
  if (!product) return res.json({ ok: false, msg: 'Sản phẩm không tồn tại' });
  if (req.session.userId) {
    const existing = db.carts.find(c => c.userId === req.session.userId && c.productId === productId);
    if (existing) existing.qty += parseInt(qty);
    else db.carts.push({ id: uuidv4(), userId: req.session.userId, productId, qty: parseInt(qty) });
  } else {
    if (!req.session.cart) req.session.cart = [];
    const existing = req.session.cart.find(c => c.productId === productId);
    if (existing) existing.qty += parseInt(qty);
    else req.session.cart.push({ id: uuidv4(), productId, qty: parseInt(qty) });
  }
  res.json({ ok: true, cartCount: getCartCount(req) });
});

app.put('/api/cart/:id', (req, res) => {
  const { qty } = req.body;
  if (req.session.userId) {
    const item = db.carts.find(c => c.id === req.params.id && c.userId === req.session.userId);
    if (item) { if (qty <= 0) db.carts.splice(db.carts.indexOf(item), 1); else item.qty = parseInt(qty); }
  } else {
    const item = (req.session.cart || []).find(c => c.id === req.params.id);
    if (item) { if (qty <= 0) req.session.cart.splice(req.session.cart.indexOf(item), 1); else item.qty = parseInt(qty); }
  }
  res.json({ ok: true, cartCount: getCartCount(req) });
});

app.delete('/api/cart/:id', (req, res) => {
  if (req.session.userId) db.carts = db.carts.filter(c => !(c.id === req.params.id && c.userId === req.session.userId));
  else if (req.session.cart) req.session.cart = req.session.cart.filter(c => c.id !== req.params.id);
  res.json({ ok: true, cartCount: getCartCount(req) });
});

// COUPON CHECK
app.post('/api/coupon/check', (req, res) => {
  const { code, subtotal } = req.body;
  const coupon = db.coupons.find(c => c.code === code && c.active && new Date(c.expiresAt) > new Date());
  if (!coupon) return res.json({ ok: false, msg: 'Mã giảm giá không hợp lệ hoặc đã hết hạn' });
  if (coupon.usedCount >= coupon.usageLimit) return res.json({ ok: false, msg: 'Mã giảm giá đã hết lượt sử dụng' });
  if (subtotal < coupon.minOrder) return res.json({ ok: false, msg: `Đơn hàng tối thiểu ${formatVND(coupon.minOrder)} để áp dụng mã này` });
  let discount = 0;
  if (coupon.type === 'percent') discount = Math.min(subtotal * coupon.value / 100, coupon.maxDiscount || Infinity);
  else if (coupon.type === 'fixed') discount = coupon.value;
  else if (coupon.type === 'shipping') discount = 0; // handled in checkout
  res.json({ ok: true, coupon, discount, discountFormatted: formatVND(discount), msg: `Áp dụng thành công! Giảm ${formatVND(discount)}` });
});

// ORDERS
app.post('/api/orders', authMiddleware, (req, res) => {
  const user = getUser(req);
  const { addressId, shippingMethod, couponCode, paymentMethod, newAddress } = req.body;
  const cart = getCart(req);
  if (!cart.length) return res.json({ ok: false, msg: 'Giỏ hàng trống' });
  let address;
  if (newAddress) address = newAddress;
  else {
    const addr = db.addresses.find(a => a.id === addressId && a.userId === user.id);
    if (!addr) return res.json({ ok: false, msg: 'Địa chỉ không hợp lệ' });
    address = { name: addr.name, phone: addr.phone, address: `${addr.address}, ${addr.ward}, ${addr.district}, ${addr.city}` };
  }
  const items = cart.map(c => {
    const p = db.products.find(p => p.id === c.productId);
    return { productId: p.id, name: p.name, price: p.salePrice || p.price, qty: c.qty };
  });
  const subtotal = items.reduce((s, i) => s + i.price * i.qty, 0);
  const shippingFee = shippingMethod === 'express' ? 150000 : shippingMethod === 'economy' ? 30000 : 50000;
  let discount = 0;
  let freeShip = false;
  if (couponCode) {
    const coupon = db.coupons.find(c => c.code === couponCode && c.active);
    if (coupon) {
      if (coupon.type === 'percent') discount = Math.min(subtotal * coupon.value / 100, coupon.maxDiscount || Infinity);
      else if (coupon.type === 'fixed') discount = coupon.value;
      else if (coupon.type === 'shipping') freeShip = true;
      coupon.usedCount++;
    }
  }
  const total = subtotal - discount + (freeShip ? 0 : shippingFee);
  const order = { id: uuidv4(), userId: user.id, orderCode: 'MS' + Date.now().toString().slice(-6), items, subtotal, discount, shipping: freeShip ? 0 : shippingFee, total, couponCode: couponCode || null, address, shippingMethod, status: 'pending', paymentMethod: paymentMethod || 'cod', createdAt: new Date() };
  db.orders.push(order);
  // Clear cart
  if (req.session.userId) db.carts = db.carts.filter(c => c.userId !== user.id);
  else req.session.cart = [];
  // Update stock
  items.forEach(item => {
    const p = db.products.find(p => p.id === item.productId);
    if (p) { p.stock -= item.qty; p.sold += item.qty; }
  });
  res.json({ ok: true, orderId: order.id, orderCode: order.orderCode });
});

// USER
app.get('/api/user/profile', authMiddleware, (req, res) => {
  const user = getUser(req);
  res.json({ id: user.id, name: user.name, email: user.email, phone: user.phone, avatar: user.avatar });
});

app.put('/api/user/profile', authMiddleware, (req, res) => {
  const user = getUser(req);
  const { name, phone } = req.body;
  if (name) user.name = name;
  if (phone) user.phone = phone;
  res.json({ ok: true, user: { id: user.id, name: user.name, email: user.email, phone: user.phone } });
});

app.put('/api/user/password', authMiddleware, (req, res) => {
  const user = getUser(req);
  const { currentPassword, newPassword } = req.body;
  if (!bcrypt.compareSync(currentPassword, user.password)) return res.json({ ok: false, msg: 'Mật khẩu hiện tại không đúng' });
  user.password = bcrypt.hashSync(newPassword, 10);
  res.json({ ok: true });
});

app.get('/api/user/addresses', authMiddleware, (req, res) => {
  res.json(db.addresses.filter(a => a.userId === req.session.userId));
});

app.post('/api/user/addresses', authMiddleware, (req, res) => {
  const { name, phone, address, ward, district, city, isDefault } = req.body;
  if (isDefault) db.addresses.filter(a => a.userId === req.session.userId).forEach(a => a.isDefault = false);
  const addr = { id: uuidv4(), userId: req.session.userId, name, phone, address, ward, district, city, isDefault: !!isDefault };
  db.addresses.push(addr);
  res.json({ ok: true, address: addr });
});

app.delete('/api/user/addresses/:id', authMiddleware, (req, res) => {
  db.addresses = db.addresses.filter(a => !(a.id === req.params.id && a.userId === req.session.userId));
  res.json({ ok: true });
});

app.get('/api/user/orders', authMiddleware, (req, res) => {
  const orders = db.orders.filter(o => o.userId === req.session.userId).sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
  res.json(orders.map(o => ({ ...o, totalFormatted: formatVND(o.total) })));
});

// POSTS API
app.get('/api/posts', (req, res) => {
  const posts = db.posts.filter(p => p.active).sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
  res.json(posts);
});

// ─── ADMIN API ────────────────────────────────────────────────────────────────

// Admin: Products
app.get('/api/admin/products', adminMiddleware, (req, res) => {
  res.json(db.products.map(p => ({
    ...p,
    categoryName: db.categories.find(c => c.id === p.categoryId)?.name,
    brandName: db.brands.find(b => b.id === p.brandId)?.name,
    priceFormatted: formatVND(p.salePrice || p.price)
  })));
});

app.post('/api/admin/products', adminMiddleware, (req, res) => {
  const p = { id: uuidv4(), ...req.body, sold: 0, images: req.body.images || [], active: true, createdAt: new Date() };
  db.products.push(p);
  res.json({ ok: true, product: p });
});

app.put('/api/admin/products/:id', adminMiddleware, (req, res) => {
  const idx = db.products.findIndex(p => p.id === req.params.id);
  if (idx < 0) return res.status(404).json({ ok: false });
  db.products[idx] = { ...db.products[idx], ...req.body };
  res.json({ ok: true });
});

app.delete('/api/admin/products/:id', adminMiddleware, (req, res) => {
  const p = db.products.find(p => p.id === req.params.id);
  if (p) p.active = false;
  res.json({ ok: true });
});

// Admin: Categories
app.get('/api/admin/categories', adminMiddleware, (req, res) => res.json(db.categories));
app.post('/api/admin/categories', adminMiddleware, (req, res) => {
  const cat = { id: uuidv4(), ...req.body };
  db.categories.push(cat);
  res.json({ ok: true, category: cat });
});
app.put('/api/admin/categories/:id', adminMiddleware, (req, res) => {
  const idx = db.categories.findIndex(c => c.id === req.params.id);
  if (idx >= 0) db.categories[idx] = { ...db.categories[idx], ...req.body };
  res.json({ ok: true });
});
app.delete('/api/admin/categories/:id', adminMiddleware, (req, res) => {
  db.categories = db.categories.filter(c => c.id !== req.params.id);
  res.json({ ok: true });
});

// Admin: Brands
app.get('/api/admin/brands', adminMiddleware, (req, res) => res.json(db.brands));
app.post('/api/admin/brands', adminMiddleware, (req, res) => {
  const brand = { id: uuidv4(), ...req.body };
  db.brands.push(brand);
  res.json({ ok: true, brand });
});
app.put('/api/admin/brands/:id', adminMiddleware, (req, res) => {
  const idx = db.brands.findIndex(b => b.id === req.params.id);
  if (idx >= 0) db.brands[idx] = { ...db.brands[idx], ...req.body };
  res.json({ ok: true });
});
app.delete('/api/admin/brands/:id', adminMiddleware, (req, res) => {
  db.brands = db.brands.filter(b => b.id !== req.params.id);
  res.json({ ok: true });
});

// Admin: Orders
app.get('/api/admin/orders', adminMiddleware, (req, res) => {
  const orders = db.orders.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
  res.json(orders.map(o => ({ ...o, totalFormatted: formatVND(o.total), userName: db.users.find(u => u.id === o.userId)?.name })));
});
app.put('/api/admin/orders/:id', adminMiddleware, (req, res) => {
  const order = db.orders.find(o => o.id === req.params.id);
  if (order) Object.assign(order, req.body);
  res.json({ ok: true });
});

// Admin: Coupons
app.get('/api/admin/coupons', adminMiddleware, (req, res) => res.json(db.coupons));
app.post('/api/admin/coupons', adminMiddleware, (req, res) => {
  const coupon = { id: uuidv4(), usedCount: 0, ...req.body };
  db.coupons.push(coupon);
  res.json({ ok: true, coupon });
});
app.put('/api/admin/coupons/:id', adminMiddleware, (req, res) => {
  const idx = db.coupons.findIndex(c => c.id === req.params.id);
  if (idx >= 0) db.coupons[idx] = { ...db.coupons[idx], ...req.body };
  res.json({ ok: true });
});
app.delete('/api/admin/coupons/:id', adminMiddleware, (req, res) => {
  db.coupons = db.coupons.filter(c => c.id !== req.params.id);
  res.json({ ok: true });
});

// Admin: Posts
app.get('/api/admin/posts', adminMiddleware, (req, res) => res.json(db.posts));
app.post('/api/admin/posts', adminMiddleware, (req, res) => {
  const post = { id: uuidv4(), views: 0, active: true, createdAt: new Date(), ...req.body };
  db.posts.push(post);
  res.json({ ok: true, post });
});
app.put('/api/admin/posts/:id', adminMiddleware, (req, res) => {
  const idx = db.posts.findIndex(p => p.id === req.params.id);
  if (idx >= 0) db.posts[idx] = { ...db.posts[idx], ...req.body };
  res.json({ ok: true });
});
app.delete('/api/admin/posts/:id', adminMiddleware, (req, res) => {
  db.posts = db.posts.filter(p => p.id !== req.params.id);
  res.json({ ok: true });
});

// Admin: Users
app.get('/api/admin/users', adminMiddleware, (req, res) => {
  res.json(db.users.map(u => ({ id: u.id, name: u.name, email: u.email, phone: u.phone, role: u.role, locked: u.locked, createdAt: u.createdAt })));
});
app.put('/api/admin/users/:id/lock', adminMiddleware, (req, res) => {
  const user = db.users.find(u => u.id === req.params.id);
  if (user && user.role !== 'admin') { user.locked = !user.locked; return res.json({ ok: true, locked: user.locked }); }
  res.json({ ok: false, msg: 'Không thể khóa tài khoản admin' });
});

// Admin: Revenue
app.get('/api/admin/revenue', adminMiddleware, (req, res) => {
  const completed = db.orders.filter(o => o.status === 'completed');
  const totalRevenue = completed.reduce((s, o) => s + o.total, 0);
  const monthRevenue = completed.filter(o => {
    const d = new Date(o.createdAt);
    const now = new Date();
    return d.getMonth() === now.getMonth() && d.getFullYear() === now.getFullYear();
  }).reduce((s, o) => s + o.total, 0);
  // Best sellers
  const soldMap = {};
  db.orders.forEach(o => o.items.forEach(i => { soldMap[i.productId] = (soldMap[i.productId] || 0) + i.qty; }));
  const bestSellers = Object.entries(soldMap).sort((a, b) => b[1] - a[1]).slice(0, 5).map(([pid, qty]) => {
    const p = db.products.find(p => p.id === pid);
    return { id: pid, name: p?.name, qty, revenue: formatVND(qty * (p?.salePrice || p?.price || 0)) };
  });
  // Monthly breakdown
  const monthlyMap = {};
  completed.forEach(o => {
    const key = new Date(o.createdAt).toISOString().slice(0, 7);
    monthlyMap[key] = (monthlyMap[key] || 0) + o.total;
  });
  res.json({
    totalRevenue, totalRevenueFormatted: formatVND(totalRevenue),
    monthRevenue, monthRevenueFormatted: formatVND(monthRevenue),
    totalOrders: db.orders.length, completedOrders: completed.length,
    pendingOrders: db.orders.filter(o => o.status === 'pending').length,
    totalUsers: db.users.filter(u => u.role === 'user').length,
    totalProducts: db.products.filter(p => p.active).length,
    bestSellers, monthly: monthlyMap
  });
});

// ─── Serve SPA ─────────────────────────────────────────────────────────────────
app.get('*', (req, res) => res.sendFile(path.join(__dirname, 'public', 'index.html')));

app.listen(PORT, () => console.log(`🏍️  MotoShop running at http://localhost:${PORT}`));
