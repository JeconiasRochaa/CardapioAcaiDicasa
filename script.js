// Category tabs functionality
const tabButtons = document.querySelectorAll('.tab-btn');
const menuSections = document.querySelectorAll('.menu-section');

tabButtons.forEach(button => {
    button.addEventListener('click', () => {
        const category = button.getAttribute('data-category');
        
        // Update active tab
        tabButtons.forEach(btn => btn.classList.remove('active'));
        button.classList.add('active');
        
        // Show corresponding section
        menuSections.forEach(section => {
            section.classList.remove('active');
            if (section.id === category) {
                section.classList.add('active');
            }
        });
    });
});

// Cart functionality
const cartIcon = document.querySelector('.cart-icon');
const cartContainer = document.querySelector('.cart-container');
const closeCart = document.querySelector('.close-cart');
const cartItemsContainer = document.querySelector('.cart-items');
const cartCount = document.querySelector('.cart-count');
const totalAmount = document.querySelector('.total-amount');
const checkoutButton = document.querySelector('.checkout-button');

let cart = [];

// Open cart
cartIcon.addEventListener('click', () => {
    cartContainer.classList.add('active');
});

// Close cart
closeCart.addEventListener('click', () => {
    cartContainer.classList.remove('active');
});

// Add to cart functionality
document.querySelectorAll('.customize-btn').forEach(button => {
    button.addEventListener('click', () => {
        const id = button.getAttribute('data-id');
        const name = button.getAttribute('data-name');
        const price = parseFloat(button.getAttribute('data-price'));
        const toppingsLimit = parseInt(button.getAttribute('data-toppings-limit'));
        const syrupsLimit = parseInt(button.getAttribute('data-syrups-limit'));
        
        // If no customization needed, add directly to cart
        if (toppingsLimit === 0 && syrupsLimit === 0) {
            addToCart(id, name, price);
        } else {
            // Otherwise open customization modal
            currentItem = { id, name, price };
            selectedCremos = [];
            selectedToppings = [];
            selectedSyrups = [];
            cremosLimitGlobal = 0;
            toppingsLimitGlobal = toppingsLimit;
            syrupsLimitGlobal = syrupsLimit;
            
            openCustomizationModal();
        }
    });
});

// Add item to cart
function addToCart(id, name, price, cremos = [], toppings = [], syrups = []) {
    const existingItem = cart.find(item => item.id === id && 
        JSON.stringify(item.cremos) === JSON.stringify(cremos) && 
        JSON.stringify(item.toppings) === JSON.stringify(toppings) && 
        JSON.stringify(item.syrups) === JSON.stringify(syrups));
    
    if (existingItem) {
        existingItem.quantity += 1;
    } else {
        cart.push({
            id,
            name,
            price,
            cremos,
            toppings,
            syrups,
            quantity: 1
        });
    }
    
    updateCart();
    showNotification(`${name} adicionado ao carrinho!`);
}

// Remove item from cart
function removeFromCart(index) {
    cart.splice(index, 1);
    updateCart();
}

// Update cart UI
function updateCart() {
    cartItemsContainer.innerHTML = '';
    let total = 0;
    let count = 0;
    
    cart.forEach((item, index) => {
        const itemTotal = item.price * item.quantity;
        total += itemTotal;
        count += item.quantity;
        
        const cartItemElement = document.createElement('div');
        cartItemElement.className = 'cart-item';
        
        let details = '';
        if (item.cremos.length > 0) {
            details += `<div class="cart-item-details">Cremos: ${item.cremos.join(', ')}</div>`;
        }
        if (item.toppings.length > 0) {
            details += `<div class="cart-item-details">Acomp: ${item.toppings.join(', ')}</div>`;
        }
        if (item.syrups.length > 0) {
            details += `<div class="cart-item-details">Caldas: ${item.syrups.join(', ')}</div>`;
        }
        
        cartItemElement.innerHTML = `
            <div class="cart-item-info">
                <div class="cart-item-name">${item.name}</div>
                ${details}
                <div class="cart-item-price">R$ ${item.price.toFixed(2)} x ${item.quantity}</div>
            </div>
            <button class="cart-item-remove" data-index="${index}">&times;</button>
        `;
        
        cartItemsContainer.appendChild(cartItemElement);
    });
    
    // Add event listeners to remove buttons
    document.querySelectorAll('.cart-item-remove').forEach(button => {
        button.addEventListener('click', () => {
            const index = parseInt(button.getAttribute('data-index'));
            removeFromCart(index);
        });
    });
    
    totalAmount.textContent = total.toFixed(2);
    cartCount.textContent = count;
}

