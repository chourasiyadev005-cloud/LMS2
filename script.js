// Load books from external file
let books = [];

// Initialize books with proper structure
function initializeBooks() {
    // If booksDatabase exists (from books_data.js), use it
    if (typeof booksDatabase !== 'undefined') {
        books = booksDatabase.map(book => ({
            ...book,
            available: true,
            issuedTo: null,
            issuedDate: null
        }));
    }
}

// Current user data
let currentUser = null;

// Category colors
const categoryColors = {
    'AI/ML': '#8b5cf6',
    'Python': '#3b82f6',
    'Web Dev': '#10b981',
    'Java': '#f59e0b',
    'C++': '#ef4444',
    'JavaScript': '#ec4899',
    'Data Science': '#06b6d4',
    'Databases': '#a855f7',
    'Other': '#6366f1'
};

// Initialize app
document.addEventListener('DOMContentLoaded', () => {
    initializeBooks();
    loadFromLocalStorage();
    initializeTheme();
    if (currentUser) {
        showLibrary();
    }
});

// Theme Management
function initializeTheme() {
    const savedTheme = localStorage.getItem('theme') || 'dark-mode';
    document.body.className = savedTheme;
}

function toggleTheme() {
    const currentTheme = document.body.classList.contains('dark-mode') ? 'dark-mode' : 'light-mode';
    const newTheme = currentTheme === 'dark-mode' ? 'light-mode' : 'dark-mode';
    
    document.body.className = newTheme;
    localStorage.setItem('theme', newTheme);
    
    showToast(`Switched to ${newTheme === 'dark-mode' ? 'Dark' : 'Light'} Mode`, 'info');
}

// Load data from localStorage
function loadFromLocalStorage() {
    const savedBooks = localStorage.getItem('libraryBooks');
    const savedUser = localStorage.getItem('currentUser');
    
    if (savedBooks) {
        try {
            books = JSON.parse(savedBooks);
        } catch (e) {
            console.error('Error loading books:', e);
            initializeBooks();
        }
    } else {
        initializeBooks();
    }
    
    if (savedUser) {
        currentUser = JSON.parse(savedUser);
    }
}

// Save to localStorage
function saveToLocalStorage() {
    localStorage.setItem('libraryBooks', JSON.stringify(books));
    if (currentUser) {
        localStorage.setItem('currentUser', JSON.stringify(currentUser));
    }
}

// Toggle between login and signup forms
function toggleForms() {
    const loginForm = document.getElementById('login-form');
    const signupForm = document.getElementById('signup-form');
    
    loginForm.classList.toggle('active');
    signupForm.classList.toggle('active');
}

// Handle login
function handleLogin(event) {
    event.preventDefault();
    
    const email = document.getElementById('login-email').value;
    const password = document.getElementById('login-password').value;
    
    const savedUsers = JSON.parse(localStorage.getItem('users') || '[]');
    const user = savedUsers.find(u => u.email === email && u.password === password);
    
    if (user || (email === 'admin@library.com' && password === 'admin123')) {
        currentUser = user || { name: 'Admin User', email: email, studentId: 'ADMIN001' };
        saveToLocalStorage();
        showToast('Login successful!', 'success');
        showLibrary();
    } else {
        showToast('Invalid credentials. Try admin@library.com / admin123', 'error');
    }
}

// Handle signup
function handleSignup(event) {
    event.preventDefault();
    
    const name = document.getElementById('signup-name').value;
    const email = document.getElementById('signup-email').value;
    const studentId = document.getElementById('signup-student-id').value;
    const password = document.getElementById('signup-password').value;
    
    const savedUsers = JSON.parse(localStorage.getItem('users') || '[]');
    
    if (savedUsers.find(u => u.email === email)) {
        showToast('User already exists!', 'error');
        return;
    }
    
    const newUser = { name, email, studentId, password };
    savedUsers.push(newUser);
    localStorage.setItem('users', JSON.stringify(savedUsers));
    
    currentUser = newUser;
    saveToLocalStorage();
    showToast('Account created successfully!', 'success');
    showLibrary();
}

// Show library dashboard
function showLibrary() {
    document.getElementById('auth-section').style.display = 'none';
    document.getElementById('library-section').style.display = 'flex';
    document.getElementById('sidebar-user-name').textContent = currentUser.name;
    updateStatistics();
    renderBooks();
    renderIssuedBooks();
    updateTable();
}

// Handle logout
function handleLogout() {
    if (confirm('Are you sure you want to logout?')) {
        currentUser = null;
        localStorage.removeItem('currentUser');
        document.getElementById('auth-section').style.display = 'flex';
        document.getElementById('library-section').style.display = 'none';
        document.getElementById('login-email').value = '';
        document.getElementById('login-password').value = '';
        showToast('Logged out successfully!', 'success');
    }
}

// Toggle sidebar
function toggleSidebar() {
    const sidebar = document.getElementById('sidebar');
    sidebar.classList.toggle('open');
    sidebar.classList.toggle('collapsed');
}

