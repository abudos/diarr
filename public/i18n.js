let LANG='ru';try{LANG=localStorage.getItem('lang')||'ru'}catch(e){}
if(location.hash.startsWith('#lang='))LANG=location.hash.slice(6);
if(!['ru','kk','en'].includes(LANG))LANG='ru';
const DICT={
 "Казахстан с ИИ": [
  "Қазақстан ЖИ-мен",
  "Kazakhstan with AI"
 ],
 "Открой Казахстан вместе с ИИ": [
  "Қазақстанды ЖИ-мен бірге аш",
  "Discover Kazakhstan with AI"
 ],
 "Расскажи о своих предпочтениях, и мы создадим идеальное путешествие для тебя.": [
  "Қалауыңды айт, біз саған мінсіз саяхат құрамыз.",
  "Tell us what you like and we will create your perfect trip."
 ],
 "1. Какой у тебя бюджет?": [
  "1. Бюджетің қандай?",
  "1. What is your budget?"
 ],
 "Своя сумма, ₸": [
  "Өз сомаң, ₸",
  "Your own amount, ₸"
 ],
 "2. Откуда начинается путешествие?": [
  "2. Саяхат қайдан басталады?",
  "2. Where does the trip start?"
 ],
 "Город, посёлок или конкретное место (например, аэропорт Астаны)": [
  "Қала, ауыл немесе нақты орын (мысалы, Астана әуежайы)",
  "City, village or exact place (e.g. Astana airport)"
 ],
 "3. Сколько времени ты готов потратить?": [
  "3. Қанша уақыт бөлуге дайынсың?",
  "3. How much time do you have?"
 ],
 "Нужна только короткая прогулка перед выездом или вылетом? Собери её в": [
  "Кетер алдында қысқа серуен ғана керек пе? Оны мында құрастыр:",
  "Need only a short walk before leaving? Build it in the"
 ],
 "конструкторе прогулки": [
  "серуен конструкторы",
  "walk builder"
 ],
 "ниже. Свою длительность можно указать и в часах.": [
  "(төменде). Ұзақтықты сағатпен де жазуға болады.",
  "below. You can also enter your duration in hours."
 ],
 "Своя длительность (например, 5 дней)": [
  "Өз ұзақтығың (мысалы, 5 күн)",
  "Custom duration (e.g. 5 days)"
 ],
 "4. Какие у тебя интересы?": [
  "4. Қызығушылықтарың қандай?",
  "4. What are your interests?"
 ],
 "Создать мой маршрут": [
  "Маршрутымды құру",
  "Create my route"
 ],
 "Культурная прогулка перед отъездом": [
  "Кетер алдындағы мәдени серуен",
  "Cultural walk before departure"
 ],
 "Выбери площадки, укажи лимит времени и узнай, успеешь ли обойти их до отъезда. Переход между соседними остановками — 5 минут.": [
  "Алаңдарды таңдап, уақыт шегін көрсет те, кетер алдында үлгеретініңді біл. Аялдамалар арасындағы жол — 5 минут.",
  "Pick venues, set a time limit and see if you can visit them before leaving. Walking between stops takes 5 minutes."
 ],
 "Лимит времени, минут (целое число > 0)": [
  "Уақыт шегі, минут (бүтін сан > 0)",
  "Time limit, minutes (whole number > 0)"
 ],
 "Твой ИИ-помощник": [
  "Сенің ЖИ-көмекшің",
  "Your AI assistant"
 ],
 "Задай любой вопрос о Казахстане и получи подробный ответ.": [
  "Қазақстан туралы кез келген сұрақ қойып, толық жауап ал.",
  "Ask anything about Kazakhstan and get a detailed answer."
 ],
 "Сәлем! Спроси про города, историю, кухню, транспорт или места для отдыха.": [
  "Сәлем! Қалалар, тарих, тағам, көлік немесе демалыс орындары туралы сұра.",
  "Hi! Ask about cities, history, food, transport or places to relax."
 ],
 "Напиши вопрос…": [
  "Сұрағыңды жаз…",
  "Type your question…"
 ],
 "Отправить": [
  "Жіберу",
  "Send"
 ],
 "Исследовать Казахстан": [
  "Қазақстанды зерттеу",
  "Explore Kazakhstan"
 ],
 "Введи название места — получишь карточку и точку на карте.": [
  "Орын атауын жаз — сипаттамасы мен картадағы нүктесін аласың.",
  "Enter a place name to get its card and a map point."
 ],
 "Чарынский каньон, Каинды, Медеу, Бурабай…": [
  "Шарын шатқалы, Қайыңды, Медеу, Бурабай…",
  "Charyn Canyon, Kaindy, Medeu, Burabay…"
 ],
 "Найти": [
  "Іздеу",
  "Search"
 ],
 "Главная": [
  "Басты бет",
  "Home"
 ],
 "ИИ-помощник": [
  "ЖИ-көмекші",
  "AI assistant"
 ],
 "Исследовать": [
  "Зерттеу",
  "Explore"
 ],
 "До 30 000 ₸": [
  "30 000 ₸ дейін",
  "Up to 30,000 ₸"
 ],
 "30 000–70 000 ₸": [
  "30 000–70 000 ₸",
  "30 000–70 000 ₸"
 ],
 "70 000–150 000 ₸": [
  "70 000–150 000 ₸",
  "70 000–150 000 ₸"
 ],
 "Более 150 000 ₸": [
  "150 000 ₸ жоғары",
  "Over 150,000 ₸"
 ],
 "1 день": [
  "1 күн",
  "1 day"
 ],
 "2–3 дня": [
  "2–3 күн",
  "2–3 days"
 ],
 "7 дней": [
  "7 күн",
  "7 days"
 ],
 "Природа и горы": [
  "Табиғат пен таулар",
  "Nature and mountains"
 ],
 "История и культура": [
  "Тарих пен мәдениет",
  "History and culture"
 ],
 "Архитектура": [
  "Сәулет",
  "Architecture"
 ],
 "Экстремальный отдых": [
  "Экстремалды демалыс",
  "Extreme activities"
 ],
 "Фотография и красивые места": [
  "Фотосурет пен әсем жерлер",
  "Photography and scenic spots"
 ],
 "Национальная кухня": [
  "Ұлттық тағамдар",
  "National cuisine"
 ],
 "Отдых и релаксация": [
  "Демалыс пен тынығу",
  "Rest and relaxation"
 ],
 "Музеи и достопримечательности": [
  "Мұражайлар мен көрікті жерлер",
  "Museums and sights"
 ],
 "Чарынский каньон": [
  "Шарын шатқалы",
  "Charyn Canyon"
 ],
 "Озеро Каинды": [
  "Қайыңды көлі",
  "Lake Kaindy"
 ],
 "Медеу": [
  "Медеу",
  "Medeu"
 ],
 "Бурабай": [
  "Бурабай",
  "Burabay"
 ],
 "Туркестан": [
  "Түркістан",
  "Turkistan"
 ],
 "Кольсайские озёра": [
  "Көлсай көлдері",
  "Kolsai Lakes"
 ],
 "Зал домбры": [
  "Домбыра залы",
  "Dombra Hall"
 ],
 "Мастерская орнамента": [
  "Ою-өрнек шеберханасы",
  "Ornament Workshop"
 ],
 "Фотогалерея": [
  "Фотогалерея",
  "Photo Gallery"
 ],
 "Музыка": [
  "Музыка",
  "Music"
 ],
 "Ремёсла": [
  "Қолөнер",
  "Crafts"
 ],
 "История": [
  "Тарихы",
  "History"
 ],
 "мин": [
  "мин",
  "min"
 ],
 "Нет связи с сервером. Проверьте, что он запущен.": [
  "Сервермен байланыс жоқ.",
  "Cannot reach the server."
 ],
 "Ошибка сервера": [
  "Сервер қатесі",
  "Server error"
 ],
 "бюджет": [
  "бюджет",
  "budget"
 ],
 "место старта": [
  "бастау орны",
  "starting point"
 ],
 "время": [
  "уақыт",
  "time"
 ],
 "интересы": [
  "қызығушылықтар",
  "interests"
 ],
 "Заполните: ": [
  "Толтырыңыз: ",
  "Please fill in: "
 ],
 "ИИ строит маршрут…": [
  "ЖИ маршрут құрып жатыр…",
  "AI is building your route…"
 ],
 "Маршрут": [
  "Маршрут",
  "Route"
 ],
 "Путь: ": [
  "Жол: ",
  "Distance: "
 ],
 " км": [
  " км",
  " km"
 ],
 "Статья расходов": [
  "Шығын түрі",
  "Expense"
 ],
 "Итого": [
  "Барлығы",
  "Total"
 ],
 "Бюджет не ограничен сверху — итог в пределах нормы.": [
  "Бюджетке жоғарғы шек жоқ.",
  "No upper budget limit, so the total fits."
 ],
 "Укладываемся в бюджет: запас {0} ₸.": [
  "Бюджетке сыямыз: қалдық {0} ₸.",
  "Within budget: {0} ₸ to spare."
 ],
 "Превышение бюджета на {0} ₸.": [
  "Бюджеттен {0} ₸ асып кетті.",
  "Over budget by {0} ₸."
 ],
 "Как сэкономить": [
  "Қалай үнемдеуге болады",
  "How to save"
 ],
 "Советы ИИ": [
  "ЖИ кеңестері",
  "AI tips"
 ],
 "Фото: Википедия / Wikimedia Commons. Цены примерные.": [
  "Фото: Уикипедия / Wikimedia Commons. Бағалар шамамен.",
  "Photos: Wikipedia / Wikimedia Commons. Prices are approximate."
 ],
 "✓ В плане · нажми, чтобы убрать": [
  "✓ Жоспарда · алып тастау үшін бас",
  "✓ In plan · tap to remove"
 ],
 "Нажми, чтобы добавить": [
  "Қосу үшін бас",
  "Tap to add"
 ],
 "Введите лимит — целое положительное число минут.": [
  "Шекті енгізіңіз — бүтін оң сан (минут).",
  "Enter a positive whole number of minutes."
 ],
 "Маршрут пуст. Добавьте хотя бы одну площадку.": [
  "Маршрут бос. Кемінде бір алаң қосыңыз.",
  "The route is empty. Add at least one venue."
 ],
 "Визиты: {0} мин · Переходы: {1} мин · Итого: {2} мин": [
  "Бару: {0} мин · Жол: {1} мин · Барлығы: {2} мин",
  "Visits: {0} min · Walking: {1} min · Total: {2} min"
 ],
 "Успеваете! Остаётся {0} мин.": [
  "Үлгересіз! {0} мин қалады.",
  "You will make it! {0} min left."
 ],
 "Превышение лимита на {0} мин.": [
  "Шектен {0} мин асты.",
  "Over the limit by {0} min."
 ],
 "Убрав одну остановку, уложиться в лимит нельзя. Увеличьте лимит или уберите площадки.": [
  "Бір аялдаманы алып тастау жеткіліксіз. Шекті көбейтіңіз немесе алаңдарды алыңыз.",
  "Removing one stop is not enough. Raise the limit or remove venues."
 ],
 "Предложение: убрать «{0}»": [
  "Ұсыныс: «{0}» алып тастау",
  "Suggestion: remove “{0}”"
 ],
 "Было: {0} мин. Станет: {1} мин, запас {2} мин. Маршрут: {3}.": [
  "Болды: {0} мин. Болады: {1} мин, қор {2} мин. Маршрут: {3}.",
  "Was: {0} min. Now: {1} min, {2} min spare. Route: {3}."
 ],
 "Равноценный вариант: без «{0}»": [
  "Балама нұсқа: «{0}» жоқ",
  "Equal option: without “{0}”"
 ],
 "Согласен, убрать «{0}»": [
  "Келісемін, «{0}» алып тастау",
  "OK, remove “{0}”"
 ],
 "Спросить ИИ: чем занять остаток времени": [
  "ЖИ-ден сұрау: қалған уақытта не істеу",
  "Ask AI how to use the spare time"
 ],
 "Думаю…": [
  "Ойланып жатырмын…",
  "Thinking…"
 ],
 "Ничего не найдено.": [
  "Ештеңе табылмады.",
  "Nothing found."
 ],
 "Чем знаменито": [
  "Несімен танымал",
  "Famous for"
 ],
 "Интересные факты": [
  "Қызықты деректер",
  "Interesting facts"
 ],
 "Чем заняться": [
  "Не істеуге болады",
  "Things to do"
 ],
 "Как добраться": [
  "Қалай жетуге болады",
  "Getting there"
 ],
 "Стоимость": [
  "Құны",
  "Cost"
 ],
 "На карте": [
  "Картада",
  "On the map"
 ],
 "Фото: Википедия. Карта: © OpenStreetMap. Координаты и цены подобраны ИИ — сверяйте с навигатором.": [
  "Фото: Уикипедия. Карта: © OpenStreetMap. Координаттар мен бағаларды ЖИ берген — тексеріңіз.",
  "Photos: Wikipedia. Map: © OpenStreetMap. Coordinates and prices come from AI, please verify."
 ]
};
function T(s,...a){const d=DICT[s];let r=LANG!=='ru'&&d?d[LANG==='kk'?0:1]:s;a.forEach((v,i)=>r=r.split('{'+i+'}').join(v));return r}
(function(){
  document.documentElement.lang=LANG;document.title=T('Казахстан с ИИ');
  const w=document.createTreeWalker(document.body,NodeFilter.SHOW_TEXT);let n;
  while(n=w.nextNode()){const t=n.textContent.trim();if(DICT[t])n.textContent=n.textContent.replace(t,()=>T(t))}
  document.querySelectorAll('[placeholder],[aria-label]').forEach(e=>['placeholder','aria-label'].forEach(k=>{if(e.hasAttribute(k))e.setAttribute(k,T(e.getAttribute(k)))}));
  const box=document.getElementById('langs');
  [['kk','ҚАЗ'],['ru','РУС'],['en','ENG']].forEach(([c,l])=>{const b=document.createElement('button');b.className='chip'+(c===LANG?' sel':'');b.textContent=l;
    b.onclick=()=>{try{localStorage.setItem('lang',c)}catch(e){}location.hash='lang='+c;location.reload()};box.appendChild(b)});
})();
