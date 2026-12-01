/* =====================================================
   НАСТРОЙКИ САЙТА — меняйте только то, что в кавычках
   ===================================================== */

// Ссылка на Google Таблицу (веб-приложение Apps Script, заканчивается на /exec)
const SHEET_URL = 'https://script.google.com/macros/s/AKfycbw1wsaO6-RFQzzc3PeioJzcisonLRYsYwABvxFLTGavGf5zgD1yZ7bMbszHVjIEfNmU/exec';

// Здесь меняется номер WhatsApp: только цифры, без «+» и пробелов
const WHATSAPP_NUMBER = '77764273678';

// Здесь меняется текст, который клиент отправит вам в WhatsApp
const WHATSAPP_TEXT = 'Здравствуйте, я оставил(а) заявку на сайте на обучение таргету. Хочу узнать подробнее 🙂';

// Ссылка на Instagram
const INSTAGRAM_URL = 'https://www.instagram.com/nazymkub/';


/* =====================================================
   ДАЛЬШЕ ТЕХНИЧЕСКАЯ ЧАСТЬ — менять не нужно
   ===================================================== */

const modal = document.getElementById('lead-modal');
const form = document.getElementById('lead-form');
const thanks = document.getElementById('lead-thanks');
const formError = document.getElementById('form-error');

// Кнопки после отправки
document.getElementById('thanks-wa').href =
  'https://wa.me/' + WHATSAPP_NUMBER + '?text=' + encodeURIComponent(WHATSAPP_TEXT);
document.getElementById('thanks-ig').href = INSTAGRAM_URL;

// Открыть окно с формой: любая кнопка с атрибутом data-lead
document.querySelectorAll('[data-lead]').forEach(btn => {
  btn.addEventListener('click', e => {
    e.preventDefault();
    form.style.display = '';
    thanks.style.display = 'none';
    modal.classList.add('open');
    document.body.style.overflow = 'hidden';
    setTimeout(() => form.querySelector('input').focus(), 100);
    // событие для пикселя Meta (сработает, если пиксель установлен)
    if (window.fbq) fbq('track', 'InitiateCheckout');
  });
});

// Пиксель Meta: ViewContent — человек долистал до программы курса или тарифов (один раз)
function checkViewContent() {
  const reached = ['program', 'tariffs'].some(id => {
    const el = document.getElementById(id);
    return el && el.getBoundingClientRect().top < window.innerHeight * 0.7;
  });
  if (reached) {
    if (window.fbq) fbq('track', 'ViewContent');
    window.removeEventListener('scroll', checkViewContent);
  }
}
window.addEventListener('scroll', checkViewContent, { passive: true });

// Пиксель Meta: нажатие на любую кнопку WhatsApp — отдельное событие на КАЖДОЕ нажатие
// (сработает для всех ссылок на wa.me, если позже добавим ещё кнопки WhatsApp)
document.addEventListener('click', e => {
  const wa = e.target.closest('a[href*="wa.me"]');
  if (wa && window.fbq) {
    fbq('trackCustom', 'Нажали WhatsApp', { button: wa.textContent.trim() });
  }
});

// Пиксель Meta: бывшее событие Contact, переименовано в «заявка с сайта клод»
// (срабатывает, когда после заявки нажали «Написать в WhatsApp»)
document.getElementById('thanks-wa').addEventListener('click', () => {
  if (window.fbq) fbq('trackCustom', 'заявка с сайта клод');
});

// Закрыть окно
function closeModal() {
  modal.classList.remove('open');
  document.body.style.overflow = '';
}
modal.addEventListener('click', e => { if (e.target === modal) closeModal(); });
document.querySelector('.modal-close').addEventListener('click', closeModal);
document.addEventListener('keydown', e => { if (e.key === 'Escape') closeModal(); });

// Телефон: автоматически ставим +7 в начале
const phone = form.elements.phone;
phone.addEventListener('focus', () => { if (!phone.value) phone.value = '+7 '; });

// Проверка полей
function check(input, ok) {
  input.closest('.field').classList.toggle('bad', !ok);
  return ok;
}
function validate() {
  const name = form.elements.name.value.trim();
  const email = form.elements.email.value.trim();
  const digits = phone.value.replace(/\D/g, '');
  let ok = true;
  ok = check(form.elements.name, name.length >= 2) && ok;
  ok = check(form.elements.email, /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) && ok;
  ok = check(phone, digits.length >= 10) && ok;
  return ok;
}
form.querySelectorAll('input').forEach(i => i.addEventListener('input', () => i.closest('.field').classList.remove('bad')));

// Отправка заявки в Google Таблицу
form.addEventListener('submit', async e => {
  e.preventDefault();
  formError.style.display = 'none';
  if (!validate()) return;

  const btn = form.querySelector('button[type=submit]');
  btn.disabled = true;
  btn.textContent = 'Отправляем…';

  const data = new URLSearchParams({
    name: form.elements.name.value.trim(),
    email: form.elements.email.value.trim(),
    phone: phone.value.trim()
  });

  try {
    await fetch(SHEET_URL, { method: 'POST', mode: 'no-cors', body: data });
    form.reset();
    form.style.display = 'none';
    thanks.style.display = 'block';
    // событие для пикселя Meta (сработает, если пиксель установлен)
    if (window.fbq) fbq('track', 'Lead');
  } catch (err) {
    formError.style.display = 'block';
  } finally {
    btn.disabled = false;
    btn.textContent = 'Отправить заявку';
  }
});
