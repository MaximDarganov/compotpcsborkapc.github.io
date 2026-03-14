// Enhanced PC Configurator with advanced features
class EnhancedPCConfigurator {
    constructor() {
        this.selectedComponents = {
            cpu: null,
            gpu: null,
            ram: null,
            storage: null,
            motherboard: null,
            psu: null,
            cooling: null,
            case: null
        };
        this.totalPrice = 0;
        this.components = this.initializeComponents();
        this.compatibilityRules = this.initializeCompatibilityRules();
        this.savedConfigs = this.loadSavedConfigs();
        this.init();
    }

    async init() {
        this.setupCategoryTabs();
        this.setupComponentSelection();
        this.setupFilters();
        this.setupPresets();
        this.setupModals();
        this.components = await this.initializeComponents();
        this.builds = await this.initializeBuilds();
        this.loadComponents();
        this.loadGalleryBuilds();
        this.updateSummary();
    }

    async initializeComponents() {
        try {
            // First try to load from localStorage (admin sync)
            const localApiData = localStorage.getItem('pcConfigurator_apiData');
            if (localApiData) {
                const apiData = JSON.parse(localApiData);
                return this.convertApiDataToComponents(apiData.components);
            }
            
            // Then try to load from admin API file
            const response = await fetch('admin/api/data.json');
            if (response.ok) {
                const apiData = await response.json();
                return this.convertApiDataToComponents(apiData.components);
            }
        } catch (error) {
            console.log('Using fallback components data');
        }
        
        // Fallback to default components
        return {
            cpu: [
                { id: 'i5-12400f', name: 'Intel Core i5-12400F', price: 15000, brand: 'Intel', cores: 6, threads: 12, socket: 'LGA1700', tdp: 65, performance: 75 },
                { id: 'i7-12700f', name: 'Intel Core i7-12700F', price: 25000, brand: 'Intel', cores: 8, threads: 16, socket: 'LGA1700', tdp: 65, performance: 85 },
                { id: 'i9-12900f', name: 'Intel Core i9-12900F', price: 35000, brand: 'Intel', cores: 16, threads: 24, socket: 'LGA1700', tdp: 65, performance: 95 },
                { id: 'r5-5600x', name: 'AMD Ryzen 5 5600X', price: 18000, brand: 'AMD', cores: 6, threads: 12, socket: 'AM4', tdp: 65, performance: 78 },
                { id: 'r7-5800x', name: 'AMD Ryzen 7 5800X', price: 28000, brand: 'AMD', cores: 8, threads: 16, socket: 'AM4', tdp: 105, performance: 88 },
                { id: 'r9-5900x', name: 'AMD Ryzen 9 5900X', price: 38000, brand: 'AMD', cores: 12, threads: 24, socket: 'AM4', tdp: 105, performance: 92 }
            ],
            gpu: [
                { id: 'rtx3060', name: 'NVIDIA GeForce RTX 3060', price: 35000, brand: 'NVIDIA', vram: 12, power: 170, performance: 70 },
                { id: 'rtx3070', name: 'NVIDIA GeForce RTX 3070', price: 55000, brand: 'NVIDIA', vram: 8, power: 220, performance: 85 },
                { id: 'rtx3080', name: 'NVIDIA GeForce RTX 3080', price: 75000, brand: 'NVIDIA', vram: 10, power: 320, performance: 95 },
                { id: 'rtx4070', name: 'NVIDIA GeForce RTX 4070', price: 65000, brand: 'NVIDIA', vram: 12, power: 200, performance: 88 },
                { id: 'rtx4080', name: 'NVIDIA GeForce RTX 4080', price: 95000, brand: 'NVIDIA', vram: 16, power: 320, performance: 98 },
                { id: 'rx6700xt', name: 'AMD Radeon RX 6700 XT', price: 45000, brand: 'AMD', vram: 12, power: 230, performance: 80 },
                { id: 'rx6800xt', name: 'AMD Radeon RX 6800 XT', price: 65000, brand: 'AMD', vram: 16, power: 300, performance: 90 }
            ],
            ram: [
                { id: 'ram16-3200', name: 'Corsair Vengeance LPX 16GB (2x8GB) DDR4-3200', price: 6000, brand: 'Corsair', capacity: 16, speed: 3200, type: 'DDR4' },
                { id: 'ram32-3200', name: 'Corsair Vengeance LPX 32GB (2x16GB) DDR4-3200', price: 12000, brand: 'Corsair', capacity: 32, speed: 3200, type: 'DDR4' },
                { id: 'ram16-3600', name: 'G.Skill Trident Z 16GB (2x8GB) DDR4-3600', price: 8000, brand: 'G.Skill', capacity: 16, speed: 3600, type: 'DDR4' },
                { id: 'ram32-3600', name: 'G.Skill Trident Z 32GB (2x16GB) DDR4-3600', price: 15000, brand: 'G.Skill', capacity: 32, speed: 3600, type: 'DDR4' },
                { id: 'ram64-3200', name: 'Corsair Vengeance LPX 64GB (4x16GB) DDR4-3200', price: 25000, brand: 'Corsair', capacity: 64, speed: 3200, type: 'DDR4' }
            ],
            storage: [
                { id: 'ssd500', name: 'Samsung 980 PRO 500GB NVMe SSD', price: 8000, brand: 'Samsung', capacity: 500, type: 'NVMe', speed: 7000 },
                { id: 'ssd1tb', name: 'Samsung 980 PRO 1TB NVMe SSD', price: 15000, brand: 'Samsung', capacity: 1000, type: 'NVMe', speed: 7000 },
                { id: 'ssd2tb', name: 'Samsung 980 PRO 2TB NVMe SSD', price: 28000, brand: 'Samsung', capacity: 2000, type: 'NVMe', speed: 7000 },
                { id: 'hdd1tb', name: 'Seagate BarraCuda 1TB HDD', price: 3000, brand: 'Seagate', capacity: 1000, type: 'HDD', speed: 180 },
                { id: 'hdd2tb', name: 'Seagate BarraCuda 2TB HDD', price: 5000, brand: 'Seagate', capacity: 2000, type: 'HDD', speed: 180 }
            ],
            motherboard: [
                { id: 'b660m', name: 'MSI PRO B660M-A DDR4', price: 12000, brand: 'MSI', socket: 'LGA1700', chipset: 'B660', formFactor: 'mATX', ramSlots: 4, ramType: 'DDR4' },
                { id: 'z690', name: 'ASUS ROG STRIX Z690-A Gaming', price: 25000, brand: 'ASUS', socket: 'LGA1700', chipset: 'Z690', formFactor: 'ATX', ramSlots: 4, ramType: 'DDR4' },
                { id: 'b550m', name: 'MSI B550M PRO-VDH WIFI', price: 10000, brand: 'MSI', socket: 'AM4', chipset: 'B550', formFactor: 'mATX', ramSlots: 4, ramType: 'DDR4' },
                { id: 'x570', name: 'ASUS ROG STRIX X570-E Gaming', price: 22000, brand: 'ASUS', socket: 'AM4', chipset: 'X570', formFactor: 'ATX', ramSlots: 4, ramType: 'DDR4' }
            ],
            psu: [
                { id: 'psu650', name: 'Corsair RM650x 650W 80+ Gold', price: 12000, brand: 'Corsair', wattage: 650, efficiency: '80+ Gold', modular: true },
                { id: 'psu750', name: 'Corsair RM750x 750W 80+ Gold', price: 15000, brand: 'Corsair', wattage: 750, efficiency: '80+ Gold', modular: true },
                { id: 'psu850', name: 'Corsair RM850x 850W 80+ Gold', price: 18000, brand: 'Corsair', wattage: 850, efficiency: '80+ Gold', modular: true },
                { id: 'psu1000', name: 'Corsair RM1000x 1000W 80+ Gold', price: 22000, brand: 'Corsair', wattage: 1000, efficiency: '80+ Gold', modular: true }
            ],
            cooling: [
                { id: 'stock', name: 'Стандартное охлаждение', price: 0, brand: 'Stock', type: 'Air', tdp: 65 },
                { id: 'hyper212', name: 'Cooler Master Hyper 212 EVO', price: 3000, brand: 'Cooler Master', type: 'Air', tdp: 150 },
                { id: 'nhd15', name: 'Noctua NH-D15', price: 8000, brand: 'Noctua', type: 'Air', tdp: 220 },
                { id: 'h100i', name: 'Corsair H100i RGB Pro XT', price: 12000, brand: 'Corsair', type: 'AIO', tdp: 250 },
                { id: 'h150i', name: 'Corsair H150i RGB Pro XT', price: 15000, brand: 'Corsair', type: 'AIO', tdp: 300 }
            ],
            case: [
                { id: 'case1', name: 'Fractal Design Define 7', price: 10000, brand: 'Fractal Design', formFactor: 'ATX', fans: 2, rgb: false },
                { id: 'case2', name: 'NZXT H510', price: 8000, brand: 'NZXT', formFactor: 'ATX', fans: 2, rgb: false },
                { id: 'case3', name: 'Corsair 4000D Airflow', price: 9000, brand: 'Corsair', formFactor: 'ATX', fans: 2, rgb: false },
                { id: 'case4', name: 'Lian Li PC-O11 Dynamic', price: 15000, brand: 'Lian Li', formFactor: 'ATX', fans: 0, rgb: true }
            ]
        };
    }

