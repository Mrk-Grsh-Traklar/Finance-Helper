import { FinanceService } from "../bindings/changeme";

document.addEventListener("DOMContentLoaded", async () => {
    // Главная страница
    const balanceElement = document.getElementById("balance");
    const amountInput = document.getElementById("amount");
    const addButton = document.getElementById("add-button");
    const messageElement = document.getElementById("message");

    const amountLabel = document.getElementById("amount-label");
    const operationButtonText = document.getElementById("operation-button-text");
    const operationTabs = document.querySelectorAll(".operation-tab");

    // Навигация
    const navItems = document.querySelectorAll(".nav-item");
    const pages = document.querySelectorAll(".page");
    const pageTitle = document.getElementById("page-title");

    // Профиль
    const profileName = document.getElementById("profile-name");
    const profileRate = document.getElementById("profile-rate");
    const profileFrequency = document.getElementById("profile-frequency");
    const saveProfileButton = document.getElementById("save-profile");
    const profileMessage = document.getElementById("profile-message");

    // Калькулятор
    const principalInput = document.getElementById("calc-principal");
    const rateInput = document.getElementById("calc-rate");
    const monthlyInput = document.getElementById("calc-monthly");
    const frequencyInput = document.getElementById("calc-frequency");
    const calculateButton = document.getElementById("calculate-button");

    let currentBalance = 0;
    let currentOperation = "deposit";

    const defaultSettings = {
        name: "Пользователь",
        rate: 8,
        frequency: 12
    };

    let settings = { ...defaultSettings };

    // Загружаем настройки профиля
    try {
        const savedSettings = localStorage.getItem("financeSettings");

        if (savedSettings) {
            settings = {
                ...defaultSettings,
                ...JSON.parse(savedSettings)
            };
        }
    } catch (error) {
        console.error("Ошибка загрузки профиля:", error);
    }

    // Форматирование денег
    function formatMoney(cents) {
        return (cents / 100).toLocaleString("ru-RU", {
            minimumFractionDigits: 2,
            maximumFractionDigits: 2
        }) + " €";
    }

    function formatEuros(euros) {
        return euros.toLocaleString("ru-RU", {
            minimumFractionDigits: 2,
            maximumFractionDigits: 2
        }) + " €";
    }

    // Обновление баланса
    function updateBalance(balanceInCents) {
        currentBalance = balanceInCents;

        balanceElement.textContent = formatMoney(currentBalance);
        principalInput.value = (currentBalance / 100).toFixed(2);

        updateHomeInfo();
        calculateForecast();
    }

    // Переключение между пополнением и снятием
    function setOperation(operation) {
        currentOperation = operation;

        operationTabs.forEach((tab) => {
            tab.classList.toggle(
                "active",
                tab.dataset.operation === operation
            );
        });

        if (operation === "deposit") {
            amountLabel.textContent = "Сумма пополнения (€)";
            operationButtonText.textContent = "Пополнить баланс";
            amountInput.placeholder = "Например, 100";
        } else {
            amountLabel.textContent = "Сумма снятия (€)";
            operationButtonText.textContent = "Снять деньги";
            amountInput.placeholder = "Например, 50";
        }

        amountInput.value = "";
        messageElement.textContent = "";
    }

    operationTabs.forEach((tab) => {
        tab.addEventListener("click", () => {
            setOperation(tab.dataset.operation);
        });
    });

    // Обновление интерфейса профиля
    function updateProfileInterface() {
        const name = settings.name || "Пользователь";
        const firstLetter = name.charAt(0).toUpperCase();

        document.getElementById("welcome-name").textContent = name;
        document.getElementById("profile-heading-name").textContent = name;

        document.getElementById("avatar").textContent = firstLetter;
        document.getElementById("profile-avatar").textContent = firstLetter;

        document.getElementById("home-rate").textContent = settings.rate + "%";

        profileName.value = settings.name;
        profileRate.value = settings.rate;
        profileFrequency.value = String(settings.frequency);

        rateInput.value = settings.rate;
        frequencyInput.value = String(settings.frequency);
    }

    // Переключение страниц
    function openPage(pageName) {
        pages.forEach((page) => {
            page.classList.remove("active");
        });

        navItems.forEach((item) => {
            item.classList.remove("active");
        });

        const selectedPage = document.getElementById("page-" + pageName);

        if (!selectedPage) {
            return;
        }

        selectedPage.classList.add("active");

        const selectedButton = document.querySelector(
            `.nav-item[data-page="${pageName}"]`
        );

        if (selectedButton) {
            selectedButton.classList.add("active");
        }

        const titles = {
            home: "Главная",
            calculator: "Калькулятор",
            profile: "Профиль"
        };

        pageTitle.textContent = titles[pageName];
    }

    navItems.forEach((item) => {
        item.addEventListener("click", () => {
            openPage(item.dataset.page);
        });
    });

    document.querySelectorAll("[data-open-page]").forEach((button) => {
        button.addEventListener("click", () => {
            openPage(button.dataset.openPage);
        });
    });

    // Расчёт сложного процента
    function calculateCompoundInterest(
        principal,
        annualRate,
        monthlyDeposit,
        frequency,
        months
    ) {
        let balance = principal;
        const monthsPerPeriod = 12 / frequency;
        const periodRate = annualRate / 100 / frequency;

        for (let month = 1; month <= months; month++) {
            if (month % monthsPerPeriod === 0) {
                balance += balance * periodRate;
            }

            balance += monthlyDeposit;
        }

        return balance;
    }

    // Расчёт прогноза
    function calculateForecast() {
        const principal = Number(principalInput.value);
        const annualRate = Number(rateInput.value);
        const monthlyDeposit = Number(monthlyInput.value);
        const frequency = Number(frequencyInput.value);

        if (
            !Number.isFinite(principal) ||
            !Number.isFinite(annualRate) ||
            !Number.isFinite(monthlyDeposit) ||
            principal < 0 ||
            annualRate < 0 ||
            annualRate > 1000 ||
            monthlyDeposit < 0 ||
            ![1, 4, 12].includes(frequency)
        ) {
            return;
        }

        const balanceMonth = calculateCompoundInterest(
            principal, annualRate, monthlyDeposit, frequency, 1
        );

        const balanceYear = calculateCompoundInterest(
            principal, annualRate, monthlyDeposit, frequency, 12
        );

        const balanceThreeYears = calculateCompoundInterest(
            principal, annualRate, monthlyDeposit, frequency, 36
        );

        const invested = principal + monthlyDeposit * 36;
        const profit = balanceThreeYears - invested;

        document.getElementById("forecast-month").textContent =
            formatEuros(balanceMonth);

        document.getElementById("forecast-year").textContent =
            formatEuros(balanceYear);

        document.getElementById("forecast-three").textContent =
            formatEuros(balanceThreeYears);

        document.getElementById("forecast-invested").textContent =
            formatEuros(invested);

        document.getElementById("forecast-profit").textContent =
            formatEuros(profit);
    }

    // Прогноз на главной
    function updateHomeInfo() {
        const principal = currentBalance / 100;

        const futureBalance = calculateCompoundInterest(
            principal,
            Number(settings.rate),
            0,
            Number(settings.frequency),
            12
        );

        const growth = futureBalance - principal;

        document.getElementById("home-growth").textContent =
            "+" + formatEuros(growth);
    }

    // Отображение истории операций
    function renderTransactions(transactions) {
        const transactionList = document.getElementById("transaction-list");
        const historyCount = document.getElementById("history-count");

        transactionList.innerHTML = "";

        historyCount.textContent = `${transactions.length} операций`;

        if (transactions.length === 0) {
            transactionList.innerHTML = `
                <div class="empty-history">
                    <span>↗</span>
                    <p>Пока операций нет</p>
                    <small>Ваши пополнения и снятия появятся здесь</small>
                </div>
            `;
            return;
        }

        transactions.forEach((transaction) => {
            const isDeposit = transaction.type === "Пополнение";
            const row = document.createElement("div");

            row.className = "transaction-row";

            const icon = document.createElement("div");
            icon.className = isDeposit
                ? "transaction-icon deposit-icon"
                : "transaction-icon withdraw-icon";
            icon.textContent = isDeposit ? "↙" : "↗";

            const details = document.createElement("div");
            details.className = "transaction-details";

            const title = document.createElement("strong");
            title.textContent = transaction.type;

            const date = document.createElement("span");
            date.textContent = transaction.date;

            details.append(title, date);

            const values = document.createElement("div");
            values.className = "transaction-values";

            const amount = document.createElement("strong");
            amount.className = isDeposit ? "green-text" : "red-text";

            const sign = isDeposit ? "+" : "−";
            amount.textContent = sign + formatMoney(transaction.amount);

            const balanceAfter = document.createElement("span");
            balanceAfter.textContent =
                "Баланс: " + formatMoney(transaction.balanceAfter);

            values.append(amount, balanceAfter);
            row.append(icon, details, values);

            transactionList.appendChild(row);
        });
    }

    // Получение истории из Go
    async function loadTransactions() {
        try {
            const transactions = await FinanceService.GetTransactions();
            renderTransactions(transactions || []);
        } catch (error) {
            console.error("Ошибка получения истории:", error);

            document.getElementById("transaction-list").innerHTML = `
                <div class="empty-history">
                    <p>Не удалось загрузить историю операций</p>
                </div>
            `;
        }
    }

    // Пополнение или снятие
    addButton.addEventListener("click", async () => {
        const amount = Number(amountInput.value);

        if (!Number.isFinite(amount) || amount <= 0) {
            messageElement.textContent = "Введите сумму больше нуля";
            return;
        }

        if (amount > Number.MAX_SAFE_INTEGER / 100) {
            messageElement.textContent = "Слишком большая сумма";
            return;
        }

        const amountInCents = Math.round(amount * 100);

        if (currentOperation === "withdraw" && amountInCents > currentBalance) {
            messageElement.textContent = "Недостаточно средств на счёте";
            return;
        }

        addButton.disabled = true;
        messageElement.textContent = "Обработка операции...";

        try {
            let newBalance;

            if (currentOperation === "deposit") {
                newBalance = await FinanceService.AddMoney(amountInCents);
            } else {
                newBalance = await FinanceService.WithdrawMoney(amountInCents);
            }

            updateBalance(newBalance);
            amountInput.value = "";

            messageElement.textContent = currentOperation === "deposit"
                ? "Баланс успешно пополнен!"
                : "Деньги успешно сняты!";

            await loadTransactions();
        } catch (error) {
            console.error("Ошибка операции:", error);
            messageElement.textContent = String(error);
        } finally {
            addButton.disabled = false;
        }
    });

    // Сохранение профиля
    saveProfileButton.addEventListener("click", () => {
        const name = profileName.value.trim();
        const rate = Number(profileRate.value);
        const frequency = Number(profileFrequency.value);

        if (!name) {
            profileMessage.textContent = "Введите имя пользователя";
            return;
        }

        if (
            !Number.isFinite(rate) ||
            rate < 0 ||
            rate > 1000 ||
            ![1, 4, 12].includes(frequency)
        ) {
            profileMessage.textContent = "Проверьте введённые настройки";
            return;
        }

        settings = {
            name,
            rate,
            frequency
        };

        try {
            localStorage.setItem("financeSettings", JSON.stringify(settings));
        } catch (error) {
            console.error("Ошибка сохранения профиля:", error);
            profileMessage.textContent = "Не удалось сохранить настройки";
            return;
        }

        updateProfileInterface();
        updateHomeInfo();

        profileMessage.textContent = "Настройки сохранены!";
    });

    // Кнопка расчёта
    calculateButton.addEventListener("click", calculateForecast);

    principalInput.addEventListener("input", calculateForecast);
    rateInput.addEventListener("input", calculateForecast);
    monthlyInput.addEventListener("input", calculateForecast);
    frequencyInput.addEventListener("change", calculateForecast);

    // Начальная загрузка
    updateProfileInterface();
    setOperation("deposit");

    try {
        const balance = await FinanceService.GetBalance();
        updateBalance(balance);
    } catch (error) {
        console.error("Ошибка получения баланса:", error);
        messageElement.textContent = "Не удалось получить баланс";
    }

    await loadTransactions();
});