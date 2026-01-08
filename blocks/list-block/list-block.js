
export default async function decorate(block) {
    console.log('List block', block);

    try {
        // Fetch product data
        const response = await fetch('/player.json');
        const json = await response.json();

        // Get the data array (assuming AEM format)
        const players = json.data || [];

        // Create a list element
        const ul = document.createElement('ul');

        // Loop through players and create list items
        players.forEach(player => {
            const li = document.createElement('li');
            li.className = 'player-card';
            li.innerHTML = `<div class="player-img"><img  src="${player.image}" alt="${player.name}" /></div><p class="player-details"><span class="label">Name</span><span class="value">${player.name}</span> </p><p class="player-details"><span class="label">Category</span><span class="value">${player.category}</span> </p>`
            ul.appendChild(li);
        });

        // Add the list to the block
        block.appendChild(ul);

    } catch (error) {
        console.error('Error loading players:', error);
        block.textContent = 'Failed to load players.';
    }
}
