// Plant Disease Detection App JavaScript

class PlantDiseaseDetector {
    constructor() {
        // Plant data from the provided JSON
        this.plantsData = {
            "Tomato": {
                diseases: [
                    {
                        name: "Healthy",
                        description: "The plant appears healthy with vibrant green leaves and no visible signs of disease.",
                        treatment: "Continue regular watering and ensure good air circulation. Monitor regularly for early disease detection.",
                        severity: "none",
                        color: "#4CAF50"
                    },
                    {
                        name: "Early Blight",
                        description: "A fungal disease causing dark spots with concentric rings on leaves. Often affects older, lower leaves first.",
                        treatment: "Remove affected leaves, improve air circulation, apply copper-based fungicide, and avoid overhead watering.",
                        severity: "moderate",
                        color: "#FF9800"
                    },
                    {
                        name: "Late Blight",
                        description: "A serious disease causing dark lesions on leaves and stems. Can quickly spread in humid conditions.",
                        treatment: "Remove infected plants immediately, apply preventive fungicides, and ensure proper spacing for air flow.",
                        severity: "severe",
                        color: "#F44336"
                    },
                    {
                        name: "Bacterial Spot",
                        description: "Bacterial infection causing small dark spots with yellow halos on leaves.",
                        treatment: "Use copper-based bactericides, remove infected debris, and avoid working with wet plants.",
                        severity: "moderate",
                        color: "#FF9800"
                    }
                ]
            },
            "Potato": {
                diseases: [
                    {
                        name: "Healthy",
                        description: "The potato plant shows no signs of disease with healthy green foliage.",
                        treatment: "Maintain proper soil drainage and continue regular care practices.",
                        severity: "none",
                        color: "#4CAF50"
                    },
                    {
                        name: "Early Blight",
                        description: "Fungal disease affecting potato leaves with brown lesions that have concentric rings.",
                        treatment: "Apply fungicide treatments, ensure proper plant spacing, and remove plant debris.",
                        severity: "moderate",
                        color: "#FF9800"
                    },
                    {
                        name: "Late Blight",
                        description: "The same pathogen that caused the Irish Potato Famine. Causes rapid leaf and stem decay.",
                        treatment: "Immediate removal of infected plants and application of protective fungicides.",
                        severity: "severe",
                        color: "#F44336"
                    }
                ]
            },
            "Bell Pepper": {
                diseases: [
                    {
                        name: "Healthy",
                        description: "Bell pepper plant showing vigorous growth with healthy green leaves.",
                        treatment: "Continue current care routine and monitor for pest activity.",
                        severity: "none",
                        color: "#4CAF50"
                    },
                    {
                        name: "Bacterial Spot",
                        description: "Bacterial disease causing raised, dark spots on leaves that may have yellow halos.",
                        treatment: "Use copper-based sprays and improve air circulation around plants.",
                        severity: "moderate",
                        color: "#FF9800"
                    }
                ]
            },
            "Cucumber": {
                diseases: [
                    {
                        name: "Healthy",
                        description: "Cucumber plant displaying healthy green leaves without disease symptoms.",
                        treatment: "Maintain consistent watering and good garden hygiene practices.",
                        severity: "none",
                        color: "#4CAF50"
                    },
                    {
                        name: "Downy Mildew",
                        description: "Fungal disease causing yellow patches on upper leaf surfaces with fuzzy growth underneath.",
                        treatment: "Improve air circulation, avoid overhead watering, and apply appropriate fungicides.",
                        severity: "moderate",
                        color: "#FF9800"
                    },
                    {
                        name: "Powdery Mildew",
                        description: "White powdery growth on leaf surfaces that can reduce photosynthesis.",
                        treatment: "Increase air circulation, reduce humidity, and treat with fungicidal sprays.",
                        severity: "moderate",
                        color: "#FF9800"
                    }
                ]
            }
        };

        this.loadingMessages = [
            "🔍 Analyzing leaf patterns...",
            "🤖 Loading AI disease detection model...",
            "🌿 Processing plant characteristics...",
            "📊 Calculating confidence scores...",
            "🎯 Identifying potential diseases..."
        ];

        this.supportedFormats = ["jpg", "jpeg", "png", "webp"];
        this.confidenceRange = { min: 85, max: 98 };
        this.currentFile = null;

        this.initializeElements();
        this.attachEventListeners();
    }

