// ============ DATA & STORAGE ============
const productNameInput = document.getElementById("productName");
const productPriceInput = document.getElementById("productPrice");
const wishlistEl = document.getElementById("wishlist");
const buyLaterListEl = document.getElementById("buyLaterList");
const purchasedListEl = document.getElementById("purchasedList");
const wishlistEmptyEl = document.getElementById("wishlistEmpty");
const buyLaterSectionEl = document.getElementById("buyLaterSection");
const purchasedSectionEl = document.getElementById("purchasedSection");

const userNameInput = document.getElementById("userName");
const monthlySalaryInput = document.getElementById("monthlySalary");
const workingDaysInput = document.getElementById("workingDays");
const hoursPerDayInput = document.getElementById("hoursPerDay");

const profileAvatar = document.getElementById("profileAvatar");
const profileNameTop = document.getElementById("profileNameTop");
const profileDisplay = document.getElementById("profileDisplay");
const profileForm = document.getElementById("profileForm");
const displayName = document.getElementById("displayName");
const displaySalary = document.getElementById("displaySalary");
const displayHourly = document.getElementById("displayHourly");
const editProfileBtn = document.getElementById("editProfileBtn");
const monthlySalaryInput = document.getElementById("monthlySalary");
const workingDaysInput = document.getElementById("workingDays");
const hoursPerDayInput = document.getElementById("hoursPerDay");

const reminderDialog = document.getElementById("reminderDialog");
const reminderProductNameEl = document.getElementById("reminderProductName");
const reminderTypeSelect = document.getElementById("reminderType");
const reminderValueInput = document.getElementById("reminderValue");

const toast = document.getElementById("toast");
const overlay = document.getElementById("overlay");
const profileModal = document.getElementById("profileModal");
const statsDialog = document.getElementById("statsDialog");

let profile = JSON.parse(localStorage.getItem("impulsifierProfile")) || null;
let wishlist = JSON.parse(localStorage.getItem("impulsifierWishlist")) || [];
let buyLaterList = JSON.parse(localStorage.getItem("impulsifierBuyLater")) || [];
let purchasedList = JSON.parse(localStorage.getItem("impulsifierPurchased")) || [];
let reminders = JSON.parse(localStorage.getItem("impulsifierReminders")) || [];

let currentReminderProductId = null;

// ============ HELPERS ============
function money(x) {
    return "₹" + Number(x).toLocaleString("en-IN");
}

function formatTime(hours) {
    if (hours < 1) {
        return Math.round(hours * 60) + " min";
    } else if (hours < 24) {
        const h = Math.floor(hours);
        const m = Math.round((hours - h) * 60);
        return m > 0 ? `${h}h ${m}m` : `${h}h`;
    } else {
        const days = Math.floor(hours / 24);
        const remHours = hours % 24;
        return remHours > 0 ? `${days}d ${Math.round(remHours)}h` : `${days}d`;
    }
}

function calculateHourlyRate() {
    if (!profile) return 0;
    const monthlyHours = profile.workingDays * profile.hoursPerDay * 4.33; // ~4.33 weeks per month
    return profile.monthlySalary / monthlyHours;
}

function calculateWorkTime(price) {
    const hourlyRate = calculateHourlyRate();
    if (hourlyRate <= 0) return "∞";
    return formatTime(price / hourlyRate);
}

function showToast(msg, type = "success") {
    toast.innerText = msg;
    toast.className = "show " + type;
    setTimeout(() => toast.classList.remove("show"), 2500);
}

function saveAll() {
    localStorage.setItem("impulsifierProfile", JSON.stringify(profile));
    localStorage.setItem("impulsifierWishlist", JSON.stringify(wishlist));
    localStorage.setItem("impulsifierBuyLater", JSON.stringify(buyLaterList));
    localStorage.setItem("impulsifierPurchased", JSON.stringify(purchasedList));
    localStorage.setItem("impulsifierReminders", JSON.stringify(reminders));
}

function generateId() {
    return Date.now() + Math.random().toString(36).substr(2, 9);
}

