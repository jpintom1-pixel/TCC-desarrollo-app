// Selección de elementos del DOM
const searchInput = document.getElementById('searchInput');
const searchBtn = document.getElementById('searchBtn');
const resultsGrid = document.getElementById('resultsGrid');
const top10Grid = document.getElementById('top10Grid');
const modal = document.getElementById('modal');
const modalContent = document.getElementById('modalContent');
const searchTitle = document.getElementById('searchTitle');
const closeModalBtn = document.getElementById('closeModalBtn');
const refreshTopBtn = document.getElementById('refreshTopBtn');

const API_URL = "https://www.thecocktaildb.com/api/json/v1/1/";


const traducciones = {
    "Alcoholic": "Con Alcohol",
    "Non alcoholic": "Sin Alcohol",
    "Optional alcohol": "Alcohol Opcional",
    "Ordinary Drink": "Bebida Ordinaria",
    "Cocktail": "Cóctel",
    "Shot": "Chupito / Shot",
    "Coffee / Tea": "Café o Té",
    "Homemade Liqueur": "Licor Casero",
    "Punch / Party Drink": "Ponche / Fiesta",
    "Beer": "Cerveza",
    "Soft Drink": "Refresco",
    "Other / Unknown": "Otro"
};

function traducir(termino) {
    return traducciones[termino] || termino;
}

// 1. Buscar cócteles
async function searchCocktails() {
    const query = searchInput.value.trim();
    if (!query) return;

    try {
        const response = await fetch(`${API_URL}search.php?s=${query}`);
        const data = await response.json();
        
        searchTitle.classList.remove('hidden');
        displayDrinks(data.drinks, resultsGrid);
        resultsGrid.scrollIntoView({ behavior: 'smooth' });
    } catch (error) {
        console.error("Error:", error);
    }
}


function displayDrinks(drinks, container) {
    container.innerHTML = '';
    
    if (!drinks) {
        container.innerHTML = `<p class="text-center col-span-full text-xl text-gray-400">No se encontraron resultados.</p>`;
        return;
    }

    drinks.forEach(drink => {
        const card = document.createElement('div');
        card.className = 'glass rounded-2xl overflow-hidden cursor-pointer';
        card.onclick = () => showDetails(drink.idDrink);
        
        card.innerHTML = `
            <img src="${drink.strDrinkThumb}" alt="${drink.strDrink}" class="w-full h-64 object-cover">
            <div class="p-6">
                <span class="text-rose-500 text-xs font-bold uppercase tracking-widest">${traducir(drink.strCategory)}</span>
                <h3 class="text-xl font-bold mt-2">${drink.strDrink}</h3>
                <p class="text-gray-400 text-sm mt-1">${traducir(drink.strAlcoholic)}</p>
            </div>
        `;
        container.appendChild(card);
    });
}


async function loadTop10() {
    const popularDrinks = ['Margarita', 'Mojito', 'Negroni', 'Daiquiri', 'Old Fashioned', 'Manhattan', 'Martini', 'Mai Tai', 'Moscow Mule', 'Cosmopolitan'];
    top10Grid.innerHTML = '';

    for (let name of popularDrinks) {
        try {
            const res = await fetch(`${API_URL}search.php?s=${name}`);
            const data = await res.json();
            if (data.drinks) {
                const drink = data.drinks[0];
                const miniCard = document.createElement('div');
                miniCard.className = 'glass rounded-xl overflow-hidden cursor-pointer group text-center p-2';
                miniCard.onclick = () => showDetails(drink.idDrink);
                miniCard.innerHTML = `
                    <img src="${drink.strDrinkThumb}" class="w-20 h-20 rounded-full mx-auto mb-2 object-cover border-2 border-rose-500 group-hover:scale-110 transition">
                    <p class="text-xs font-semibold truncate text-gray-200">${drink.strDrink}</p>
                `;
                top10Grid.appendChild(miniCard);
            }
        } catch (e) {}
    }
}

async function showDetails(id) {
    try {
        const response = await fetch(`${API_URL}lookup.php?i=${id}`);
        const data = await response.json();
        const drink = data.drinks[0];

        // Ingredientes
        let ingredientsHtml = '';
        for (let i = 1; i <= 15; i++) {
            const ingredient = drink[`strIngredient${i}`];
            const measure = drink[`strMeasure${i}`];
            if (ingredient) {
                ingredientsHtml += `
                    <li class="flex justify-between border-b border-slate-700 py-2">
                        <span class="text-rose-400">${ingredient}</span>
                        <span class="text-gray-400">${measure || ''}</span>
                    </li>`;
            }
        }

        
        const instrucciones = drink.strInstructionsES ? drink.strInstructionsES : (drink.strInstructions || "No hay instrucciones disponibles.");

        modalContent.innerHTML = `
            <div class="flex flex-col md:flex-row gap-8">
                <div class="md:w-1/2">
                    <img src="${drink.strDrinkThumb}" class="w-full rounded-2xl shadow-2xl">
                </div>
                <div class="md:w-1/2">
                    <h2 class="text-4xl font-bold mb-2 gradient-text">${drink.strDrink}</h2>
                    <p class="text-gray-400 mb-6 italic">${traducir(drink.strCategory)} | ${traducir(drink.strAlcoholic)}</p>
                    
                    <h3 class="text-xl font-semibold mb-4 text-rose-500 uppercase tracking-tighter text-sm">Ingredientes</h3>
                    <ul class="mb-8">${ingredientsHtml}</ul>

                    <h3 class="text-xl font-semibold mb-2 text-rose-500 uppercase tracking-tighter text-sm">Instrucciones</h3>
                    <p class="text-gray-300 leading-relaxed">${instrucciones}</p>
                    <p class="mt-4 text-xs text-gray-500">Servir en: ${drink.strGlass}</p>
                </div>
            </div>
        `;
        modal.classList.remove('hidden');
        document.body.style.overflow = 'hidden';
    } catch (error) {
        console.error("Error:", error);
    }
}

// Event Listeners
searchBtn.addEventListener('click', searchCocktails);
searchInput.addEventListener('keypress', (e) => { if (e.key === 'Enter') searchCocktails(); });
closeModalBtn.addEventListener('click', () => {
    modal.classList.add('hidden');
    document.body.style.overflow = 'auto';
});
window.addEventListener('click', (e) => { if (e.target === modal) { modal.classList.add('hidden'); document.body.style.overflow = 'auto'; } });
refreshTopBtn.addEventListener('click', loadTop10);
document.addEventListener('DOMContentLoaded', loadTop10);