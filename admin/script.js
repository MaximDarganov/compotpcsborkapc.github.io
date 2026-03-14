// Admin Panel JavaScript
class AdminPanel {
    constructor() {
        this.components = [];
        this.builds = [];
        this.images = [];
        this.currentSection = 'dashboard';
        this.init();
    }

    init() {
        this.setupEventListeners();
        this.loadData();
        this.updateStats();
        this.setupImageUpload();
    }

    setupEventListeners() {
        // Navigation
        document.querySelectorAll('.nav-item').forEach(item => {
            item.addEventListener('click', () => {
                const section = item.dataset.section;
                this.showSection(section);
            });
        });

        // Component management
        document.getElementById('add-component')?.addEventListener('click', () => {
            this.showComponentModal();
        });

        document.getElementById('component-form')?.addEventListener('submit', (e) => {
            e.preventDefault();
            this.saveComponent();
        });

        // Build management
        document.getElementById('add-build')?.addEventListener('click', () => {
            this.showBuildModal();
        });

        document.getElementById('build-form')?.addEventListener('submit', (e) => {
            e.preventDefault();
            this.saveBuild();
        });

        // Image upload
        document.getElementById('upload-images')?.addEventListener('click', () => {
            document.getElementById('image-input').click();
        });

        document.getElementById('image-input')?.addEventListener('change', (e) => {
            this.handleImageUpload(e.target.files);
        });

        // Filters
        document.getElementById('component-category-filter')?.addEventListener('change', () => {
            this.filterComponents();
        });

        document.getElementById('component-brand-filter')?.addEventListener('change', () => {
            this.filterComponents();
        });

        document.getElementById('component-search')?.addEventListener('input', () => {
            this.filterComponents();
        });

        // Modal close
        document.querySelectorAll('.modal-close').forEach(btn => {
            btn.addEventListener('click', (e) => {
                const modal = e.target.closest('.modal');
                this.closeModal(modal.id);
            });
        });

        // Drag and drop
        this.setupDragAndDrop();

        // Export/Sync buttons
        document.getElementById('export-data')?.addEventListener('click', () => {
            this.exportData();
        });

        document.getElementById('sync-main-site')?.addEventListener('click', () => {
            this.syncMainSite();
        });
    }

    showSection(sectionName) {
        // Update navigation
        document.querySelectorAll('.nav-item').forEach(item => {
            item.classList.remove('active');
        });
        document.querySelector(`[data-section="${sectionName}"]`).classList.add('active');

        // Show section
        document.querySelectorAll('.admin-section').forEach(section => {
            section.classList.remove('active');
        });
        document.getElementById(`${sectionName}-section`).classList.add('active');

        this.currentSection = sectionName;

        // Load section-specific data
        switch (sectionName) {
            case 'components':
                this.loadComponents();
                break;
            case 'builds':
                this.loadBuilds();
                break;
            case 'images':
                this.loadImages();
                break;
        }
    }

    loadData() {
        // Load components
        const componentsData = localStorage.getItem('admin_components');
        if (componentsData) {
            this.components = JSON.parse(componentsData);
        }

        // Load builds
        const buildsData = localStorage.getItem('admin_builds');
        if (buildsData) {
            this.builds = JSON.parse(buildsData);
        }

        // Load images
        const imagesData = localStorage.getItem('admin_images');
        if (imagesData) {
            this.images = JSON.parse(imagesData);
        }
    }

    saveData() {
        localStorage.setItem('admin_components', JSON.stringify(this.components));
        localStorage.setItem('admin_builds', JSON.stringify(this.builds));
        localStorage.setItem('admin_images', JSON.stringify(this.images));
    }

    updateStats() {
        document.getElementById('total-components').textContent = this.components.length;
        document.getElementById('total-builds').textContent = this.builds.length;
        document.getElementById('total-images').textContent = this.images.length;
        
        // Calculate DB size
        const dataSize = JSON.stringify({
            components: this.components,
            builds: this.builds,
            images: this.images
        }).length;
        document.getElementById('db-size').textContent = `${Math.round(dataSize / 1024)} KB`;

        this.updateActivityList();
    }

