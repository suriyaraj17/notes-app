// 1. Select DOM Elements
const noteForm = document.getElementById('note-form');
const noteTitle = document.getElementById('note-title');
const noteContent = document.getElementById('note-content');
const notesContainer = document.getElementById('notes-container');
const searchInput = document.getElementById('search-input');
const themeToggle = document.getElementById('theme-toggle');
const saveBtn = document.getElementById('save-btn');
const cancelBtn = document.getElementById('cancel-btn');

// 2. State Management
let notes = [];
let editingNoteId = null;

// 3. Initialize App
document.addEventListener('DOMContentLoaded', () => {
    loadNotes();
    initTheme();
});

// 4. Functions
function loadNotes() {
    try {
        const savedNotes = localStorage.getItem('notesApp_data');
        notes = savedNotes ? JSON.parse(savedNotes) : [];
        
        // Ensure all notes have pinned property for backward compatibility
        notes = notes.map(note => ({
            ...note,
            pinned: note.pinned || false
        }));
        
        displayNotes(notes);
    } catch (error) {
        console.error("Error loading notes:", error);
        notes = [];
    }
}

function saveNotes() {
    localStorage.setItem('notesApp_data', JSON.stringify(notes));
}

function displayNotes(notesToRender) {
    notesContainer.innerHTML = '';

    if (notesToRender.length === 0) {
        notesContainer.innerHTML = `<p class="empty-msg">No notes found. Start by adding one above!</p>`;
        return;
    }

    // Sort: Pinned notes first, then by newest
    const sortedNotes = [...notesToRender].sort((a, b) => {
        if (a.pinned && !b.pinned) return -1;
        if (!a.pinned && b.pinned) return 1;
        return b.id - a.id;
    });

    sortedNotes.forEach(note => {
        const noteElement = createNoteElement(note);
        notesContainer.appendChild(noteElement);
    });
}

function createNoteElement(note) {
    const article = document.createElement('article');
    article.classList.add('note-card');
    if (note.pinned) {
        article.classList.add('pinned-note');
    }
    article.setAttribute('data-id', note.id);

    article.innerHTML = `
        <h3>${escapeHTML(note.title)}</h3>
        <p>${escapeHTML(note.content)}</p>
        <div class="note-date">${note.timestamp}</div>
        <div class="note-actions">
            <button class="pin-btn ${note.pinned ? 'pinned' : ''}" title="${note.pinned ? 'Unpin Note' : 'Pin Note'}">
                <i class="fas fa-thumbtack"></i>
            </button>
            <button class="edit-btn" title="Edit Note">
                <i class="fas fa-edit"></i>
            </button>
            <button class="delete-btn" title="Delete Note">
                <i class="fas fa-trash"></i>
            </button>
        </div>
    `;

    // Event delegation for pin, edit and delete
    article.querySelector('.pin-btn').addEventListener('click', () => {
        togglePin(note.id);
    });
    article.querySelector('.edit-btn').addEventListener('click', () => {
        editNote(note.id);
    });
    article.querySelector('.delete-btn').addEventListener('click', () => {
        deleteNote(note.id);
    });

    return article;
}

function addNote(e) {
    e.preventDefault();

    const titleValue = noteTitle.value.trim();
    const contentValue = noteContent.value.trim();

    if (!titleValue || !contentValue) {
        alert("Please fill in both title and content.");
        return;
    }

    if (editingNoteId) {
        // Update existing note
        const noteIndex = notes.findIndex(note => note.id === editingNoteId);
        if (noteIndex !== -1) {
            notes[noteIndex].title = titleValue;
            notes[noteIndex].content = contentValue;
            notes[noteIndex].timestamp = new Date().toLocaleString();
        }
    } else {
        // Add new note
        const newNote = {
            id: Date.now(),
            title: titleValue,
            content: contentValue,
            timestamp: new Date().toLocaleString(),
            pinned: false
        };
        notes.push(newNote);
    }

    saveNotes();
    displayNotes(notes);
    
    // Reset form and exit edit mode
    cancelEdit();
}

function deleteNote(id) {
    if (confirm("Are you sure you want to delete this note?")) {
        notes = notes.filter(note => note.id !== id);
        saveNotes();
        displayNotes(notes);
    }
}

function togglePin(id) {
    const note = notes.find(note => note.id === id);
    if (!note) return;

    if (!note.pinned) {
        // Check if we already have 3 pinned notes
        const pinnedCount = notes.filter(n => n.pinned).length;
        if (pinnedCount >= 3) {
            alert("You can only pin up to 3 notes. Please unpin another note first.");
            return;
        }
    }

    note.pinned = !note.pinned;
    saveNotes();
    displayNotes(notes);
}

function editNote(id) {
    const note = notes.find(note => note.id === id);
    if (!note) return;

    editingNoteId = id;
    noteTitle.value = note.title;
    noteContent.value = note.content;
    saveBtn.textContent = 'Update Note';
    cancelBtn.style.display = 'block';

    // Scroll to form
    document.querySelector('.input-section').scrollIntoView({ behavior: 'smooth' });
    noteTitle.focus();
}

function cancelEdit() {
    editingNoteId = null;
    noteForm.reset();
    saveBtn.textContent = 'Add Note';
    cancelBtn.style.display = 'none';
}

// Search Logic
searchInput.addEventListener('input', (e) => {
    const term = e.target.value.toLowerCase();
    const filtered = notes.filter(note => 
        note.title.toLowerCase().includes(term) || 
        note.content.toLowerCase().includes(term)
    );
    displayNotes(filtered);
});

// Helper: Prevent XSS
function escapeHTML(str) {
    const p = document.createElement('p');
    p.textContent = str;
    return p.innerHTML;
}

// Dark Mode Logic
function initTheme() {
    const darkTheme = localStorage.getItem('darkTheme') === 'true';
    if (darkTheme) {
        document.body.setAttribute('data-theme', 'dark');
        themeToggle.innerHTML = '<i class="fas fa-sun"></i>';
    }
}

themeToggle.addEventListener('click', () => {
    const isDark = document.body.hasAttribute('data-theme');
    if (isDark) {
        document.body.removeAttribute('data-theme');
        themeToggle.innerHTML = '<i class="fas fa-moon"></i>';
        localStorage.setItem('darkTheme', 'false');
    } else {
        document.body.setAttribute('data-theme', 'dark');
        themeToggle.innerHTML = '<i class="fas fa-sun"></i>';
        localStorage.setItem('darkTheme', 'true');
    }
});

// Event Listeners
noteForm.addEventListener('submit', addNote);
cancelBtn.addEventListener('click', cancelEdit);