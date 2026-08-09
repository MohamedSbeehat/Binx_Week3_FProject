const loginPage = document.getElementById('loginPage');
const mainContent = document.getElementById('mainContent');
const usernameInput = document.getElementById('usernameInput');
const passInput = document.getElementById('passInput');
const loginBtn = document.getElementById('loginBtn');
const userGreeting = document.getElementById('userGreeting');

let currentUserName = 'Guest';

function checkLogin() {
    currentUserName = usernameInput.value.trim() || 'Guest';
    userGreeting.textContent = 'Hello, ' + currentUserName;
    loginPage.classList.add('hidden');
    mainContent.classList.remove('hidden');
}

loginBtn.addEventListener('click', checkLogin);
usernameInput.addEventListener('keypress', function(event) {
    if (event.key === 'Enter') checkLogin();
});
passInput.addEventListener('keypress', function(event) {
    if (event.key === 'Enter') checkLogin();
});

// All demo data lives only in these arrays and disappears on refresh.
let products = [];
let notes = [];
let calcHistory = [];

let editingId = null;
let searchMode = 'title';

const productForm = document.getElementById('productForm');
const titleInput = document.getElementById('title');
const priceInput = document.getElementById('price');
const taxesInput = document.getElementById('taxes');
const adsInput = document.getElementById('ads');
const discountInput = document.getElementById('discount');
const countInput = document.getElementById('count');
const categoryInput = document.getElementById('category');
const submitBtn = document.getElementById('submitBtn');
const cancelEditBtn = document.getElementById('cancelEditBtn');
const clearAllBtn = document.getElementById('clearAllBtn');
const searchInput = document.getElementById('searchInput');
const searchTitleBtn = document.getElementById('searchTitle');
const searchCategoryBtn = document.getElementById('searchCategory');
const productsList = document.getElementById('productsList');
const emptyState = document.getElementById('emptyState');
const productCount = document.getElementById('productCount');
const formTitle = document.getElementById('formTitle');
const noteInput = document.getElementById('noteInput');
const addNoteBtn = document.getElementById('addNoteBtn');
const notesList = document.getElementById('notesList');
const emptyNotes = document.getElementById('emptyNotes');
const notesActions = document.getElementById('notesActions');
const notesCountEl = document.getElementById('notesCount');
const clearNotesBtn = document.getElementById('clearNotesBtn');
const subtotalEl = document.getElementById('subtotal');
const totalTaxesEl = document.getElementById('totalTaxes');
const totalAdsEl = document.getElementById('totalAds');
const totalDiscountEl = document.getElementById('totalDiscount');
const grandTotalEl = document.getElementById('grandTotal');
const statTotalItems = document.getElementById('statTotalItems');
const statCategories = document.getElementById('statCategories');
const statStoreValue = document.getElementById('statStoreValue');
const calcScreen = document.getElementById('calcScreen');
const calcHistoryList = document.getElementById('calcHistoryList');

let calcValue = '0';

function calcAppend(char) {
    if (calcValue === '0' && char !== '.') {
        calcValue = char;
    } else {
        calcValue += char;
    }
    calcScreen.textContent = calcValue;
}

function calcClear() {
    calcValue = '0';
    calcScreen.textContent = calcValue;
}

function calcBack() {
    if (calcValue.length > 1) {
        calcValue = calcValue.slice(0, -1);
    } else {
        calcValue = '0';
    }
    calcScreen.textContent = calcValue;
}

function calcCompute() {
    try {
        let expression = calcValue;
        let result = String(eval(expression));
        
        calcHistory.unshift({ expression: expression, result: result });
        if (calcHistory.length > 10) calcHistory.pop();
        renderCalcHistory();

        calcValue = result;
        calcScreen.textContent = calcValue;
    } catch (e) {
        calcScreen.textContent = 'Error';
        calcValue = '0';
    }
}

function renderCalcHistory() {
    if (calcHistory.length === 0) {
        calcHistoryList.innerHTML = '<p class="text-gray-300 italic text-center py-2">No history yet</p>';
        return;
    }
    calcHistoryList.innerHTML = '';
    calcHistory.forEach(function(item) {
        const row = document.createElement('div');
        row.className = 'flex justify-between items-center bg-gray-50 px-3 py-1.5 rounded-lg border border-gray-100';
        row.innerHTML = '<span class="text-gray-500">' + item.expression + '</span><span class="font-bold text-indigo-600">= ' + item.result + '</span>';
        calcHistoryList.appendChild(row);
    });
}