// Show different sections
function showSection(section) {
    const sections = ['home', 'books', 'issued', 'add', 'help', 'contact'];
    sections.forEach(s => {
        const el = document.getElementById(`${s}-section`);
        if (el) el.classList.remove('active');
    });
    
    const targetSection = document.getElementById(`${section}-section`);
    if (targetSection) targetSection.classList.add('active');
    
    // Update nav links
    document.querySelectorAll('.nav-item').forEach(link => {
        link.classList.remove('active');
    });
    event.target.closest('.nav-item').classList.add('active');
    
    // Close sidebar on mobile
    if (window.innerWidth <= 1024) {
        document.getElementById('sidebar').classList.remove('open');
    }
    
    // Update specific sections
    if (section === 'home') {
        updateStatistics();
        updateTable();
    } else if (section === 'books') {
        renderBooks();
    } else if (section === 'issued') {
        renderIssuedBooks();
    }
}

// Update statistics
function updateStatistics() {
    const totalBooks = books.length;
    const availableBooks = books.filter(b => b.available).length;
    const issuedBooksCount = books.filter(b => !b.available).length;
    const myIssuedCount = books.filter(b => b.issuedTo === currentUser.email).length;
    
    document.getElementById('total-books').textContent = totalBooks;
    document.getElementById('available-books').textContent = availableBooks;
    document.getElementById('issued-books-count').textContent = issuedBooksCount;
    document.getElementById('my-issued-count').textContent = myIssuedCount;
}

// Update table with book data
function updateTable() {
    const tableBody = document.getElementById('table-body');
    tableBody.innerHTML = '';
    
    books.forEach(book => {
        const row = document.createElement('tr');
        row.innerHTML = `
            <td><strong>${book.title}</strong></td>
            <td>${book.author}</td>
            <td><span style="color: ${categoryColors[book.category]}">${book.category}</span></td>
            <td><code>${book.isbn}</code></td>
            <td>
                <span class="status-badge ${book.available ? 'status-available' : 'status-issued'}">
                    ${book.available ? 'Available' : 'Issued'}
                </span>
            </td>
            <td>${book.issuedDate || '-'}</td>
            <td>${book.issuedTo ? getEmailName(book.issuedTo) : '-'}</td>
        `;
        tableBody.appendChild(row);
    });
}

// Get name from email
function getEmailName(email) {
    return email.split('@')[0];
}

