// Mobile Navigation Toggle
const hamburger = document.querySelector('.hamburger');
const navMenu = document.querySelector('.nav-menu');
const navLinks = document.querySelectorAll('.nav-link');
const heroButtonToggle = document.getElementById('heroButton');
const experiencePanel = document.getElementById('experiencePanel');
const experienceClose = document.getElementById('experienceClose');

hamburger.addEventListener('click', () => {
    hamburger.classList.toggle('active');
    navMenu.classList.toggle('active');
});

// Close mobile menu when clicking on a link
navLinks.forEach(link => {
    link.addEventListener('click', () => {
        hamburger.classList.remove('active');
        navMenu.classList.remove('active');
    });
});

// Smooth scroll for navigation links
navLinks.forEach(link => {
    link.addEventListener('click', (e) => {
        e.preventDefault();
        const targetId = link.getAttribute('href');
        const targetSection = document.querySelector(targetId);
        
        if (targetSection) {
            const navHeight = document.querySelector('.navbar').offsetHeight;
            const targetPosition = targetSection.offsetTop - navHeight;
            
            window.scrollTo({
                top: targetPosition,
                behavior: 'smooth'
            });
        }
    });
});

// Navbar background on scroll
const navbar = document.querySelector('.navbar');

window.addEventListener('scroll', () => {
    const currentScroll = window.pageYOffset;
    
    if (currentScroll > 50) {
        navbar.style.boxShadow = '0 4px 6px -1px rgba(0, 0, 0, 0.1), 0 2px 4px -1px rgba(0, 0, 0, 0.06)';
        navbar.style.backgroundColor = 'rgba(255, 244, 230, 0.95)';
    } else {
        navbar.style.boxShadow = '0 1px 2px 0 rgba(0, 0, 0, 0.05)';
        navbar.style.backgroundColor = 'rgba(255, 244, 230, 0.9)';
    }
});

// Active navigation link highlighting
const sections = document.querySelectorAll('section[id]');

function highlightActiveSection() {
    const scrollY = window.pageYOffset;
    const navHeight = navbar.offsetHeight;

    sections.forEach(section => {
        const sectionHeight = section.offsetHeight;
        const sectionTop = section.offsetTop - navHeight - 50;
        const sectionId = section.getAttribute('id');

        if (scrollY > sectionTop && scrollY <= sectionTop + sectionHeight) {
            navLinks.forEach(link => {
                link.classList.remove('active');
                if (link.getAttribute('href') === `#${sectionId}`) {
                    link.classList.add('active');
                }
            });
        }
    });
}

window.addEventListener('scroll', highlightActiveSection);

// Experience panel toggle
function toggleExperiencePanel(forceOpen) {
    if (!experiencePanel || !heroButtonToggle) return;
    const isOpen = experiencePanel.classList.contains('open');
    const nextState = typeof forceOpen === 'boolean' ? forceOpen : !isOpen;
    experiencePanel.classList.toggle('open', nextState);
    heroButtonToggle.setAttribute('aria-expanded', nextState);
}

function initializeExperiencePanel() {
    if (heroButtonToggle) {
        heroButtonToggle.setAttribute('aria-expanded', 'false');
        heroButtonToggle.addEventListener('click', () => toggleExperiencePanel());
    }

    if (experienceClose) {
        experienceClose.addEventListener('click', () => toggleExperiencePanel(false));
    }

    document.addEventListener('keydown', (event) => {
        if (event.key === 'Escape' && experiencePanel?.classList.contains('open')) {
            toggleExperiencePanel(false);
        }
    });
}

// EmailJS 설정 (선택사항)
// EmailJS를 사용하려면: https://www.emailjs.com/ 에서 무료 계정 생성 후 아래 값들을 설정하세요
const EMAILJS_CONFIG = {
    enabled: false, // EmailJS를 사용하려면 true로 변경
    publicKey: 'YOUR_PUBLIC_KEY',
    serviceID: 'YOUR_SERVICE_ID',
    templateID: 'YOUR_TEMPLATE_ID'
};

