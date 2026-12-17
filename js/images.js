// images.js
// Shrinks photos before saving. Phone photos are often 3-8 MB; browser storage
// holds about 5 MB in total, so we scale them down and save them as small JPEGs.
// Used for the logo now and for product photos in M4.

const ImageTools = (function () {
  // file: a File from <input type="file">
  // maxSize: longest side in pixels (logo 256, product photos 1000)
  // Returns a Promise of a data URL (the image as text).
  function resize(file, maxSize, quality) {
    quality = quality || 0.8;
    return new Promise(function (resolve, reject) {
      if (!file || !file.type || file.type.indexOf("image/") !== 0) {
        reject(new Error("Please choose an image file (JPG or PNG)."));
        return;
      }
      const url = URL.createObjectURL(file);
      const img = new Image();
      img.onload = function () {
        const scale = Math.min(1, maxSize / Math.max(img.width, img.height));
        const canvas = document.createElement("canvas");
        canvas.width = Math.max(1, Math.round(img.width * scale));
        canvas.height = Math.max(1, Math.round(img.height * scale));
        const ctx = canvas.getContext("2d");
        ctx.fillStyle = "#ffffff";           // JPEG has no transparency
        ctx.fillRect(0, 0, canvas.width, canvas.height);
        ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
        URL.revokeObjectURL(url);
        resolve(canvas.toDataURL("image/jpeg", quality));
      };
      img.onerror = function () {
        URL.revokeObjectURL(url);
        reject(new Error("Could not read that image. Try a different file."));
      };
      img.src = url;
    });
  }

  return { resize };
})();
