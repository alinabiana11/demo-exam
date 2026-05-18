let currentPage = 1;
let searchId = '';

window.onload = function() {
  const user = JSON.parse(localStorage.getItem('user'));
  
  if (!user || !user.isAdmin) {
    alert('Доступ запрещен');
    window.location.href = 'login.html';
    return;
  }
  
  loadOrders();
};

async function loadOrders(page = 1) {
  currentPage = page;
  
  try {
    let url = `http://localhost:3000/api/admin/orders?page=${page}`;
    if (searchId) {
      url += `&id=${searchId}`;
    }
    
    const response = await fetch(url);
    const data = await response.json();
    
    renderOrders(data.orders);
    renderPagination(data.totalPages, data.currentPage);
  } catch (error) {
    alert('Ошибка загрузки заявок');
  }
}

function renderOrders(orders) {
  const ordersList = document.getElementById('ordersList');
  
  if (!orders || orders.length === 0) {
    ordersList.innerHTML = '<p>Заявки не найдены</p>';
    return;
  }
  
  ordersList.innerHTML = orders.map(order => `
    <div class="order-card">
      <h4>Заявка №${order.id}</h4>
      <p>Пользователь ID: ${order.userId}</p>
      <p>Транспорт: ${order.transportType}</p>
      <p>Дата начала: ${order.startDate}</p>
      <p>Оплата: ${order.paymentMethod}</p>
      <span class="status status-${getStatusClass(order.status)}">${order.status}</span>
      <div style="margin-top: 10px;">
        <button class="btn btn-warning" onclick="updateStatus(${order.id}, 'Идет обучение')" style="font-size: 12px; padding: 8px;">В обучение</button>
        <button class="btn btn-success" onclick="updateStatus(${order.id}, 'Обучение завершено')" style="font-size: 12px; padding: 8px;">Завершить</button>
      </div>
    </div>
  `).join('');
}

function renderPagination(totalPages, currentPage) {
  const pagination = document.getElementById('pagination');
  let html = '';
  
  for (let i = 1; i <= totalPages; i++) {
    html += `<button class="${i === currentPage ? 'active' : ''}" onclick="loadOrders(${i})">${i}</button>`;
  }
  
  pagination.innerHTML = html;
}

async function updateStatus(orderId, status) {
  try {
    const response = await fetch(`http://localhost:3000/api/admin/orders/${orderId}`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ status })
    });
    
    if (response.ok) {
      alert('Статус обновлен!');
      loadOrders(currentPage);
    }
  } catch (error) {
    alert('Ошибка при обновлении статуса');
  }
}

function searchOrders() {
  searchId = document.getElementById('searchId').value;
  loadOrders(1);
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