// Checkout function
function checkout() {
    if (cart.length === 0) {
        showNotification('Seu carrinho está vazio!', 'error');
        return;
    }
    
    let message = 'Olá, gostaria de fazer um pedido:\n\n';
    
    cart.forEach(item => {
        message += `${item.quantity}x ${item.name}`;
        
        if (item.cremos.length > 0) {
            message += `\n   Cremos: ${item.cremos.join(', ')}`;
        }
        
        if (item.toppings.length > 0) {
            message += `\n   Acompanhamentos: ${item.toppings.join(', ')}`;
        }
        
        if (item.syrups.length > 0) {
            message += `\n   Caldas: ${item.syrups.join(', ')}`;
        }
        
        message += ` - R$ ${(item.price * item.quantity).toFixed(2)}\n\n`;
    });
    
    message += `Total: R$ ${totalAmount.textContent}`;
    
    // Replace with your WhatsApp number
    const phoneNumber = '5511919926172';
    const encodedMessage = encodeURIComponent(message);
    const whatsappURL = `https://wa.me/${phoneNumber}?text=${encodedMessage}`;
    
    // Clear cart
    cart = [];
    updateCart();
    
    // Close cart
    cartContainer.classList.remove('active');
    
    // Open WhatsApp
    window.open(whatsappURL, '_blank');
}

// Checkout button event listener
checkoutButton.addEventListener('click', checkout);

// Customization modal functionality
const customizationModal = document.querySelector('.customization-modal');
const closeModal = document.querySelector('.close-modal');
const addCustomizedButton = document.querySelector('#add-customized');
const cremosSection = document.querySelector('#cremos-section');
const toppingsSection = document.querySelector('#toppings-section');
const syrupsSection = document.querySelector('#syrups-section');

let currentItem = null;
let selectedCremos = [];
let selectedToppings = [];
let selectedSyrups = [];
let cremosLimitGlobal = 0;
let toppingsLimitGlobal = 0;
let syrupsLimitGlobal = 0;

// Cremos data
const cremosData = [
    { name: 'Nutella', price: 2.00, emoji: '🍫' },
    { name: 'Creme de Ninho', price: 2.00, emoji: '🥛' },
    { name: 'Creme de Ninho com Nutella', price: 2.00, emoji: '🥛🍫' },
    { name: 'Creme de Brownie', price: 2.00, emoji: '🍪' },
    { name: 'Creme de Oreo', price: 2.00, emoji: '🍪' }
];

// Toppings and syrups data
const toppingsData = [
    { name: 'Granola', emoji: '🌰' },
    { name: 'Paçoca', emoji: '🥜' },
    { name: 'Leite em Pó', emoji: '🥛' },
    { name: 'Granulado de Chocolate', emoji: '🍫' },
    { name: 'Biscoito de Chocolate', emoji: '🍪' },
    { name: 'Amendoim', emoji: '🥜' },
    { name: 'Amendoim Triturado', emoji: '🥜' },
    { name: 'Jujuba Triturada', emoji: '🍬' },
    { name: 'Jujuba Inteira', emoji: '🍬' },
    { name: 'Marshmallow', emoji: '🍡' },
    { name: 'Coco Ralado', emoji: '🥥' },
    { name: 'Raspa de Chocolate', emoji: '🍫' },
    { name: 'M&M', emoji: '🍬' },
    { name: 'Chocoball', emoji: '🍫' },
    { name: 'Granulado Colorido', emoji: '🌈' },
    { name: 'Sucrilhos', emoji: '🌾' },
    { name: 'Cereal de Chocolate', emoji: '🍫' },
    { name: 'Cereal Colorido', emoji: '🌈' }
];

