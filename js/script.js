import { nanoid } from "https://cdn.jsdelivr.net/npm/nanoid@4.0.0/nanoid.js";

// State management for edit mode
let editingBookmarkId = null;

// State management for drag and drop
let draggedElement = null;
let draggedBookmarkId = null;

// Debounce timer for search
let searchDebounceTimer = null;

// Helper function to create bookmark card HTML
const createBookmarkCardHTML = (bookmark) => {
  return `<div
            class="bookmark-card flex flex-col px-4 sm:px-6 gap-3 sm:gap-4 border-2 border-black rounded-2xl py-4"
            draggable="true"
            data-id="${bookmark.id}"
          >
            <div class="flex justify-between items-start gap-2 sm:gap-3 min-w-0">
              <h3 class="text-black font-semibold text-base sm:text-lg md:text-xl bookmark-title-container">
                ${bookmark.title}
              </h3>

              <span
                class="badge border-2 border-black px-2 sm:px-3 py-1 text-xs sm:text-sm font-normal whitespace-nowrap flex-shrink-0"
                >${bookmark.category}</span
              >
            </div>

            <a
              target="_blank"
              class="text-blue-500 font-medium text-sm sm:text-base md:text-lg hover:underline"
              href="${bookmark.link}"
              title="${bookmark.link}"
              >Go to the website</a
            >
            <div class="w-full flex flex-wrap gap-2 sm:gap-3 justify-end mt-auto pt-2">
              <button
                onclick=editBookmark('${bookmark.id}')
                id="btn-edit-${bookmark.id}"
                class="hover:bg-black hover:text-white border-2 border-black rounded-md px-4 sm:px-6 py-1.5 sm:py-2 font-medium text-sm sm:text-base md:text-lg text-blue-500"
              >
                Edit
              </button>
              <button
                onclick=deleteBookmarks('${bookmark.id}')
                id="btn-delete-${bookmark.id}"
                class="hover:bg-black hover:text-white border-2 border-black rounded-md px-4 sm:px-6 py-1.5 sm:py-2 font-medium text-sm sm:text-base md:text-lg"
              >
                Delete
              </button>
            </div>
          </div>`;
};

// Reset form and edit mode
const resetForm = () => {
  document.getElementById("title").value = "";
  document.getElementById("link").value = "";
  document.getElementById("category").value = "";
  editingBookmarkId = null;
  const btnAdd = document.getElementById("btn-add");
  btnAdd.textContent = "Add";
};

// when add/update button is clicked
document.getElementById("btn-add").addEventListener("click", function (event) {
  event.preventDefault();
  const title = document.getElementById("title").value;
  const link = document.getElementById("link").value;
  const category = document.getElementById("category").value;
  if (!title || !link || !category) {
    Swal.fire("Please fill all fields");
    return;
  }

  if (editingBookmarkId) {
    // Update existing bookmark
    updateBookmark(editingBookmarkId, title, link, category);
  } else {
    // Add new bookmark
    addToLocalStorage(title, link, category);
  }

  resetForm();
});

// add items to the localStorage
const addToLocalStorage = (title, link, category) => {
  console.log(title, link, category);
  const data = {
    id: nanoid(),
    title,
    link,
    category,
  };
  // console.log(data);
  const existingData = JSON.parse(localStorage.getItem("bookmarksData")) || [];

  existingData.push(data);
  localStorage.setItem("bookmarksData", JSON.stringify(existingData));

  displayBookmarks();
};

// update bookmark in localStorage
const updateBookmark = (id, title, link, category) => {
  const data = JSON.parse(localStorage.getItem("bookmarksData")) || [];
  const bookmarkIndex = data.findIndex((item) => item.id === id);
  
  if (bookmarkIndex !== -1) {
    data[bookmarkIndex] = {
      id,
      title,
      link,
      category,
    };
    localStorage.setItem("bookmarksData", JSON.stringify(data));
    
    // Refresh display based on search state
    const searchInput = document.getElementById("search").value;
    if (searchInput) {
      searchBookmarks();
    } else {
      displayBookmarks();
    }
  }
};

// edit bookmark - populate form with bookmark data
const editBookmark = (id) => {
  const data = JSON.parse(localStorage.getItem("bookmarksData")) || [];
  const bookmark = data.find((item) => item.id === id);
  
  if (bookmark) {
    editingBookmarkId = id;
    document.getElementById("title").value = bookmark.title;
    document.getElementById("link").value = bookmark.link;
    document.getElementById("category").value = bookmark.category;
    
    // Change button text to "Update"
    const btnAdd = document.getElementById("btn-add");
    btnAdd.textContent = "Update";
    
    // Scroll to form
    document.getElementById("title").scrollIntoView({ behavior: "smooth", block: "center" });
  }
};

