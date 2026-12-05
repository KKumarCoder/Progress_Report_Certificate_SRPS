// Pure-JS Store ZIP builder (no external dependency) + PNG/PDF photo export helpers

const CRC_TABLE = (() => {
  const table = new Uint32Array(256);
  for (let i = 0; i < 256; i++) {
    let c = i;
    for (let k = 0; k < 8; k++) {
      c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
    }
    table[i] = c >>> 0;
  }
  return table;
})();

function crc32(bytes) {
  let crc = 0xffffffff;
  for (let i = 0; i < bytes.length; i++) {
    crc = CRC_TABLE[(crc ^ bytes[i]) & 0xff] ^ (crc >>> 8);
  }
  return (crc ^ 0xffffffff) >>> 0;
}

export function buildZipBlob(entries) {
  const encoder = new TextEncoder();
  const localParts = [];
  const centralParts = [];
  let offset = 0;

  for (const { name, data } of entries) {
    const nameBytes = encoder.encode(name);
    const crc = crc32(data);
    const size = data.length;

    const local = new Uint8Array(30 + nameBytes.length);
    const lv = new DataView(local.buffer);
    lv.setUint32(0, 0x04034b50, true);
    lv.setUint16(4, 20, true);
    lv.setUint16(6, 0x0800, true); // UTF-8
    lv.setUint16(8, 0, true); // Store (no compression)
    lv.setUint16(10, 0, true);
    lv.setUint16(12, 0, true);
    lv.setUint32(14, crc, true);
    lv.setUint32(18, size, true);
    lv.setUint32(22, size, true);
    lv.setUint16(26, nameBytes.length, true);
    lv.setUint16(28, 0, true);
    local.set(nameBytes, 30);

    localParts.push(local, data);

    const central = new Uint8Array(46 + nameBytes.length);
    const cv = new DataView(central.buffer);
    cv.setUint32(0, 0x02014b50, true);
    cv.setUint16(4, 20, true);
    cv.setUint16(6, 20, true);
    cv.setUint16(8, 0x0800, true);
    cv.setUint16(10, 0, true);
    cv.setUint16(12, 0, true);
    cv.setUint16(14, 0, true);
    cv.setUint32(16, crc, true);
    cv.setUint32(20, size, true);
    cv.setUint32(24, size, true);
    cv.setUint16(28, nameBytes.length, true);
    cv.setUint16(30, 0, true);
    cv.setUint16(32, 0, true);
    cv.setUint16(34, 0, true);
    cv.setUint16(36, 0, true);
    cv.setUint32(38, 0, true);
    cv.setUint32(42, offset, true);
    central.set(nameBytes, 46);

    centralParts.push(central);
    offset += local.length + size;
  }

  const centralSize = centralParts.reduce((s, p) => s + p.length, 0);
  const eocd = new Uint8Array(22);
  const ev = new DataView(eocd.buffer);
  ev.setUint32(0, 0x06054b50, true);
  ev.setUint16(4, 0, true);
  ev.setUint16(6, 0, true);
  ev.setUint16(8, entries.length, true);
  ev.setUint16(10, entries.length, true);
  ev.setUint32(12, centralSize, true);
  ev.setUint32(16, offset, true);
  ev.setUint16(20, 0, true);

  return new Blob([...localParts, ...centralParts, eocd], { type: "application/zip" });
}

export function triggerDownload(blobOrUrl, filename) {
  const isBlob = blobOrUrl instanceof Blob;
  const url = isBlob ? URL.createObjectURL(blobOrUrl) : blobOrUrl;
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  if (isBlob) setTimeout(() => URL.revokeObjectURL(url), 1500);
}

async function fetchImageBytes(photoUrl) {
  const url = photoUrl.startsWith("/api/files/") && !photoUrl.includes("proxy=1")
    ? `${photoUrl}${photoUrl.includes("?") ? "&" : "?"}proxy=1`
    : photoUrl;
  const res = await fetch(url, { credentials: "include" });
  if (!res.ok) throw new Error(`Failed to fetch photo (${res.status})`);
  const blob = await res.blob();
  const buf = await blob.arrayBuffer();
  return { bytes: new Uint8Array(buf), mime: blob.type || "image/jpeg", blob };
}

function blobToPngBytes(blob) {
  return new Promise((resolve, reject) => {
    const url = URL.createObjectURL(blob);
    const img = new Image();
    img.crossOrigin = "anonymous";
    img.onload = () => {
      try {
        const canvas = document.createElement("canvas");
        canvas.width = img.naturalWidth || 400;
        canvas.height = img.naturalHeight || 480;
        const ctx = canvas.getContext("2d");
        ctx.drawImage(img, 0, 0);
        canvas.toBlob(async (pngBlob) => {
          URL.revokeObjectURL(url);
          if (!pngBlob) return reject(new Error("PNG conversion failed"));
          const buf = await pngBlob.arrayBuffer();
          resolve({ bytes: new Uint8Array(buf), dataUrl: canvas.toDataURL("image/jpeg", 0.92) });
        }, "image/png");
      } catch (err) {
        URL.revokeObjectURL(url);
        reject(err);
      }
    };
    img.onerror = () => {
      URL.revokeObjectURL(url);
      reject(new Error("Image decode failed"));
    };
    img.src = url;
  });
}