    convertApiDataToComponents(apiComponents) {
        const components = {
            cpu: [],
            gpu: [],
            ram: [],
            storage: [],
            motherboard: [],
            psu: [],
            cooling: [],
            case: []
        };

        apiComponents.forEach(component => {
            if (components[component.category]) {
                components[component.category].push({
                    id: component.id,
                    name: component.name,
                    price: component.price,
                    brand: component.brand,
                    ...component.specs,
                    image: component.image
                });
            }
        });

        return components;
    }

    async initializeBuilds() {
        try {
            // First try to load from localStorage (admin sync)
            const localApiData = localStorage.getItem('pcConfigurator_apiData');
            if (localApiData) {
                const apiData = JSON.parse(localApiData);
                return apiData.builds || [];
            }
            
            // Then try to load from admin API file
            const response = await fetch('admin/api/data.json');
            if (response.ok) {
                const apiData = await response.json();
                return apiData.builds || [];
            }
        } catch (error) {
            console.log('Using fallback builds data');
        }
        
        // Fallback to default builds
        return [];
    }

    initializeCompatibilityRules() {
        return {
            cpu_motherboard: {
                'LGA1700': ['B660', 'Z690'],
                'AM4': ['B550', 'X570']
            },
            motherboard_ram: {
                'DDR4': ['DDR4']
            },
            psu_wattage: {
                min: 100 // Minimum base wattage
            }
        };
    }

    setupCategoryTabs() {
        const categories = document.querySelectorAll('.config-category');
        const panels = document.querySelectorAll('.config-panel');

        categories.forEach(category => {
            category.addEventListener('click', () => {
                categories.forEach(c => c.classList.remove('active'));
                panels.forEach(p => p.classList.remove('active'));

                category.classList.add('active');
                const categoryType = category.dataset.category;
                const panel = document.getElementById(`${categoryType}-panel`);
                if (panel) {
                    panel.classList.add('active');
                }
            });
        });
    }

    setupComponentSelection() {
        document.addEventListener('click', (e) => {
            if (e.target.closest('.component-card')) {
                const card = e.target.closest('.component-card');
                const category = card.closest('.config-panel').id.replace('-panel', '');
                const componentId = card.dataset.componentId;

                if (componentId) {
                    this.selectComponent(category, componentId);
                }
            }
        });
    }

    selectComponent(category, componentId) {
        const component = this.components[category].find(c => c.id === componentId);
        if (!component) return;

        // Remove selected class from other cards in same category
        const grid = document.getElementById(`${category}-grid`);
        if (grid) {
            grid.querySelectorAll('.component-card').forEach(card => {
                card.classList.remove('selected');
            });
        }

        // Add selected class to clicked card
        const selectedCard = document.querySelector(`[data-component-id="${componentId}"]`);
        if (selectedCard) {
            selectedCard.classList.add('selected');
        }

        // Update selected component
        this.selectedComponents[category] = component;
        this.updateCategoryStatus(category, component.name);
        this.updateSummary();
        this.checkCompatibility();
        this.updatePerformanceEstimate();
    }

