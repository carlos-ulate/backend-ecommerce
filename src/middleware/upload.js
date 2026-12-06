import multer from "multer";


const MAX_FILE_SIZE = 5 * 1024 * 1024; // 5mb

const upload = multer({
    storage: multer.memoryStorage(),
    limits: {
        fileSize: MAX_FILE_SIZE,
        files: 1
    },
    fileFilter: (req, file, cb) => {

        const type = file.mimetype.split("/")[0];

        if (type === "image") {
            return cb(null, true)
        } else {
            return cb(new Error("Solo imagenes son permitidas"))
        }
    }

})

export default upload.single("image")   