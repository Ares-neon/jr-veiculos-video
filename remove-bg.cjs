const { Jimp } = require('jimp');

Jimp.read('./public/panther-logo.jpg').then(img => {
  img.scan(0, 0, img.bitmap.width, img.bitmap.height, function (x, y, idx) {
    const r = this.bitmap.data[idx + 0];
    const g = this.bitmap.data[idx + 1];
    const b = this.bitmap.data[idx + 2];
    const brightness = (r + g + b) / 3;
    if (brightness < 50) {
      this.bitmap.data[idx + 3] = 0;
    } else if (brightness < 110) {
      this.bitmap.data[idx + 3] = Math.round(((brightness - 50) / 60) * 255);
    }
  });
  return img.write('./public/panther-logo.png');
}).then(() => {
  console.log('Feito! public/panther-logo.png criado com fundo transparente.');
}).catch(console.error);
