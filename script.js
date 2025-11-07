class RandomLunch {
    constructor() {
        this.places = JSON.parse(localStorage.getItem('lunchPlaces')) || [];
        this.stats = JSON.parse(localStorage.getItem('lunchStats')) || {
            totalUses: 0,
            lastChoice: null
        };
        this.isSpinning = false;
        
        this.init();
    }

    init() {
        this.renderPlaces();
        this.updateStats();
        this.loadSampleData();
    }

    loadSampleData() {
        // Добавляем примеры мест, если список пуст
        if (this.places.length === 0) {
            const samplePlaces = [
                { name: "Пиццерия", type: "итальянская" },
                { name: "Суши-бар", type: "японская" },
                { name: "Бургерная", type: "американская" },
                { name: "Столовая", type: "русская" },
                { name: "Кофейня", type: "кофе/десерты" }
            ];
            
            this.places.push(...samplePlaces);
            this.saveToStorage();
            this.renderPlaces();
        }
    }

    addPlace() {
        const nameInput = document.getElementById('placeName');
        const typeInput = document.getElementById('placeType');
        
        const name = nameInput.value.trim();
        const type = typeInput.value.trim();

        if (!name) {
            alert('Введите название места!');
            return;
        }

        if (!type) {
            alert('Введите тип кухни!');
            return;
        }

        // Проверяем, нет ли уже такого места
        if (this.places.some(place => place.name.toLowerCase() === name.toLowerCase())) {
            alert('Такое место уже есть в списке!');
            return;
        }

        const newPlace = {
            name: name,
            type: type
        };

        this.places.push(newPlace);
        this.saveToStorage();
        this.renderPlaces();

        // Очищаем поля ввода
        nameInput.value = '';
        typeInput.value = '';
        nameInput.focus();

        // Анимация добавления
        this.showNotification(`Место "${name}" добавлено!`);
    }

    deletePlace(index) {
        const placeName = this.places[index].name;
        this.places.splice(index, 1);
        this.saveToStorage();
        this.renderPlaces();
        this.showNotification(`Место "${placeName}" удалено`);
    }

    spinWheel() {
        if (this.isSpinning) return;
        
        if (this.places.length < 2) {
            alert('Добавьте хотя бы 2 места для выбора!');
            return;
        }

        this.isSpinning = true;
        const wheel = document.getElementById('wheel');
        const resultDiv = document.getElementById('result');
        const spinBtn = document.querySelector('.spin-btn');

        // Блокируем кнопку
        spinBtn.disabled = true;
        spinBtn.textContent = '🌀 Крутится...';

        // Случайное вращение (3-6 полных оборотов + случайный угол)
        const spins = 3 + Math.floor(Math.random() * 4);
        const randomAngle = Math.floor(Math.random() * 360);
        const totalRotation = spins * 360 + randomAngle;

        // Анимация вращения
        wheel.style.transform = `rotate(${totalRotation}deg)`;

        // Ждем окончания анимации
        setTimeout(() => {
            // Выбираем случайное место
            const randomIndex = Math.floor(Math.random() * this.places.length);
            const chosenPlace = this.places[randomIndex];
            
            // Обновляем статистику
            this.stats.totalUses++;
            this.stats.lastChoice = chosenPlace.name;
            this.saveToStorage();
            this.updateStats();

            // Показываем результат с анимацией
            resultDiv.innerHTML = `
                <div class="bounce">
                    🎉 Сегодня идем в: <br>
                    <span style="color: #667eea; font-size: 2rem;">${chosenPlace.name}</span><br>
                    <small>${chosenPlace.type}</small>
                </div>
            `;

            // Разблокируем кнопку
            this.isSpinning = false;
            spinBtn.disabled = false;
            spinBtn.textContent = '🎯 Крутить!';

            this.showNotification(`Отличный выбор! ${chosenPlace.name} 🍽️`);
        }, 3000);
    }

    renderPlaces() {
        const container = document.getElementById('placesContainer');
        
        if (this.places.length === 0) {
            container.innerHTML = '<p style="text-align: center; color: #718096;">Добавьте первые места для обеда!</p>';
            return;
        }

        container.innerHTML = this.places.map((place, index) => `
            <div class="place-item">
                <div class="place-info">
                    <h3>${place.name}</h3>
                    <span class="type">${place.type}</span>
                </div>
                <button class="delete-btn" onclick="app.deletePlace(${index})">🗑️ Удалить</button>
            </div>
        `).join('');
    }

    updateStats() {
        document.getElementById('totalPlaces').textContent = this.places.length;
        document.getElementById('lastChoice').textContent = this.stats.lastChoice || '-';
        document.getElementById('timesUsed').textContent = this.stats.totalUses;
    }

    showNotification(message) {
        // Создаем временное уведомление
        const notification = document.createElement('div');
        notification.style.cssText = `
            position: fixed;
            top: 20px;
            right: 20px;
            background: #48bb78;
            color: white;
            padding: 15px 20px;
            border-radius: 8px;
            box-shadow: 0 4px 12px rgba(0,0,0,0.2);
            z-index: 1000;
            animation: slideIn 0.3s ease;
        `;
        
        notification.textContent = message;
        document.body.appendChild(notification);

        // Удаляем через 3 секунды
        setTimeout(() => {
            notification.remove();
        }, 3000);
    }

    saveToStorage() {
        localStorage.setItem('lunchPlaces', JSON.stringify(this.places));
        localStorage.setItem('lunchStats', JSON.stringify(this.stats));
    }
}

// Добавляем CSS для анимации уведомления
const style = document.createElement('style');
style.textContent = `
    @keyframes slideIn {
        from {
            transform: translateX(100%);
            opacity: 0;
        }
        to {
            transform: translateX(0);
            opacity: 1;
        }
    }
`;
document.head.appendChild(style);

// Глобальные функции для HTML
function addPlace() {
    app.addPlace();
}

function spinWheel() {
    app.spinWheel();
}

// Инициализация приложения
const app = new RandomLunch();