const errorHandler = (err, req, res, next) => {
    console.error("Error Terdeteksi:", err.message);

    if (err instanceof require('multer').MulterError) {
        return res.status(400).json({ success: false, message: `Upload Error: ${err.message}` });
    }

    res.status(err.status || 500).json({
        success: false,
        message: err.message || "Terjadi kesalahan internal server"
    });
};

module.exports = errorHandler;