    initializeElements() {
        // Get DOM elements
        this.uploadArea = document.getElementById('uploadArea');
        this.fileInput = document.getElementById('fileInput');
        this.imagePreview = document.getElementById('imagePreview');
        this.previewImg = document.getElementById('previewImg');
        this.removeImage = document.getElementById('removeImage');
        this.analyzeBtn = document.getElementById('analyzeBtn');
        this.loadingState = document.getElementById('loadingState');
        this.loadingMessage = document.getElementById('loadingMessage');
        this.resultsSection = document.getElementById('resultsSection');
        this.analyzeAnother = document.getElementById('analyzeAnother');

        // Result elements
        this.confidenceScore = document.getElementById('confidenceScore');
        this.plantType = document.getElementById('plantType');
        this.healthStatus = document.getElementById('healthStatus');
        this.diseaseName = document.getElementById('diseaseName');
        this.diseaseDescription = document.getElementById('diseaseDescription');
        this.treatmentRecommendation = document.getElementById('treatmentRecommendation');
    }

    attachEventListeners() {
        // File input events
        this.fileInput.addEventListener('change', (e) => this.handleFileSelect(e));
        
        // Drag and drop events
        this.uploadArea.addEventListener('click', (e) => {
            e.preventDefault();
            this.fileInput.click();
        });
        this.uploadArea.addEventListener('dragover', (e) => this.handleDragOver(e));
        this.uploadArea.addEventListener('dragleave', (e) => this.handleDragLeave(e));
        this.uploadArea.addEventListener('drop', (e) => this.handleDrop(e));

        // Button events
        this.removeImage.addEventListener('click', (e) => {
            e.preventDefault();
            this.resetUpload();
        });
        this.analyzeBtn.addEventListener('click', (e) => {
            e.preventDefault();
            this.analyzeImage();
        });
        this.analyzeAnother.addEventListener('click', (e) => {
            e.preventDefault();
            this.resetApp();
        });
    }

    handleDragOver(e) {
        e.preventDefault();
        e.stopPropagation();
        this.uploadArea.classList.add('dragover');
    }

    handleDragLeave(e) {
        e.preventDefault();
        e.stopPropagation();
        this.uploadArea.classList.remove('dragover');
    }

    handleDrop(e) {
        e.preventDefault();
        e.stopPropagation();
        this.uploadArea.classList.remove('dragover');
        
        const files = e.dataTransfer.files;
        if (files.length > 0) {
            this.processFile(files[0]);
        }
    }

    handleFileSelect(e) {
        const file = e.target.files[0];
        if (file) {
            this.processFile(file);
        }
    }

    processFile(file) {
        // Validate file type
        const fileExtension = file.name.split('.').pop().toLowerCase();
        if (!this.supportedFormats.includes(fileExtension)) {
            alert(`Unsupported file format. Please upload: ${this.supportedFormats.join(', ').toUpperCase()}`);
            return;
        }

        // Validate file size (limit to 10MB)
        if (file.size > 10 * 1024 * 1024) {
            alert('File size too large. Please upload an image smaller than 10MB.');
            return;
        }

        // Store the current file
        this.currentFile = file;

        // Read and display the file
        const reader = new FileReader();
        reader.onload = (e) => {
            this.previewImg.src = e.target.result;
            this.showImagePreview();
        };
        
        reader.onerror = () => {
            alert('Error reading file. Please try again.');
        };
        
        reader.readAsDataURL(file);
    }

    showImagePreview() {
        this.uploadArea.style.display = 'none';
        this.imagePreview.classList.remove('hidden');
        this.analyzeBtn.disabled = false;
        this.hideResults();
    }

    resetUpload() {
        this.uploadArea.style.display = 'block';
        this.imagePreview.classList.add('hidden');
        this.analyzeBtn.disabled = true;
        this.fileInput.value = '';
        this.currentFile = null;
        this.hideResults();
    }

    hideResults() {
        this.resultsSection.classList.add('hidden');
        this.loadingState.classList.add('hidden');
    }

    async analyzeImage() {
        // Validate that we have a file
        if (!this.currentFile) {
            alert('Please upload an image first.');
            return;
        }

        // Hide results and show loading
        this.hideResults();
        this.loadingState.classList.remove('hidden');
        this.analyzeBtn.disabled = true;

        try {
            // Simulate loading with different messages
            await this.simulateLoading();

            // Generate random results
            const result = this.generateRandomResult();
            
            // Display results
            this.displayResults(result);
            
            // Hide loading and show results
            this.loadingState.classList.add('hidden');
            this.resultsSection.classList.remove('hidden');
        } catch (error) {
            console.error('Analysis error:', error);
            alert('An error occurred during analysis. Please try again.');
            this.loadingState.classList.add('hidden');
        } finally {
            this.analyzeBtn.disabled = false;
        }
    }

    async simulateLoading() {
        for (let i = 0; i < this.loadingMessages.length; i++) {
            this.loadingMessage.textContent = this.loadingMessages[i];
            await this.delay(600 + Math.random() * 400); // Random delay between 600-1000ms
        }
    }

    delay(ms) {
        return new Promise(resolve => setTimeout(resolve, ms));
    }