    updateCategoryStatus(category, name) {
        const statusElement = document.getElementById(`${category}-status`);
        if (statusElement) {
            statusElement.textContent = name.length > 20 ? name.substring(0, 20) + '...' : name;
        }
    }

    setupFilters() {
        const priceFilter = document.getElementById('price-filter');
        const priceValue = document.getElementById('price-value');
        const brandFilter = document.getElementById('brand-filter');
        const sortFilter = document.getElementById('sort-filter');
        const clearFilters = document.getElementById('clear-filters');

        if (priceFilter && priceValue) {
            priceFilter.addEventListener('input', (e) => {
                const value = parseInt(e.target.value);
                priceValue.textContent = `${value.toLocaleString()} ₽`;
                this.applyFilters();
            });
        }

        if (brandFilter) {
            brandFilter.addEventListener('change', () => this.applyFilters());
        }

        if (sortFilter) {
            sortFilter.addEventListener('change', () => this.applyFilters());
        }

        if (clearFilters) {
            clearFilters.addEventListener('click', () => this.clearFilters());
        }
    }

    setupPresets() {
        const presetButtons = document.querySelectorAll('.preset-btn');
        presetButtons.forEach(button => {
            button.addEventListener('click', () => {
                const preset = button.dataset.preset;
                this.loadPreset(preset);
                presetButtons.forEach(btn => btn.classList.remove('active'));
                button.classList.add('active');
            });
        });
    }

    loadPreset(preset) {
        const presets = {
            'office': {
                cpu: 'i5-12400f',
                gpu: 'rtx3060',
                ram: 'ram16-3200',
                storage: 'ssd500',
                motherboard: 'b660m',
                psu: 'psu650',
                cooling: 'stock',
                case: 'case2'
            },
            'gaming-fhd': {
                cpu: 'i7-12700f',
                gpu: 'rtx3070',
                ram: 'ram32-3200',
                storage: 'ssd1tb',
                motherboard: 'z690',
                psu: 'psu750',
                cooling: 'hyper212',
                case: 'case1'
            },
            'gaming-2k': {
                cpu: 'i7-12700f',
                gpu: 'rtx3080',
                ram: 'ram32-3600',
                storage: 'ssd1tb',
                motherboard: 'z690',
                psu: 'psu850',
                cooling: 'h100i',
                case: 'case3'
            },
            'gaming-4k': {
                cpu: 'i9-12900f',
                gpu: 'rtx4080',
                ram: 'ram32-3600',
                storage: 'ssd2tb',
                motherboard: 'z690',
                psu: 'psu1000',
                cooling: 'h150i',
                case: 'case4'
            },
            'workstation': {
                cpu: 'r9-5900x',
                gpu: 'rtx3080',
                ram: 'ram64-3200',
                storage: 'ssd2tb',
                motherboard: 'x570',
                psu: 'psu1000',
                cooling: 'nhd15',
                case: 'case1'
            },
            'streaming': {
                cpu: 'i9-12900f',
                gpu: 'rtx4070',
                ram: 'ram32-3600',
                storage: 'ssd1tb',
                motherboard: 'z690',
                psu: 'psu850',
                cooling: 'h100i',
                case: 'case3'
            }
        };

        if (presets[preset]) {
            Object.keys(presets[preset]).forEach(category => {
                const componentId = presets[preset][category];
                this.selectComponent(category, componentId);
            });
        }
    }

    setupModals() {
        this.setupExpertModal();
        this.setupComparisonModal();
        this.setupSaveLoadModal();
    }

    setupExpertModal() {
        const expertBtn = document.getElementById('expert-opinion');
        const expertModal = document.getElementById('expert-modal');
        const expertForm = document.getElementById('expert-form');

        if (expertBtn && expertModal) {
            expertBtn.addEventListener('click', () => {
                expertModal.style.display = 'flex';
            });

            this.setupModalClose(expertModal);
        }

        if (expertForm) {
            expertForm.addEventListener('submit', (e) => {
                e.preventDefault();
                this.submitExpertForm();
            });
        }
    }

    setupComparisonModal() {
        const compareBtn = document.getElementById('compare-config');
        const comparisonModal = document.getElementById('comparison-modal');

        if (compareBtn && comparisonModal) {
            compareBtn.addEventListener('click', () => {
                this.loadComparisonData();
                comparisonModal.style.display = 'flex';
            });

            this.setupModalClose(comparisonModal);
        }
    }

    setupSaveLoadModal() {
        const saveBtn = document.getElementById('save-config');
        const loadBtn = document.getElementById('load-config');
        const saveLoadModal = document.getElementById('save-load-modal');

        if (saveBtn && saveLoadModal) {
            saveBtn.addEventListener('click', () => {
                this.showSaveForm();
                saveLoadModal.style.display = 'flex';
            });
        }

        if (loadBtn && saveLoadModal) {
            loadBtn.addEventListener('click', () => {
                this.showLoadForm();
                saveLoadModal.style.display = 'flex';
            });
        }

        this.setupModalClose(saveLoadModal);
    }

    setupModalClose(modal) {
        const closeBtn = modal.querySelector('.modal-close');
        const overlay = modal.querySelector('.modal-overlay');

        if (closeBtn) {
            closeBtn.addEventListener('click', () => {
                modal.style.display = 'none';
            });
        }

        if (overlay) {
            overlay.addEventListener('click', (e) => {
                if (e.target === overlay) {
                    modal.style.display = 'none';
                }
            });
        }
    }

    loadComponents() {
        Object.keys(this.components).forEach(category => {
            this.renderComponents(category);
        });
        this.populateBrandFilter();
    }

