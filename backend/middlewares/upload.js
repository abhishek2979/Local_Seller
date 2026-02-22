const multer = require('multer');
const path   = require('path');
const fs     = require('fs');
const ErrorResponse = require('../utils/errorResponse');

const uploadsDir = path.join(__dirname, '../uploads');
if (!fs.existsSync(uploadsDir)) fs.mkdirSync(uploadsDir, { recursive: true });

const storage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, uploadsDir),
  filename:    (req, file, cb) => {
    const ext  = path.extname(file.originalname);
    const name = `${file.fieldname}-${Date.now()}-${Math.round(Math.random() * 1e9)}${ext}`;
    cb(null, name);
  },
});

const fileFilter = (req, file, cb) => {
  const allowed = /jpeg|jpg|png|webp/;
  const ok = allowed.test(path.extname(file.originalname).toLowerCase()) && allowed.test(file.mimetype);
  ok ? cb(null, true) : cb(new ErrorResponse('Only image files allowed (jpeg, jpg, png, webp)', 400));
};

const upload = multer({ storage, fileFilter, limits: { fileSize: 5 * 1024 * 1024 } });

exports.uploadShopFiles    = upload.fields([{ name: 'shopImage', maxCount: 1 }, { name: 'qrCode', maxCount: 1 }]);
exports.uploadShopImage    = upload.single('shopImage');
exports.uploadProductImage = upload.single('image');