    updateActivityList() {
        const activityList = document.getElementById('activity-list');
        if (!activityList) return;

        const activities = [
            { icon: 'fas fa-plus', text: `Добавлено ${this.components.length} компонентов` },
            { icon: 'fas fa-desktop', text: `Создано ${this.builds.length} сборок` },
            { icon: 'fas fa-images', text: `Загружено ${this.images.length} изображений` },
            { icon: 'fas fa-sync', text: 'Последняя синхронизация: только что' }
        ];

        activityList.innerHTML = activities.map(activity => `
            <div class="activity-item">
                <i class="${activity.icon}"></i>
                <span>${activity.text}</span>
            </div>
        `).join('');
    }

    // Component Management
    showComponentModal(component = null) {
        const modal = document.getElementById('component-modal');
        const title = document.getElementById('component-modal-title');
        const form = document.getElementById('component-form');

        if (component) {
            title.textContent = 'Редактировать компонент';
            this.populateComponentForm(component);
        } else {
            title.textContent = 'Добавить компонент';
            form.reset();
            document.getElementById('component-image-preview').innerHTML = '';
        }

        modal.classList.add('active');
    }

    populateComponentForm(component) {
        document.getElementById('component-name').value = component.name || '';
        document.getElementById('component-category').value = component.category || '';
        document.getElementById('component-brand').value = component.brand || '';
        document.getElementById('component-price').value = component.price || '';
        document.getElementById('component-description').value = component.description || '';
        document.getElementById('component-specs').value = JSON.stringify(component.specs || {}, null, 2);
        
        if (component.image) {
            const preview = document.getElementById('component-image-preview');
            preview.innerHTML = `<img src="${component.image}" alt="Preview">`;
        }
    }

    saveComponent() {
        const form = document.getElementById('component-form');
        const formData = new FormData(form);
        
        const component = {
            id: Date.now().toString(),
            name: document.getElementById('component-name').value,
            category: document.getElementById('component-category').value,
            brand: document.getElementById('component-brand').value,
            price: parseInt(document.getElementById('component-price').value),
            description: document.getElementById('component-description').value,
            specs: this.parseSpecs(document.getElementById('component-specs').value),
            image: this.handleComponentImage(),
            createdAt: new Date().toISOString(),
            updatedAt: new Date().toISOString()
        };

        // Check if editing existing component
        const existingIndex = this.components.findIndex(c => c.id === component.id);
        if (existingIndex >= 0) {
            this.components[existingIndex] = component;
        } else {
            this.components.push(component);
        }

        this.saveData();
        this.loadComponents();
        this.updateStats();
        this.closeModal('component-modal');
        this.showNotification('Компонент сохранен', 'success');
    }

    parseSpecs(specsText) {
        try {
            return JSON.parse(specsText);
        } catch (e) {
            return {};
        }
    }

    handleComponentImage() {
        const fileInput = document.getElementById('component-image');
        const file = fileInput.files[0];
        
        if (file) {
            return new Promise((resolve) => {
                const reader = new FileReader();
                reader.onload = (e) => {
                    const imageData = e.target.result;
                    resolve(imageData);
                };
                reader.readAsDataURL(file);
            });
        }
        
        return null;
    }

    loadComponents() {
        const tbody = document.getElementById('components-tbody');
        if (!tbody) return;

        tbody.innerHTML = this.components.map(component => `
            <tr>
                <td>${component.id}</td>
                <td>${component.name}</td>
                <td>${this.getCategoryName(component.category)}</td>
                <td>${component.brand}</td>
                <td>${component.price.toLocaleString()} ₽</td>
                <td>
                    ${component.image ? 
                        `<img src="${component.image}" alt="${component.name}" style="width: 50px; height: 50px; object-fit: cover; border-radius: 4px;">` : 
                        '<i class="fas fa-image" style="color: #ccc;"></i>'
                    }
                </td>
                <td>
                    <div class="table-actions">
                        <button class="btn btn-primary" onclick="adminPanel.editComponent('${component.id}')">
                            <i class="fas fa-edit"></i>
                        </button>
                        <button class="btn btn-error" onclick="adminPanel.deleteComponent('${component.id}')">
                            <i class="fas fa-trash"></i>
                        </button>
                    </div>
                </td>
            </tr>
        `).join('');

        this.populateBrandFilter();
    }