    renderComponents(category) {
        const grid = document.getElementById(`${category}-grid`);
        if (!grid) return;

        const components = this.components[category];
        grid.innerHTML = '';

        components.forEach(component => {
            const card = document.createElement('div');
            card.className = 'component-card';
            card.dataset.componentId = component.id;
            card.dataset.price = component.price;
            card.dataset.brand = component.brand;

            const icon = this.getComponentIcon(category);
            const specs = this.getComponentSpecs(category, component);

            card.innerHTML = `
                <div class="component-image">
                    <i class="${icon}"></i>
                </div>
                <h4>${component.name}</h4>
                <p>${specs}</p>
                <span class="price">${component.price.toLocaleString()} ₽</span>
            `;

            grid.appendChild(card);
        });
    }

    getComponentIcon(category) {
        const icons = {
            cpu: 'fas fa-microchip',
            gpu: 'fas fa-gamepad',
            ram: 'fas fa-memory',
            storage: 'fas fa-hdd',
            motherboard: 'fas fa-microchip',
            psu: 'fas fa-plug',
            cooling: 'fas fa-fan',
            case: 'fas fa-desktop'
        };
        return icons[category] || 'fas fa-cog';
    }

    getComponentSpecs(category, component) {
        switch (category) {
            case 'cpu':
                return `${component.cores} ядер, ${component.threads} потоков`;
            case 'gpu':
                return `${component.vram}GB VRAM, ${component.power}W`;
            case 'ram':
                return `${component.capacity}GB ${component.type}-${component.speed}`;
            case 'storage':
                return `${component.capacity}GB ${component.type}`;
            case 'motherboard':
                return `${component.chipset}, ${component.formFactor}`;
            case 'psu':
                return `${component.wattage}W ${component.efficiency}`;
            case 'cooling':
                return `${component.type}, до ${component.tdp}W TDP`;
            case 'case':
                return `${component.formFactor}, ${component.fans} вентилятора`;
            default:
                return '';
        }
    }

    populateBrandFilter() {
        const brandFilter = document.getElementById('brand-filter');
        if (!brandFilter) return;

        const brands = new Set();
        Object.values(this.components).forEach(categoryComponents => {
            categoryComponents.forEach(component => {
                brands.add(component.brand);
            });
        });

        brands.forEach(brand => {
            const option = document.createElement('option');
            option.value = brand;
            option.textContent = brand;
            brandFilter.appendChild(option);
        });
    }

    applyFilters() {
        const priceFilter = document.getElementById('price-filter');
        const brandFilter = document.getElementById('brand-filter');
        const sortFilter = document.getElementById('sort-filter');

        const maxPrice = priceFilter ? parseInt(priceFilter.value) : Infinity;
        const selectedBrand = brandFilter ? brandFilter.value : '';
        const sortBy = sortFilter ? sortFilter.value : 'price-asc';

        Object.keys(this.components).forEach(category => {
            const grid = document.getElementById(`${category}-grid`);
            if (!grid) return;

            const cards = Array.from(grid.querySelectorAll('.component-card'));
            
            // Filter cards
            cards.forEach(card => {
                const price = parseInt(card.dataset.price);
                const brand = card.dataset.brand;
                
                const priceMatch = price <= maxPrice;
                const brandMatch = !selectedBrand || brand === selectedBrand;
                
                card.style.display = (priceMatch && brandMatch) ? 'block' : 'none';
            });

            // Sort visible cards
            const visibleCards = cards.filter(card => card.style.display !== 'none');
            visibleCards.sort((a, b) => {
                switch (sortBy) {
                    case 'price-asc':
                        return parseInt(a.dataset.price) - parseInt(b.dataset.price);
                    case 'price-desc':
                        return parseInt(b.dataset.price) - parseInt(a.dataset.price);
                    case 'name':
                        return a.querySelector('h4').textContent.localeCompare(b.querySelector('h4').textContent);
                    default:
                        return 0;
                }
            });

            // Reorder cards in grid
            visibleCards.forEach(card => grid.appendChild(card));
        });
    }

    clearFilters() {
        const priceFilter = document.getElementById('price-filter');
        const brandFilter = document.getElementById('brand-filter');
        const sortFilter = document.getElementById('sort-filter');

        if (priceFilter) priceFilter.value = 200000;
        if (brandFilter) brandFilter.value = '';
        if (sortFilter) sortFilter.value = 'price-asc';

        document.getElementById('price-value').textContent = '200,000 ₽';
        this.applyFilters();
    }

    checkCompatibility() {
        const compatibilityList = document.getElementById('compatibility-list');
        if (!compatibilityList) return;

        const issues = [];
        const warnings = [];

        // Check CPU-Motherboard compatibility
        if (this.selectedComponents.cpu && this.selectedComponents.motherboard) {
            const cpuSocket = this.selectedComponents.cpu.socket;
            const mbChipset = this.selectedComponents.motherboard.chipset;
            const compatibleChipsets = this.compatibilityRules.cpu_motherboard[cpuSocket];
            
            if (!compatibleChipsets || !compatibleChipsets.includes(mbChipset)) {
                issues.push('Процессор и материнская плата несовместимы');
            }
        }

        // Check PSU wattage
        if (this.selectedComponents.psu) {
            const totalPower = this.calculateTotalPower();
            const psuWattage = this.selectedComponents.psu.wattage;
            
            if (totalPower > psuWattage * 0.8) {
                warnings.push('Блок питания может быть недостаточно мощным');
            }
        }

        // Check cooling
        if (this.selectedComponents.cpu && this.selectedComponents.cooling) {
            const cpuTdp = this.selectedComponents.cpu.tdp;
            const coolingTdp = this.selectedComponents.cooling.tdp;
            
            if (cpuTdp > coolingTdp) {
                warnings.push('Система охлаждения может быть недостаточной');
            }
        }

        // Render compatibility status
        compatibilityList.innerHTML = '';

        if (issues.length === 0 && warnings.length === 0) {
            compatibilityList.innerHTML = `
                <div class="compatibility-item">
                    <i class="fas fa-check-circle"></i>
                    <span>Все компоненты совместимы</span>
                </div>
            `;
        } else {
            issues.forEach(issue => {
                const item = document.createElement('div');
                item.className = 'compatibility-item error';
                item.innerHTML = `
                    <i class="fas fa-exclamation-circle"></i>
                    <span>${issue}</span>
                `;
                compatibilityList.appendChild(item);
            });

            warnings.forEach(warning => {
                const item = document.createElement('div');
                item.className = 'compatibility-item warning';
                item.innerHTML = `
                    <i class="fas fa-exclamation-triangle"></i>
                    <span>${warning}</span>
                `;
                compatibilityList.appendChild(item);
            });
        }
    }

