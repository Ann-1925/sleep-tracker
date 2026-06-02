// Константы
const SLEEP_START_KEY = 'sleepStartKey';
const SLEEP_DATA_KEY = 'sleepHours';
const SELECTED_DAY_KEY = 'selectedDay';
const DAYS = 7;

// Дни недели (полные и короткие)
const DAY_NAMES_FULL = ['Понедельник', 'Вторник', 'Среда', 'Четверг', 'Пятница', 'Суббота', 'Воскресенье'];
const DAY_NAMES_SHORT = ['Пн', 'Вт', 'Ср', 'Чт', 'Пт', 'Сб', 'Вс'];

// --- НОВЫЙ БЛОК: Функция для получения совета по часам сна ---
function getSleepAdvice(hours) {
    if (hours === null || hours === 0) {
        return null; // Нет данных для совета
    }

    // Рекомендации Всемирной организации здравоохранения для взрослых (18-64 лет)
    const idealMin = 7;
    const idealMax = 9;
    const acceptableMin = 6;
    const acceptableMax = 10;

    let advice = {
        status: "",
        message: "",
        recommendation: ""
    };

    if (hours < 4) {
        advice.status = "🔴 Критически мало";
        advice.message = "Это опасно для здоровья! Такой режим сна резко повышает риск инфаркта, инсульта, диабета и ослабляет иммунитет.";
        advice.recommendation = `💡 Норма для взрослого: ${idealMin}-${idealMax} часов. Попробуйте добавить дневной сон (20-30 мин) и ложиться на 1 час раньше.`;
    } 
    else if (hours < 6) {
        advice.status = "🟠 Значительно ниже нормы";
        advice.message = "Хронический недосып ухудшает память, концентрацию и повышает тревожность. Также возрастает риск сердечно-сосудистых заболеваний.";
        advice.recommendation = `💡 Старайтесь спать минимум ${idealMin} часов. Откажитесь от гаджетов за час до сна, проветривайте комнату.`;
    }
    else if (hours < 7) {
        advice.status = "🟡 Ниже оптимального";
        advice.message = "Вы близки к норме, но организм может не успевать полностью восстановиться, особенно при физических нагрузках.";
        advice.recommendation = `💡 Идеальный диапазон: ${idealMin}-${idealMax} часов. Попробуйте лечь на 30-60 минут раньше.`;
    }
    else if (hours >= 7 && hours <= 9) {
        advice.status = "🟢 Отлично!";
        advice.message = "Это здоровая норма сна. Вы снижаете риск многих заболеваний и поддерживаете мозг в тонусе.";
        advice.recommendation = "✨ Так держать! Чтобы сохранить качество сна, соблюдайте режим даже в выходные.";
    }
    else if (hours > 9 && hours <= 11) {
        advice.status = "🟡 Выше нормы";
        advice.message = "Регулярный долгий сон (более 9 часов) может быть связан с усталостью, депрессией или проблемами со здоровьем.";
        advice.recommendation = `💡 Попробуйте спать ${idealMin}-${idealMax} часов. Если всё равно хочется спать дольше — стоит проверить щитовидную железу и уровень железа.`;
    }
    else if (hours > 11) {
        advice.status = "🔴 Значительно выше нормы";
        advice.message = "Гиперсомния (более 11 часов сна) часто сигнализирует о хронической усталости, анемии или проблемах с нервной системой.";
        advice.recommendation = "💡 Обратитесь к терапевту. Для начала попробуйте просыпаться по будильнику и увеличить дневную активность.";
    }

    return advice;
}
// --- КОНЕЦ НОВОГО БЛОКА ---

// Загрузка данных
function loadData() {
    let data = localStorage.getItem(SLEEP_DATA_KEY);
    if (!data) {
        const empty = new Array(DAYS).fill(null);
        localStorage.setItem(SLEEP_DATA_KEY, JSON.stringify(empty));
        return empty;
    }
    return JSON.parse(data);
}