// display bookmarks data in a card
const displayBookmarks = () => {
  const bookmarksContainer = document.getElementById("bookmarks-container");

  const data = JSON.parse(localStorage.getItem("bookmarksData")) || [];
  
  // Build HTML string first, then set innerHTML once (much faster)
  const htmlString = data.map(bookmark => createBookmarkCardHTML(bookmark)).join('');
  bookmarksContainer.innerHTML = htmlString;
  
  // Event delegation is handled globally, no need to call initDragAndDrop
};

//search functionality with debouncing
const searchBookmarks = () => {
  // Clear previous timer
  if (searchDebounceTimer) {
    clearTimeout(searchDebounceTimer);
  }
  
  // Set new timer (debounce: wait 300ms after user stops typing)
  searchDebounceTimer = setTimeout(() => {
    const searchInput = document.getElementById("search").value.toLowerCase();

    // Always get the original data from localStorage
    const allData = JSON.parse(localStorage.getItem("bookmarksData")) || [];

    // If the search bar is empty, show all data
    const filteredData = searchInput
      ? allData.filter((item) => item.title.toLowerCase().includes(searchInput))
      : allData;

    displayFilteredBookmarks(filteredData);
  }, 300);
};

// Function to update the UI without modifying localStorage
const displayFilteredBookmarks = (data) => {
  const bookmarksContainer = document.getElementById("bookmarks-container");

  if (data.length === 0) {
    bookmarksContainer.innerHTML = "";
    document.getElementById("not-found").style.display = "flex";
    return;
  }

  document.getElementById("not-found").style.display = "none";
  
  // Build HTML string first, then set innerHTML once (much faster)
  const htmlString = data.map(bookmark => createBookmarkCardHTML(bookmark)).join('');
  bookmarksContainer.innerHTML = htmlString;
  
  // Event delegation is handled globally, no need to call initDragAndDrop
};

// Search event listener will be attached in DOMContentLoaded

// delete bookmark card when delete button is clicked
const deleteBookmarks = (id) => {
  const data = JSON.parse(localStorage.getItem("bookmarksData")) || [];
  const updatedData = data.filter((item) => item.id !== id);
  localStorage.setItem("bookmarksData", JSON.stringify(updatedData));
  displayBookmarks();
};

// Import bookmarks from browser HTML export
const importBookmarksFromHTML = (htmlContent) => {
  const parser = new DOMParser();
  const doc = parser.parseFromString(htmlContent, 'text/html');
  const links = doc.querySelectorAll('a');
  
  const importedBookmarks = [];
  links.forEach(link => {
    const title = link.textContent.trim();
    const url = link.getAttribute('href');
    
    if (title && url && url.startsWith('http')) {
      // Try to extract category from folder structure
      let category = 'Imported';
      
      // Look for parent folder name
      let parent = link.parentElement;
      while (parent && parent.tagName !== 'BODY') {
        const prevSibling = parent.previousElementSibling;
        if (prevSibling && prevSibling.tagName === 'H3') {
          category = prevSibling.textContent.trim() || 'Imported';
          break;
        }
        parent = parent.parentElement;
      }
      
      importedBookmarks.push({
        id: nanoid(),
        title,
        link: url,
        category: category
      });
    }
  });
  
  if (importedBookmarks.length === 0) {
    Swal.fire({
      icon: 'error',
      title: 'No bookmarks found',
      text: 'The file does not contain any valid bookmarks.'
    });
    return;
  }
  
  // Merge with existing bookmarks (avoid duplicates)
  const existingData = JSON.parse(localStorage.getItem("bookmarksData")) || [];
  const existingUrls = new Set(existingData.map(b => b.link));
  
  // Filter out duplicates
  const newBookmarks = importedBookmarks.filter(b => !existingUrls.has(b.link));
  
  if (newBookmarks.length === 0) {
    Swal.fire({
      icon: 'info',
      title: 'No new bookmarks',
      text: 'All bookmarks from this file already exist in your collection.'
    });
    return;
  }
  
  // Add new bookmarks
  const mergedData = [...existingData, ...newBookmarks];
  localStorage.setItem("bookmarksData", JSON.stringify(mergedData));
  
  displayBookmarks();
  Swal.fire({
    icon: 'success',
    title: 'Import successful!',
    text: `Successfully imported ${newBookmarks.length} bookmark${newBookmarks.length > 1 ? 's' : ''}.`
  });
};

// Handle file import
const handleFileImport = (event) => {
  const file = event.target.files[0];
  if (!file) return;
  
  // Validate file type
  if (!file.name.endsWith('.html') && file.type !== 'text/html') {
    Swal.fire({
      icon: 'error',
      title: 'Invalid file',
      text: 'Please select an HTML bookmark file.'
    });
    event.target.value = ''; // Reset file input
    return;
  }
  
  const reader = new FileReader();
  reader.onload = (e) => {
    try {
      importBookmarksFromHTML(e.target.result);
    } catch (error) {
      Swal.fire({
        icon: 'error',
        title: 'Import failed',
        text: 'An error occurred while importing bookmarks. Please check the file format.'
      });
    }
  };
  reader.onerror = () => {
    Swal.fire({
      icon: 'error',
      title: 'File read error',
      text: 'Could not read the file. Please try again.'
    });
  };
  reader.readAsText(file);
  
  // Reset file input so same file can be selected again
  event.target.value = '';
};

