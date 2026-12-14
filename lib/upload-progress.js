// Datei-Upload mit Fortschritt (fetch kann keinen Upload-Fortschritt melden, XMLHttpRequest schon).
// onProgress(prozent 0–100) während der Übertragung; danach verarbeitet der Server das Bild.
export function uploadWithProgress(url, formData, onProgress) {
  return new Promise((resolve, reject) => {
    const xhr = new XMLHttpRequest();
    xhr.open('POST', url);
    xhr.responseType = 'text';
    xhr.upload.onprogress = (e) => {
      if (e.lengthComputable && onProgress) onProgress(Math.round((e.loaded / e.total) * 100));
    };
    xhr.onload = () => {
      let json = {};
      try { json = JSON.parse(xhr.responseText || '{}'); } catch {}
      resolve({ ok: xhr.status >= 200 && xhr.status < 300, status: xhr.status, json });
    };
    xhr.onerror = () => reject(new Error('Verbindung unterbrochen. Bitte erneut versuchen.'));
    xhr.ontimeout = () => reject(new Error('Upload dauert zu lange. Bitte erneut versuchen.'));
    xhr.timeout = 120000;
    xhr.send(formData);
  });
}