// Сохранение
function saveData(data) {
    localStorage.setItem(SLEEP_DATA_KEY, JSON.stringify(data));
}

// Получить выбранный день
function getSelectedDay() {
    const day = localStorage.getItem(SELECTED_DAY_KEY);
    return day !== null ? parseInt(day) : 0; // по умолчанию понедельник
}

// Сохранить выбранный день
function setSelectedDay(index) {
    localStorage.setItem(SELECTED_DAY_KEY, index);
    updateDaySelector();
}

// Отрисовка выбора дней
function updateDaySelector() {
    const selector = document.getElementById('daySelector');
    const selectedDay = getSelectedDay();
            
    let html = '';
    for (let i = 0; i < DAYS; i++) {
        const selectedClass = i === selectedDay ? 'selected' : '';
        html += `<div class="day-chip ${selectedClass}" onclick="selectDay(${i})">${DAY_NAMES_FULL[i]}</div>`;
    }
    selector.innerHTML = html;
}

// Выбор дня
function selectDay(index) {
    setSelectedDay(index);
}

// Лег спать
function sleepTime() {
    const selectedDay = getSelectedDay();
    const now = new Date();
            
    // Сохраняем и день, и время
    const sleepData = {
        day: selectedDay,
        time: now.toString()
    };
            
    localStorage.setItem(SLEEP_START_KEY, JSON.stringify(sleepData));
            
    // Показываем время
    const timeStr = now.toLocaleTimeString('ru-RU', { hour: '2-digit', minute: '2-digit' });
    document.getElementById('sleepTimeDisplay').innerHTML = `😴 Легли спать в ${timeStr} (${DAY_NAMES_FULL[selectedDay]})`;
}

// Проснулся
function wakeTime() {
    const sleepStartStr = localStorage.getItem(SLEEP_START_KEY);
            
    if (!sleepStartStr) {
        document.getElementById('sleepTimeDisplay').innerHTML = '❌ Сначала нажми "Лег спать"';
        setTimeout(() => updateSleepDisplay(), 2000);
        return;
    }

    const sleepData = JSON.parse(sleepStartStr);
    const sleepStart = new Date(sleepData.time);
    const dayIndex = sleepData.day;
    const now = new Date();
            
    // Разница в часах
    const diffMs = now - sleepStart;
    const hours = Math.round((diffMs / (1000 * 60 * 60)) * 10) / 10;
            
    // Сохраняем в выбранный день
    let data = loadData();
    data[dayIndex] = hours;
    saveData(data);
            
    // Убираем время сна
    localStorage.removeItem(SLEEP_START_KEY);
            
    // Обновляем всё
    updateAll();
            
    // Показываем сообщение
    document.getElementById('sleepTimeDisplay').innerHTML = `✅ Спали ${hours} ч (${DAY_NAMES_FULL[dayIndex]})`;
}

// Обновить дисплей времени сна
function updateSleepDisplay() {
    const sleepStartStr = localStorage.getItem(SLEEP_START_KEY);
            
    if (sleepStartStr) {
        const sleepData = JSON.parse(sleepStartStr);
        const sleepStart = new Date(sleepData.time);
        const timeStr = sleepStart.toLocaleTimeString('ru-RU', { hour: '2-digit', minute: '2-digit' });
        const dayName = DAY_NAMES_FULL[sleepData.day];
        document.getElementById('sleepTimeDisplay').innerHTML = `😴 Легли спать в ${timeStr} (${dayName})`;
    } else {
        document.getElementById('sleepTimeDisplay').innerHTML = 'Нет активного сна';
    }
}

