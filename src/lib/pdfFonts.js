// jsPDF's built-in fonts have no Cyrillic. For Russian PDFs, load DejaVu Sans (public/fonts, licence alongside)
// and route every setFont call to it; move notation keeps Courier, which is plain ASCII.
async function fetchBase64(url) {
  const bytes = new Uint8Array(await (await fetch(url)).arrayBuffer());
  let bin = '';
  for (let i = 0; i < bytes.length; i += 0x8000) bin += String.fromCharCode(...bytes.subarray(i, i + 0x8000));
  return btoa(bin);
}

export async function useCyrillicFonts(doc) {
  const base = `${import.meta.env.BASE_URL}fonts/`;
  const [regular, bold] = await Promise.all([fetchBase64(base + 'DejaVuSans.ttf'), fetchBase64(base + 'DejaVuSans-Bold.ttf')]);
  doc.addFileToVFS('DejaVuSans.ttf', regular);
  doc.addFont('DejaVuSans.ttf', 'DejaVuSans', 'normal');
  doc.addFileToVFS('DejaVuSans-Bold.ttf', bold);
  doc.addFont('DejaVuSans-Bold.ttf', 'DejaVuSans', 'bold');
  const setFont = doc.setFont.bind(doc);
  doc.setFont = (name, style) => setFont(name === 'courier' ? 'courier' : 'DejaVuSans', style === 'bold' ? 'bold' : 'normal');
}