// ============ PROFILE ============
function showProfileDialog() {
    if (profile) {
        // Show profile display
        profileDisplay.style.display = "block";
        profileForm.style.display = "none";
        editProfileBtn.style.display = "block";
        document.getElementById("profileModalTitle").innerText = "Profile";
        
        const hourly = calculateHourlyRate();
        displayName.innerText = profile.name;
        displaySalary.innerText = "Monthly: " + money(profile.monthlySalary);
        displayHourly.innerText = "Hourly: " + money(hourly.toFixed(2));
        
        // Update top bar
        profileAvatar.innerText = profile.name.charAt(0).toUpperCase();
        profileNameTop.innerText = profile.name;
        profileNameTop.style.display = "inline";
    } else {
        // Show form for first-time setup
        profileDisplay.style.display = "none";
        profileForm.style.display = "block";
        editProfileBtn.style.display = "none";
        document.getElementById("profileModalTitle").innerText = "Set Up Profile";
        
        userNameInput.value = "";
        monthlySalaryInput.value = "";
        workingDaysInput.value = 5;
        hoursPerDayInput.value = 8;
        
        // Reset top bar
        profileAvatar.innerText = "👤";
        profileNameTop.style.display = "none";
    }
    profileModal.classList.add("show");
    overlay.classList.add("show");
}

function editProfile() {
    profileDisplay.style.display = "none";
    profileForm.style.display = "block";
    editProfileBtn.style.display = "none";
    document.getElementById("profileModalTitle").innerText = "Edit Profile";
    
    userNameInput.value = profile.name || "";
    monthlySalaryInput.value = profile.monthlySalary || "";
    workingDaysInput.value = profile.workingDays || 5;
    hoursPerDayInput.value = profile.hoursPerDay || 8;
}

function closeProfileDialog() {
    profileModal.classList.remove("show");
    overlay.classList.remove("show");
}

function saveProfile() {
    const name = userNameInput.value.trim();
    const salary = Number(monthlySalaryInput.value);
    const days = Number(workingDaysInput.value);
    const hours = Number(hoursPerDayInput.value);

    if (!name || !salary || !days || !hours) {
        showToast("Fill all fields", "error");
        return;
    }
    if (days < 1 || days > 7) {
        showToast("Working days must be 1-7", "error");
        return;
    }
    if (hours < 0.5 || hours > 24) {
        showToast("Hours per day must be 0.5-24", "error");
        return;
    }

    profile = { name, monthlySalary: salary, workingDays: days, hoursPerDay: hours };
    saveAll();
    renderProfile();
    closeProfileDialog();
    showToast("Profile Saved ✓");
}

function renderProfile() {
    if (!profile) {
        profileAvatar.innerText = "👤";
        profileNameTop.style.display = "none";
        return;
    }
    const hourly = calculateHourlyRate();
    profileAvatar.innerText = profile.name.charAt(0).toUpperCase();
    profileNameTop.innerText = profile.name;
    profileNameTop.style.display = "inline";
    renderAllLists(); // Re-render lists with new hourly rate
}

// ============ WISHLIST ============
function addProduct() {
    if (!profile) {
        showToast("Set up profile first", "error");
        showProfileDialog();
        return;
    }
    const name = productNameInput.value.trim();
    const price = Number(productPriceInput.value);

    if (!name || !price || price <= 0) {
        showToast("Enter product name and price", "error");
        return;
    }

    const product = {
        id: generateId(),
        name,
        price,
        workTime: calculateWorkTime(price),
        addedAt: new Date().toISOString()
    };

    wishlist.unshift(product);
    productNameInput.value = "";
    productPriceInput.value = "";
    saveAll();
    renderAllLists();
    showToast("Added to Wishlist ✓");
}

