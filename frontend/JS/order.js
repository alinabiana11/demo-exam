async function createOrder() {
  const user = JSON.parse(localStorage.getItem('user'));
  
  if (!user) {
    alert('Необходимо войти в систему');
    window.location.href = 'login.html';
    return;
  }
  
  const transportType = document.getElementById('transportType').value;
  const startDate = document.getElementById('startDate').value;
  const paymentMethod = document.getElementById('paymentMethod').value;
  
  if (!startDate) {
    alert('Выберите дату начала обучения!');
    return;
  }
  
  try {
    const response = await fetch('http://localhost:3000/api/orders', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        userId: user.id,
        transportType,
        startDate,
        paymentMethod
      })
    });
    
    const data = await response.json();
    
    if (response.ok) {
      alert('Заявка успешно создана!');
      window.location.href = 'profile.html';
    } else {
      alert(data.error || 'Ошибка при создании заявки');
    }
  } catch (error) {
    alert('Ошибка соединения с сервером');
  }
}