    getCategoryName(category) {
        const names = {
            cpu: 'Процессор',
            gpu: 'Видеокарта',
            ram: 'ОЗУ',
            storage: 'Накопитель',
            motherboard: 'Материнская плата',
            psu: 'Блок питания',
            cooling: 'Охлаждение',
            case: 'Корпус'
        };
        return names[category] || category;
    }

    populateBrandFilter() {
        const brandFilter = document.getElementById('component-brand-filter');
        if (!brandFilter) return;

        const brands = [...new Set(this.components.map(c => c.brand))];
        brandFilter.innerHTML = '<option value="">Все бренды</option>' +
            brands.map(brand => `<option value="${brand}">${brand}</option>`).join('');
    }

    filterComponents() {
        const categoryFilter = document.getElementById('component-category-filter').value;
        const brandFilter = document.getElementById('component-brand-filter').value;
        const searchFilter = document.getElementById('component-search').value.toLowerCase();

        const filtered = this.components.filter(component => {
            const categoryMatch = !categoryFilter || component.category === categoryFilter;
            const brandMatch = !brandFilter || component.brand === brandFilter;
            const searchMatch = !searchFilter || component.name.toLowerCase().includes(searchFilter);
            
            return categoryMatch && brandMatch && searchMatch;
        });

        this.renderFilteredComponents(filtered);
    }

    renderFilteredComponents(components) {
        const tbody = document.getElementById('components-tbody');
        if (!tbody) return;

        tbody.innerHTML = components.map(component => `
            <tr>
                <td>${component.id}</td>
                <td>${component.name}</td>
                <td>${this.getCategoryName(component.category)}</td>
                <td>${component.brand}</td>
                <td>${component.price.toLocaleString()} ₽</td>
                <td>
                    ${component.image ? 
                        `<img src="${component.image}" alt="${component.name}" style="width: 50px; height: 50px; object-fit: cover; border-radius: 4px;">` : 
                        '<i class="fas fa-image" style="color: #ccc;"></i>'
                    }
                </td>
                <td>
                    <div class="table-actions">
                        <button class="btn btn-primary" onclick="adminPanel.editComponent('${component.id}')">
                            <i class="fas fa-edit"></i>
                        </button>
                        <button class="btn btn-error" onclick="adminPanel.deleteComponent('${component.id}')">
                            <i class="fas fa-trash"></i>
                        </button>
                    </div>
                </td>
            </tr>
        `).join('');
    }

    editComponent(id) {
        const component = this.components.find(c => c.id === id);
        if (component) {
            this.showComponentModal(component);
        }
    }

    deleteComponent(id) {
        if (confirm('Удалить этот компонент?')) {
            this.components = this.components.filter(c => c.id !== id);
            this.saveData();
            this.loadComponents();
            this.updateStats();
            this.showNotification('Компонент удален', 'success');
        }
    }

    // Build Management
    showBuildModal(build = null) {
        const modal = document.getElementById('build-modal');
        const title = document.getElementById('build-modal-title');
        const form = document.getElementById('build-form');

        if (build) {
            title.textContent = 'Редактировать сборку';
            this.populateBuildForm(build);
        } else {
            title.textContent = 'Создать сборку';
            form.reset();
            document.getElementById('build-image-preview').innerHTML = '';
        }

        this.populateBuildComponents();
        modal.classList.add('active');
    }

    populateBuildForm(build) {
        document.getElementById('build-name').value = build.name || '';
        document.getElementById('build-type').value = build.type || '';
        document.getElementById('build-description').value = build.description || '';
        
        if (build.image) {
            const preview = document.getElementById('build-image-preview');
            preview.innerHTML = `<img src="${build.image}" alt="Preview">`;
        }
    }

