const temas = {
  bipolaridad: {
    gif: "../archivos/gif/bipolaridad.gif",
    titulo: "Bipolaridad",
    texto:
      "La bipolaridad es un trastorno del estado de ánimo que provoca cambios extremos en los niveles de energía, comportamiento y emociones. Las personas pueden experimentar periodos de euforia (manía) y depresión, afectando su vida diaria y sus relaciones."
  },
  depresion: {
    gif: "../archivos/gif/depresion.gif",
    titulo: "Depresión",
    texto:
      "La depresión es un trastorno mental caracterizado por una tristeza persistente, pérdida de interés o placer en actividades y dificultad para realizar las tareas cotidianas. Puede afectar la manera en que piensas, sientes y actúas."
  },
  esquizofrenia: {
    gif: "../archivos/gif/esquizofrenia.gif",
    titulo: "Esquizofrenia",
    texto:
      "La esquizofrenia es un trastorno mental grave que afecta la capacidad de una persona para pensar, sentir y comportarse con claridad. Las personas pueden experimentar alucinaciones, delirios o pensamientos desorganizados."
  },
  estres: {
    gif: "../archivos/gif/estres.gif",
    titulo: "Estrés",
    texto:
      "El estrés es una respuesta natural del cuerpo ante situaciones que percibe como desafiantes o amenazantes. En niveles altos o prolongados puede afectar negativamente la salud física y mental."
  }
};

const botones = document.querySelectorAll(".tema-btn");
const contenedor = document.getElementById("tema-contenido");

botones.forEach(btn => {
  btn.addEventListener("click", () => {
    botones.forEach(b => b.classList.remove("active"));
    btn.classList.add("active");

    const temaSeleccionado = temas[btn.dataset.tema];

    // Animación al cambiar
    contenedor.innerHTML = `
      <img src="${temaSeleccionado.gif}" alt="${temaSeleccionado.titulo}" class="tema-gif fade-in">
      <div class="tema-texto fade-in">
        <h2>${temaSeleccionado.titulo}</h2>
        <p>${temaSeleccionado.texto}</p>
      </div>
    `;
  });
});