const syrupsData = [
    { name: 'Chocolate', emoji: '🍫' },
    { name: 'Morango', emoji: '🍓' },
    { name: 'Caramelo', emoji: '🍮' },
    { name: 'Doce de Leite', emoji: '🥛' },
    { name: 'Frutas Vermelhas', emoji: '🍒' },
    { name: 'Menta', emoji: '🌿' },
    { name: 'Uva', emoji: '🍇' },
    { name: 'Chiclete', emoji: '🍬' },
    { name: 'Melancia', emoji: '🍉' },
    { name: 'Azendinha', emoji: '🍬' }
];

// Close modal
closeModal.addEventListener('click', () => {
    customizationModal.classList.remove('active');
});

// Open customization modal
function openCustomizationModal() {
    // Show/hide sections based on limits
    if (cremosLimitGlobal > 0) {
        cremosSection.style.display = 'block';
    } else {
        cremosSection.style.display = 'none';
    }
    
    if (toppingsLimitGlobal > 0) {
        toppingsSection.style.display = 'block';
    } else {
        toppingsSection.style.display = 'none';
    }
    
    if (syrupsLimitGlobal > 0) {
        syrupsSection.style.display = 'block';
    } else {
        syrupsSection.style.display = 'none';
    }
    
    // Update counters
    document.getElementById('cremos-count').textContent = `0/${cremosLimitGlobal}`;
    document.getElementById('toppings-count').textContent = `0/${toppingsLimitGlobal}`;
    document.getElementById('syrups-count').textContent = `0/${syrupsLimitGlobal}`;
    
    // Populate cremos
    const cremosGrid = document.getElementById('cremos-grid');
    cremosGrid.innerHTML = '';
    
    cremosData.forEach(cremo => {
        const cremoElement = document.createElement('div');
        cremoElement.className = 'topping-item';
        cremoElement.innerHTML = `
            <div class="topping-emoji">${cremo.emoji}</div>
            <div class="topping-name">${cremo.name}<br>+ R$ ${cremo.price.toFixed(2)}</div>
        `;
        
        cremoElement.addEventListener('click', () => {
            toggleCremo(cremo, cremoElement);
        });
        
        cremosGrid.appendChild(cremoElement);
    });
    
    // Populate toppings
    const toppingsGrid = document.getElementById('toppings-grid');
    toppingsGrid.innerHTML = '';
    
    toppingsData.forEach(topping => {
        const toppingElement = document.createElement('div');
        toppingElement.className = 'topping-item';
        toppingElement.innerHTML = `
            <div class="topping-emoji">${topping.emoji}</div>
            <div class="topping-name">${topping.name}</div>
        `;
        
        toppingElement.addEventListener('click', () => {
            toggleTopping(topping, toppingElement);
        });
        
        toppingsGrid.appendChild(toppingElement);
    });
    
    // Populate syrups
    const syrupsGrid = document.getElementById('syrups-grid');
    syrupsGrid.innerHTML = '';
    
    syrupsData.forEach(syrup => {
        const syrupElement = document.createElement('div');
        syrupElement.className = 'topping-item';
        syrupElement.innerHTML = `
            <div class="topping-emoji">${syrup.emoji}</div>
            <div class="topping-name">${syrup.name}</div>
        `;
        
        syrupElement.addEventListener('click', () => {
            toggleSyrup(syrup, syrupElement);
        });
        
        syrupsGrid.appendChild(syrupElement);
    });
    
    // Show modal
    customizationModal.classList.add('active');
}

