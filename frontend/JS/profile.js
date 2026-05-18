let currentUser = null;

window.onload = function() {
  currentUser = JSON.parse(localStorage.getItem('user'));
  
  if (!currentUser) {
    alert('Необходимо войти в систему');
    window.location.href = 'login.html';
    return;
  }
  
  document.getElementById('userName').textContent = currentUser.fio;
  loadOrders();
  loadReviews();
};

async function loadOrders() {
  try {
    const response = await fetch(`http://localhost:3000/api/orders/${currentUser.id}`);
    const orders = await response.json();
    
    const ordersList = document.getElementById('ordersList');
    
    if (orders.length === 0) {
      ordersList.innerHTML = '<p>У вас пока нет заявок</p>';
      return;
    }
    
    ordersList.innerHTML = orders.map(order => `
      <div class="order-card">
        <h4>Заявка №${order.id}</h4>
        <p>Транспорт: ${order.transportType}</p>
        <p>Дата начала: ${order.startDate}</p>
        <p>Оплата: ${order.paymentMethod}</p>
        <span class="status status-${getStatusClass(order.status)}">${order.status}</span>
      </div>
    `).join('');
  } catch (error) {
    document.getElementById('ordersList').innerHTML = '<p>Ошибка загрузки заявок</p>';
  }
}

async function loadReviews() {
  try {
    const response = await fetch(`http://localhost:3000/api/reviews/${currentUser.id}`);
    const reviews = await response.json();
    
    const reviewsList = document.getElementById('reviewsList');
    
    if (reviews.length === 0) {
      reviewsList.innerHTML = '<p>У вас пока нет отзывов</p>';
      return;
    }
    
    reviewsList.innerHTML = reviews.map(review => `
      <div class="review-card">
        <div class="stars">${'★'.repeat(review.rating)}${'☆'.repeat(5-review.rating)}</div>
        <p>${review.text}</p>
      </div>
    `).join('');
  } catch (error) {
    document.getElementById('reviewsList').innerHTML = '<p>Ошибка загрузки отзывов</p>';
  }
}

async function addReview() {
  const text = document.getElementById('reviewText').value;
  const rating = document.getElementById('rating').value;
  
  if (!text) {
    alert('Введите текст отзыва!');
    return;
  }
  
  try {
    const response = await fetch('http://localhost:3000/api/reviews', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        userId: currentUser.id,
        text,
        rating: parseInt(rating)
      })
    });
    
    if (response.ok) {
      alert('Отзыв добавлен!');
      document.getElementById('reviewText').value = '';
      loadReviews();
    }
  } catch (error) {
    alert('Ошибка при добавлении отзыва');
  }
}

function getStatusClass(status) {
  switch(status) {
    case 'Новая': return 'new';
    case 'Идет обучение': return 'progress';
    case 'Обучение завершено': return 'done';
    default: return 'new';
  }
}

function logout() {
  localStorage.removeItem('user');
  window.location.href = 'index.html';
}