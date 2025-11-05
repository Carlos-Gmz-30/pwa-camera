const openCameraBtn = document.getElementById("openCamera");
const cameraContainer = document.getElementById("cameraContainer");
const video = document.getElementById("video");
const takePhotoBtn = document.getElementById("takePhoto");
const closeCameraBtn = document.getElementById("closeCameraBtn");
const canvas = document.getElementById("canvas");
const downloadLink = document.getElementById("downloadLink");
const ctx =
  canvas.getContext && canvas.getContext("2d") ? canvas.getContext("2d") : null;

let stream = null;

async function openCamera() {
  try {
    const constraints = {
      video: {
        facingMode: { ideal: "environment" },
        width: { ideal: 1280 },
        height: { ideal: 720 },
      },
      audio: false,
    };

    stream = await navigator.mediaDevices.getUserMedia(constraints);
    video.srcObject = stream;
    cameraContainer.style.display = "block";
    openCameraBtn.textContent = "Cámara abierta";
    openCameraBtn.disabled = true;

    video.addEventListener(
      "loadedmetadata",
      () => {
        const w = video.videoWidth || 640;
        const h = video.videoHeight || 480;
        canvas.width = w;
        canvas.height = h;
      },
      { once: true }
    );

    console.log("Cámara abierta");
  } catch (err) {
    console.error("Error al abrir la cámara:", err);
    alert("No fue posible acceder a la cámara. Revisa permisos o dispositivo.");
  }
}

function takePhoto() {
  if (!stream) {
    alert("Primero abre la cámara.");
    return;
  }
  if (!ctx) {
    alert("Canvas no soportado en este navegador.");
    return;
  }

  try {
    ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
  } catch (err) {
    console.error("Error al dibujar imagen:", err);
    alert("No se pudo capturar la imagen.");
    return;
  }

  const dataURL = canvas.toDataURL("image/png");
  downloadLink.href = dataURL;
  downloadLink.download = `foto-${Date.now()}.png`;
  downloadLink.style.display = "inline-block";
  downloadLink.textContent = "Descargar foto";

  canvas.style.display = "block";

  console.log("Foto tomada (dataURL length):", dataURL.length);
}

function closeCamera() {
  if (stream) {
    stream.getTracks().forEach((track) => track.stop());
    stream = null;
  }
  video.srcObject = null;
  cameraContainer.style.display = "none";
  canvas.style.display = "none";
  downloadLink.style.display = "none";
  openCameraBtn.disabled = false;
  openCameraBtn.textContent = "Abrir Cámara";
  console.log("Cámara cerrada");
}

openCameraBtn.addEventListener("click", openCamera);
takePhotoBtn.addEventListener("click", takePhoto);
closeCameraBtn.addEventListener("click", closeCamera);

window.addEventListener("beforeunload", () => {
  if (stream) closeCamera();
});

if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
  openCameraBtn.disabled = true;
  openCameraBtn.textContent = "Cámara no soportada";
}
