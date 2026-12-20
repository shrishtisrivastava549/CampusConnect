const Note = require("../models/Note");
const Notification = require("../models/Notification");
const fs = require("fs");
const path = require("path");
const { validateCourseSemester } = require("../config/academic");

// =========================
// CREATE NOTE
// =========================

const createNote = async (req, res) => {
    try {
        const {
            Title,
            Description,
            Subject,
            Course,
            Semester,
            DriveLink
        } = req.body;

        // Uploaded file path
        const File = req.file
            ? `/uploads/notes/${req.file.filename}`
            : undefined;

        if (!validateCourseSemester(Course, Semester)) {
            return res.status(400).json({ message: "Please select a valid course and semester." });
        }

        // File OR link — at least one is required
        if (!File && !DriveLink?.trim()) {
            return res.status(400).json({
                message: "Please upload a file or provide a link"
            });
        }

        const note = await Note.create({
            Title,
            Description,
            Subject,
            Course,
            Semester,
            DriveLink: DriveLink?.trim() || undefined,
            File,
            Owner: req.user._id,
            Status: "pending"
        });

        res.status(201).json({
            message: "Note submitted for approval",
            note
        });

    } catch (error) {
        console.log("Create Note Error:", error);

        res.status(500).json({
            message: error.message
        });
    }
};

// =========================
// GET APPROVED NOTES
// =========================

const getApprovedNotes = async (req, res) => {
    try {
        const notes = await Note.find({
            Status: "approved"
        }).populate("Owner", "Name CollegeEmail");

        res.status(200).json({
            count: notes.length,
            notes
        });

    } catch (error) {
        console.log("Get Approved Notes Error:", error);

        res.status(500).json({
            message: error.message
        });
    }
};

// =========================
// GET MY NOTES
// =========================

const getMyNotes = async (req, res) => {
    try {
        const notes = await Note.find({
            Owner: req.user._id
        });

        res.status(200).json({
            count: notes.length,
            notes
        });

    } catch (error) {
        console.log("Get My Notes Error:", error);

        res.status(500).json({
            message: error.message
        });
    }
};

// =========================
// GET PENDING NOTES (ADMIN)
// =========================

const getPendingNotes = async (req, res) => {
    try {
        const notes = await Note.find({
            Status: "pending"
        }).populate("Owner", "Name CollegeEmail");

        res.status(200).json({
            count: notes.length,
            notes
        });

    } catch (error) {
        console.log("Get Pending Notes Error:", error);

        res.status(500).json({
            message: error.message
        });
    }
};

// =========================
// APPROVE NOTE (ADMIN)
// =========================

const approveNote = async (req, res) => {
    try {
        const note = await Note.findById(req.params.id);

        if (!note) {
            return res.status(404).json({
                message: "Note not found"
            });
        }

        note.Status = "approved";

        await note.save();

        await Notification.create({
            Recipient: note.Owner,
            Type: "note_approved",
            Message: `Your note "${note.Title}" has been approved.`
        });

        res.status(200).json({
            message: "Note approved successfully",
            note
        });

    } catch (error) {
        console.log("Approve Note Error:", error);

        res.status(500).json({
            message: error.message
        });
    }
};


const deleteNote = async (req, res) => {
    try {
        const note = await Note.findById(req.params.id);
        if (!note) return res.status(404).json({ message: "Note not found" });

        // A note may contain an uploaded file, a Drive link, or both.
        // Deletion always removes the CampusConnect record; Drive files are never deleted.
        const noteOwnerId = note.Owner ? note.Owner.toString() : "";
        const isOwner = noteOwnerId === req.user._id.toString();
        const isAdmin = req.user.Role === "admin";
        if (!isOwner && !isAdmin) {
            return res.status(403).json({ message: "You can only delete your own note" });
        }

        const storedFile = note.File;
        await note.deleteOne();

        // Local-file cleanup is best-effort so a missing old file cannot block record deletion.
        if (storedFile && !/^https?:\/\//i.test(storedFile)) {
            const filename = path.basename(storedFile);
            const uploadsRoot = process.env.UPLOADS_DIR
                ? path.join(process.env.UPLOADS_DIR, "uploads")
                : path.join(__dirname, "..", "uploads");
            const storedPath = path.join(uploadsRoot, "notes", filename);
            await fs.promises.unlink(storedPath).catch((error) => {
                if (error.code !== "ENOENT") console.warn("Note file cleanup warning:", error.message);
            });
        }

        return res.status(200).json({ message: "Note deleted successfully" });
    } catch (error) {
        console.error("Delete Note Error:", error);
        return res.status(500).json({ message: "Unable to delete note. Please try again." });
    }
};

// =========================
// EXPORT
// =========================

module.exports = {
    createNote,
    getApprovedNotes,
    getMyNotes,
    getPendingNotes,
    approveNote,
    deleteNote
};