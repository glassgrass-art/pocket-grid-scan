'use strict';
const $ = id => document.getElementById(id);
const view = $('view'), ctx = view.getContext('2d');
const {boxes, describe, rank} = PocketGrid;
let image, catalog = [], bounds, start, cells, output, example;
function invalidate() {
  $('results').replaceChildren();
  $('save').disabled = true;
  output = [];
}
function paint() {
  invalidate();
  cells = [];
  $('scan').disabled = true;
  $('info').textContent = (example ? '示例 · ' : '') + catalog.length + ' 张参考图';
  if (!image) return;
  view.width = image.width;
  view.height = image.height;
  ctx.drawImage(image,0,0);
  ctx.lineWidth = Math.max(2,view.width/240);
  ctx.strokeStyle = '#12efaf';
  if (start) {
    ctx.strokeRect(start.x-6,start.y-6,12,12);
    $('info').textContent = '请点击右下角';
    return;
  }
  try {
    cells = boxes(bounds,+$('cols').value,+$('rows').value,+$('gx').value/100,+$('gy').value/100);
    for (const b of cells) ctx.strokeRect(b.x,b.y,b.width,b.height);
    $('scan').disabled = !catalog.length;
  } catch { $('info').textContent = '请检查选区、行数与间隙。'; }
}
function reset() {
  start = null;
  if (image) bounds = {x:0,y:0,width:image.width,height:image.height};
  paint();
}
view.onclick = e => {
  if (!image) return;
  const x = e.offsetX * view.width/view.clientWidth;
  const y = e.offsetY * view.height/view.clientHeight;
  if (!start) start = {x,y};
  else {
    bounds = {...start,width:x-start.x,height:y-start.y};
    start = null;
  }
  paint();
};
for (const key of ['cols','rows','gx','gy']) $(key).oninput = paint;
$('reset').onclick = reset;

function scan() {
  invalidate();
  for (const [i,b] of cells.entries()) {
    const {top,review} = rank(describe(image,b),catalog);
    const row = document.createElement('article');
    const thumb = document.createElement('canvas');
    thumb.width = 48;
    thumb.height = 67;
    thumb.getContext('2d').drawImage(image,b.x,b.y,b.width,b.height,0,0,48,67);
    const select = document.createElement('select');
    select.add(new Option('跳过',''));
    for (const c of top) select.add(new Option(c.id+' · '+c.distance.toFixed(1),c.id));
    select.selectedIndex = review ? 0 : 1;
    const record = {slot:i+1, id:select.value || null};
    output.push(record);
    select.onchange = () => { record.id = select.value || null; };
    row.append(thumb,'#'+record.slot+(review?' 待确认':''),select);
    $('results').append(row);
  }
  $('save').disabled = !output.length;
}
$('scan').onclick = scan;
$('save').onclick = () => {
  const a = document.createElement('a');
  a.download = 'matches.json';
  a.href = URL.createObjectURL(new Blob([JSON.stringify(output,null,2)],{type:'application/json'}));
  a.click();
  setTimeout(()=>URL.revokeObjectURL(a.href),3000);
};

async function decode(file) {
  if (!['image/png','image/jpeg','image/webp'].includes(file.type) || file.size > 20000000)
    throw new Error('Unsupported image');
  return createImageBitmap(file);
}
async function load(e) {
  const refs = e.target === $('refs');
  const files = [...e.target.files];
  if (!files.length) return;
  if (example) {
    image = null;
    catalog = [];
    view.width = 0;
    example = false;
  }
  const controls = document.querySelectorAll('input,select,button');
  controls.forEach(el => el.disabled = true);
  invalidate();
  $('info').textContent = '正在读取…';
  try {
    if (refs) {
      catalog = [];
      const ids = new Set();
      for (const file of files) {
        const id = file.name.replace(/\.[^.]+$/,'');
        if (!id || ids.has(id)) throw new Error('Duplicate ID');
        ids.add(id);
        const bitmap = await decode(file);
        catalog.push({id,pixels:describe(bitmap)});
        bitmap.close();
      }
    } else {
      image?.close?.();
      image = null;
      view.width = 0;
      image = await decode(files[0]);
    }
    controls.forEach(el => el.disabled = false);
    if (refs) paint(); else reset();
  } catch {
    controls.forEach(el => el.disabled = false);
    if (refs) catalog = [];
    paint();
    $('info').textContent = '读取失败。请检查图片格式、大小和重复文件名。';
    e.target.value = '';
  }
}
$('refs').onchange = $('shot').onchange = load;
function demo() {
  example = true;
  $('refs').value = $('shot').value = '';
  $('cols').value = 3;
  $('rows').value = 2;
  $('gx').value = 6;
  $('gy').value = 10;
  image?.close?.();
  image = document.createElement('canvas');
  image.width = 588;
  image.height = 532;
  catalog = [];
  const colors = ['#244897','#be5834','#116955','#795aa1','#923553','#93701e'];
  colors.forEach((color,i) => {
    const card = document.createElement('canvas');
    card.width = 188;
    card.height = 252;
    const c = card.getContext('2d');
    c.fillStyle = color;
    c.fillRect(0,0,188,252);
    c.fillStyle = '#fff4cc';
    c.beginPath();
    c.arc(94,100,28+i*6,0,2*Math.PI);
    c.fill();
    c.font = 'bold 24px sans-serif';
    c.fillText('ORBIT   0'+(i+1),26,215);
    catalog.unshift({id:'orbit-0'+(i+1),pixels:describe(card)});
    image.getContext('2d').drawImage(card,i%3*200,Math.floor(i/3)*280);
  });
  reset();
  scan();
}
$('demo').onclick = demo;
demo();
