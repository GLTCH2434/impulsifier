// ============ DATA & STORAGE ============
const productNameInput = document.getElementById("productName");
const productPriceInput = document.getElementById("productPrice");
const checkBtn = document.getElementById("checkBtn");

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

const toast = document.getElementById("toast");
const overlay = document.getElementById("overlay");
const profileModal = document.getElementById("profileModal");
const statsDialog = document.getElementById("statsDialog");

// List popup elements
const listPopupOverlay = document.getElementById("listPopupOverlay");
const listPopup = document.getElementById("listPopup");
const listPopupTitle = document.getElementById("listPopupTitle");
const listPopupItems = document.getElementById("listPopupItems");
const listPopupEmpty = document.getElementById("listPopupEmpty");

// Item action popup elements
const itemActionPopup = document.getElementById("itemActionPopup");
const itemActionTitle = document.getElementById("itemActionTitle");
const itemActionInfo = document.getElementById("itemActionInfo");
const itemActionButtons = document.getElementById("itemActionButtons");

// List subtitle/count elements
const thinkCount = document.getElementById("thinkCount");
const wishlistCount = document.getElementById("wishlistCount");
const purchasedCount = document.getElementById("purchasedCount");
const thinkSubtitle = document.getElementById("thinkSubtitle");
const wishlistSubtitle = document.getElementById("wishlistSubtitle");
const purchasedSubtitle = document.getElementById("purchasedSubtitle");

let profile = JSON.parse(localStorage.getItem("impulsifierProfile")) || null;
let wishlist = JSON.parse(localStorage.getItem("impulsifierWishlist")) || [];
let thinkList = JSON.parse(localStorage.getItem("impulsifierThinkList")) || [];
let purchasedList = JSON.parse(localStorage.getItem("impulsifierPurchased")) || [];
let reminders = JSON.parse(localStorage.getItem("impulsifierReminders")) || [];

let currentCheckProduct = null;
let pendingThinkProduct = null;
let currentThinkItemId = null;
let currentWishlistItemId = null;
let currentPurchasedItemId = null;
let currentThinkActionId = null;

// For list popup
let currentListType = null; // 'think', 'wishlist', 'purchased'
let selectedItemId = null;
let selectedListType = null;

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

    checkDialogTitle.innerText = "🔍  Decision Time";
    checkProductInfo.innerHTML = `
        <div class="checkProductName">${escapeHtml(name)}</div>
        <div class="checkProductPrice">${money(price)}</div>
        <div class="checkProductWorkTime">${workTime} of work</div>
    `;
    checkDialog.classList.add("show");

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
        wishlist.unshift(product);
        saveAll();
        renderListCards();
        showToast("Added to Wishlist ✓");
        currentCheckProduct = null;
    } else if (decision === "later") {
        pendingThinkProduct = product;
        showReminderDialog(product);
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
    currentCheckProduct = null;
}

let currentReminderProductId = null;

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
    showToast(`Added to Think About It (reminder in ${value} ${type})`);
}

// ============ LIST POPUP ============
function openListPopup(type) {
    currentListType = type;
    
    let list, title, accent, subtitle;
    if (type === "think") {
        list = thinkList;
        title = "⏳  Think About It";
        accent = "var(--gold)";
        subtitle = `${list.length} item${list.length !== 1 ? 's' : ''}`;
    } else if (type === "wishlist") {
        list = wishlist;
        title = "🛒  Wishlist";
        accent = "var(--blue)";
        subtitle = `${list.length} item${list.length !== 1 ? 's' : ''}`;
    } else if (type === "purchased") {
        list = purchasedList;
        title = "✅  Purchased";
        accent = "var(--green)";
        subtitle = `${list.length} item${list.length !== 1 ? 's' : ''}`;
    }
    
    listPopupTitle.innerText = title;
    listPopup.style.setProperty("--popup-accent", accent);
    
    renderListPopupItems(list, type);
    
    listPopupOverlay.classList.add("show");
    listPopup.classList.add("show");
}