// Export table data
function exportTableData() {
    let csv = 'Book Title,Author,Category,ISBN,Status,Issue Date,Issued To\n';
    
    books.forEach(book => {
        csv += `"${book.title}","${book.author}","${book.category}","${book.isbn}",`;
        csv += `"${book.available ? 'Available' : 'Issued'}","${book.issuedDate || '-'}",`;
        csv += `"${book.issuedTo ? getEmailName(book.issuedTo) : '-'}"\n`;
    });
    
    const blob = new Blob([csv], { type: 'text/csv' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `library-data-${new Date().toISOString().split('T')[0]}.csv`;
    a.click();
    
    showToast('Data exported successfully!', 'success');
}

// Render books
function renderBooks(filteredBooks = books) {
    const booksGrid = document.getElementById('books-grid');
    booksGrid.innerHTML = '';
    
    if (filteredBooks.length === 0) {
        booksGrid.innerHTML = `
            <div class="empty-state" style="grid-column: 1 / -1;">
                <i class="fas fa-book-open"></i>
                <p>No books found</p>
            </div>
        `;
        return;
    }
    
    filteredBooks.forEach(book => {
        const bookCard = createBookCard(book);
        booksGrid.appendChild(bookCard);
    });
}

// Create book card
function createBookCard(book) {
    const card = document.createElement('div');
    card.className = 'book-card';
    card.style.animationDelay = `${Math.random() * 0.3}s`;
    
    const iconColor = categoryColors[book.category] || categoryColors['Other'];
    
    card.innerHTML = `
        <i class="fas fa-book book-icon" style="color: ${iconColor}"></i>
        <span class="book-category" style="background: ${iconColor}">${book.category}</span>
        <h3>${book.title}</h3>
        <p class="book-author"><i class="fas fa-user"></i> ${book.author}</p>
        <p class="book-isbn"><i class="fas fa-barcode"></i> ${book.isbn}</p>
        <p class="book-description">${book.description}</p>
        <div class="book-status ${book.available ? 'status-available' : 'status-issued'}">
            <i class="fas fa-circle"></i>
            <span>${book.available ? 'Available' : 'Issued'}</span>
        </div>
        ${book.issuedDate ? `<p class="issued-date"><i class="fas fa-calendar"></i> Issued: ${book.issuedDate}</p>` : ''}
        <div class="book-actions">
            <button class="btn-issue" onclick="issueBook(${book.id})" ${!book.available ? 'disabled' : ''}>
                <i class="fas fa-hand-holding"></i> Issue
            </button>
        </div>
    `;
    
    return card;
}

// Search books
function searchBooks() {
    const searchTerm = document.getElementById('top-search').value.toLowerCase();
    const filteredBooks = books.filter(book => 
        book.title.toLowerCase().includes(searchTerm) ||
        book.author.toLowerCase().includes(searchTerm) ||
        book.category.toLowerCase().includes(searchTerm) ||
        book.description.toLowerCase().includes(searchTerm) ||
        book.isbn.toLowerCase().includes(searchTerm)
    );
    renderBooks(filteredBooks);
}

// Filter books by category
let currentFilter = 'all';

function filterBooks(category) {
    currentFilter = category;
    
    document.querySelectorAll('.filter-btn').forEach(btn => {
        btn.classList.remove('active');
    });
    event.target.classList.add('active');
    
    const filteredBooks = category === 'all' 
        ? books 
        : books.filter(book => book.category === category);
    
    renderBooks(filteredBooks);
}

// Issue book
function issueBook(bookId) {
    const book = books.find(b => b.id === bookId);
    
    if (!book.available) {
        showToast('Book is already issued!', 'error');
        return;
    }
    
    book.available = false;
    book.issuedTo = currentUser.email;
    book.issuedDate = new Date().toLocaleDateString('en-US', {
        year: 'numeric',
        month: 'short',
        day: 'numeric'
    });
    
    saveToLocalStorage();
    updateStatistics();
    renderBooks();
    renderIssuedBooks();
    updateTable();
    showToast(`"${book.title}" issued successfully!`, 'success');
}

// Return book
function returnBook(bookId) {
    const book = books.find(b => b.id === bookId);
    
    book.available = true;
    book.issuedTo = null;
    book.issuedDate = null;
    
    saveToLocalStorage();
    updateStatistics();
    renderBooks();
    renderIssuedBooks();
    updateTable();
    showToast(`"${book.title}" returned successfully!`, 'success');
}

// Render issued books
function renderIssuedBooks() {
    const issuedContainer = document.getElementById('issued-books');
    const issuedBooks = books.filter(book => book.issuedTo === currentUser.email);
    
    if (issuedBooks.length === 0) {
        issuedContainer.innerHTML = `
            <div class="empty-state">
                <i class="fas fa-book-open"></i>
                <p>You haven't issued any books yet.</p>
            </div>
        `;
        return;
    }
    
    issuedContainer.innerHTML = '';
    
    issuedBooks.forEach(book => {
        const card = document.createElement('div');
        card.className = 'issued-card';
        
        const iconColor = categoryColors[book.category] || categoryColors['Other'];
        
        card.innerHTML = `
            <div class="issued-info">
                <h3>${book.title}</h3>
                <p class="book-author"><i class="fas fa-user"></i> ${book.author}</p>
                <p class="book-author"><i class="fas fa-tag"></i> ${book.category}</p>
                <p class="issued-date">
                    <i class="fas fa-calendar"></i> Issued on: ${book.issuedDate}
                </p>
            </div>
            <button class="btn-return" onclick="returnBook(${book.id})">
                <i class="fas fa-undo"></i> Return Book
            </button>
        `;
        
        issuedContainer.appendChild(card);
    });
}

// Add new book
function handleAddBook(event) {
    event.preventDefault();
    
    const title = document.getElementById('book-title').value;
    const author = document.getElementById('book-author').value;
    const category = document.getElementById('book-category').value;
    const isbn = document.getElementById('book-isbn').value;
    const description = document.getElementById('book-description').value;
    
    const newBook = {
        id: books.length > 0 ? Math.max(...books.map(b => b.id)) + 1 : 1,
        title,
        author,
        category,
        isbn,
        description,
        available: true,
        issuedTo: null,
        issuedDate: null
    };
    
    books.push(newBook);
    saveToLocalStorage();
    
    event.target.reset();
    showToast(`"${title}" added to library!`, 'success');
    updateStatistics();
    updateTable();
}

// Handle contact form submit
function handleContactSubmit(event) {
    event.preventDefault();
    showToast('Message sent successfully! We will get back to you soon.', 'success');
    event.target.reset();
}

// Show toast notification
function showToast(message, type = 'success') {
    const toast = document.getElementById('toast');
    toast.textContent = message;
    toast.className = `toast ${type}`;
    toast.classList.add('show');
    
    setTimeout(() => {
        toast.classList.remove('show');
    }, 3000);
}

// Close sidebar when clicking outside on mobile
document.addEventListener('click', (e) => {
    const sidebar = document.getElementById('sidebar');
    const menuBtn = document.querySelector('.mobile-menu-btn');
    
    if (window.innerWidth <= 1024 && 
        sidebar && 
        sidebar.classList.contains('open') &&
        !sidebar.contains(e.target) && 
        e.target !== menuBtn &&
        !menuBtn?.contains(e.target)) {
        sidebar.classList.remove('open');
    }
});