function rejectProduct(id, list = "wishlist") {
    if (!confirm("Remove this product?")) return;
    if (list === "wishlist") {
        wishlist = wishlist.filter(p => p.id !== id);
    } else if (list === "buyLater") {
        buyLaterList = buyLaterList.filter(p => p.id !== id);
        // Also remove any reminder
        reminders = reminders.filter(r => r.productId !== id);
    } else if (list === "purchased") {
        purchasedList = purchasedList.filter(p => p.id !== id);
    }
    saveAll();
    renderAllLists();
    showToast("Removed", "error");
}

function moveToBuyLater(id) {
    const idx = wishlist.findIndex(p => p.id === id);
    if (idx === -1) return;
    const product = wishlist[idx];
    wishlist.splice(idx, 1);
    buyLaterList.unshift({ ...product, movedAt: new Date().toISOString() });
    saveAll();
    renderAllLists();
    showReminderDialog(product);
}

function moveToPurchased(id, fromList = "wishlist") {
    let product = null;
    if (fromList === "wishlist") {
        const idx = wishlist.findIndex(p => p.id === id);
        if (idx !== -1) product = wishlist.splice(idx, 1)[0];
    } else if (fromList === "buyLater") {
        const idx = buyLaterList.findIndex(p => p.id === id);
        if (idx !== -1) product = buyLaterList.splice(idx, 1)[0];
        // Remove reminder if exists
        reminders = reminders.filter(r => r.productId !== id);
    }
    if (product) {
        purchasedList.unshift({ ...product, purchasedAt: new Date().toISOString() });
        saveAll();
        renderAllLists();
        showToast("Marked as Purchased ✓", "success");
    }
}

function showReminderDialog(product) {
    currentReminderProductId = product.id;
    reminderProductNameEl.innerText = product.name;
    reminderTypeSelect.value = "hours";
    reminderValueInput.value = "1";
    reminderDialog.classList.add("show");
}

function closeReminderDialog() {
    reminderDialog.classList.remove("show");
    currentReminderProductId = null;
}

function saveReminder() {
    if (!currentReminderProductId) return;
    const type = reminderTypeSelect.value;
    const value = Number(reminderValueInput.value);
    if (!value || value < 1) {
        showToast("Enter valid number", "error");
        return;
    }
    const ms = type === "hours" ? value * 60 * 60 * 1000 : value * 24 * 60 * 60 * 1000;
    const triggerAt = Date.now() + ms;

    reminders.push({
        id: generateId(),
        productId: currentReminderProductId,
        triggerAt,
        createdAt: new Date().toISOString()
    });

    saveAll();
    scheduleNotification(currentReminderProductId, triggerAt);
    closeReminderDialog();
    showToast(`Reminder set for ${value} ${type} ✓`);
}

function renderAllLists() {
    renderWishlist();
    renderBuyLater();
    renderPurchased();
}

function renderWishlist() {
    wishlistEl.innerHTML = "";
    if (wishlist.length === 0) {
        wishlistEmptyEl.style.display = "block";
    } else {
        wishlistEmptyEl.style.display = "none";
        wishlist.forEach(p => {
            const li = createProductElement(p, "wishlist");
            wishlistEl.appendChild(li);
        });
    }
}

function renderBuyLater() {
    buyLaterListEl.innerHTML = "";
    if (buyLaterList.length === 0) {
        buyLaterSectionEl.style.display = "none";
    } else {
        buyLaterSectionEl.style.display = "block";
        buyLaterList.forEach(p => {
            const li = createProductElement(p, "buyLater");
            buyLaterListEl.appendChild(li);
        });
    }
}

function renderPurchased() {
    purchasedListEl.innerHTML = "";
    if (purchasedList.length === 0) {
        purchasedSectionEl.style.display = "none";
    } else {
        purchasedSectionEl.style.display = "block";
        purchasedList.forEach(p => {
            const li = createProductElement(p, "purchased");
            purchasedListEl.appendChild(li);
        });
    }
}

