const express = require("express");
const router = express.Router();
const studyController = require("../controllers/studyController");

// Resource endpoints
router.get("/resources", studyController.getResources);
router.get("/resources/:id", studyController.getResourceById);
router.post("/resources", studyController.createResource);
router.put("/resources/:id", studyController.updateResource);
router.delete("/resources/:id", studyController.deleteResource);
router.patch("/resources/:id/like", studyController.likeResource);

// Quote endpoints
router.get("/quotes/random", studyController.getRandomQuote);
router.get("/quotes/all", studyController.getAllQuotes);

// Study session endpoints
router.post("/sessions/start", studyController.startStudySession);
router.patch("/sessions/:id/end", studyController.endStudySession);
router.get("/sessions", studyController.getSessions);

// Statistics
router.get("/stats", studyController.getStats);

module.exports = router;
