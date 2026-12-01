// ============ DATA & STORAGE ============
const productNameInput = document.getElementById("productName");
const productPriceInput = document.getElementById("productPrice");
const checkBtn = document.getElementById("checkBtn");
const listCardsEl = document.getElementById("listCards");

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

const reminderDialog = document.getElementById("reminderDialog");
const reminderProductNameEl = document.getElementById("reminderProductName");
const reminderTypeSelect = document.getElementById("reminderType");
const reminderValueInput = document.getElementById("reminderValue");

const checkDialog = document.getElementById("checkDialog");
const checkDialogTitle = document.getElementById("checkDialogTitle");
const checkProductInfo = document.getElementById("checkProductInfo");

const thinkReminderDialog = document.getElementById("thinkReminderDialog");
const thinkReminderProductName = document.getElementById("thinkReminderProductName");
const thinkReminderInfo = document.getElementById("thinkReminderInfo");

const wishlistActionDialog = document.getElementById("wishlistActionDialog");
const wishlistActionProductName = document.getElementById("wishlistActionProductName");
const wishlistActionInfo = document.getElementById("wishlistActionInfo");

const toast = document.getElementById("toast");
const overlay = document.getElementById("overlay");
const profileModal = document.getElementById("profileModal");
const statsDialog = document.getElementById("statsDialog");

let profile = JSON.parse(localStorage.getItem("impulsifierProfile")) || null;
let wishlist = JSON.parse(localStorage.getItem("impulsifierWishlist")) || [];
let thinkList = JSON.parse(localStorage.getItem("impulsifierThinkList")) || [];
let purchasedList = JSON.parse(localStorage.getItem("impulsifierPurchased")) || [];
let reminders = JSON.parse(localStorage.getItem("impulsifierReminders")) || [];

let currentCheckProduct = null;
let pendingThinkProduct = null;
let currentThinkItemId = null;
let currentWishlistItemId = null;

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
    const monthlyHours = profile.workingDays * profile.hoursPerDay * 4.33;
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
    localStorage.setItem("impulsifierThinkList", JSON.stringify(thinkList));
    localStorage.setItem("impulsifierPurchased", JSON.stringify(purchasedList));
    localStorage.setItem("impulsifierReminders", JSON.stringify(reminders));
}

function generateId() {
    return Date.now() + Math.random().toString(36).substr(2, 9);
}

function escapeHtml(text) {
    const div = document.createElement("div");
    div.textContent = text;
    return div.innerHTML;
}

// ============ PROFILE ============
function showProfileDialog() {
    if (profile) {
        profileDisplay.style.display = "block";
        profileForm.style.display = "none";
        editProfileBtn.style.display = "block";
        document.getElementById("profileModalTitle").innerText = "Profile";
        
        const hourly = calculateHourlyRate();
        displayName.innerText = profile.name;
        displaySalary.innerText = "Monthly: " + money(profile.monthlySalary);
        displayHourly.innerText = "Hourly: " + money(hourly.toFixed(2));
        
        profileAvatar.innerText = profile.name.charAt(0).toUpperCase();
        profileNameTop.innerText = profile.name;
        profileNameTop.style.display = "inline";
    } else {
        profileDisplay.style.display = "none";
        profileForm.style.display = "block";
        editProfileBtn.style.display = "none";
        document.getElementById("profileModalTitle").innerText = "Set Up Profile";
        
        userNameInput.value = "";
        monthlySalaryInput.value = "";
        workingDaysInput.value = 5;
        hoursPerDayInput.value = 8;
        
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
        checkBtn.disabled = true;
        checkBtn.style.opacity = "0.5";
    } else {
        const hourly = calculateHourlyRate();
        profileAvatar.innerText = profile.name.charAt(0).toUpperCase();
        profileNameTop.innerText = profile.name;
        profileNameTop.style.display = "inline";
        checkBtn.disabled = false;
        checkBtn.style.opacity = "1";
    }
    renderListCards();
}

