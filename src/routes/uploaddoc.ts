//import { Router, type Request } from "express";
import { Router } from "express";

const uploadrouter = Router();

uploadrouter.post("/upload", (_req, res) => {
    res.status(200).json({
        message: "Document upload route reached successfully"
    });
});




// 1. List attachments
uploadrouter.get("/:id/attachments", (_req, res) => {
    res.status(200).json({
        message: "List of attachments"
    });
});

// 2. Upload attachment
uploadrouter.post("/:id/attachments", (_req, res) => {
    res.status(200).json({
        message: "Attachment uploaded successfully"
    });
});

// 3. Download attachment
uploadrouter.get("/:id/attachments/:attachmentId", (_req, res) => {
    res.status(200).json({
        message: "Download attachment"
    });
});

// 4. Delete attachment
uploadrouter.delete("/:id/attachments/:attachmentId", (_req, res) => {
    res.status(200).json({
        message: "Attachment deleted successfully"
    });
});

export default uploadrouter;