function clearCalcHistory() {
    calcHistory = [];
    renderCalcHistory();
}

function generateId() {
    return Date.now().toString(36) + Math.random().toString(36).substr(2, 9);
}

function formatCurrency(value) {
    return '$' + parseFloat(value).toFixed(2);
}

function createProduct(product) {
    product.id = generateId();
    product.createdAt = Date.now();
    products.unshift(product);
    renderProducts();
    updateTotals();
}

function updateProduct(id, updatedData) {
    const index = products.findIndex(function(p) { return p.id === id; });
    if (index !== -1) {
        products[index] = Object.assign({}, products[index], updatedData);
        renderProducts();
        updateTotals();
    }
}

function deleteProduct(id) {
    products = products.filter(function(p) { return p.id !== id; });
    renderProducts();
    updateTotals();
}

function clearAllProducts() {
    if (products.length === 0) return;
    products = [];
    renderProducts();
    updateTotals();
}

function getFilteredProducts() {
    const query = searchInput.value.trim().toLowerCase();
    if (!query) return products;
    if (searchMode === 'title') {
        return products.filter(function(p) { return p.title.toLowerCase().indexOf(query) !== -1; });
    }
    return products.filter(function(p) { return p.category.toLowerCase().indexOf(query) !== -1; });
}

function getCategoryColor(category) {
    const colors = {
        'Action Figures': 'bg-blue-100 text-blue-700',
        'Dolls': 'bg-pink-100 text-pink-700',
        'Building Blocks': 'bg-orange-100 text-orange-700',
        'Board Games': 'bg-green-100 text-green-700',
        'Puzzles': 'bg-purple-100 text-purple-700',
        'Stuffed Animals': 'bg-amber-100 text-amber-700',
        'Vehicles': 'bg-cyan-100 text-cyan-700',
        'Educational': 'bg-teal-100 text-teal-700',
        'Outdoor': 'bg-lime-100 text-lime-700',
        'Arts & Crafts': 'bg-rose-100 text-rose-700'
    };
    return colors[category] || 'bg-gray-100 text-gray-700';
}

function renderProducts() {
    const filtered = getFilteredProducts();
    productsList.innerHTML = '';

    if (filtered.length === 0) {
        emptyState.classList.remove('hidden');
        productsList.classList.add('hidden');
    } else {
        emptyState.classList.add('hidden');
        productsList.classList.remove('hidden');

        filtered.forEach(function(product) {
            const price = parseFloat(product.price);
            const tax = parseFloat(product.taxes) || 0;
            const ad = parseFloat(product.ads) || 0;
            const disc = parseFloat(product.discount) || 0;
            const qty = parseInt(product.count);
            const lineTotal = (price + tax + ad - disc) * qty;

            const row = document.createElement('div');
            row.className = 'flex items-center justify-between p-4 rounded-xl border border-gray-100 hover:border-indigo-200 hover:shadow-md transition-all group';

            if (editingId === product.id) {
                row.className += ' ring-2 ring-indigo-400 border-indigo-300 bg-indigo-50/50';
            }

            const categoryColor = getCategoryColor(product.category);

            row.innerHTML =
                '<div class="flex-1 min-w-0">' +
                    '<h3 class="font-bold text-gray-800 truncate text-sm sm:text-base">' + escapeHtml(product.title) + '</h3>' +
                    '<div class="flex flex-wrap gap-1.5 mt-2">' +
                        '<span class="text-xs font-bold px-2.5 py-0.5 rounded-full bg-indigo-50 text-indigo-600">' + formatCurrency(price) + '</span>' +
                        '<span class="text-xs font-bold px-2.5 py-0.5 rounded-full ' + categoryColor + '">' + escapeHtml(product.category) + '</span>' +
                        '<span class="text-xs font-bold px-2.5 py-0.5 rounded-full bg-gray-100 text-gray-500">x' + qty + '</span>' +
                        (tax > 0 ? '<span class="text-xs font-bold px-2.5 py-0.5 rounded-full bg-red-50 text-red-500">T ' + formatCurrency(tax) + '</span>' : '') +
                        (ad > 0 ? '<span class="text-xs font-bold px-2.5 py-0.5 rounded-full bg-yellow-50 text-yellow-600">A ' + formatCurrency(ad) + '</span>' : '') +
                        (disc > 0 ? '<span class="text-xs font-bold px-2.5 py-0.5 rounded-full bg-green-50 text-green-600">D -' + formatCurrency(disc) + '</span>' : '') +
                    '</div>' +
                '</div>' +
                '<div class="flex items-center gap-1 sm:gap-2 ml-3 flex-shrink-0">' +
                    '<span class="font-black text-indigo-600 text-base sm:text-lg whitespace-nowrap">' + formatCurrency(lineTotal) + '</span>' +
                    '<button data-edit="' + product.id + '" class="edit-btn p-2 text-gray-300 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition-all opacity-0 group-hover:opacity-100 focus:opacity-100" title="Edit">' +
                        '<i class="fa-solid fa-pen-to-square"></i>' +
                    '</button>' +
                    '<button data-delete="' + product.id + '" class="delete-btn p-2 text-gray-300 hover:text-red-500 hover:bg-red-50 rounded-lg transition-all opacity-0 group-hover:opacity-100 focus:opacity-100" title="Delete">' +
                        '<i class="fa-solid fa-trash-can"></i>' +
                    '</button>' +
                '</div>';

            productsList.appendChild(row);
        });
    }

    productCount.textContent = products.length + ' item' + (products.length !== 1 ? 's' : '');
}