// EmailJS 초기화 (설정된 경우에만)
if (EMAILJS_CONFIG.enabled && typeof emailjs !== 'undefined') {
    emailjs.init(EMAILJS_CONFIG.publicKey);
}

// Contact Form Handling
const contactForm = document.getElementById('contactForm');

contactForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    
    // Get form values
    const name = document.getElementById('name').value.trim();
    const email = document.getElementById('email').value.trim();
    const message = document.getElementById('message').value.trim();
    
    // Simple validation
    if (!name || !email || !message) {
        showMessage('모든 필드를 입력해주세요.', 'error');
        return;
    }
    
    // Email validation
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
        showMessage('올바른 이메일 주소를 입력해주세요.', 'error');
        return;
    }
    
    // EmailJS가 설정되어 있으면 EmailJS 사용, 아니면 mailto: 사용
    if (EMAILJS_CONFIG.enabled && typeof emailjs !== 'undefined') {
        // Show loading state
        const submitButton = contactForm.querySelector('button[type="submit"]');
        const btnText = submitButton.querySelector('.btn-text');
        const btnLoader = submitButton.querySelector('.btn-loader');
        
        btnText.style.display = 'none';
        btnLoader.style.display = 'inline';
        submitButton.disabled = true;
        
        try {
            const templateParams = {
                from_name: name,
                from_email: email,
                message: message,
                to_email: 'dnqls0104@gmail.com'
            };
            
            await emailjs.send(
                EMAILJS_CONFIG.serviceID,
                EMAILJS_CONFIG.templateID,
                templateParams
            );
            
            showMessage('메시지가 성공적으로 전송되었습니다!', 'success');
            contactForm.reset();
        } catch (error) {
            console.error('이메일 전송 실패:', error);
            showMessage('메시지 전송에 실패했습니다. 이메일 클라이언트로 전송을 시도합니다.', 'warning');
            // Fallback to mailto
            sendViaMailto(name, email, message);
        } finally {
            btnText.style.display = 'inline';
            btnLoader.style.display = 'none';
            submitButton.disabled = false;
        }
    } else {
        // mailto: 방식 사용 (EmailJS 설정이 안 된 경우)
        sendViaMailto(name, email, message);
    }
});

// Show message function
function showMessage(message, type = 'info') {
    // Remove existing message if any
    const existingMessage = document.querySelector('.form-message');
    if (existingMessage) {
        existingMessage.remove();
    }
    
    // Create message element
    const messageEl = document.createElement('div');
    messageEl.className = `form-message form-message-${type}`;
    messageEl.textContent = message;
    
    // Insert before submit button
    const submitButton = contactForm.querySelector('button[type="submit"]');
    contactForm.insertBefore(messageEl, submitButton);
    
    // Auto remove after 5 seconds
    setTimeout(() => {
        messageEl.style.opacity = '0';
        messageEl.style.transform = 'translateY(-10px)';
        setTimeout(() => messageEl.remove(), 300);
    }, 5000);
}

// mailto: 방식으로 이메일 전송
function sendViaMailto(name, email, message) {
    const subject = encodeURIComponent(`포트폴리오 문의: ${name}`);
    const body = encodeURIComponent(`이름: ${name}\n이메일: ${email}\n\n메시지:\n${message}`);
    const mailtoLink = `mailto:dnqls0104@gmail.com?subject=${subject}&body=${body}`;
    
    window.location.href = mailtoLink;
    
    // 사용자에게 안내
    setTimeout(() => {
        showMessage('이메일 클라이언트가 열렸습니다. 전송 버튼을 눌러주세요.', 'info');
    }, 500);
}

// Load data from JSON and render content
async function loadData() {
    try {
        const response = await fetch('data.json');
        const data = await response.json();
        
        // Render Hero Section
        renderHero(data.hero);
        
        // Render Projects
        renderProjects(data.projects);
        
        // Render Contact
        renderContact(data.contact);
        
        // Render Footer
        renderFooter(data.footer);
        
        // Initialize animations after content is loaded
        initializeAnimations();
    } catch (error) {
        console.error('데이터를 불러오는 중 오류가 발생했습니다:', error);
    }
}

