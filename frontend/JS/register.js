async function register() {
  const login = document.getElementById('login').value;
  const password = document.getElementById('password').value;
  const fio = document.getElementById('fio').value;
  const birthDate = document.getElementById('birthDate').value;
  const email = document.getElementById('email').value;
  const phone = document.getElementById('phone').value;
  
  if (!login || !password || !fio || !birthDate || !email || !phone) {
    alert('Заполните все поля!');
    return;
  }
  
  if (login.length < 6) {
    alert('Логин должен содержать минимум 6 символов!');
    return;
  }
  
  if (password.length < 8) {
    alert('Пароль должен содержать минимум 8 символов!');
    return;
  }
  
  try {
    const response = await fetch('http://localhost:3000/api/register', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        login,
        password,
        fio,
        birthDate,
        email,
        phone
      })
    });
    
    const data = await response.json();
    
    if (response.ok) {
      alert('Регистрация успешна!');
      window.location.href = 'login.html';
    } else {
      alert(data.error || 'Ошибка регистрации');
    }
  } catch (error) {
    alert('Ошибка соединения с сервером');
  }
}