function escapeHtml(text) {
    const div = document.createElement('div');
    div.appendChild(document.createTextNode(text));
    return div.innerHTML;
}

function updateTotals() {
    let subtotal = 0;
    let totalTaxes = 0;
    let totalAds = 0;
    let totalDiscount = 0;

    products.forEach(function(p) {
        const qty = parseInt(p.count);
        subtotal += parseFloat(p.price) * qty;
        totalTaxes += (parseFloat(p.taxes) || 0) * qty;
        totalAds += (parseFloat(p.ads) || 0) * qty;
        totalDiscount += (parseFloat(p.discount) || 0) * qty;
    });

    const grandTotal = subtotal + totalTaxes + totalAds - totalDiscount;

    subtotalEl.textContent = formatCurrency(subtotal);
    totalTaxesEl.textContent = formatCurrency(totalTaxes);
    totalAdsEl.textContent = formatCurrency(totalAds);
    totalDiscountEl.textContent = formatCurrency(totalDiscount);
    grandTotalEl.textContent = formatCurrency(grandTotal);

    statTotalItems.textContent = products.length;
    let cats = [];
    products.forEach(function(p) {
        if (p.category && cats.indexOf(p.category) === -1) cats.push(p.category);
    });
    statCategories.textContent = cats.length;
    statStoreValue.textContent = formatCurrency(grandTotal);
}

function startEdit(id) {
    const product = products.find(function(p) { return p.id === id; });
    if (!product) return;

    editingId = id;
    titleInput.value = product.title;
    priceInput.value = product.price;
    taxesInput.value = product.taxes || '';
    adsInput.value = product.ads || '';
    discountInput.value = product.discount || '';
    countInput.value = product.count;
    categoryInput.value = product.category;

    formTitle.textContent = 'Edit Product';
    submitBtn.textContent = 'Update Product';
    submitBtn.className = 'flex-1 bg-blue-600 hover:bg-blue-700 text-white font-extrabold py-3.5 px-6 rounded-xl transition-all shadow-lg shadow-blue-200';
    cancelEditBtn.classList.remove('hidden');

    titleInput.focus();
    window.scrollTo({ top: 200, behavior: 'smooth' });
    renderProducts();
}

function resetForm() {
    editingId = null;
    productForm.reset();
    countInput.value = '1';
    formTitle.textContent = 'Add New Product';
    submitBtn.textContent = 'Create Product';
    submitBtn.className = 'flex-1 bg-indigo-600 hover:bg-indigo-700 text-white font-extrabold py-3.5 px-6 rounded-xl transition-all shadow-lg shadow-indigo-200';
    cancelEditBtn.classList.add('hidden');
    renderProducts();
}

function addNote(text) {
    if (!text.trim()) return;
    notes.unshift({ id: generateId(), text: text.trim(), done: false, createdAt: Date.now() });
    renderNotes();
}

function toggleNote(id) {
    const note = notes.find(function(n) { return n.id === id; });
    if (note) {
        note.done = !note.done;
        renderNotes();
    }
}

function deleteNote(id) {
    notes = notes.filter(function(n) { return n.id !== id; });
    renderNotes();
}

function clearAllNotes() {
    if (notes.length === 0) return;
    notes = [];
    renderNotes();
}