// Render Hero Section
function renderHero(hero) {
    const heroTitle = document.getElementById('heroTitle');
    const heroSubtitle = document.getElementById('heroSubtitle');
    const heroButton = document.getElementById('heroButton');
    
    if (heroTitle) {
        heroTitle.innerHTML = hero.title.replace(/\n/g, '<br>');
    }
    if (heroSubtitle) {
        heroSubtitle.textContent = hero.subtitle;
    }
    if (heroButton) {
        heroButton.textContent = hero.buttonText;
        heroButton.setAttribute('aria-label', `${hero.buttonText} 카드 열기`);
    }
}

// Render Projects
function renderProjects(projects) {
    const projectsTitle = document.getElementById('projectsTitle');
    const projectsGrid = document.getElementById('projectsGrid');
    
    if (projectsTitle && projects.title) {
        projectsTitle.textContent = projects.title;
    }
    
    if (!projectsGrid) return;
    
    projectsGrid.innerHTML = '';
    
    projects.items.forEach(project => {
        const projectCard = document.createElement('div');
        projectCard.className = 'project-card';
        
        const tagsHTML = project.tags.map(tag => 
            `<span class="tag">${tag}</span>`
        ).join('');
        
        const imageHTML = project.image 
            ? `<img src="${project.image}" alt="${project.title}" class="project-img">`
            : `<div class="project-placeholder"><span>프로젝트 이미지</span></div>`;
        
        projectCard.innerHTML = `
            <div class="project-image">
                ${imageHTML}
            </div>
            <div class="project-content">
                <h3 class="project-title">${project.title}</h3>
                <p class="project-description">${project.description}</p>
                <div class="project-tags">${tagsHTML}</div>
                <div class="project-links">
                    ${project.links.demo !== '#' ? `<a href="${project.links.demo}" class="project-link" target="_blank" rel="noopener noreferrer">${project.links.demo}</a>` : ''}
                    ${project.links.github !== '#' ? `<a href="${project.links.github}" class="project-link" target="_blank" rel="noopener noreferrer">${project.links.github}</a>` : ''}
                </div>
            </div>
        `;
        
        projectsGrid.appendChild(projectCard);
    });
}

// Render Contact Section
function renderContact(contact) {
    const contactTitle = document.getElementById('contactTitle');
    const contactDescription = document.getElementById('contactDescription');
    const contactEmail = document.getElementById('contactEmail');
    const contactPhone = document.getElementById('contactPhone');
    
    if (contactTitle) {
        contactTitle.textContent = contact.title;
    }
    if (contactDescription) {
        contactDescription.textContent = contact.description;
    }
    if (contactEmail) {
        contactEmail.textContent = contact.email;
    }
    if (contactPhone) {
        contactPhone.textContent = contact.phone;
    }
}

// Render Footer
function renderFooter(footer) {
    const footerText = document.getElementById('footerText');
    if (footerText) {
        footerText.textContent = footer.text;
    }
}

// Add animation on scroll
const observerOptions = {
    threshold: 0.1,
    rootMargin: '0px 0px -50px 0px'
};

const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
        if (entry.isIntersecting) {
            entry.target.style.opacity = '1';
            entry.target.style.transform = 'translateY(0)';
        }
    });
}, observerOptions);

// Initialize animations
function initializeAnimations() {
    const projectCards = document.querySelectorAll('.project-card');
    projectCards.forEach(card => {
        card.style.opacity = '0';
        card.style.transform = 'translateY(30px)';
        card.style.transition = 'opacity 0.6s ease, transform 0.6s ease';
        observer.observe(card);
    });
}

// Load data when DOM is ready
document.addEventListener('DOMContentLoaded', loadData);
initializeExperiencePanel();

