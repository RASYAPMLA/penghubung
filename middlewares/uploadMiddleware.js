const multer = require('multer');
const path = require('path');
const fs = require('fs');

const createDirIfNotExist = (dir) => {
    if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
};

const storage = multer.diskStorage({
    destination: (req, file, cb) => {
        let dest = 'uploads/';
        if (file.fieldname === 'cv') dest += 'cvs/';
        else if (file.fieldname === 'certification') dest += 'certifications/';
        else if (file.fieldname === 'logo') dest += 'logos/';
        else if (file.fieldname === 'avatar') dest += 'profiles/';

        createDirIfNotExist(dest);
        cb(null, dest);
    },
    filename: (req, file, cb) => {
        const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
        cb(null, `${file.fieldname}-${uniqueSuffix}${path.extname(file.originalname)}`);
    }
});

const fileFilter = (req, file, cb) => {
    if (file.fieldname === 'cv' || file.fieldname === 'certification') {
        if (file.mimetype === 'application/pdf') cb(null, true);
        else cb(new Error(`Format ${file.fieldname === 'cv' ? 'CV' : 'Sertifikat'} wajib berformat PDF!`), false);
    }
    else {
        if (file.mimetype.startsWith('image/')) cb(null, true);
        else cb(new Error('Format gambar harus berupa JPEG/PNG!'), false);
    }
};

const upload = multer({
    storage,
    fileFilter,
    limits: { fileSize: 5 * 1024 * 1024 }
});

module.exports = upload;