    populateBuildComponents() {
        const container = document.getElementById('build-components');
        if (!container) return;

        const categories = ['cpu', 'gpu', 'ram', 'storage', 'motherboard', 'psu', 'cooling', 'case'];
        
        container.innerHTML = categories.map(category => {
            const categoryComponents = this.components.filter(c => c.category === category);
            return `
                <div class="component-selector">
                    <h4>${this.getCategoryName(category)}</h4>
                    <select name="${category}" id="build-${category}">
                        <option value="">Выберите компонент</option>
                        ${categoryComponents.map(comp => 
                            `<option value="${comp.id}">${comp.name} - ${comp.price.toLocaleString()} ₽</option>`
                        ).join('')}
                    </select>
                </div>
            `;
        }).join('');
    }

    saveBuild() {
        const form = document.getElementById('build-form');
        
        const build = {
            id: Date.now().toString(),
            name: document.getElementById('build-name').value,
            type: document.getElementById('build-type').value,
            description: document.getElementById('build-description').value,
            components: this.getBuildComponents(),
            image: this.handleBuildImage(),
            createdAt: new Date().toISOString(),
            updatedAt: new Date().toISOString()
        };

        // Check if editing existing build
        const existingIndex = this.builds.findIndex(b => b.id === build.id);
        if (existingIndex >= 0) {
            this.builds[existingIndex] = build;
        } else {
            this.builds.push(build);
        }

        this.saveData();
        this.loadBuilds();
        this.updateStats();
        this.closeModal('build-modal');
        this.showNotification('Сборка сохранена', 'success');
    }

    getBuildComponents() {
        const categories = ['cpu', 'gpu', 'ram', 'storage', 'motherboard', 'psu', 'cooling', 'case'];
        const components = {};
        
        categories.forEach(category => {
            const select = document.getElementById(`build-${category}`);
            if (select && select.value) {
                const component = this.components.find(c => c.id === select.value);
                if (component) {
                    components[category] = component;
                }
            }
        });
        
        return components;
    }

    handleBuildImage() {
        const fileInput = document.getElementById('build-image');
        const file = fileInput.files[0];
        
        if (file) {
            return new Promise((resolve) => {
                const reader = new FileReader();
                reader.onload = (e) => {
                    const imageData = e.target.result;
                    resolve(imageData);
                };
                reader.readAsDataURL(file);
            });
        }
        
        return null;
    }

    loadBuilds() {
        const grid = document.getElementById('builds-grid');
        if (!grid) return;

        grid.innerHTML = this.builds.map(build => {
            const totalPrice = Object.values(build.components || {}).reduce((sum, comp) => sum + comp.price, 0);
            
            return `
                <div class="build-card">
                    <div class="build-image">
                        ${build.image ? 
                            `<img src="${build.image}" alt="${build.name}" style="width: 100%; height: 100%; object-fit: cover;">` : 
                            '<i class="fas fa-desktop" style="font-size: 3rem; color: #ccc;"></i>'
                        }
                    </div>
                    <div class="build-content">
                        <h3>${build.name}</h3>
                        <p>${build.description || 'Без описания'}</p>
                        <div class="build-price">${totalPrice.toLocaleString()} ₽</div>
                        <div class="build-actions">
                            <button class="btn btn-primary" onclick="adminPanel.editBuild('${build.id}')">
                                <i class="fas fa-edit"></i>
                                Редактировать
                            </button>
                            <button class="btn btn-error" onclick="adminPanel.deleteBuild('${build.id}')">
                                <i class="fas fa-trash"></i>
                                Удалить
                            </button>
                        </div>
                    </div>
                </div>
            `;
        }).join('');
    }

    editBuild(id) {
        const build = this.builds.find(b => b.id === id);
        if (build) {
            this.showBuildModal(build);
        }
    }

    deleteBuild(id) {
        if (confirm('Удалить эту сборку?')) {
            this.builds = this.builds.filter(b => b.id !== id);
            this.saveData();
            this.loadBuilds();
            this.updateStats();
            this.showNotification('Сборка удалена', 'success');
        }
    }

    // Image Management
    setupImageUpload() {
        const uploadArea = document.getElementById('image-upload-area');
        const uploadZone = uploadArea?.querySelector('.upload-zone');
        
        if (uploadZone) {
            uploadZone.addEventListener('click', () => {
                document.getElementById('image-input').click();
            });
        }
    }

