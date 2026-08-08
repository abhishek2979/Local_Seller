const multer     = require('multer');
const cloudinary = require('cloudinary').v2;
const { CloudinaryStorage } = require('multer-storage-cloudinary');
const ErrorResponse = require('../utils/errorResponse');

cloudinary.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
  api_key:    process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET,
});

const storage = new CloudinaryStorage({
  cloudinary,
  params: (req, file) => ({
    folder:          'local_seller',
    allowed_formats: ['jpg', 'jpeg', 'png', 'webp'],
    transformation:  [{ width: 800, quality: 'auto', fetch_format: 'auto' }],
    public_id: `${file.fieldname}-${Date.now()}`,
  }),
});

const fileFilter = (req, file, cb) => {
  const allowed = /jpeg|jpg|png|webp/;
  const ok = allowed.test(file.mimetype);
  ok ? cb(null, true) : cb(new ErrorResponse('Only image files allowed', 400));
};

const upload = multer({ storage, fileFilter, limits: { fileSize: 5 * 1024 * 1024 } });

exports.uploadShopFiles    = upload.fields([{ name: 'shopImage', maxCount: 1 }, { name: 'qrCode', maxCount: 1 }]);
exports.uploadShopImage    = upload.single('shopImage');
exports.uploadProductImage = upload.single('image');