    calculateTotalPower() {
        let totalPower = this.compatibilityRules.psu_wattage.min;
        
        if (this.selectedComponents.cpu) {
            totalPower += this.selectedComponents.cpu.tdp;
        }
        
        if (this.selectedComponents.gpu) {
            totalPower += this.selectedComponents.gpu.power;
        }
        
        // Add overhead for other components
        totalPower += 100;
        
        return totalPower;
    }

    updatePerformanceEstimate() {
        const gamingFhdBar = document.getElementById('gaming-fhd-bar');
        const gaming2kBar = document.getElementById('gaming-2k-bar');
        const gaming4kBar = document.getElementById('gaming-4k-bar');
        const workBar = document.getElementById('work-bar');

        const gamingFhdScore = document.getElementById('gaming-fhd-score');
        const gaming2kScore = document.getElementById('gaming-2k-score');
        const gaming4kScore = document.getElementById('gaming-4k-score');
        const workScore = document.getElementById('work-score');

        if (!this.selectedComponents.cpu || !this.selectedComponents.gpu) {
            [gamingFhdBar, gaming2kBar, gaming4kBar, workBar].forEach(bar => {
                if (bar) bar.style.width = '0%';
            });
            [gamingFhdScore, gaming2kScore, gaming4kScore, workScore].forEach(score => {
                if (score) score.textContent = '0%';
            });
            return;
        }

        const cpuPerf = this.selectedComponents.cpu.performance;
        const gpuPerf = this.selectedComponents.gpu.performance;
        const ramPerf = this.selectedComponents.ram ? Math.min(this.selectedComponents.ram.capacity / 16 * 100, 100) : 0;

        // Calculate performance scores
        const gamingFhd = Math.min((cpuPerf * 0.3 + gpuPerf * 0.7), 100);
        const gaming2k = Math.min((cpuPerf * 0.2 + gpuPerf * 0.8), 100);
        const gaming4k = Math.min((cpuPerf * 0.1 + gpuPerf * 0.9), 100);
        const work = Math.min((cpuPerf * 0.6 + gpuPerf * 0.2 + ramPerf * 0.2), 100);

        // Update bars and scores
        if (gamingFhdBar) {
            gamingFhdBar.style.width = `${gamingFhd}%`;
            gamingFhdScore.textContent = `${Math.round(gamingFhd)}%`;
        }
        if (gaming2kBar) {
            gaming2kBar.style.width = `${gaming2k}%`;
            gaming2kScore.textContent = `${Math.round(gaming2k)}%`;
        }
        if (gaming4kBar) {
            gaming4kBar.style.width = `${gaming4k}%`;
            gaming4kScore.textContent = `${Math.round(gaming4k)}%`;
        }
        if (workBar) {
            workBar.style.width = `${work}%`;
            workScore.textContent = `${Math.round(work)}%`;
        }
    }

    updateSummary() {
        this.totalPrice = 0;
        const summaryElements = {
            cpu: document.getElementById('cpu-summary'),
            gpu: document.getElementById('gpu-summary'),
            ram: document.getElementById('ram-summary'),
            storage: document.getElementById('storage-summary'),
            motherboard: document.getElementById('motherboard-summary'),
            psu: document.getElementById('psu-summary'),
            cooling: document.getElementById('cooling-summary'),
            case: document.getElementById('case-summary')
        };

        Object.keys(this.selectedComponents).forEach(category => {
            const component = this.selectedComponents[category];
            const summaryElement = summaryElements[category];
            
            if (component && summaryElement) {
                summaryElement.textContent = component.name;
                this.totalPrice += component.price;
            } else if (summaryElement) {
                summaryElement.textContent = 'Не выбран';
            }
        });

        const totalPriceElement = document.getElementById('total-price');
        if (totalPriceElement) {
            totalPriceElement.textContent = `${this.totalPrice.toLocaleString()} ₽`;
        }
    }

    submitExpertForm() {
        const form = document.getElementById('expert-form');
        const formData = new FormData(form);
        
        // Simulate form submission
        showNotification('Спасибо! Ваша заявка отправлена. Эксперт свяжется с вами в течение 24 часов.', 'success');
        
        // Close modal
        document.getElementById('expert-modal').style.display = 'none';
        form.reset();
    }

    loadComparisonData() {
        const comparisonList1 = document.getElementById('comparison-list-1');
        const comparisonTotal1 = document.getElementById('comparison-total-1');
        const comparisonList2 = document.getElementById('comparison-list-2');
        const comparisonTotal2 = document.getElementById('comparison-total-2');

        if (comparisonList1 && comparisonTotal1) {
            this.renderComparisonList(comparisonList1, this.selectedComponents);
            comparisonTotal1.textContent = `${this.totalPrice.toLocaleString()} ₽`;
        }

        // For demo purposes, show a sample comparison config
        if (comparisonList2 && comparisonTotal2) {
            const sampleConfig = this.getSampleComparisonConfig();
            this.renderComparisonList(comparisonList2, sampleConfig);
            const sampleTotal = Object.values(sampleConfig).reduce((sum, comp) => sum + (comp ? comp.price : 0), 0);
            comparisonTotal2.textContent = `${sampleTotal.toLocaleString()} ₽`;
        }
    }

    getSampleComparisonConfig() {
        return {
            cpu: this.components.cpu.find(c => c.id === 'r7-5800x'),
            gpu: this.components.gpu.find(c => c.id === 'rtx3070'),
            ram: this.components.ram.find(c => c.id === 'ram16-3600'),
            storage: this.components.storage.find(c => c.id === 'ssd1tb'),
            motherboard: this.components.motherboard.find(c => c.id === 'b550m'),
            psu: this.components.psu.find(c => c.id === 'psu750'),
            cooling: this.components.cooling.find(c => c.id === 'hyper212'),
            case: this.components.case.find(c => c.id === 'case2')
        };
    }

