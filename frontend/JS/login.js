async function login() {
  const login = document.getElementById('login').value;
  const password = document.getElementById('password').value;
  
  if (!login || !password) {
    alert('Введите логин и пароль!');
    return;
  }
  
  try {
    const response = await fetch('http://localhost:3000/api/login', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ login, password })
    });
    
    const data = await response.json();
    
    if (response.ok) {
      localStorage.setItem('user', JSON.stringify(data.user));
      
      if (data.user.isAdmin) {
        alert('Вход выполнен как администратор');
        window.location.href = 'admin.html';
      } else {
        alert('Вход выполнен успешно!');
        window.location.href = 'profile.html';
      }
    } else {
      alert(data.error || 'Неверный логин или пароль');
    }
  } catch (error) {
    alert('Ошибка соединения с сервером');
  }
}