// Отрисовка графика
function updateChart() {
    const data = loadData();
        const chart = document.getElementById('chart');
            
    let html = '';
            
    for (let i = 0; i < DAYS; i++) {
        const hours = data[i];
        const dayName = DAY_NAMES_SHORT[i];
                
        // Высота бара
        let barHeight = 4;
        let barColor = '#e9ecef';
        let hoursText = '—';
                
        if (hours !== null && hours > 0) {
            barHeight = Math.min(120, (hours / 12) * 120);
            hoursText = hours + 'ч';
                    
            if (hours >= 8) barColor = '#2ecc71';
            else if (hours >= 6) barColor = '#f1c40f';
            else barColor = '#e74c3c';
        }
                
                html += `
                    <div class="bar-item" onclick="showInfo(${i})">
                        <div class="hours-value">${hoursText}</div>
                        <div class="bar" style="height: ${barHeight}px; background-color: ${barColor};"></div>
                        <div class="bar-label">${dayName}</div>
                    </div>
                `;
    }
            
    chart.innerHTML = html;
 }

// --- ИЗМЕНЕННЫЙ БЛОК: showInfo теперь показывает советы ---
function showInfo(index) {
    const data = loadData();
    const hours = data[index];
    const dayName = DAY_NAMES_FULL[index];
    const infoDiv = document.getElementById('selectedInfo');
            
    if (hours === null || hours === 0) {
        infoDiv.innerHTML = `<strong>${dayName}:</strong> нет данных о сне`;
    } else {
        // Получаем совет
        const advice = getSleepAdvice(hours);
        
        // Формируем красивый HTML с советом
        infoDiv.innerHTML = `
            <strong>${dayName}:</strong> спали ${hours} ч<br>
            <span style="font-size: 0.9em; display: inline-block; margin-top: 6px; padding: 5px 8px; background-color: #f0f0f0; border-radius: 12px;">
                ${advice.status}
            </span>
            <div style="font-size: 0.85em; margin-top: 8px; text-align: left; background-color: #fff; padding: 8px; border-radius: 12px;">
                📊 ${advice.message}<br>
                📌 ${advice.recommendation}
            </div>
        `;
    }
}
// --- КОНЕЦ ИЗМЕНЕННОГО БЛОКА ---

// Обновить статистику
function updateStats() {
    const data = loadData();
            
    const valid = data.filter(h => h !== null && h > 0);
            
    if (valid.length === 0) {
        document.getElementById('stats').innerHTML = 'Среднее: —';
        return;
    }
            
    const sum = valid.reduce((a, b) => a + b, 0);
    const avg = Math.round((sum / valid.length) * 10) / 10;
            
    document.getElementById('stats').innerHTML = `Среднее: ${avg} ч`;
}

// Обновить всё
function updateAll() {
    updateChart();
    updateStats();
    updateSleepDisplay();
    updateDaySelector();
}

// Сброс
function resetData() {
    if (confirm('Удалить все данные?')) {
        const empty = new Array(DAYS).fill(null);
        saveData(empty);
        localStorage.removeItem(SLEEP_START_KEY);
        localStorage.removeItem(SELECTED_DAY_KEY);
        updateAll();
        document.getElementById('selectedInfo').innerHTML = '👆 Нажми на столбик';
    }
}

// Обновление каждую минуту
setInterval(() => {
    const sleepStartStr = localStorage.getItem(SLEEP_START_KEY);
    if (sleepStartStr) {
        const sleepData = JSON.parse(sleepStartStr);
        const sleepStart = new Date(sleepData.time);
        const now = new Date();
        const diffMs = now - sleepStart;
        const hours = Math.round((diffMs / (1000 * 60 * 60)) * 10) / 10;
        const timeStr = sleepStart.toLocaleTimeString('ru-RU', { hour: '2-digit', minute: '2-digit' });
        const dayName = DAY_NAMES_FULL[sleepData.day];
        document.getElementById('sleepTimeDisplay').innerHTML = `😴 Спим ${hours} ч (с ${timeStr}, ${dayName})`;
    }
}, 60000);

// Инициализация
if (!localStorage.getItem(SELECTED_DAY_KEY)) {
    setSelectedDay(0); // понедельник по умолчанию
}
updateAll();