    renderComparisonList(container, config) {
        container.innerHTML = '';
        
        Object.keys(config).forEach(category => {
            const component = config[category];
            const item = document.createElement('div');
            item.className = 'comparison-item';
            
            const categoryName = this.getCategoryDisplayName(category);
            const componentName = component ? component.name : 'Не выбран';
            
            item.innerHTML = `
                <span>${categoryName}:</span>
                <span>${componentName}</span>
            `;
            
            container.appendChild(item);
        });
    }

    getCategoryDisplayName(category) {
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

    showSaveForm() {
        document.getElementById('save-form').style.display = 'block';
        document.getElementById('load-form').style.display = 'none';
        document.getElementById('save-load-title').textContent = 'Сохранить конфигурацию';
    }

    showLoadForm() {
        document.getElementById('save-form').style.display = 'none';
        document.getElementById('load-form').style.display = 'block';
        document.getElementById('save-load-title').textContent = 'Загрузить конфигурацию';
        this.renderSavedConfigs();
    }

    renderSavedConfigs() {
        const container = document.getElementById('saved-configs');
        if (!container) return;

        container.innerHTML = '';

        if (this.savedConfigs.length === 0) {
            container.innerHTML = '<p style="text-align: center; color: var(--text-gray);">Нет сохраненных конфигураций</p>';
            return;
        }

        this.savedConfigs.forEach((config, index) => {
            const item = document.createElement('div');
            item.className = 'saved-config-item';
            
            const totalPrice = Object.values(config.components).reduce((sum, comp) => sum + (comp ? comp.price : 0), 0);
            
            item.innerHTML = `
                <h5>${config.name}</h5>
                <p>${config.description || 'Без описания'}</p>
                <div class="config-price">${totalPrice.toLocaleString()} ₽</div>
                <div class="saved-config-actions">
                    <button class="btn btn-primary" onclick="configurator.loadSavedConfig(${index})">Загрузить</button>
                    <button class="btn btn-secondary" onclick="configurator.deleteSavedConfig(${index})">Удалить</button>
                </div>
            `;
            
            container.appendChild(item);
        });
    }

    saveCurrentConfig() {
        const name = document.getElementById('config-name').value;
        const description = document.getElementById('config-description').value;

        if (!name.trim()) {
            showNotification('Введите название конфигурации', 'error');
            return;
        }

        const config = {
            name: name.trim(),
            description: description.trim(),
            components: { ...this.selectedComponents },
            timestamp: new Date().toISOString()
        };

        this.savedConfigs.push(config);
        this.saveSavedConfigs();
        
        showNotification('Конфигурация сохранена', 'success');
        document.getElementById('save-load-modal').style.display = 'none';
        document.getElementById('config-name').value = '';
        document.getElementById('config-description').value = '';
    }

    loadSavedConfig(index) {
        const config = this.savedConfigs[index];
        if (!config) return;

        this.selectedComponents = { ...config.components };
        
        // Update UI
        Object.keys(this.selectedComponents).forEach(category => {
            const component = this.selectedComponents[category];
            if (component) {
                this.updateCategoryStatus(category, component.name);
                this.selectComponent(category, component.id);
            }
        });

        this.updateSummary();
        this.checkCompatibility();
        this.updatePerformanceEstimate();
        
        showNotification('Конфигурация загружена', 'success');
        document.getElementById('save-load-modal').style.display = 'none';
    }

    deleteSavedConfig(index) {
        if (confirm('Удалить эту конфигурацию?')) {
            this.savedConfigs.splice(index, 1);
            this.saveSavedConfigs();
            this.renderSavedConfigs();
            showNotification('Конфигурация удалена', 'success');
        }
    }

    loadSavedConfigs() {
        try {
            const saved = localStorage.getItem('pcConfigurator_savedConfigs');
            return saved ? JSON.parse(saved) : [];
        } catch (e) {
            return [];
        }
    }

    saveSavedConfigs() {
        try {
            localStorage.setItem('pcConfigurator_savedConfigs', JSON.stringify(this.savedConfigs));
        } catch (e) {
            console.error('Failed to save configs:', e);
        }
    }

    loadGalleryBuilds() {
        const galleryGrid = document.querySelector('.gallery-grid');
        if (!galleryGrid || !this.builds) return;

        // Clear existing builds
        galleryGrid.innerHTML = '';

        // Add builds from admin
        this.builds.forEach(build => {
            const totalPrice = Object.values(build.components || {}).reduce((sum, comp) => sum + comp.price, 0);
            const buildCard = document.createElement('div');
            buildCard.className = 'build-card';
            
            buildCard.innerHTML = `
                <div class="build-image">
                    ${build.image ? 
                        `<img src="${build.image}" alt="${build.name}" style="width: 100%; height: 100%; object-fit: cover;">` : 
                        '<i class="fas fa-desktop" style="font-size: 3rem; color: #ccc;"></i>'
                    }
                    <div class="build-badge">${this.getBuildTypeName(build.type)}</div>
                </div>
                <div class="build-content">
                    <h3>${build.name}</h3>
                    <p>${build.description || 'Без описания'}</p>
                    <ul class="build-specs">
                        ${Object.entries(build.components || {}).map(([category, component]) => 
                            `<li>${component.name}</li>`
                        ).join('')}
                    </ul>
                    <div class="build-price">${totalPrice.toLocaleString()} ₽</div>
                    <button class="btn btn-primary" onclick="configurator.loadBuildFromGallery('${build.id}')">Заказать</button>
                </div>
            `;
            
            galleryGrid.appendChild(buildCard);
        });
    }

    getBuildTypeName(type) {
        const names = {
            'office': 'Офисная',
            'gaming-fhd': 'Игровая FHD',
            'gaming-2k': 'Игровая 2K',
            'gaming-4k': 'Игровая 4K',
            'workstation': 'Рабочая станция',
            'streaming': 'Стриминг'
        };
        return names[type] || type;
    }

    loadBuildFromGallery(buildId) {
        const build = this.builds.find(b => b.id === buildId);
        if (!build) return;

        // Load build components into configurator
        Object.entries(build.components || {}).forEach(([category, component]) => {
            this.selectComponent(category, component.id);
        });

        // Scroll to configurator
        scrollToSection('configurator');
        
        showNotification(`Сборка "${build.name}" загружена в конфигуратор`, 'success');
    }
}

// Global configurator instance
let configurator;

// Initialize when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
    configurator = new EnhancedPCConfigurator();
    
