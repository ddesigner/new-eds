
export default async function decorate(block) {
    console.log('List block', block);

    // Config: items per page
    const PAGE_SIZE = 10;

    // Containers
    const listContainer = document.createElement('div');
    listContainer.className = 'players-list-container';

    const ul = document.createElement('ul');
    ul.className = 'players-list';

    const pagination = document.createElement('nav');
    pagination.className = 'pagination';
    pagination.setAttribute('aria-label', 'Player list pagination');

    listContainer.append(ul, pagination);
    block.appendChild(listContainer);

    let players = [];
    let currentPage = 1;
    let totalPages = 1;

    try {
        // Fetch player data
        const response = await fetch('/player.json', { headers: { 'Accept': 'application/json' } });
        const json = await response.json();
        players = json.data || [];
        totalPages = Math.max(1, Math.ceil(players.length / PAGE_SIZE));

        renderPage();
        renderPagination();
    } catch (error) {
        console.error('Error loading players:', error);
        block.textContent = 'Failed to load players.';
    }

    /** Renders current page items into <ul> */
    function renderPage() {
        ul.innerHTML = ''; // clear previous items

        const start = (currentPage - 1) * PAGE_SIZE;
        const end = Math.min(start + PAGE_SIZE, players.length);
        const pageSlice = players.slice(start, end);

        pageSlice.forEach((player) => {
            const li = document.createElement('li');
            li.className = 'player-card';
            li.innerHTML = `
          <div class="player-img">
            <img src="${player.image} alt="${player.name}" />
          </div>
          <p class="player-details">
            <span class="label">Name</span>
            <span class="value">${player.name}</span>
          </p>
          <p class="player-details">
            <span class="label">Category</span>
            <span class="value">${player.category}</span>
          </p>
        `;
            ul.appendChild(li);
        });

        // Optional: show an empty message if no data
        if (pageSlice.length === 0) {
            const li = document.createElement('li');
            li.className = 'player-card empty';
            li.textContent = 'No players found.';
            ul.appendChild(li);
        }
    }

    /** Builds pagination controls (Prev, numbers, Next) */
    function renderPagination() {
        pagination.innerHTML = '';

        // Prev button
        const prevBtn = createPageButton('Prev', currentPage > 1, () => {
            currentPage = Math.max(1, currentPage - 1);
            renderPage();
            renderPagination();
        });
        pagination.appendChild(prevBtn);

        // Page number buttons (compact: show current, neighbors, first/last with ellipsis)
        const buttons = buildCompactPages(currentPage, totalPages);

        buttons.forEach((btn) => {
            if (btn.type === 'ellipsis') {
                const span = document.createElement('span');
                span.className = 'page-ellipsis';
                span.textContent = '…';
                pagination.appendChild(span);
            } else {
                const pageBtn = createPageButton(String(btn.page), true, () => {
                    currentPage = btn.page;
                    renderPage();
                    renderPagination();
                });
                if (btn.page === currentPage) {
                    pageBtn.classList.add('active');
                    pageBtn.setAttribute('aria-current', 'page');
                }
                pagination.appendChild(pageBtn);
            }
        });

        // Next button
        const nextBtn = createPageButton('Next', currentPage < totalPages, () => {
            currentPage = Math.min(totalPages, currentPage + 1);
            renderPage();
            renderPagination();
        });
        pagination.appendChild(nextBtn);
    }

    /** Helper: create a button element for pagination */
    function createPageButton(label, enabled, onClick) {
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'page-btn';
        btn.textContent = label;

        if (!enabled) {
            btn.disabled = true;
            btn.setAttribute('aria-disabled', 'true');
        } else {
            btn.addEventListener('click', onClick);
        }
        return btn;
    }

    /**
     * Returns a compact set of pages to render:
     * e.g., [1, …, 4, 5, 6, …, 10]
     */
    function buildCompactPages(current, total) {
        const pages = [];
        const windowSize = 1; // neighbors on each side of current

        const addPage = (p) => pages.push({ type: 'page', page: p });

        if (total <= 7) {
            for (let p = 1; p <= total; p += 1) addPage(p);
            return pages;
        }

        // Always show first
        addPage(1);

        // Left ellipsis if needed
        if (current - windowSize > 2) {
            pages.push({ type: 'ellipsis' });
        }

        // Middle window
        const start = Math.max(2, current - windowSize);
        const end = Math.min(total - 1, current + windowSize);
        for (let p = start; p <= end; p += 1) addPage(p);

        // Right ellipsis if needed
        if (current + windowSize < total - 1) {
            pages.push({ type: 'ellipsis' });
        }

        // Always show last
        addPage(total);

        return pages;
    }
}