function createProductElement(product, listType) {
    const li = document.createElement("li");
    const isPurchased = listType === "purchased";

    let actionsHtml = "";
    if (listType === "wishlist") {
        actionsHtml = `
            <button class="actionBtn buyBtn" onclick="moveToPurchased('${product.id}', 'wishlist')">Buy</button>
            <button class="actionBtn laterBtn" onclick="moveToBuyLater('${product.id}')">Later</button>
            <button class="actionBtn rejectBtn" onclick="rejectProduct('${product.id}', 'wishlist')">Reject</button>
        `;
    } else if (listType === "buyLater") {
        actionsHtml = `
            <button class="actionBtn buyLaterBtn" onclick="moveToPurchased('${product.id}', 'buyLater')">Buy Now</button>
            <button class="actionBtn rejectBtn" onclick="rejectProduct('${product.id}', 'buyLater')">Remove</button>
        `;
    } else if (listType === "purchased") {
        actionsHtml = `
            <span class="purchasedBadge">✓ Purchased</span>
            <button class="actionBtn rejectBtn" onclick="rejectProduct('${product.id}', 'purchased')">Remove</button>
        `;
    }

    li.innerHTML = `
        <div class="productCard">
            <div class="productLeft">
                <div class="productIcon">🛍️</div>
                <div class="productInfo">
                    <div class="productName">${escapeHtml(product.name)}</div>
                    <div class="productPrice">${money(product.price)}</div>
                    <div class="productWorkTime">${product.workTime} of work</div>
                </div>
            </div>
            <div class="productRight">
                ${actionsHtml}
            </div>
        </div>
    `;
    return li;
}

function escapeHtml(text) {
    const div = document.createElement("div");
    div.textContent = text;
    return div.innerHTML;
}

// ============ NOTIFICATIONS ============
function requestNotificationPermission() {
    if ("Notification" in window && Notification.permission === "default") {
        Notification.requestPermission();
    }
}

function scheduleNotification(productId, triggerAt) {
    if (!("Notification" in window) || Notification.permission !== "granted") return;

    const delay = triggerAt - Date.now();
    if (delay <= 0) return;

    setTimeout(() => {
        const product = [...wishlist, ...buyLaterList, ...purchasedList].find(p => p.id === productId);
        if (product) {
            new Notification("Impulsifier Reminder", {
                body: `Remember: ${product.name} (${money(product.price)}) - ${product.workTime} of work`,
                icon: "icons/icon-192.png",
                tag: productId
            });
        }
        // Clean up triggered reminder
        reminders = reminders.filter(r => r.productId !== productId || r.triggerAt !== triggerAt);
        saveAll();
    }, delay);
}

function checkPendingReminders() {
    const now = Date.now();
    reminders.forEach(r => {
        if (r.triggerAt > now) {
            scheduleNotification(r.productId, r.triggerAt);
        } else {
            // Triggered while app was closed - show toast on next load
            const product = [...wishlist, ...buyLaterList, ...purchasedList].find(p => p.id === r.productId);
            if (product) {
                showToast(`Reminder: ${product.name} (${money(product.price)})`, "info");
            }
        }
    });
    // Clean up past reminders
    reminders = reminders.filter(r => r.triggerAt > now);
    saveAll();
}

// ============ STATS ============
function showStatsDialog() {
    renderStats();
    statsDialog.classList.add("show");
}

function closeStatsDialog() {
    statsDialog.classList.remove("show");
}

