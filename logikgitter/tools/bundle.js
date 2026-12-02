/* Packt index.html + CSS + JS (+ Bilder aus assets/) zu EINER Datei: Logik4Me.html
   Aufruf: node tools/bundle.js */
var fs = require('fs'), path = require('path');
var root = path.join(__dirname, '..');
var html = fs.readFileSync(path.join(root, 'index.html'), 'utf8');

html = html.replace(/<link rel="stylesheet" href="([^"]+)">/g, function (_, f) {
  return '<style>\n' + fs.readFileSync(path.join(root, f), 'utf8') + '\n</style>';
});
html = html.replace(/<script src="([^"]+)"><\/script>/g, function (_, f) {
  var js = fs.readFileSync(path.join(root, f), 'utf8');
  if (/<\/script/i.test(js)) throw new Error('</script in ' + f);
  return '<script>\n' + js + '\n</script>';
});
html = html.replace(/(src|href)="(assets\/[^"]+)"/g, function (_, attr, f) {
  var ext = path.extname(f).slice(1).replace('jpg', 'jpeg');
  return attr + '="data:image/' + ext + ';base64,' + fs.readFileSync(path.join(root, f)).toString('base64') + '"';
});
var out = path.join(root, 'Logik4Me.html');
fs.writeFileSync(out, html);
console.log('Geschrieben:', out, '(' + Math.round(fs.statSync(out).size / 1024) + ' KB)');
