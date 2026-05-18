const express = require('express');
const cors = require('cors');
const bcrypt = require('bcryptjs');
const { User, Order, Review, sequelize } = require('./models/index');

const app = express();

// Правильный CORS
app.use(cors({
  origin: '*',
  methods: ['GET', 'POST', 'PUT', 'DELETE'],
  allowedHeaders: ['Content-Type']
}));

app.use(express.json());

// Инициализация базы данных
async function initDatabase() {
  await sequelize.sync({ force: true });
  
  const adminPwd = await bcrypt.hash('Demo20', 10);
  await User.create({
    login: 'Admin26',
    pwd: adminPwd,
    fio: 'Администратор',
    birthDate: '1990-01-01',
    email: 'admin@mail.ru',
    phone: '89999999999'
  });
  
  console.log('База данных готова');
}

// Регистрация
app.post('/api/register', async (req, res) => {
  try {
    const { login, password, fio, birthDate, email, phone } = req.body;
    
    const existingUser = await User.findOne({ where: { login } });
    if (existingUser) {
      return res.json({ error: 'Пользователь уже существует' });
    }
    
    const hashedPassword = await bcrypt.hash(password, 10);
    const user = await User.create({
      login,
      pwd: hashedPassword,
      fio,
      birthDate,
      email,
      phone
    });
    
    res.json({ message: 'Регистрация успешна', userId: user.id });
  } catch (error) {
    res.json({ error: 'Ошибка сервера' });
  }
});

// Вход
app.post('/api/login', async (req, res) => {
  try {
    const { login, password } = req.body;
    
    const user = await User.findOne({ where: { login } });
    if (!user) {
      return res.json({ error: 'Неверный логин или пароль' });
    }
    
    const isValidPassword = await bcrypt.compare(password, user.pwd);
    if (!isValidPassword) {
      return res.json({ error: 'Неверный логин или пароль' });
    }
    
    res.json({
      message: 'Вход выполнен',
      user: {
        id: user.id,
        login: user.login,
        fio: user.fio,
        isAdmin: login === 'Admin26'
      }
    });
  } catch (error) {
    res.json({ error: 'Ошибка сервера' });
  }
});

// Создание заявки
app.post('/api/orders', async (req, res) => {
  try {
    const { userId, transportType, startDate, paymentMethod } = req.body;
    
    const order = await Order.create({
      userId,
      transportType,
      startDate,
      paymentMethod,
      status: 'Новая'
    });
    
    res.json({ message: 'Заявка создана', order });
  } catch (error) {
    res.json({ error: 'Ошибка сервера' });
  }
});

// Заявки пользователя
app.get('/api/orders/:userId', async (req, res) => {
  try {
    const orders = await Order.findAll({
      where: { userId: req.params.userId }
    });
    res.json(orders);
  } catch (error) {
    res.json([]);
  }
});

// Все заявки для админа
app.get('/api/admin/orders', async (req, res) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = 5;
    const offset = (page - 1) * limit;
    const orderId = req.query.id;
    
    let where = {};
    if (orderId) {
      where.id = orderId;
    }
    
    const result = await Order.findAndCountAll({
      where,
      order: [['id', 'DESC']],
      limit,
      offset
    });
    
    res.json({
      orders: result.rows,
      total: result.count,
      totalPages: Math.ceil(result.count / limit),
      currentPage: page
    });
  } catch (error) {
    res.json({ orders: [], total: 0, totalPages: 0, currentPage: 1 });
  }
});

// Обновление статуса
app.put('/api/admin/orders/:id', async (req, res) => {
  try {
    const { status } = req.body;
    const order = await Order.findByPk(req.params.id);
    
    if (!order) {
      return res.json({ error: 'Заявка не найдена' });
    }
    
    order.status = status;
    await order.save();
    
    res.json({ message: 'Статус обновлен', order });
  } catch (error) {
    res.json({ error: 'Ошибка сервера' });
  }
});

// Отзывы
app.post('/api/reviews', async (req, res) => {
  try {
    const { userId, text, rating } = req.body;
    const review = await Review.create({ userId, text, rating });
    res.json({ message: 'Отзыв создан', review });
  } catch (error) {
    res.json({ error: 'Ошибка сервера' });
  }
});

app.get('/api/reviews/:userId', async (req, res) => {
  try {
    const reviews = await Review.findAll({
      where: { userId: req.params.userId }
    });
    res.json(reviews);
  } catch (error) {
    res.json([]);
  }
});

// Запуск
initDatabase().then(() => {
  app.listen(3000, () => {
    console.log('Сервер запущен: http://localhost:3000');
  });
});