    // Setup save config button
    const saveConfigBtn = document.getElementById('save-config-btn');
    if (saveConfigBtn) {
        saveConfigBtn.addEventListener('click', () => {
            configurator.saveCurrentConfig();
        });
    }
});

// Mobile Navigation Toggle
const navToggle = document.querySelector('.nav-toggle');
const navMenu = document.querySelector('.nav-menu');

if (navToggle && navMenu) {
    navToggle.addEventListener('click', () => {
        navMenu.classList.toggle('active');
        navToggle.classList.toggle('active');
    });

    // Close mobile menu when clicking on a link
    document.querySelectorAll('.nav-menu a').forEach(link => {
        link.addEventListener('click', () => {
            navMenu.classList.remove('active');
            navToggle.classList.remove('active');
        });
    });
}

// Smooth scrolling for navigation links
function scrollToSection(sectionId) {
    const section = document.getElementById(sectionId);
    if (section) {
        section.scrollIntoView({
            behavior: 'smooth',
            block: 'start'
        });
    }
}

// Add scroll event listener for header background
window.addEventListener('scroll', () => {
    const header = document.querySelector('.header');
    if (window.scrollY > 100) {
        header.style.background = 'rgba(10, 10, 10, 0.98)';
    } else {
        header.style.background = 'rgba(10, 10, 10, 0.95)';
    }
});

// Intersection Observer for animations
const observerOptions = {
    threshold: 0.1,
    rootMargin: '0px 0px -50px 0px'
};

const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
        if (entry.isIntersecting) {
            entry.target.classList.add('fade-in-up');
        }
    });
}, observerOptions);

// Observe elements for animation
document.addEventListener('DOMContentLoaded', () => {
    const animatedElements = document.querySelectorAll('.feature-card, .build-card, .service-card, .contact-item');
    animatedElements.forEach(el => observer.observe(el));
});

// Form submission handling
document.addEventListener('DOMContentLoaded', () => {
    const contactForm = document.querySelector('.contact-form');
    
    if (contactForm) {
        contactForm.addEventListener('submit', (e) => {
            e.preventDefault();
            
            // Get form data
            const formData = new FormData(contactForm);
            const name = contactForm.querySelector('input[type="text"]').value;
            const email = contactForm.querySelector('input[type="email"]').value;
            const phone = contactForm.querySelector('input[type="tel"]').value;
            const message = contactForm.querySelector('textarea').value;

            // Simple validation
            if (!name || !email || !phone || !message) {
                showNotification('Пожалуйста, заполните все поля', 'error');
                return;
            }

            // Simulate form submission
            showNotification('Спасибо! Ваша заявка отправлена. Мы свяжемся с вами в ближайшее время.', 'success');
            contactForm.reset();
        });
    }
});

// Order button handling
document.addEventListener('DOMContentLoaded', () => {
    const orderButtons = document.querySelectorAll('.btn-primary');
    
    orderButtons.forEach(button => {
        if (button.textContent.includes('Заказать')) {
            button.addEventListener('click', (e) => {
                e.preventDefault();
                showOrderModal(button);
            });
        }
    });
});

// Show notification function
function showNotification(message, type = 'info') {
    // Remove existing notifications
    const existingNotifications = document.querySelectorAll('.notification');
    existingNotifications.forEach(notification => notification.remove());

    // Create notification element
    const notification = document.createElement('div');
    notification.className = `notification notification-${type}`;
    notification.innerHTML = `
        <div class="notification-content">
            <i class="fas fa-${type === 'success' ? 'check-circle' : type === 'error' ? 'exclamation-circle' : 'info-circle'}"></i>
            <span>${message}</span>
        </div>
        <button class="notification-close">
            <i class="fas fa-times"></i>
        </button>
    `;

    // Add styles
    notification.style.cssText = `
        position: fixed;
        top: 20px;
        right: 20px;
        background: ${type === 'success' ? '#4CAF50' : type === 'error' ? '#f44336' : '#2196F3'};
        color: white;
        padding: 1rem 1.5rem;
        border-radius: 8px;
        box-shadow: 0 4px 12px rgba(0,0,0,0.3);
        z-index: 10000;
        display: flex;
        align-items: center;
        gap: 1rem;
        max-width: 400px;
        animation: slideInRight 0.3s ease-out;
    `;

    // Add close functionality
    const closeBtn = notification.querySelector('.notification-close');
    closeBtn.addEventListener('click', () => {
        notification.style.animation = 'slideOutRight 0.3s ease-out';
        setTimeout(() => notification.remove(), 300);
    });

    // Auto remove after 5 seconds
    setTimeout(() => {
        if (notification.parentNode) {
            notification.style.animation = 'slideOutRight 0.3s ease-out';
            setTimeout(() => notification.remove(), 300);
        }
    }, 5000);

    document.body.appendChild(notification);
}