// Reorder bookmarks in localStorage
const reorderBookmarks = (draggedId, targetId) => {
  const data = JSON.parse(localStorage.getItem("bookmarksData")) || [];
  
  // Find indices
  const draggedIndex = data.findIndex(item => item.id === draggedId);
  const targetIndex = data.findIndex(item => item.id === targetId);
  
  if (draggedIndex === -1 || targetIndex === -1 || draggedIndex === targetIndex) {
    return;
  }
  
  // Remove dragged item
  const [draggedItem] = data.splice(draggedIndex, 1);
  
  // Insert at target position
  data.splice(targetIndex, 0, draggedItem);
  
  // Save to localStorage
  localStorage.setItem("bookmarksData", JSON.stringify(data));
};

// Initialize drag and drop functionality using event delegation
// This is much more efficient - one set of listeners on the container instead of per-card
const initDragAndDrop = () => {
  const bookmarksContainer = document.getElementById("bookmarks-container");
  
  // Use event delegation - attach listeners to container, not individual cards
  // This way we don't need to re-attach listeners every time cards are rendered
  
  // Prevent drag when clicking on buttons or links
  bookmarksContainer.addEventListener('mousedown', (e) => {
    if (e.target.tagName === 'BUTTON' || e.target.tagName === 'A' || e.target.closest('button') || e.target.closest('a')) {
      e.stopPropagation();
    }
  });
  
  // Drag start
  bookmarksContainer.addEventListener('dragstart', (e) => {
    const card = e.target.closest('.bookmark-card');
    if (!card) return;
    
    // Only allow drag if not clicking on button or link
    if (e.target.tagName === 'BUTTON' || e.target.tagName === 'A' || e.target.closest('button') || e.target.closest('a')) {
      e.preventDefault();
      return;
    }
    
    draggedElement = card;
    draggedBookmarkId = card.getAttribute('data-id');
    card.classList.add('dragging');
    e.dataTransfer.effectAllowed = 'move';
    e.dataTransfer.setData('text/html', card.innerHTML);
  });
  
  // Drag end
  bookmarksContainer.addEventListener('dragend', (e) => {
    const card = e.target.closest('.bookmark-card');
    if (!card) return;
    
    card.classList.remove('dragging');
    // Remove drag-over class from all cards
    document.querySelectorAll('.bookmark-card').forEach(c => c.classList.remove('drag-over'));
    draggedElement = null;
    draggedBookmarkId = null;
  });
  
  // Drag over
  bookmarksContainer.addEventListener('dragover', (e) => {
    const card = e.target.closest('.bookmark-card');
    if (!card) return;
    
    e.preventDefault();
    e.dataTransfer.dropEffect = 'move';
    
    if (draggedElement && draggedElement !== card) {
      card.classList.add('drag-over');
    }
  });
  
  // Drag enter
  bookmarksContainer.addEventListener('dragenter', (e) => {
    const card = e.target.closest('.bookmark-card');
    if (!card) return;
    
    e.preventDefault();
    if (draggedElement && draggedElement !== card) {
      card.classList.add('drag-over');
    }
  });
  
  // Drag leave
  bookmarksContainer.addEventListener('dragleave', (e) => {
    const card = e.target.closest('.bookmark-card');
    if (!card) return;
    
    // Only remove drag-over if we're actually leaving the card (not just moving to a child)
    if (!card.contains(e.relatedTarget)) {
      card.classList.remove('drag-over');
    }
  });
  
  // Drop
  bookmarksContainer.addEventListener('drop', (e) => {
    const card = e.target.closest('.bookmark-card');
    if (!card) return;
    
    e.preventDefault();
    card.classList.remove('drag-over');
    
    if (draggedElement && draggedElement !== card && draggedBookmarkId) {
      const targetBookmarkId = card.getAttribute('data-id');
      
      // Reorder in localStorage
      reorderBookmarks(draggedBookmarkId, targetBookmarkId);
      
      // Refresh display based on search state
      const searchInput = document.getElementById("search").value;
      if (searchInput) {
        searchBookmarks();
      } else {
        displayBookmarks();
      }
    }
  });
};

// Make functions accessible globally
window.deleteBookmarks = deleteBookmarks;
window.searchBookmarks = searchBookmarks;
window.editBookmark = editBookmark;
window.handleFileImport = handleFileImport;

// Initialize drag and drop once when page loads (event delegation)
// This only needs to be called once since we use event delegation
document.addEventListener("DOMContentLoaded", () => {
  initDragAndDrop();
  displayBookmarks();
  
  // Attach search event listener
  document.getElementById("search").addEventListener("input", searchBookmarks);
});
