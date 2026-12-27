'use strict';
const PocketGrid = (() => {
  // Bounds cover complete cards only. Gaps are fractions of cell pitch.
  function boxes({x, y, width, height}, cols, rows, gx = .06, gy = .1) {
    if (![x,y,width,height,gx,gy].every(Number.isFinite) ||
        x < 0 || y < 0 || ![3,5].includes(cols) ||
        !Number.isInteger(rows) || rows < 1 || rows > 40 ||
        width < cols * 12 || height < rows * 16 ||
        gx < 0 || gx > .45 || gy < 0 || gy > .45)
      throw new RangeError('Check grid size, rows and gaps.');
    const dx = width / (cols - gx), dy = height / (rows - gy);
    return Array.from({length: cols * rows}, (_, i) => ({
      x: x + (i % cols) * dx, y: y + Math.floor(i / cols) * dy,
      width: dx * (1 - gx), height: dy * (1 - gy)
    }));
  }

  // Use the interior to reduce the effect of frames and bottom badges.
  function describe(image, box = image) {
    const {x = 0, y = 0, width: w, height: h} = box;
    if (![x,y,w,h].every(Number.isFinite) || x < 0 || y < 0 ||
        w <= 0 || h <= 0 || x+w > image.width+.001 || y+h > image.height+.001)
      throw new RangeError('Incomplete card');
    const canvas = document.createElement('canvas');
    canvas.width = 12;
    canvas.height = 16;
    const ctx = canvas.getContext('2d');
    ctx.imageSmoothingQuality = 'high';
    ctx.drawImage(image, x+w*.09, y+h*.08, w*.82, h*.75, 0,0,12,16);
    const rgba = ctx.getImageData(0,0,12,16).data;
    return rgba.filter((_, i) => i % 4 !== 3);
  }

  function rank(query, catalog) {
    if (!query.length || !catalog.length) throw new Error('Missing image or references');
    const top = [];
    for (const {id, pixels} of catalog) {
      if (pixels.length !== query.length) throw new Error('Incompatible descriptor');
      let sum = 0;
      for (let i = 0; i < query.length; i++) sum += Math.abs(query[i]-pixels[i]);
      const distance = sum / query.length;
      if (top.length < 3 || distance < top[2].distance) {
        top.push({id, distance});
        top.sort((a,b) => a.distance - b.distance);
        if (top.length > 3) top.pop();
      }
    }
    const review = top[0].distance > 26 || !top[1] ||
      top[1].distance - top[0].distance < 5;
    return {top, review};
  }
  return {boxes, describe, rank};
})();
if (typeof module !== 'undefined') module.exports = PocketGrid;