// Toggle cremo selection
function toggleCremo(cremo, element) {
    const index = selectedCremos.findIndex(c => c.name === cremo.name);
    
    if (index !== -1) {
        // Remove cremo
        selectedCremos.splice(index, 1);
        element.classList.remove('selected');
        currentItem.price -= cremo.price;
    } else {
        // Add cremo if limit not reached
        if (selectedCremos.length < cremosLimitGlobal) {
            selectedCremos.push(cremo);
            element.classList.add('selected');
            currentItem.price += cremo.price;
        } else {
            showNotification(`Limite de ${cremosLimitGlobal} cremos atingido!`, 'error');
        }
    }
    
    // Update counter
    document.getElementById('cremos-count').textContent = `${selectedCremos.length}/${cremosLimitGlobal}`;
}

// Toggle topping selection
function toggleTopping(topping, element) {
    const index = selectedToppings.findIndex(t => t === topping.name);
    
    if (index !== -1) {
        // Remove topping
        selectedToppings.splice(index, 1);
        element.classList.remove('selected');
    } else {
        // Add topping if limit not reached
        if (selectedToppings.length < toppingsLimitGlobal) {
            selectedToppings.push(topping.name);
            element.classList.add('selected');
        } else {
            showNotification(`Limite de ${toppingsLimitGlobal} acompanhamentos atingido!`, 'error');
        }
    }
    
    // Update counter
    document.getElementById('toppings-count').textContent = `${selectedToppings.length}/${toppingsLimitGlobal}`;
}

// Toggle syrup selection
function toggleSyrup(syrup, element) {
    const index = selectedSyrups.findIndex(s => s === syrup.name);
    
    if (index !== -1) {
        // Remove syrup
        selectedSyrups.splice(index, 1);
        element.classList.remove('selected');
    } else {
        // Add syrup if limit not reached
        if (selectedSyrups.length < syrupsLimitGlobal) {
            selectedSyrups.push(syrup.name);
            element.classList.add('selected');
        } else {
            showNotification(`Limite de ${syrupsLimitGlobal} caldas atingido!`, 'error');
        }
    }
    
    // Update counter
    document.getElementById('syrups-count').textContent = `${selectedSyrups.length}/${syrupsLimitGlobal}`;
}

// Add customized item to cart
addCustomizedButton.addEventListener('click', () => {
    if (!currentItem) return;
    
    const cremoNames = selectedCremos.map(c => c.name);
    const toppingNames = selectedToppings;
    const syrupNames = selectedSyrups;
    
    addToCart(
        currentItem.id, 
        currentItem.name, 
        currentItem.price, 
        cremoNames, 
        toppingNames, 
        syrupNames
    );
    
    customizationModal.classList.remove('active');
});

// Notification function
function showNotification(message, type = 'success') {
    // Create notification element
    const notification = document.createElement('div');
    notification.textContent = message;
    notification.style.position = 'fixed';
    notification.style.bottom = '20px';
    notification.style.left = '50%';
    notification.style.transform = 'translateX(-50%)';
    notification.style.padding = '15px 25px';
    notification.style.borderRadius = '30px';
    notification.style.color = 'white';
    notification.style.fontWeight = 'bold';
    notification.style.zIndex = '10000';
    notification.style.boxShadow = '0 5px 15px rgba(0,0,0,0.2)';
    
    if (type === 'success') {
        notification.style.background = 'linear-gradient(135deg, var(--neon-purple), var(--dark-purple))';
    } else {
        notification.style.background = 'linear-gradient(135deg, #ff6b6b, #ee5a24)';
    }
    
    document.body.appendChild(notification);
    
    // Remove notification after 3 seconds
    setTimeout(() => {
        notification.style.opacity = '0';
        notification.style.transition = 'opacity 0.5s';
        setTimeout(() => {
            document.body.removeChild(notification);
        }, 500);
    }, 3000);
}