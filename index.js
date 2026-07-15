document.addEventListener('DOMContentLoaded', () => {

  /* ==========================================================================
     ACTIVE PAGE MENU NAVIGATION
     ========================================================================== */
  const path = window.location.pathname;
  const pageName = path.substring(path.lastIndexOf('/') + 1);
  const navLinks = document.querySelectorAll('.nav-link');

  navLinks.forEach(link => {
    const href = link.getAttribute('href');
    link.classList.remove('active');
    
    if (pageName === '' || pageName === 'index.html') {
      if (href === 'index.html') link.classList.add('active');
    } else if (href === pageName) {
      link.classList.add('active');
    }
  });

  /* ==========================================================================
     CUSTOM CURSOR SYSTEM
     ========================================================================== */
  const cursorDot = document.getElementById('customCursor');
  const cursorGlow = document.getElementById('customCursorGlow');

  let mouseX = 0;
  let mouseY = 0;
  let currentDotX = 0;
  let currentDotY = 0;
  let currentGlowX = 0;
  let currentGlowY = 0;

  window.addEventListener('mousemove', (e) => {
    mouseX = e.clientX;
    mouseY = e.clientY;
  });

  function updateCursor() {
    currentDotX += (mouseX - currentDotX) * 0.25;
    currentDotY += (mouseY - currentDotY) * 0.25;
    cursorDot.style.left = `${currentDotX}px`;
    cursorDot.style.top = `${currentDotY}px`;

    currentGlowX += (mouseX - currentGlowX) * 0.12;
    currentGlowY += (mouseY - currentGlowY) * 0.12;
    cursorGlow.style.left = `${currentGlowX}px`;
    cursorGlow.style.top = `${currentGlowY}px`;

    requestAnimationFrame(updateCursor);
  }
  updateCursor();

  // Hover states
  const addCursorHovers = () => {
    const interactiveElements = document.querySelectorAll('a, button, .service-card, .logo-area, select, input, textarea');
    interactiveElements.forEach((el) => {
      // Avoid duplicate binding
      if (!el.dataset.cursorBound) {
        el.dataset.cursorBound = 'true';
        el.addEventListener('mouseenter', () => document.body.classList.add('cursor-hover'));
        el.addEventListener('mouseleave', () => document.body.classList.remove('cursor-hover'));
      }
    });
  };
  addCursorHovers();

  /* ==========================================================================
     THREE.JS 3D INTERACTIVE HUMAN SPINE WIREFRAME (HERO SECTION)
     ========================================================================== */
  const canvas = document.getElementById('canvas3d');
  
  if (canvas && typeof THREE !== 'undefined') {
    let scene, camera, renderer, spineGroup;
    const clock = new THREE.Clock();
    
    let normMouseX = 0;
    let normMouseY = 0;

    window.addEventListener('mousemove', (e) => {
      normMouseX = (e.clientX / window.innerWidth) * 2 - 1;
      normMouseY = -(e.clientY / window.innerHeight) * 2 + 1;
    });

    function initThree() {
      // Scene
      scene = new THREE.Scene();
      
      // Camera
      camera = new THREE.PerspectiveCamera(50, canvas.clientWidth / canvas.clientHeight, 0.1, 1000);
      camera.position.set(0, 0, 22);

      // Renderer
      renderer = new THREE.WebGLRenderer({
        canvas: canvas,
        alpha: true,
        antialias: true
      });
      renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
      renderer.setSize(canvas.clientWidth, canvas.clientHeight);

      // 3D Human Spine Group Setup
      spineGroup = new THREE.Group();
      
      const vertebraeCount = 25;
      const spacing = 0.8;
      const vertebraeNodes = [];
      const linePairs = [];

      // Materials
      const centerMat = new THREE.MeshPhongMaterial({ 
        color: 0x1e40af, // Royal Blue
        emissive: 0x1e40af,
        emissiveIntensity: 0.3,
        shininess: 80
      });
      
      const sideMat = new THREE.MeshPhongMaterial({ 
        color: 0x06b6d4, // Cyan
        emissive: 0x06b6d4,
        emissiveIntensity: 0.4,
        shininess: 80
      });

      const ribMat = new THREE.MeshPhongMaterial({ 
        color: 0xea580c, // Orange highlights for thoracic rib cage representation
        emissive: 0xea580c,
        emissiveIntensity: 0.2,
        shininess: 60
      });

      // Construct mathematical anatomical spine curve (double curvature)
      for (let i = 0; i < vertebraeCount; i++) {
        const t = i / (vertebraeCount - 1);
        const y = (t - 0.5) * vertebraeCount * spacing; // Centered vertically
        
        // Mathematical S-curve representing cervical, thoracic, and lumbar curves
        const x = Math.sin(t * Math.PI * 2.2) * 0.9;
        const z = Math.cos(t * Math.PI * 1.8) * 0.45;
        
        const centerNode = new THREE.Vector3(x, y, z);
        vertebraeNodes.push(centerNode);

        // Center Vertebra Body (Nucleus)
        const centerGeo = new THREE.SphereGeometry(0.32, 16, 16);
        const centerMesh = new THREE.Mesh(centerGeo, centerMat);
        centerMesh.position.copy(centerNode);
        spineGroup.add(centerMesh);

        // Transverse processes (Lateral extensions left and right)
        // Length varies to simulate cervical (small), thoracic (wide/ribs), lumbar (thick)
        let processLength = 1.0;
        let activeMaterial = sideMat;
        
        // Thoracic region gets wider processes representing ribs
        if (i >= 7 && i <= 18) {
          processLength = 1.6 - Math.sin((i - 7) / 11 * Math.PI) * 0.4;
          activeMaterial = ribMat; // Highlight rib cages in orange
        } else if (i > 18) {
          processLength = 1.1; // Lumbar vertebrae are thicker but shorter lateral extensions
        } else {
          processLength = 0.7; // Cervical vertebrae are narrow
        }

        const leftExt = new THREE.Vector3(x - processLength, y - 0.05, z - 0.1);
        const rightExt = new THREE.Vector3(x + processLength, y - 0.05, z - 0.1);

        const processGeo = new THREE.SphereGeometry(0.16, 12, 12);
        
        const leftMesh = new THREE.Mesh(processGeo, activeMaterial);
        leftMesh.position.copy(leftExt);
        spineGroup.add(leftMesh);

        const rightMesh = new THREE.Mesh(processGeo, activeMaterial);
        rightMesh.position.copy(rightExt);
        spineGroup.add(rightMesh);

        // Map line connections
        linePairs.push(centerNode, leftExt);
        linePairs.push(centerNode, rightExt);
        
        // Spinous process (posterior process jutting outwards)
        const spinousExt = new THREE.Vector3(x, y - 0.1, z + 0.7);
        const spinousGeo = new THREE.SphereGeometry(0.14, 8, 8);
        const spinousMesh = new THREE.Mesh(spinousGeo, sideMat);
        spinousMesh.position.copy(spinousExt);
        spineGroup.add(spinousMesh);
        linePairs.push(centerNode, spinousExt);

        if (i > 0) {
          // Connect vertebrae bodies vertically
          linePairs.push(vertebraeNodes[i - 1], centerNode);
        }
      }

      // Draw wireframe connecting bones
      const lineGeo = new THREE.BufferGeometry().setFromPoints(linePairs);
      const lineMat = new THREE.LineBasicMaterial({ 
        color: 0x475569, 
        transparent: true, 
        opacity: 0.4, 
        linewidth: 1 
      });
      const lineSystem = new THREE.LineSegments(lineGeo, lineMat);
      spineGroup.add(lineSystem);

      // Add spine to scene
      scene.add(spineGroup);

      // Lights
      const ambientLight = new THREE.AmbientLight(0xffffff, 0.6);
      scene.add(ambientLight);

      const pointLight1 = new THREE.PointLight(0x00f2fe, 1, 100);
      pointLight1.position.set(10, 10, 10);
      scene.add(pointLight1);

      const pointLight2 = new THREE.PointLight(0xc026d3, 1, 100);
      pointLight2.position.set(-10, -10, 10);
      scene.add(pointLight2);

      animate();
    }

    function animate() {
      requestAnimationFrame(animate);

      const time = clock.getElapsedTime() * 0.4;

      // Animate spine rotation and swaying
      spineGroup.rotation.y = time * 0.12;
      
      // Swaying representing body movement flexibility
      spineGroup.position.x = Math.sin(time * 0.45) * 0.25;
      
      // Interpolate rotation based on normalized mouse coords
      const targetRotY = normMouseX * 0.6;
      const targetRotX = -normMouseY * 0.3;
      spineGroup.rotation.y += (targetRotY - spineGroup.rotation.y) * 0.05;
      spineGroup.rotation.x += (targetRotX - spineGroup.rotation.x) * 0.05;

      renderer.render(scene, camera);
    }

    window.addEventListener('resize', () => {
      const width = canvas.clientWidth;
      const height = canvas.clientHeight;
      camera.aspect = width / height;
      camera.updateProjectionMatrix();
      renderer.setSize(width, height);
      renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    });

    initThree();
  }

  /* ==========================================================================
     3D CARD PARALLAX TILT EFFECT
     ========================================================================== */
  const cards = document.querySelectorAll('.service-card');
  
  cards.forEach(card => {
    const glow = card.querySelector('.card-glow');
    
    card.addEventListener('mousemove', (e) => {
      const rect = card.getBoundingClientRect();
      const x = e.clientX - rect.left;
      const y = e.clientY - rect.top;
      
      const width = rect.width;
      const height = rect.height;
      
      const tiltX = -((y - height / 2) / (height / 2)) * 14;
      const tiltY = ((x - width / 2) / (width / 2)) * 14;
      
      card.style.transform = `rotateX(${tiltX}deg) rotateY(${tiltY}deg) scale3d(1.03, 1.03, 1.03)`;
      
      if (glow) {
        glow.style.background = `radial-gradient(circle at ${x}px ${y}px, rgba(30, 64, 175, 0.06) 0%, transparent 65%)`;
      }
    });

    card.addEventListener('mouseleave', () => {
      card.style.transform = 'rotateX(0deg) rotateY(0deg) scale3d(1, 1, 1)';
      if (glow) {
        glow.style.background = `radial-gradient(circle at 50% 50%, rgba(30, 64, 175, 0.04) 0%, transparent 70%)`;
      }
    });
  });

  /* ==========================================================================
     SCROLL REVEAL TIMELINES FALLBACK (INTERSECTION OBSERVER)
     ========================================================================== */
  const supportsScrollTimelines = CSS.supports('animation-timeline', 'view()');

  if (!supportsScrollTimelines) {
    const revealElements = document.querySelectorAll('.reveal-text');
    
    const observerOptions = {
      root: null,
      rootMargin: '0px 0px -10% 0px',
      threshold: 0.1
    };

    const revealObserver = new IntersectionObserver((entries, observer) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add('reveal-active');
          observer.unobserve(entry.target);
        }
      });
    }, observerOptions);

    revealElements.forEach(el => {
      revealObserver.observe(el);
    });
  }

  /* ==========================================================================
     STICKY HEADER EFFECT
     ========================================================================== */
  const header = document.querySelector('.header');

  if (header) {
    window.addEventListener('scroll', () => {
      if (window.scrollY > 40) {
        header.classList.add('shrunk');
      } else {
        header.classList.remove('shrunk');
      }
    });
  }

  /* ==========================================================================
     MOBILE HAMBURGER MENU SYSTEM
     ========================================================================== */
  const hamburgerBtn = document.getElementById('hamburgerBtn');
  const navMenu = document.getElementById('navMenu');

  if (hamburgerBtn && navMenu) {
    hamburgerBtn.addEventListener('click', () => {
      hamburgerBtn.classList.toggle('active');
      navMenu.classList.toggle('active');
    });

    const mobileLinks = navMenu.querySelectorAll('.nav-link, .btn');
    mobileLinks.forEach(link => {
      link.addEventListener('click', () => {
        hamburgerBtn.classList.remove('active');
        navMenu.classList.remove('active');
      });
    });
  }

  /* ==========================================================================
     FORM HANDLERS
     ========================================================================== */
  const handleFormSubmit = (formElement, feedbackElement, successMessage) => {
    formElement.addEventListener('submit', (e) => {
      e.preventDefault();
      
      feedbackElement.textContent = 'Processing request...';
      feedbackElement.className = 'form-feedback';
      
      setTimeout(() => {
        feedbackElement.textContent = successMessage;
        feedbackElement.className = 'form-feedback success';
        formElement.reset();
        
        setTimeout(() => {
          feedbackElement.textContent = '';
          feedbackElement.className = 'form-feedback';
        }, 5000);
      }, 1500);
    });
  };

  const contactForm = document.getElementById('contactForm');
  const contactFeedback = document.getElementById('formFeedback');

  if (contactForm && contactFeedback) {
    handleFormSubmit(
      contactForm, 
      contactFeedback, 
      'Message sent successfully! Our clinical staff will contact you shortly.'
    );
  }

  const bookingForm = document.getElementById('bookingForm');
  const bookingFeedback = document.getElementById('bookingFeedback');

  if (bookingForm && bookingFeedback) {
    handleFormSubmit(
      bookingForm, 
      bookingFeedback, 
      'Appointment request submitted! We will call you within 2 hours to confirm your slot.'
    );
  }

  // Handle WhatsApp button click with dynamic pre-filled form values
  const whatsappFormBtn = document.getElementById('whatsappFormBtn');
  if (whatsappFormBtn) {
    whatsappFormBtn.addEventListener('click', () => {
      const name = document.getElementById('bookName').value;
      const phone = document.getElementById('bookPhone').value;
      const email = document.getElementById('bookEmail').value;
      const date = document.getElementById('bookDate').value;
      const timeSelect = document.getElementById('bookTime');
      const time = timeSelect.options[timeSelect.selectedIndex]?.text || '';
      const serviceSelect = document.getElementById('bookService');
      const service = serviceSelect.options[serviceSelect.selectedIndex]?.text || '';

      if (!name || !phone) {
        alert('Please fill out your Name and Phone Number first to send a WhatsApp request!');
        return;
      }

      let msg = `Hi First4Physio, I would like to book a physiotherapy appointment:\n\n`;
      msg += `• Name: ${name}\n`;
      msg += `• Phone: ${phone}\n`;
      if (email) msg += `• Email: ${email}\n`;
      if (date) msg += `• Date: ${date}\n`;
      if (time && time !== 'Select shift') msg += `• Shift: ${time}\n`;
      if (service && service !== 'Select a service') msg += `• Therapy: ${service}\n`;

      const encodedMsg = encodeURIComponent(msg);
      window.open(`https://wa.me/919900147506?text=${encodedMsg}`, '_blank');
    });
  }

  // Pre-set tomorrow's date as minimum on booking page
  const dateInput = document.getElementById('bookDate');
  if (dateInput) {
    const tomorrow = new Date();
    tomorrow.setDate(tomorrow.getDate() + 1);
    const yyyy = tomorrow.getFullYear();
    const mm = String(tomorrow.getMonth() + 1).padStart(2, '0');
    const dd = String(tomorrow.getDate()).padStart(2, '0');
    dateInput.min = `${yyyy}-${mm}-${dd}`;
  }
});