function renderListPopupItems(list, type) {
    listPopupItems.innerHTML = "";
    
    if (list.length === 0) {
        listPopupEmpty.style.display = "block";
        return;
    }
    
    listPopupEmpty.style.display = "none";
    
    list.forEach(item => {
        const li = document.createElement("li");
        li.className = "productItem";
        li.style.setProperty("--item-accent", 
            type === "think" ? "var(--gold)" : 
            type === "wishlist" ? "var(--blue)" : "var(--green)");
        li.onclick = (e) => {
            e.stopPropagation();
            openItemActionPopup(item, type);
        };
        
        li.innerHTML = `
            <div class="productItemContent">
                <span class="productItemName">${escapeHtml(item.name)}</span>
                <span class="productItemPrice">${money(item.price)}</span>
            </div>
        `;
        listPopupItems.appendChild(li);
    });
}

function closeListPopup() {
    listPopupOverlay.classList.remove("show");
    listPopup.classList.remove("show");
    currentListType = null;
}

// ============ ITEM ACTION POPUP ============
function openItemActionPopup(item, listType) {
    selectedItemId = item.id;
    selectedListType = listType;
    
    let title, accent;
    if (listType === "think") {
        title = "⏳  Think About It";
        accent = "var(--gold)";
    } else if (listType === "wishlist") {
        title = "🛒  Wishlist";
        accent = "var(--blue)";
    } else if (listType === "purchased") {
        title = "✅  Purchased";
        accent = "var(--green)";
    }
    
    itemActionTitle.innerText = title;
    itemActionPopup.style.setProperty("--popup-accent", accent);
    
    itemActionInfo.innerHTML = `
        <div class="popupName">${escapeHtml(item.name)}</div>
        <div class="popupPrice">${money(item.price)}</div>
    `;
    
    // Build action buttons based on list type
    let buttonsHtml = "";
    if (listType === "think") {
        buttonsHtml = `
            <button class="actionBtn buyBtn" onclick="resolveThinkItemFromList('wishlist')">📝  Move to Wishlist</button>
            <button class="actionBtn rejectBtn" onclick="resolveThinkItemFromList('reject')">❌  Reject</button>
        `;
    } else if (listType === "wishlist") {
        buttonsHtml = `
            <button class="actionBtn buyBtn" onclick="resolveWishlistItem('bought')">✅  Bought</button>
            <button class="actionBtn rejectBtn" onclick="resolveWishlistItem('reject')">❌  Reject</button>
        `;
    } else if (listType === "purchased") {
        buttonsHtml = `
            <button class="actionBtn rejectBtn" onclick="resolvePurchasedItem('reject')">❌  Remove</button>
        `;
    }
    itemActionButtons.innerHTML = buttonsHtml;
    
    // Position item popup above list popup
    const listRect = listPopup.getBoundingClientRect();
    itemActionPopup.classList.add("manual-position", "show");
    itemActionPopup.style.top = `${listRect.top - 10}px`;
    itemActionPopup.style.left = `${listRect.left}px`;
    itemActionPopup.style.width = `${listRect.width}px`;
    itemActionPopup.style.transform = 'none';
}

function closeItemActionPopup() {
    itemActionPopup.classList.remove("show", "manual-position");
    itemActionPopup.style.top = '';
    itemActionPopup.style.left = '';
    itemActionPopup.style.width = '';
    itemActionPopup.style.transform = '';
    selectedItemId = null;
    selectedListType = null;
}

// ============ THINK LIST ACTIONS ============
function resolveThinkItemFromList(action) {
    if (!selectedItemId || selectedListType !== "think") return;
    
    const idx = thinkList.findIndex(p => p.id === selectedItemId);
    if (idx === -1) return;
    
    const item = thinkList[idx];
    thinkList.splice(idx, 1);
    reminders = reminders.filter(r => r.productId !== selectedItemId);
    
    if (action === "wishlist") {
        wishlist.unshift(item);
        showToast("Moved to Wishlist ✓");
    } else if (action === "reject") {
        showToast("Rejected", "error");
    }
    
    saveAll();
    renderListCards();
    closeItemActionPopup();
    // Refresh list popup
    renderListPopupItems(thinkList, "think");
}