function safeAdmFilename(student) {
  return String(student.admissionNo || student._id || "student")
    .trim()
    .replace(/[^a-zA-Z0-9_-]+/g, "_");
}

function extFromMime(mime) {
  if (/png/i.test(mime)) return "png";
  if (/webp/i.test(mime)) return "webp";
  return "jpg";
}

export async function exportStudentPhotos({ students, format, label, onProgress }) {
  const withPhotos = students.filter((s) => Boolean(s.photo));
  if (!withPhotos.length) {
    throw new Error("No student photos found for the selected filter.");
  }

  if (format === "pdf") {
    const { jsPDF } = await import("jspdf");
    const pdf = new jsPDF({ unit: "mm", format: "a4" });
    const cols = 4;
    const rows = 4;
    const perPage = cols * rows;
    const marginX = 12;
    const marginY = 18;
    const cellW = (210 - marginX * 2) / cols;
    const cellH = (297 - marginY - 12) / rows;

    const drawHeader = () => {
      pdf.setFontSize(12);
      pdf.setTextColor(19, 70, 95);
      pdf.text(`SHREE RAM PUBLIC SCHOOL — Student Photos (${label})`, marginX, 11);
      pdf.setDrawColor(197, 155, 82);
      pdf.line(marginX, 14, 210 - marginX, 14);
    };

    drawHeader();

    for (let i = 0; i < withPhotos.length; i++) {
      onProgress?.(i + 1, withPhotos.length);
      if (i > 0 && i % perPage === 0) {
        pdf.addPage();
        drawHeader();
      }
      const idxInPage = i % perPage;
      const col = idxInPage % cols;
      const row = Math.floor(idxInPage / cols);
      const x = marginX + col * cellW + 3;
      const y = marginY + row * cellH + 2;
      const boxW = cellW - 6;
      const photoH = cellH - 18;

      const s = withPhotos[i];
      pdf.setDrawColor(203, 213, 225);
      pdf.roundedRect(x, y, boxW, cellH - 4, 2, 2);

      try {
        const { blob } = await fetchImageBytes(s.photo);
        const { dataUrl } = await blobToPngBytes(blob);
        pdf.addImage(dataUrl, "JPEG", x + 3, y + 3, boxW - 6, photoH - 2, undefined, "FAST");
      } catch {
        // skip unreadable image
      }

      pdf.setFontSize(8.5);
      pdf.setTextColor(19, 70, 95);
      pdf.text(String(s.admissionNo || "—"), x + boxW / 2, y + photoH + 5, { align: "center" });
      pdf.setFontSize(7.5);
      pdf.setTextColor(51, 65, 85);
      const nm = String(s.name || "").slice(0, 20);
      pdf.text(nm, x + boxW / 2, y + photoH + 10, { align: "center" });
    }

    pdf.save(`SRPS_Photos_${label}.pdf`);
    return withPhotos.length;
  }

  if (format === "png-files") {
    for (let i = 0; i < withPhotos.length; i++) {
      onProgress?.(i + 1, withPhotos.length);
      const s = withPhotos[i];
      const { blob } = await fetchImageBytes(s.photo);
      const { bytes } = await blobToPngBytes(blob);
      triggerDownload(new Blob([bytes], { type: "image/png" }), `${safeAdmFilename(s)}.png`);
      await new Promise((r) => setTimeout(r, 140));
    }
    return withPhotos.length;
  }

  // zip-original or zip-png
  const entries = [];
  const usedNames = new Set();
  for (let i = 0; i < withPhotos.length; i++) {
    onProgress?.(i + 1, withPhotos.length);
    const s = withPhotos[i];
    const base = safeAdmFilename(s);
    try {
      const { bytes, mime, blob } = await fetchImageBytes(s.photo);
      let finalBytes = bytes;
      let ext = extFromMime(mime);
      if (format === "zip-png") {
        const converted = await blobToPngBytes(blob);
        finalBytes = converted.bytes;
        ext = "png";
      }
      let filename = `${base}.${ext}`;
      if (usedNames.has(filename)) {
        filename = `${base}_${i + 1}.${ext}`;
      }
      usedNames.add(filename);
      entries.push({ name: filename, data: finalBytes });
    } catch {
      // skip failed photo
    }
  }

  if (!entries.length) {
    throw new Error("Could not download any student photos.");
  }

  const zipBlob = buildZipBlob(entries);
  triggerDownload(zipBlob, `SRPS_Photos_${label}.zip`);
  return entries.length;
}