function renderNotes() {
    notesList.innerHTML = '';

    if (notes.length === 0) {
        emptyNotes.classList.remove('hidden');
        notesList.classList.add('hidden');
        notesActions.classList.add('hidden');
    } else {
        emptyNotes.classList.add('hidden');
        notesList.classList.remove('hidden');
        notesActions.classList.remove('hidden');
        notesCountEl.textContent = notes.length + ' note' + (notes.length !== 1 ? 's' : '');

        notes.forEach(function(note) {
            const item = document.createElement('div');
            item.className = 'flex items-start gap-2.5 p-3 rounded-xl transition-all ' +
                (note.done ? 'bg-green-50/70' : 'bg-gray-50 hover:bg-gray-100');

            item.innerHTML =
                '<button data-toggle-note="' + note.id + '" class="note-toggle flex-shrink-0 w-5 h-5 mt-0.5 rounded-full border-2 flex items-center justify-center transition-all ' +
                    (note.done ? 'bg-emerald-500 border-emerald-500' : 'border-gray-300 hover:border-yellow-400') + '">' +
                    (note.done ? '<i class="fa-solid fa-check text-[10px] text-white"></i>' : '') +
                '</button>' +
                '<span class="flex-1 text-sm leading-relaxed font-semibold ' +
                    (note.done ? 'line-through text-gray-400' : 'text-gray-700') + '">' + escapeHtml(note.text) + '</span>' +
                '<button data-delete-note="' + note.id + '" class="note-delete flex-shrink-0 text-gray-300 hover:text-red-500 transition-all p-0.5" title="Remove">' +
                    '<i class="fa-solid fa-xmark"></i>' +
                '</button>';

            notesList.appendChild(item);
        });
    }
}

function updateClock() {
    const now = new Date();
    const h = String(now.getHours()).padStart(2, '0');
    const m = String(now.getMinutes()).padStart(2, '0');
    const s = String(now.getSeconds()).padStart(2, '0');
    const clockEl = document.getElementById('clock');
    if (clockEl) clockEl.textContent = h + ':' + m + ':' + s;
}

productForm.addEventListener('submit', function(e) {
    e.preventDefault();
    const product = {
        title: titleInput.value.trim(),
        price: priceInput.value,
        taxes: taxesInput.value || '0',
        ads: adsInput.value || '0',
        discount: discountInput.value || '0',
        count: countInput.value,
        category: categoryInput.value
    };
    if (editingId) {
        updateProduct(editingId, product);
    } else {
        createProduct(product);
    }
    resetForm();
});

cancelEditBtn.addEventListener('click', resetForm);
clearAllBtn.addEventListener('click', clearAllProducts);
searchInput.addEventListener('input', renderProducts);

searchTitleBtn.addEventListener('click', function() {
    searchMode = 'title';
    searchTitleBtn.className = 'search-mode px-5 py-2.5 rounded-lg text-sm font-bold transition-all bg-indigo-600 text-white shadow-sm';
    searchCategoryBtn.className = 'search-mode px-5 py-2.5 rounded-lg text-sm font-bold transition-all text-gray-500 hover:text-gray-700';
    renderProducts();
});

searchCategoryBtn.addEventListener('click', function() {
    searchMode = 'category';
    searchCategoryBtn.className = 'search-mode px-5 py-2.5 rounded-lg text-sm font-bold transition-all bg-indigo-600 text-white shadow-sm';
    searchTitleBtn.className = 'search-mode px-5 py-2.5 rounded-lg text-sm font-bold transition-all text-gray-500 hover:text-gray-700';
    renderProducts();
});

productsList.addEventListener('click', function(e) {
    const editBtn = e.target.closest('[data-edit]');
    const deleteBtn = e.target.closest('[data-delete]');
    if (editBtn) startEdit(editBtn.getAttribute('data-edit'));
    if (deleteBtn) deleteProduct(deleteBtn.getAttribute('data-delete'));
});

addNoteBtn.addEventListener('click', function() {
    addNote(noteInput.value);
    noteInput.value = '';
    noteInput.focus();
});

noteInput.addEventListener('keypress', function(e) {
    if (e.key === 'Enter') {
        addNote(noteInput.value);
        noteInput.value = '';
    }
});

notesList.addEventListener('click', function(e) {
    const toggleBtn = e.target.closest('[data-toggle-note]');
    const deleteBtn = e.target.closest('[data-delete-note]');
    if (toggleBtn) toggleNote(toggleBtn.getAttribute('data-toggle-note'));
    if (deleteBtn) deleteNote(deleteBtn.getAttribute('data-delete-note'));
});

clearNotesBtn.addEventListener('click', clearAllNotes);

renderProducts();
renderNotes();
renderCalcHistory();
updateTotals();
updateClock();
setInterval(updateClock, 1000);
