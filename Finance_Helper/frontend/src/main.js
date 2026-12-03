document.addEventListener("DOMContentLoaded", () => {
    const navItems = document.querySelectorAll(".nav-item");
    const pageTitle = document.querySelector("#page-title");
    const viewAllButton = document.querySelector(".view-all");


    console.log("JavaScript загружен!");

const amountInput = document.getElementById("amount");
const addButton = document.getElementById("add-button");
const balanceElement = document.getElementById("balance");


addButton.addEventListener("click", function() {
    console.log("КНОПКА НАЖАТА!");
    console.log(amountInput.value);
});
function addBalance(balance,amount) {
    if (amount <= 0) {
        return balance
    }
    let result = balance + amount;
    return result
}

    function openPage(page) {
        pageTitle.textContent = page;

        navItems.forEach((item) => {
            item.classList.toggle("active", item.dataset.page === page);
        });
    }

    navItems.forEach((item) => {
        item.addEventListener("click", () => {
            openPage(item.dataset.page);
        });
    });

    viewAllButton.addEventListener("click", () => {
        openPage("Transactions");
    });
});