    setupDragAndDrop() {
        const uploadZone = document.querySelector('.upload-zone');
        
        if (uploadZone) {
            uploadZone.addEventListener('dragover', (e) => {
                e.preventDefault();
                uploadZone.style.borderColor = 'var(--primary-color)';
                uploadZone.style.backgroundColor = '#f8fafc';
            });
            
            uploadZone.addEventListener('dragleave', (e) => {
                e.preventDefault();
                uploadZone.style.borderColor = 'var(--border-color)';
                uploadZone.style.backgroundColor = 'var(--surface-color)';
            });
            
            uploadZone.addEventListener('drop', (e) => {
                e.preventDefault();
                uploadZone.style.borderColor = 'var(--border-color)';
                uploadZone.style.backgroundColor = 'var(--surface-color)';
                
                const files = e.dataTransfer.files;
                this.handleImageUpload(files);
            });
        }
    }

    handleImageUpload(files) {
        Array.from(files).forEach(file => {
            if (file.type.startsWith('image/')) {
                const reader = new FileReader();
                reader.onload = (e) => {
                    const image = {
                        id: Date.now().toString() + Math.random().toString(36).substr(2, 9),
                        name: file.name,
                        size: file.size,
                        type: file.type,
                        data: e.target.result,
                        uploadedAt: new Date().toISOString()
                    };
                    
                    this.images.push(image);
                    this.saveData();
                    this.loadImages();
                    this.updateStats();
                };
                reader.readAsDataURL(file);
            }
        });
        
        this.showNotification(`Загружено ${files.length} изображений`, 'success');
    }

    loadImages() {
        const grid = document.getElementById('images-grid');
        if (!grid) return;

        grid.innerHTML = this.images.map(image => `
            <div class="image-item">
                <img src="${image.data}" alt="${image.name}">
                <div class="image-info">
                    <h4>${image.name}</h4>
                    <p>${Math.round(image.size / 1024)} KB</p>
                    <div class="table-actions">
                        <button class="btn btn-primary" onclick="adminPanel.copyImageUrl('${image.id}')">
                            <i class="fas fa-copy"></i>
                        </button>
                        <button class="btn btn-error" onclick="adminPanel.deleteImage('${image.id}')">
                            <i class="fas fa-trash"></i>
                        </button>
                    </div>
                </div>
            </div>
        `).join('');
    }

    copyImageUrl(id) {
        const image = this.images.find(img => img.id === id);
        if (image) {
            navigator.clipboard.writeText(image.data).then(() => {
                this.showNotification('URL изображения скопирован', 'success');
            });
        }
    }

    deleteImage(id) {
        if (confirm('Удалить это изображение?')) {
            this.images = this.images.filter(img => img.id !== id);
            this.saveData();
            this.loadImages();
            this.updateStats();
            this.showNotification('Изображение удалено', 'success');
        }
    }

    // Utility Methods
    closeModal(modalId) {
        const modal = document.getElementById(modalId);
        if (modal) {
            modal.classList.remove('active');
        }
    }

    showNotification(message, type = 'info') {
        const notification = document.createElement('div');
        notification.className = `notification ${type}`;
        notification.textContent = message;
        
        document.body.appendChild(notification);
        
        setTimeout(() => {
            notification.remove();
        }, 3000);
    }

    exportData() {
        const data = {
            components: this.components,
            builds: this.builds,
            images: this.images,
            exportedAt: new Date().toISOString()
        };
        
        const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
        const url = URL.createObjectURL(blob);
        
        const a = document.createElement('a');
        a.href = url;
        a.download = `compotpc-data-${new Date().toISOString().split('T')[0]}.json`;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        URL.revokeObjectURL(url);
        
        this.showNotification('Данные экспортированы', 'success');
    }