function renderStats() {
    const container = document.getElementById("statsContent");
    if (!profile) {
        container.innerHTML = `<div class="statsEmpty">Set up profile to see stats</div>`;
        return;
    }

    const hourly = calculateHourlyRate();
    const totalWishlistValue = wishlist.reduce((sum, p) => sum + p.price, 0);
    const totalBuyLaterValue = buyLaterList.reduce((sum, p) => sum + p.price, 0);
    const totalPurchasedValue = purchasedList.reduce((sum, p) => sum + p.price, 0);
    const totalWishlistHours = wishlist.reduce((sum, p) => sum + (p.price / hourly), 0);
    const totalBuyLaterHours = buyLaterList.reduce((sum, p) => sum + (p.price / hourly), 0);
    const totalPurchasedHours = purchasedList.reduce((sum, p) => sum + (p.price / hourly), 0);

    let html = `
        <div class="statsGrid">
            <div class="statCard">
                <div class="statLabel">Hourly Rate</div>
                <div class="statValue incomeVal">${money(hourly.toFixed(2))}</div>
            </div>
            <div class="statCard">
                <div class="statLabel">Monthly Salary</div>
                <div class="statValue">${money(profile.monthlySalary)}</div>
            </div>
            <div class="statCard">
                <div class="statLabel">Wishlist Items</div>
                <div class="statValue">${wishlist.length}</div>
            </div>
            <div class="statCard">
                <div class="statLabel">Buy Later Items</div>
                <div class="statValue">${buyLaterList.length}</div>
            </div>
        </div>
    `;

    // Value Summary
    html += `
        <div class="statsSection">
            <div class="statsSectionTitle">Value Summary</div>
            <div class="statsItem">
                <div class="statsItemInfo">
                    <span class="statsItemName">Wishlist Total</span>
                    <span class="statsItemWorkTime">${formatTime(totalWishlistHours)} work</span>
                </div>
                <span class="statsItemPrice">${money(totalWishlistValue)}</span>
            </div>
            <div class="statsItem">
                <div class="statsItemInfo">
                    <span class="statsItemName">Buy Later Total</span>
                    <span class="statsItemWorkTime">${formatTime(totalBuyLaterHours)} work</span>
                </div>
                <span class="statsItemPrice">${money(totalBuyLaterValue)}</span>
            </div>
            <div class="statsItem">
                <div class="statsItemInfo">
                    <span class="statsItemName">Purchased Total</span>
                    <span class="statsItemWorkTime">${formatTime(totalPurchasedHours)} work</span>
                </div>
                <span class="statsItemPrice">${money(totalPurchasedValue)}</span>
            </div>
        </div>
    `;

    // Wishlist Details
    if (wishlist.length > 0) {
        html += `
            <div class="statsSection">
                <div class="statsSectionTitle">Wishlist Details</div>
        `;
        wishlist.forEach(p => {
            html += `
                <div class="statsItem">
                    <div class="statsItemInfo">
                        <span class="statsItemName">${escapeHtml(p.name)}</span>
                        <span class="statsItemWorkTime">${p.workTime} work</span>
                    </div>
                    <span class="statsItemPrice">${money(p.price)}</span>
                </div>
            `;
        });
        html += `</div>`;
    }

    // Buy Later Details
    if (buyLaterList.length > 0) {
        html += `
            <div class="statsSection">
                <div class="statsSectionTitle">Buy Later Details</div>
        `;
        buyLaterList.forEach(p => {
            html += `
                <div class="statsItem">
                    <div class="statsItemInfo">
                        <span class="statsItemName">${escapeHtml(p.name)}</span>
                        <span class="statsItemWorkTime">${p.workTime} work</span>
                    </div>
                    <span class="statsItemPrice">${money(p.price)}</span>
                </div>
            `;
        });
        html += `</div>`;
    }

    // Purchased Details
    if (purchasedList.length > 0) {
        html += `
            <div class="statsSection">
                <div class="statsSectionTitle">Purchased Details</div>
        `;
        purchasedList.forEach(p => {
            html += `
                <div class="statsItem">
                    <div class="statsItemInfo">
                        <span class="statsItemName">${escapeHtml(p.name)}</span>
                        <span class="statsItemWorkTime">${p.workTime} work</span>
                    </div>
                    <span class="statsItemPrice">${money(p.price)}</span>
                </div>
            `;
        });
        html += `</div>`;
    }

    if (wishlist.length === 0 && buyLaterList.length === 0 && purchasedList.length === 0) {
        html = `<div class="statsEmpty">No products added yet</div>`;
    }

    container.innerHTML = html;
}

// ============ SERVICE WORKER ============
if ("serviceWorker" in navigator) {
    navigator.serviceWorker.register("sw.js");
}

// ============ INIT ============
requestNotificationPermission();
renderProfile();
checkPendingReminders();