    generateRandomResult() {
        // Randomly select a plant type
        const plantTypes = Object.keys(this.plantsData);
        const randomPlant = plantTypes[Math.floor(Math.random() * plantTypes.length)];
        
        // Randomly select a disease for that plant
        const diseases = this.plantsData[randomPlant].diseases;
        const randomDisease = diseases[Math.floor(Math.random() * diseases.length)];
        
        // Generate confidence score
        const confidence = Math.floor(
            Math.random() * (this.confidenceRange.max - this.confidenceRange.min + 1) + 
            this.confidenceRange.min
        );

        return {
            plantType: randomPlant,
            disease: randomDisease,
            confidence: confidence
        };
    }

    displayResults(result) {
        // Update confidence score
        this.confidenceScore.textContent = `${result.confidence}%`;
        
        // Update plant type
        this.plantType.textContent = result.plantType;
        
        // Update health status
        const isHealthy = result.disease.name === 'Healthy';
        this.healthStatus.textContent = isHealthy ? 'Healthy' : 'Disease Detected';
        this.healthStatus.className = `status ${isHealthy ? 'healthy' : this.getSeverityClass(result.disease.severity)}`;
        
        // Update disease name
        this.diseaseName.textContent = result.disease.name;
        
        // Update description
        this.diseaseDescription.textContent = result.disease.description;
        
        // Update treatment
        this.treatmentRecommendation.textContent = result.disease.treatment;

        // Update disease info visibility
        const diseaseInfo = document.getElementById('diseaseInfo');
        if (diseaseInfo) {
            if (isHealthy) {
                diseaseInfo.style.display = 'none';
            } else {
                diseaseInfo.style.display = 'block';
            }
        }
    }

    getSeverityClass(severity) {
        switch (severity) {
            case 'severe':
                return 'severe';
            case 'moderate':
                return 'diseased';
            default:
                return 'healthy';
        }
    }

    resetApp() {
        this.resetUpload();
        this.hideResults();
    }
}

// Initialize the app when the DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
    new PlantDiseaseDetector();
});

// Add some additional interactive features
document.addEventListener('DOMContentLoaded', () => {
    // Add smooth scrolling for any anchor links
    document.querySelectorAll('a[href^="#"]').forEach(anchor => {
        anchor.addEventListener('click', function (e) {
            e.preventDefault();
            const target = document.querySelector(this.getAttribute('href'));
            if (target) {
                target.scrollIntoView({
                    behavior: 'smooth',
                    block: 'start'
                });
            }
        });
    });

    // Add hover effects to sample images
    document.querySelectorAll('.sample-image img').forEach(img => {
        img.addEventListener('click', (e) => {
            // Create a modal-like effect to show larger image
            e.preventDefault();
            window.open(img.src, '_blank');
        });
    });

    // Add keyboard navigation support
    document.addEventListener('keydown', (e) => {
        // Press 'u' to trigger file upload
        if (e.key === 'u' || e.key === 'U') {
            const fileInput = document.getElementById('fileInput');
            if (fileInput && !fileInput.disabled) {
                fileInput.click();
            }
        }
        
        // Press 'a' to analyze (if button is enabled)
        if (e.key === 'a' || e.key === 'A') {
            const analyzeBtn = document.getElementById('analyzeBtn');
            if (analyzeBtn && !analyzeBtn.disabled) {
                analyzeBtn.click();
            }
        }
        
        // Press 'r' to reset
        if (e.key === 'r' || e.key === 'R') {
            const analyzeAnother = document.getElementById('analyzeAnother');
            const resultsSection = document.getElementById('resultsSection');
            if (analyzeAnother && resultsSection && !resultsSection.classList.contains('hidden')) {
                analyzeAnother.click();
            }
        }
    });

    // Add some visual feedback for accessibility
    const interactiveElements = document.querySelectorAll('button, .upload-area, input[type="file"]');
    interactiveElements.forEach(element => {
        element.addEventListener('focus', () => {
            element.style.outline = '2px solid #4CAF50';
            element.style.outlineOffset = '2px';
        });
        
        element.addEventListener('blur', () => {
            element.style.outline = '';
            element.style.outlineOffset = '';
        });
    });

    // Add loading animation enhancement
    const observeLoadingState = () => {
        const loadingState = document.getElementById('loadingState');
        if (!loadingState) return;
        
        const observer = new MutationObserver((mutations) => {
            mutations.forEach((mutation) => {
                if (mutation.type === 'attributes' && mutation.attributeName === 'class') {
                    if (!loadingState.classList.contains('hidden')) {
                        // Add some visual enhancement when loading starts
                        document.body.style.cursor = 'wait';
                    } else {
                        document.body.style.cursor = 'default';
                    }
                }
            });
        });
        
        observer.observe(loadingState, { attributes: true });
    };
    
    observeLoadingState();
});