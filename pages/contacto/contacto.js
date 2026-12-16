/**
 * BellaSkin — Lógica de la página Contacto
 */

document.addEventListener('DOMContentLoaded', () => {
  document.getElementById('contactForm')?.addEventListener('submit', (event) => {
    event.preventDefault();
    const form = event.currentTarget;
    const alertBox = document.getElementById('contactSuccessAlert');

    if (!form.checkValidity()) {
      form.classList.add('was-validated');
      showToast('Por favor completa nombre, correo y mensaje.');
      return;
    }

    form.classList.remove('was-validated');
    form.reset();
    if (alertBox) {
      alertBox.classList.remove('d-none');
      setTimeout(() => alertBox.classList.add('d-none'), 6500);
    }
    showToast('Mensaje enviado con éxito.');
  });
});
