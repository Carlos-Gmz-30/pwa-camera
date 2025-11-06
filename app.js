const openCameraBtn = document.getElementById("openCamera");
const cameraContainer = document.getElementById("cameraContainer");
const video = document.getElementById("video");
const takePhotoBtn = document.getElementById("takePhoto");
const closeCameraBtn = document.getElementById("closeCameraBtn");
const canvas = document.getElementById("canvas");
const downloadLink = document.getElementById("downloadLink");
const switchCameraBtn = document.getElementById("switchCameraBtn");
const gallery = document.getElementById("gallery");
const ctx =
  canvas.getContext && canvas.getContext("2d") ? canvas.getContext("2d") : null;

let stream = null;
let currentFacing = "environment";
let hasMultipleCameras = false;

async function checkCameras() {
  if (!navigator.mediaDevices || !navigator.mediaDevices.enumerateDevices) {
    hasMultipleCameras = false;
    if (switchCameraBtn) switchCameraBtn.disabled = true;
    return;
  }
  try {
    const devices = await navigator.mediaDevices.enumerateDevices();
    const videoInputs = devices.filter((d) => d.kind === "videoinput");
    hasMultipleCameras = videoInputs.length > 1;
    if (switchCameraBtn) switchCameraBtn.disabled = !hasMultipleCameras;
  } catch (e) {
    console.warn("No se pudo enumerar dispositivos:", e);
    hasMultipleCameras = false;
    if (switchCameraBtn) switchCameraBtn.disabled = true;
  }
}

async function openCamera() {
  try {
    const constraints = {
      video: {
        facingMode: { ideal: currentFacing },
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
    checkCameras();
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

  try {
    const a = document.createElement("a");
    a.href = dataURL;
    a.download = `foto-${Date.now()}.png`;
    a.title = "Haz clic para descargar la foto";
    a.style.display = "inline-block";

    const img = document.createElement("img");
    img.src = dataURL;
    img.alt = "Foto tomada";
    img.className = "thumb";
    img.style.height = "96px";
    img.style.borderRadius = "6px";
    img.style.objectFit = "cover";
    img.style.boxShadow = "0 1px 3px rgba(0,0,0,0.2)";
    img.style.marginRight = "6px";

    a.appendChild(img);
    gallery.appendChild(a);
    gallery.scrollLeft = gallery.scrollWidth;
  } catch (e) {
    console.warn("No se pudo agregar la miniatura a la galería:", e);
  }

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

async function switchCamera() {
  if (!hasMultipleCameras) return;
  currentFacing = currentFacing === "environment" ? "user" : "environment";
  if (stream) {
    stream.getTracks().forEach((t) => t.stop());
    stream = null;
  }
  video.srcObject = null;
  try {
    await openCamera();
  } catch (e) {
    console.warn("Error al cambiar cámara:", e);
    alert("No fue posible cambiar la cámara en este dispositivo.");
  }
}

openCameraBtn.addEventListener("click", openCamera);
takePhotoBtn.addEventListener("click", takePhoto);
closeCameraBtn.addEventListener("click", closeCamera);
if (switchCameraBtn) switchCameraBtn.addEventListener("click", switchCamera);

window.addEventListener("beforeunload", () => {
  if (stream) closeCamera();
});

if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
  openCameraBtn.disabled = true;
  openCameraBtn.textContent = "Cámara no soportada";
} else {
  checkCameras();
}