// ============ CHECK PRODUCT FLOW ============
function checkProduct() {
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

    const workTime = calculateWorkTime(price);
    currentCheckProduct = { name, price, workTime };

    // Show check dialog
    checkDialogTitle.innerText = "🔍  Decision Time";
    checkProductInfo.innerHTML = `
        <div class="checkProductName">${escapeHtml(name)}</div>
        <div class="checkProductPrice">${money(price)}</div>
        <div class="checkProductWorkTime">${workTime} of work</div>
    `;
    checkDialog.classList.add("show");

    // Clear inputs
    productNameInput.value = "";
    productPriceInput.value = "";
}

function decideProduct(decision) {
    checkDialog.classList.remove("show");
    
    if (!currentCheckProduct) return;
    
    const product = {
        id: generateId(),
        name: currentCheckProduct.name,
        price: currentCheckProduct.price,
        workTime: currentCheckProduct.workTime,
        addedAt: new Date().toISOString()
    };

    if (decision === "buy") {
        // Add to Wishlist
        wishlist.unshift(product);
        saveAll();
        renderListCards();
        showToast("Added to Wishlist ✓");
        currentCheckProduct = null;
    } else if (decision === "later") {
        // Show reminder dialog, then add to Think List
        // Store product data for reminder dialog to use
        pendingThinkProduct = product;
        showReminderDialog(product);
        // Don't nullify currentCheckProduct yet - wait for saveReminder
    } else if (decision === "reject") {
        showToast("Rejected", "error");
        currentCheckProduct = null;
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
    pendingThinkProduct = null;
}

function closeReminderDialog() {
    reminderDialog.classList.remove("show");
    currentReminderProductId = null;
}

function saveReminder() {
    if (!currentReminderProductId || !pendingThinkProduct) return;
    const type = reminderTypeSelect.value;
    const value = Number(reminderValueInput.value);
    if (!value || value < 1) {
        showToast("Enter valid number", "error");
        return;
    }
    const ms = type === "hours" ? value * 60 * 60 * 1000 : value * 24 * 60 * 60 * 1000;
    const triggerAt = Date.now() + ms;

    // Use pendingThinkProduct which has the correct data
    const thinkItem = {
        id: currentReminderProductId,
        name: pendingThinkProduct.name,
        price: pendingThinkProduct.price,
        workTime: pendingThinkProduct.workTime,
        addedAt: new Date().toISOString(),
        reminderAt: triggerAt
    };
    
    thinkList.unshift(thinkItem);
    reminders.push({
        id: generateId(),
        productId: currentReminderProductId,
        triggerAt,
        createdAt: new Date().toISOString()
    });

    saveAll();
    scheduleNotification(currentReminderProductId, triggerAt);
    closeReminderDialog();
    renderListCards();
    showToast(`Added to Think About It list (reminder in ${value} ${type})`);
    currentCheckProduct = null;
    currentReminderProductId = null;
}

// ============ THINK LIST REMINDER RESOLUTION ============
function showThinkReminder(item) {
    currentThinkItemId = item.id;
    thinkReminderProductName.innerText = item.name;
    thinkReminderInfo.innerHTML = `
        <div class="checkProductName">${escapeHtml(item.name)}</div>
        <div class="checkProductPrice">${money(item.price)}</div>
        <div class="checkProductWorkTime">${item.workTime} of work</div>
    `;
    thinkReminderDialog.classList.add("show");
}

function resolveThinkItem(action) {
    thinkReminderDialog.classList.remove("show");
    
    if (!currentThinkItemId) return;
    
    const idx = thinkList.findIndex(p => p.id === currentThinkItemId);
    if (idx === -1) return;
    
    const item = thinkList[idx];
    thinkList.splice(idx, 1);
    
    // Remove reminder
    reminders = reminders.filter(r => r.productId !== currentThinkItemId);
    
    if (action === "wishlist") {
        wishlist.unshift(item);
        showToast("Moved to Wishlist ✓");
    } else if (action === "reject") {
        showToast("Rejected", "error");
    }
    
    saveAll();
    renderListCards();
    currentThinkItemId = null;
}

// ============ WISHLIST ACTIONS ============
function showWishlistAction(item) {
    currentWishlistItemId = item.id;
    wishlistActionProductName.innerText = item.name;
    wishlistActionInfo.innerHTML = `
        <div class="checkProductName">${escapeHtml(item.name)}</div>
        <div class="checkProductPrice">${money(item.price)}</div>
        <div class="checkProductWorkTime">${item.workTime} of work</div>
    `;
    wishlistActionDialog.classList.add("show");
}

function resolveWishlistItem(action) {
    wishlistActionDialog.classList.remove("show");
    
    if (!currentWishlistItemId) return;
    
    const idx = wishlist.findIndex(p => p.id === currentWishlistItemId);
    if (idx === -1) return;
    
    const item = wishlist[idx];
    wishlist.splice(idx, 1);
    
    if (action === "bought") {
        purchasedList.unshift({ ...item, purchasedAt: new Date().toISOString() });
        showToast("Marked as Bought ✓");
    } else if (action === "reject") {
        showToast("Rejected", "error");
    }
    
    saveAll();
    renderListCards();
    currentWishlistItemId = null;
}

// ============ RENDER LIST CARDS ============
function renderListCards() {
    const hourly = calculateHourlyRate();
    
    // Think About It List
    const thinkTotalValue = thinkList.reduce((sum, p) => sum + p.price, 0);
    const thinkTotalHours = thinkList.reduce((sum, p) => sum + (p.price / hourly), 0);
    
    // Wishlist
    const wishlistTotalValue = wishlist.reduce((sum, p) => sum + p.price, 0);
    const wishlistTotalHours = wishlist.reduce((sum, p) => sum + (p.price / hourly), 0);
    
    // Purchased
    const purchasedTotalValue = purchasedList.reduce((sum, p) => sum + p.price, 0);
    const purchasedTotalHours = purchasedList.reduce((sum, p) => sum + (p.price / hourly), 0);
    
    let html = "";
    
    // Think About It Card
    html += `
        <div class="listCard ${thinkList.length === 0 ? 'empty' : ''}" 
             style="--card-accent: var(--gold);" 
             onclick="${thinkList.length > 0 ? 'showThinkList()' : ''}">
            <div class="listCardIcon">⏳</div>
            <div class="listCardInfo">
                <div class="listCardTitle">Think About It</div>
                <div class="listCardSubtitle">${thinkList.length} item${thinkList.length !== 1 ? 's' : ''} • ${formatTime(thinkTotalHours)} work</div>
            </div>
            <div class="listCardCount">${thinkList.length}</div>
        </div>
    `;
    
    // Wishlist Card
    html += `
        <div class="listCard ${wishlist.length === 0 ? 'empty' : ''}" 
             style="--card-accent: var(--blue);" 
             onclick="${wishlist.length > 0 ? 'showWishlist()' : ''}">
            <div class="listCardIcon">🛒</div>
            <div class="listCardInfo">
                <div class="listCardTitle">Wishlist</div>
                <div class="listCardSubtitle">${wishlist.length} item${wishlist.length !== 1 ? 's' : ''} • ${formatTime(wishlistTotalHours)} work</div>
            </div>
            <div class="listCardCount">${wishlist.length}</div>
        </div>
    `;
    
    // Purchased Card
    html += `
        <div class="listCard ${purchasedList.length === 0 ? 'empty' : ''}" 
             style="--card-accent: var(--green);" 
             onclick="${purchasedList.length > 0 ? 'showPurchased()' : ''}">
            <div class="listCardIcon">✅</div>
            <div class="listCardInfo">
                <div class="listCardTitle">Purchased</div>
                <div class="listCardSubtitle">${purchasedList.length} item${purchasedList.length !== 1 ? 's' : ''} • ${formatTime(purchasedTotalHours)} work</div>
            </div>
            <div class="listCardCount">${purchasedList.length}</div>
        </div>
    `;
    
    listCardsEl.innerHTML = html;
}

// List detail functions (for future expansion or clicking cards)
function showThinkList() {
    // Could expand to show detail view
    showStatsDialog(); // For now, stats shows all
}

function showWishlist() {
    showStatsDialog();
}

function showPurchased() {
    showStatsDialog();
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
    if (delay <= 0) {
        // Trigger immediately if already past
        setTimeout(() => triggerThinkReminder(productId), 100);
        return;
    }

    setTimeout(() => triggerThinkReminder(productId), delay);
}

function triggerThinkReminder(productId) {
    const item = thinkList.find(p => p.id === productId);
    if (item) {
        // Show in-app dialog
        showThinkReminder(item);
        
        // Also try browser notification
        if ("Notification" in window && Notification.permission === "granted") {
            new Notification("Impulsifier: Time to Decide", {
                body: `${item.name} (${money(item.price)}) - ${item.workTime} of work`,
                icon: "icons/icon-192.png",
                tag: productId
            });
        }
    }
    // Clean up triggered reminder
    reminders = reminders.filter(r => r.productId !== productId || r.triggerAt <= Date.now());
    saveAll();
}

function checkPendingReminders() {
    const now = Date.now();
    reminders.forEach(r => {
        if (r.triggerAt > now) {
            scheduleNotification(r.productId, r.triggerAt);
        } else {
            // Triggered while app was closed
            triggerThinkReminder(r.productId);
        }
    });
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
                <div class="statLabel">Think About It</div>
                <div class="statValue" style="color:var(--gold);">${thinkList.length}</div>
            </div>
            <div class="statCard">
                <div class="statLabel">Wishlist</div>
                <div class="statValue" style="color:var(--blue);">${wishlist.length}</div>
            </div>
        </div>
    `;

    // Think About It Section
    if (thinkList.length > 0) {
        const totalValue = thinkList.reduce((sum, p) => sum + p.price, 0);
        const totalHours = thinkList.reduce((sum, p) => sum + (p.price / hourly), 0);
        html += `
            <div class="statsSection">
                <div class="statsSectionTitle">⏳ Think About It (${thinkList.length} items • ${money(totalValue)} • ${formatTime(totalHours)} work)</div>
        `;
        thinkList.forEach(p => {
            html += `
                <div class="statsItem" data-think-id="${p.id}" style="cursor:pointer;">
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

    // Wishlist Section
    if (wishlist.length > 0) {
        const totalValue = wishlist.reduce((sum, p) => sum + p.price, 0);
        const totalHours = wishlist.reduce((sum, p) => sum + (p.price / hourly), 0);
        html += `
            <div class="statsSection">
                <div class="statsSectionTitle">🛒 Wishlist (${wishlist.length} items • ${money(totalValue)} • ${formatTime(totalHours)} work)</div>
        `;
        wishlist.forEach(p => {
            html += `
                <div class="statsItem" data-wishlist-id="${p.id}" style="cursor:pointer;">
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

    // Purchased Section
    if (purchasedList.length > 0) {
        const totalValue = purchasedList.reduce((sum, p) => sum + p.price, 0);
        const totalHours = purchasedList.reduce((sum, p) => sum + (p.price / hourly), 0);
        html += `
            <div class="statsSection">
                <div class="statsSectionTitle">✅ Purchased (${purchasedList.length} items • ${money(totalValue)} • ${formatTime(totalHours)} work)</div>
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

    if (thinkList.length === 0 && wishlist.length === 0 && purchasedList.length === 0) {
        html = `<div class="statsEmpty">No products yet. Check a product to start!</div>`;
    }

    container.innerHTML = html;
}

// ============ SERVICE WORKER ============
if ("serviceWorker" in navigator) {
    navigator.serviceWorker.register("sw.js");
}

// ============ EVENT DELEGATION ============
document.addEventListener('click', e => {
    const thinkItem = e.target.closest('[data-think-id]');
    if (thinkItem) {
        const id = thinkItem.dataset.thinkId;
        const item = thinkList.find(p => p.id === id);
        if (item) showThinkReminder(item);
    }
    
    const wishlistItem = e.target.closest('[data-wishlist-id]');
    if (wishlistItem) {
        const id = wishlistItem.dataset.wishlistId;
        const item = wishlist.find(p => p.id === id);
        if (item) showWishlistAction(item);
    }
});

// ============ INIT ============
requestNotificationPermission();
renderProfile();
checkPendingReminders();