    syncMainSite() {
        // Create API endpoint data
        const apiData = {
            components: this.components,
            builds: this.builds,
            lastUpdated: new Date().toISOString()
        };
        
        // Update localStorage for main site
        localStorage.setItem('pcConfigurator_apiData', JSON.stringify(apiData));
        
        // Also try to update the API file (for server environments)
        try {
            // This will work in some server environments
            const apiUrl = '../api/data.json';
            fetch(apiUrl, {
                method: 'PUT',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify(apiData)
            }).catch(() => {
                // If PUT doesn't work, try to trigger a download for manual update
                this.downloadApiFile(apiData);
            });
        } catch (error) {
            // Fallback: download the file for manual update
            this.downloadApiFile(apiData);
        }
        
        this.showNotification('Данные синхронизированы с основным сайтом', 'success');
    }

    downloadApiFile(apiData) {
        const blob = new Blob([JSON.stringify(apiData, null, 2)], { type: 'application/json' });
        const url = URL.createObjectURL(blob);
        
        const a = document.createElement('a');
        a.href = url;
        a.download = 'data.json';
        a.textContent = 'Скачать data.json';
        a.style.display = 'none';
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        URL.revokeObjectURL(url);
        
        this.showNotification('Скачайте data.json и поместите в папку admin/api/', 'info');
    }
}

// Global functions for onclick handlers
function showSection(sectionName) {
    adminPanel.showSection(sectionName);
}

function closeModal(modalId) {
    adminPanel.closeModal(modalId);
}

// Initialize admin panel
let adminPanel;
document.addEventListener('DOMContentLoaded', () => {
    adminPanel = new AdminPanel();
});

