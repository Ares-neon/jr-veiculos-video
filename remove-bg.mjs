import Jimp from 'jimp';

const img = await Jimp.read('./public/panther-logo.jpg');

img.scan(0, 0, img.bitmap.width, img.bitmap.height, function (x, y, idx) {
  const r = this.bitmap.data[idx + 0];
  const g = this.bitmap.data[idx + 1];
  const b = this.bitmap.data[idx + 2];

  // Pixels escuros (fundo preto) → transparentes
  const brightness = (r + g + b) / 3;
  if (brightness < 60) {
    this.bitmap.data[idx + 3] = 0; // alpha = 0
  } else if (brightness < 120) {
    // Transição suave para bordas da pantera
    this.bitmap.data[idx + 3] = Math.round(((brightness - 60) / 60) * 255);
  }
});

await img.writeAsync('./public/panther-logo.png');
console.log('PNG com transparência criado: public/panther-logo.png');