// Order modal function
function showOrderModal(button) {
    const modal = document.createElement('div');
    modal.className = 'order-modal';
    modal.innerHTML = `
        <div class="modal-overlay">
            <div class="modal-content">
                <div class="modal-header">
                    <h3>Заказать сборку ПК</h3>
                    <button class="modal-close">
                        <i class="fas fa-times"></i>
                    </button>
                </div>
                <div class="modal-body">
                    <form class="order-form">
                        <div class="form-group">
                            <label>Ваше имя</label>
                            <input type="text" required>
                        </div>
                        <div class="form-group">
                            <label>Телефон</label>
                            <input type="tel" required>
                        </div>
                        <div class="form-group">
                            <label>Email</label>
                            <input type="email" required>
                        </div>
                        <div class="form-group">
                            <label>Комментарий к заказу</label>
                            <textarea rows="4" placeholder="Опишите ваши требования к сборке"></textarea>
                        </div>
                        <button type="submit" class="btn btn-primary btn-full">Отправить заявку</button>
                    </form>
                </div>
            </div>
        </div>
    `;

    // Add modal styles
    modal.style.cssText = `
        position: fixed;
        top: 0;
        left: 0;
        width: 100%;
        height: 100%;
        z-index: 10000;
        display: flex;
        align-items: center;
        justify-content: center;
        animation: fadeIn 0.3s ease-out;
    `;

    const style = document.createElement('style');
    style.textContent = `
        .modal-overlay {
            position: absolute;
            top: 0;
            left: 0;
            width: 100%;
            height: 100%;
            background: rgba(0, 0, 0, 0.8);
            display: flex;
            align-items: center;
            justify-content: center;
            padding: 2rem;
        }
        
        .modal-content {
            background: var(--secondary-black);
            border-radius: 12px;
            max-width: 500px;
            width: 100%;
            max-height: 90vh;
            overflow-y: auto;
            border: 1px solid rgba(255, 215, 0, 0.2);
        }
        
        .modal-header {
            display: flex;
            justify-content: space-between;
            align-items: center;
            padding: 2rem 2rem 1rem;
            border-bottom: 1px solid rgba(255, 215, 0, 0.1);
        }
        
        .modal-header h3 {
            color: var(--text-white);
            margin: 0;
        }
        
        .modal-close {
            background: none;
            border: none;
            color: var(--text-gray);
            font-size: 1.5rem;
            cursor: pointer;
            transition: var(--transition);
        }
        
        .modal-close:hover {
            color: var(--accent-yellow);
        }
        
        .modal-body {
            padding: 2rem;
        }
        
        .order-form .form-group {
            margin-bottom: 1.5rem;
        }
        
        .order-form label {
            display: block;
            margin-bottom: 0.5rem;
            color: var(--text-white);
            font-weight: 500;
        }
        
        .order-form input,
        .order-form textarea {
            width: 100%;
            padding: 1rem;
            background: var(--primary-black);
            border: 1px solid rgba(255, 215, 0, 0.2);
            border-radius: 8px;
            color: var(--text-white);
            font-size: 1rem;
            transition: var(--transition);
        }
        
        .order-form input:focus,
        .order-form textarea:focus {
            outline: none;
            border-color: var(--accent-yellow);
            box-shadow: 0 0 0 3px rgba(255, 215, 0, 0.1);
        }
        
        @keyframes fadeIn {
            from { opacity: 0; }
            to { opacity: 1; }
        }
        
        @keyframes slideInRight {
            from { transform: translateX(100%); opacity: 0; }
            to { transform: translateX(0); opacity: 1; }
        }
        
        @keyframes slideOutRight {
            from { transform: translateX(0); opacity: 1; }
            to { transform: translateX(100%); opacity: 0; }
        }
    `;
    document.head.appendChild(style);

    // Add close functionality
    const closeBtn = modal.querySelector('.modal-close');
    const overlay = modal.querySelector('.modal-overlay');
    
    closeBtn.addEventListener('click', () => modal.remove());
    overlay.addEventListener('click', (e) => {
        if (e.target === overlay) modal.remove();
    });

    // Handle form submission
    const form = modal.querySelector('.order-form');
    form.addEventListener('submit', (e) => {
        e.preventDefault();
        showNotification('Спасибо! Ваша заявка отправлена. Мы свяжемся с вами в ближайшее время.', 'success');
        modal.remove();
    });

    document.body.appendChild(modal);
}

// Parallax effect for hero section
window.addEventListener('scroll', () => {
    const scrolled = window.pageYOffset;
    const heroVisual = document.querySelector('.pc-animation');
    
    if (heroVisual) {
        const rate = scrolled * -0.5;
        heroVisual.style.transform = `translateY(${rate}px)`;
    }
});

// Add loading animation
window.addEventListener('load', () => {
    document.body.classList.add('loaded');
    
    // Add loaded class styles
    const style = document.createElement('style');
    style.textContent = `
        body {
            opacity: 0;
            transition: opacity 0.5s ease-in;
        }
        
        body.loaded {
            opacity: 1;
        }
    `;
    document.head.appendChild(style);
});

// Keyboard navigation for accessibility
document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
        const modals = document.querySelectorAll('.modal, .order-modal');
        modals.forEach(modal => {
            if (modal.style.display === 'flex') {
                modal.style.display = 'none';
            }
        });
    }
});

// Add hover effects for better UX
document.addEventListener('DOMContentLoaded', () => {
    const cards = document.querySelectorAll('.feature-card, .build-card, .service-card');
    
    cards.forEach(card => {
        card.addEventListener('mouseenter', () => {
            card.style.transform = 'translateY(-5px) scale(1.02)';
        });
        
        card.addEventListener('mouseleave', () => {
            card.style.transform = 'translateY(0) scale(1)';
        });
    });
});

// Add click ripple effect
function createRipple(event) {
    const button = event.currentTarget;
    const circle = document.createElement('span');
    const diameter = Math.max(button.clientWidth, button.clientHeight);
    const radius = diameter / 2;

    circle.style.width = circle.style.height = `${diameter}px`;
    circle.style.left = `${event.clientX - button.offsetLeft - radius}px`;
    circle.style.top = `${event.clientY - button.offsetTop - radius}px`;
    circle.classList.add('ripple');

    const ripple = button.getElementsByClassName('ripple')[0];
    if (ripple) {
        ripple.remove();
    }

    button.appendChild(circle);
}

// Add ripple effect to buttons
document.addEventListener('DOMContentLoaded', () => {
    const buttons = document.querySelectorAll('.btn');
    
    buttons.forEach(button => {
        button.addEventListener('click', createRipple);
    });
});

// Add ripple styles
const rippleStyle = document.createElement('style');
rippleStyle.textContent = `
    .btn {
        position: relative;
        overflow: hidden;
    }
    
    .ripple {
        position: absolute;
        border-radius: 50%;
        background: rgba(255, 255, 255, 0.3);
        transform: scale(0);
        animation: ripple 0.6s linear;
        pointer-events: none;
    }
    
    @keyframes ripple {
        to {
            transform: scale(4);
            opacity: 0;
        }
    }
`;
document.head.appendChild(rippleStyle);