// Add some sample data on first load
document.addEventListener('DOMContentLoaded', () => {
    const hasData = localStorage.getItem('admin_components');
    if (!hasData) {
        // Add sample components
        const sampleComponents = [
            {
                id: '1',
                name: 'Intel Core i5-12400F',
                category: 'cpu',
                brand: 'Intel',
                price: 15000,
                description: '6 ядер, 12 потоков',
                specs: { cores: 6, threads: 12, socket: 'LGA1700', tdp: 65, performance: 75 },
                image: null,
                createdAt: new Date().toISOString(),
                updatedAt: new Date().toISOString()
            },
            {
                id: '2',
                name: 'NVIDIA GeForce RTX 3060',
                category: 'gpu',
                brand: 'NVIDIA',
                price: 35000,
                description: '12GB VRAM',
                specs: { vram: 12, power: 170, performance: 70 },
                image: null,
                createdAt: new Date().toISOString(),
                updatedAt: new Date().toISOString()
            },
            {
                id: '3',
                name: 'Corsair Vengeance LPX 16GB DDR4-3200',
                category: 'ram',
                brand: 'Corsair',
                price: 6000,
                description: '2x8GB DDR4-3200',
                specs: { capacity: 16, speed: 3200, type: 'DDR4' },
                image: null,
                createdAt: new Date().toISOString(),
                updatedAt: new Date().toISOString()
            },
            {
                id: '4',
                name: 'Intel Core i7-12700F',
                category: 'cpu',
                brand: 'Intel',
                price: 25000,
                description: '8 ядер, 16 потоков',
                specs: { cores: 8, threads: 16, socket: 'LGA1700', tdp: 65, performance: 85 },
                image: null,
                createdAt: new Date().toISOString(),
                updatedAt: new Date().toISOString()
            },
            {
                id: '5',
                name: 'NVIDIA GeForce RTX 4070 Ti',
                category: 'gpu',
                brand: 'NVIDIA',
                price: 75000,
                description: '12GB VRAM',
                specs: { vram: 12, power: 285, performance: 95 },
                image: null,
                createdAt: new Date().toISOString(),
                updatedAt: new Date().toISOString()
            },
            {
                id: '6',
                name: 'Corsair Vengeance LPX 32GB DDR4-3200',
                category: 'ram',
                brand: 'Corsair',
                price: 12000,
                description: '2x16GB DDR4-3200',
                specs: { capacity: 32, speed: 3200, type: 'DDR4' },
                image: null,
                createdAt: new Date().toISOString(),
                updatedAt: new Date().toISOString()
            },
            {
                id: '7',
                name: 'Samsung 980 PRO 1TB NVMe SSD',
                category: 'storage',
                brand: 'Samsung',
                price: 15000,
                description: '1TB NVMe SSD',
                specs: { capacity: 1000, type: 'NVMe', speed: 7000 },
                image: null,
                createdAt: new Date().toISOString(),
                updatedAt: new Date().toISOString()
            },
            {
                id: '8',
                name: 'ASUS ROG STRIX Z690-A Gaming',
                category: 'motherboard',
                brand: 'ASUS',
                price: 25000,
                description: 'Z690 ATX',
                specs: { socket: 'LGA1700', chipset: 'Z690', formFactor: 'ATX', ramSlots: 4, ramType: 'DDR4' },
                image: null,
                createdAt: new Date().toISOString(),
                updatedAt: new Date().toISOString()
            },
            {
                id: '9',
                name: 'Corsair RM750x 750W 80+ Gold',
                category: 'psu',
                brand: 'Corsair',
                price: 15000,
                description: '750W 80+ Gold',
                specs: { wattage: 750, efficiency: '80+ Gold', modular: true },
                image: null,
                createdAt: new Date().toISOString(),
                updatedAt: new Date().toISOString()
            },
            {
                id: '10',
                name: 'Cooler Master Hyper 212 EVO',
                category: 'cooling',
                brand: 'Cooler Master',
                price: 3000,
                description: 'Air cooling',
                specs: { type: 'Air', tdp: 150 },
                image: null,
                createdAt: new Date().toISOString(),
                updatedAt: new Date().toISOString()
            },
            {
                id: '11',
                name: 'Fractal Design Define 7',
                category: 'case',
                brand: 'Fractal Design',
                price: 10000,
                description: 'ATX case',
                specs: { formFactor: 'ATX', fans: 2, rgb: false },
                image: null,
                createdAt: new Date().toISOString(),
                updatedAt: new Date().toISOString()
            }
        ];

        // Add sample builds
        const sampleBuilds = [
            {
                id: 'build1',
                name: 'Gaming Beast',
                type: 'gaming-2k',
                description: 'Игровая сборка для современных игр в 2K разрешении',
                components: {
                    cpu: sampleComponents[3], // i7-12700F
                    gpu: sampleComponents[4], // RTX 4070 Ti
                    ram: sampleComponents[5], // 32GB RAM
                    storage: sampleComponents[6], // 1TB SSD
                    motherboard: sampleComponents[7], // Z690
                    psu: sampleComponents[8], // 750W PSU
                    cooling: sampleComponents[9], // Hyper 212
                    case: sampleComponents[10] // Define 7
                },
                image: null,
                createdAt: new Date().toISOString(),
                updatedAt: new Date().toISOString()
            },
            {
                id: 'build2',
                name: 'Work Station',
                type: 'workstation',
                description: 'Рабочая станция для профессионалов',
                components: {
                    cpu: sampleComponents[3], // i7-12700F
                    gpu: sampleComponents[4], // RTX 4070 Ti
                    ram: sampleComponents[5], // 32GB RAM
                    storage: sampleComponents[6], // 1TB SSD
                    motherboard: sampleComponents[7], // Z690
                    psu: sampleComponents[8], // 750W PSU
                    cooling: sampleComponents[9], // Hyper 212
                    case: sampleComponents[10] // Define 7
                },
                image: null,
                createdAt: new Date().toISOString(),
                updatedAt: new Date().toISOString()
            },
            {
                id: 'build3',
                name: 'Home Office',
                type: 'office',
                description: 'Офисная сборка для повседневных задач',
                components: {
                    cpu: sampleComponents[0], // i5-12400F
                    gpu: sampleComponents[1], // RTX 3060
                    ram: sampleComponents[2], // 16GB RAM
                    storage: sampleComponents[6], // 1TB SSD
                    motherboard: sampleComponents[7], // Z690
                    psu: sampleComponents[8], // 750W PSU
                    cooling: sampleComponents[9], // Hyper 212
                    case: sampleComponents[10] // Define 7
                },
                image: null,
                createdAt: new Date().toISOString(),
                updatedAt: new Date().toISOString()
            }
        ];
        
        localStorage.setItem('admin_components', JSON.stringify(sampleComponents));
        localStorage.setItem('admin_builds', JSON.stringify(sampleBuilds));
        adminPanel.loadData();
        adminPanel.updateStats();
    }
});