// ============ WISHLIST ACTIONS ============
function resolveWishlistItem(action) {
    if (!selectedItemId || selectedListType !== "wishlist") return;
    
    const idx = wishlist.findIndex(p => p.id === selectedItemId);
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
    closeItemActionPopup();
    renderListPopupItems(wishlist, "wishlist");
}

// ============ PURCHASED ACTIONS ============
function resolvePurchasedItem(action) {
    if (!selectedItemId || selectedListType !== "purchased") return;
    
    const idx = purchasedList.findIndex(p => p.id === selectedItemId);
    if (idx === -1) return;
    
    purchasedList.splice(idx, 1);
    showToast("Removed", "error");
    
    saveAll();
    renderListCards();
    closeItemActionPopup();
    renderListPopupItems(purchasedList, "purchased");
}

// ============ THINK REMINDER (timer expired) ============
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

// ============ RENDER LIST CARDS ============
function renderListCards() {
    const hourly = calculateHourlyRate();
    
    // Think
    thinkCount.innerText = thinkList.length;
    thinkSubtitle.innerText = `${thinkList.length} item${thinkList.length !== 1 ? 's' : ''}`;
    
    // Wishlist
    wishlistCount.innerText = wishlist.length;
    wishlistSubtitle.innerText = `${wishlist.length} item${wishlist.length !== 1 ? 's' : ''}`;
    
    // Purchased
    purchasedCount.innerText = purchasedList.length;
    purchasedSubtitle.innerText = `${purchasedList.length} item${purchasedList.length !== 1 ? 's' : ''}`;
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
        setTimeout(() => triggerThinkReminder(productId), 100);
        return;
    }

    setTimeout(() => triggerThinkReminder(productId), delay);
}

function triggerThinkReminder(productId) {
    const item = thinkList.find(p => p.id === productId);
    if (item) {
        showThinkReminder(item);
        
        if ("Notification" in window && Notification.permission === "granted") {
            new Notification("Impulsifier: Time to Decide", {
                body: `${item.name} (${money(item.price)}) - ${item.workTime} of work`,
                icon: "icons/icon-192.png",
                tag: productId
            });
        }
    }
    reminders = reminders.filter(r => r.productId !== productId || r.triggerAt <= Date.now());
    saveAll();
}

function checkPendingReminders() {
    const now = Date.now();
    reminders.forEach(r => {
        if (r.triggerAt > now) {
            scheduleNotification(r.productId, r.triggerAt);
        } else {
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
    
    const thinkValue = thinkList.reduce((sum, p) => sum + p.price, 0);
    const thinkHours = thinkList.reduce((sum, p) => sum + (p.price / hourly), 0);
    const wishlistValue = wishlist.reduce((sum, p) => sum + p.price, 0);
    const wishlistHours = wishlist.reduce((sum, p) => sum + (p.price / hourly), 0);
    const purchasedValue = purchasedList.reduce((sum, p) => sum + p.price, 0);
    const purchasedHours = purchasedList.reduce((sum, p) => sum + (p.price / hourly), 0);
    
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

    if (thinkList.length > 0) {
        html += `
            <div class="statsSection">
                <div class="statsSectionTitle">⏳ Think About It (${thinkList.length} items • ${money(thinkValue)} • ${formatTime(thinkHours)} work)</div>
        `;
        thinkList.forEach(p => {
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

    if (wishlist.length > 0) {
        html += `
            <div class="statsSection">
                <div class="statsSectionTitle">🛒 Wishlist (${wishlist.length} items • ${money(wishlistValue)} • ${formatTime(wishlistHours)} work)</div>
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

    if (purchasedList.length > 0) {
        html += `
            <div class="statsSection">
                <div class="statsSectionTitle">✅ Purchased (${purchasedList.length} items • ${money(purchasedValue)} • ${formatTime(purchasedHours)} work)</div>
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

// ============ INIT ============
requestNotificationPermission();
renderProfile();
checkPendingReminders();