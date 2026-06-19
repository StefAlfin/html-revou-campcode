document.addEventListener('DOMContentLoaded', () => {
    
    // --- 1. CLOCK & GREETING ---
    const clockEl = document.getElementById('clock');
    const dateEl = document.getElementById('date');
    const greetingTextEl = document.getElementById('greeting-text');
    const userNameEl = document.getElementById('user-name');

    // Load name from localStorage
    const savedName = localStorage.getItem('dashboard_name');
    if (savedName) {
        userNameEl.textContent = savedName;
    }

    // Save name on edit
    userNameEl.addEventListener('blur', () => {
        const newName = userNameEl.textContent.trim();
        if (newName) {
            localStorage.setItem('dashboard_name', newName);
        } else {
            userNameEl.textContent = 'Guest';
            localStorage.setItem('dashboard_name', 'Guest');
        }
    });

    // Prevent enter key from adding newlines in name
    userNameEl.addEventListener('keydown', (e) => {
        if (e.key === 'Enter') {
            e.preventDefault();
            userNameEl.blur();
        }
    });

    function updateClock() {
        const now = new Date();
        
        // Time
        const hours = String(now.getHours()).padStart(2, '0');
        const minutes = String(now.getMinutes()).padStart(2, '0');
        clockEl.textContent = `${hours}:${minutes}`;

        // Date
        const options = { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' };
        dateEl.textContent = now.toLocaleDateString(undefined, options);

        // Greeting based on time
        const hour = now.getHours();
        let greeting = 'Good evening,';
        if (hour >= 5 && hour < 12) {
            greeting = 'Good morning,';
        } else if (hour >= 12 && hour < 18) {
            greeting = 'Good afternoon,';
        }
        greetingTextEl.textContent = greeting;
    }

    setInterval(updateClock, 1000);
    updateClock(); // Initial call


    // --- 2. POMODORO TIMER ---
    const pomodoroDurationEl = document.getElementById('pomodoro-duration');
    const timerDisplayEl = document.getElementById('timer-display');
    const btnStart = document.getElementById('btn-start');
    const btnPause = document.getElementById('btn-pause');
    const btnReset = document.getElementById('btn-reset');

    let defaultDuration = parseInt(localStorage.getItem('pomodoro_duration')) || 25;
    pomodoroDurationEl.textContent = defaultDuration;
    
    let timerInterval = null;
    let timeLeft = defaultDuration * 60;
    let isRunning = false;

    function updateTimerDisplay() {
        const m = Math.floor(timeLeft / 60);
        const s = timeLeft % 60;
        timerDisplayEl.textContent = `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
    }

    function resetTimer() {
        clearInterval(timerInterval);
        isRunning = false;
        timeLeft = defaultDuration * 60;
        updateTimerDisplay();
        btnStart.disabled = false;
    }

    // Save duration on edit
    pomodoroDurationEl.addEventListener('blur', () => {
        let val = parseInt(pomodoroDurationEl.textContent.trim());
        if (isNaN(val) || val <= 0) val = 25;
        pomodoroDurationEl.textContent = val;
        defaultDuration = val;
        localStorage.setItem('pomodoro_duration', val);
        if (!isRunning) resetTimer();
    });

    pomodoroDurationEl.addEventListener('keydown', (e) => {
        if (e.key === 'Enter') {
            e.preventDefault();
            pomodoroDurationEl.blur();
        }
    });

    btnStart.addEventListener('click', () => {
        if (!isRunning) {
            isRunning = true;
            btnStart.disabled = true;
            timerInterval = setInterval(() => {
                if (timeLeft > 0) {
                    timeLeft--;
                    updateTimerDisplay();
                } else {
                    clearInterval(timerInterval);
                    isRunning = false;
                    btnStart.disabled = false;
                    alert('Pomodoro session finished!');
                }
            }, 1000);
        }
    });

    btnPause.addEventListener('click', () => {
        clearInterval(timerInterval);
        isRunning = false;
        btnStart.disabled = false;
    });

    btnReset.addEventListener('click', resetTimer);

    updateTimerDisplay(); // Initial display


    // --- 3. TO-DO LIST ---
    const todoInput = document.getElementById('todo-input');
    const btnAddTodo = document.getElementById('btn-add-todo');
    const todoListEl = document.getElementById('todo-list');

    let todos = JSON.parse(localStorage.getItem('dashboard_todos')) || [];

    function saveTodos() {
        localStorage.setItem('dashboard_todos', JSON.stringify(todos));
    }

    function renderTodos() {
        todoListEl.innerHTML = '';
        todos.forEach((todo, index) => {
            const li = document.createElement('li');
            li.className = `todo-item ${todo.completed ? 'completed' : ''}`;
            
            li.innerHTML = `
                <div class="todo-content">
                    <input type="checkbox" class="todo-checkbox" ${todo.completed ? 'checked' : ''} data-index="${index}">
                    <span class="todo-text" contenteditable="true" spellcheck="false" data-index="${index}">${todo.text}</span>
                </div>
                <button class="btn-delete" data-index="${index}" title="Delete"><i class="fa-solid fa-trash"></i></button>
            `;
            todoListEl.appendChild(li);
        });

        // Add Event Listeners for new elements
        document.querySelectorAll('.todo-checkbox').forEach(cb => {
            cb.addEventListener('change', (e) => {
                const idx = e.target.dataset.index;
                todos[idx].completed = e.target.checked;
                saveTodos();
                renderTodos();
            });
        });

        document.querySelectorAll('.todo-text').forEach(span => {
            span.addEventListener('blur', (e) => {
                const idx = e.target.dataset.index;
                const newText = e.target.textContent.trim();
                if (newText) {
                    todos[idx].text = newText;
                    saveTodos();
                } else {
                    // if empty, revert to old
                    e.target.textContent = todos[idx].text;
                }
            });
            span.addEventListener('keydown', (e) => {
                if (e.key === 'Enter') {
                    e.preventDefault();
                    e.target.blur();
                }
            });
        });

        document.querySelectorAll('.btn-delete').forEach(btn => {
            btn.addEventListener('click', (e) => {
                const idx = e.currentTarget.dataset.index;
                todos.splice(idx, 1);
                saveTodos();
                renderTodos();
            });
        });
    }

    function addTodo() {
        const text = todoInput.value.trim();
        if (text) {
            todos.push({ text, completed: false });
            todoInput.value = '';
            saveTodos();
            renderTodos();
        }
    }

    btnAddTodo.addEventListener('click', addTodo);
    todoInput.addEventListener('keypress', (e) => {
        if (e.key === 'Enter') addTodo();
    });

    renderTodos(); // Initial render


    // --- 4. QUICK LINKS ---
    const linkTitleInput = document.getElementById('link-title');
    const linkUrlInput = document.getElementById('link-url');
    const btnAddLink = document.getElementById('btn-add-link');
    const linksGridEl = document.getElementById('links-grid');

    let links = JSON.parse(localStorage.getItem('dashboard_links')) || [
        { title: 'Google', url: 'https://google.com' },
        { title: 'YouTube', url: 'https://youtube.com' }
    ];

    function saveLinks() {
        localStorage.setItem('dashboard_links', JSON.stringify(links));
    }

    function getFaviconUrl(url) {
        try {
            const domain = new URL(url).hostname;
            return `https://icons.duckduckgo.com/ip3/${domain}.ico`;
        } catch {
            return '';
        }
    }

    function renderLinks() {
        linksGridEl.innerHTML = '';
        links.forEach((link, index) => {
            const a = document.createElement('a');
            a.href = link.url;
            a.target = '_blank';
            a.rel = 'noopener noreferrer';
            a.className = 'link-item';
            
            // Generate icon (try DuckDuckGo favicon API, fallback to FontAwesome globe)
            const iconUrl = getFaviconUrl(link.url);
            
            a.innerHTML = `
                <button class="btn-delete-link" data-index="${index}" title="Remove link">
                    <i class="fa-solid fa-xmark"></i>
                </button>
                <div class="link-icon">
                    ${iconUrl ? `<img src="${iconUrl}" width="24" height="24" alt="icon" onerror="this.outerHTML='<i class=\\'fa-solid fa-globe\\'></i>'">` : '<i class="fa-solid fa-globe"></i>'}
                </div>
                <span class="link-title" title="${link.title}">${link.title}</span>
            `;
            
            linksGridEl.appendChild(a);
        });

        // Add Event Listeners for delete buttons
        document.querySelectorAll('.btn-delete-link').forEach(btn => {
            btn.addEventListener('click', (e) => {
                e.preventDefault(); // Prevent navigating to the link
                e.stopPropagation();
                const idx = e.currentTarget.dataset.index;
                links.splice(idx, 1);
                saveLinks();
                renderLinks();
            });
        });
    }

    function addLink() {
        const title = linkTitleInput.value.trim();
        let url = linkUrlInput.value.trim();
        
        if (title && url) {
            // Ensure URL has http/https
            if (!/^https?:\/\//i.test(url)) {
                url = 'https://' + url;
            }
            
            links.push({ title, url });
            linkTitleInput.value = '';
            linkUrlInput.value = '';
            saveLinks();
            renderLinks();
        }
    }

    btnAddLink.addEventListener('click', addLink);
    linkUrlInput.addEventListener('keypress', (e) => {
        if (e.key === 'Enter') addLink();
    });

    renderLinks(); // Initial render

});
