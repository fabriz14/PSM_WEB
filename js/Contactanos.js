 const phoneIcon = document.getElementById('phone-icon');
    const phoneNumber = document.getElementById('phone-number');
    let phoneVisible = false;

    phoneIcon.addEventListener('click', () => {
      phoneIcon.style.transform = 'rotateY(360deg)';
      setTimeout(() => phoneIcon.style.transform = 'none', 600);
      phoneVisible = !phoneVisible;
      phoneNumber.style.display = phoneVisible ? 'block' : 'none';
    });

    function sendToWhatsApp() {
      const message = document.getElementById('whatsapp-message').value;
      if (message.trim() === '') return alert('Por favor, escribe un mensaje antes de enviar.');
      const url = `https://wa.me/?text=${encodeURIComponent(message)}`;
      window.open(url, '_blank');
    }