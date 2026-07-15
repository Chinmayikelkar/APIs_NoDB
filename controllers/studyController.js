const { v4: uuidv4 } = require("uuid");
const quotes = require("../data/quotes.json");

// In-memory storage (acts like a database)
let studyResources = [
  {
    id: uuidv4(),
    title: "JavaScript Basics",
    description: "Learn the fundamentals of JavaScript programming",
    category: "programming",
    createdAt: new Date().toISOString(),
    likes: 5,
  },
  {
    id: uuidv4(),
    title: "CSS Flexbox Guide",
    description: "Master Flexbox layout with practical examples",
    category: "design",
    createdAt: new Date().toISOString(),
    likes: 3,
  },
  {
    id: uuidv4(),
    title: "Study Techniques",
    description: "Effective study methods for better retention",
    category: "productivity",
    createdAt: new Date().toISOString(),
    likes: 7,
  },
];

let studySessions = [];

// Controller functions
const studyController = {
  // Get all resources
  getResources: (req, res) => {
    res.json({
      success: true,
      count: studyResources.length,
      data: studyResources,
    });
  },

  // Get single resource
  getResourceById: (req, res) => {
    const { id } = req.params;
    const resource = studyResources.find((r) => r.id === id);

    if (!resource) {
      return res.status(404).json({
        success: false,
        message: "Resource not found",
      });
    }

    res.json({
      success: true,
      data: resource,
    });
  },

  // Create new resource
  createResource: (req, res) => {
    const { title, description, category } = req.body;

    if (!title || !description || !category) {
      return res.status(400).json({
        success: false,
        message: "Please provide title, description and category",
      });
    }

    const newResource = {
      id: uuidv4(),
      title,
      description,
      category,
      createdAt: new Date().toISOString(),
      likes: 0,
    };

    studyResources.push(newResource);

    res.status(201).json({
      success: true,
      message: "Resource created successfully",
      data: newResource,
    });
  },

  // Update resource
  updateResource: (req, res) => {
    const { id } = req.params;
    const { title, description, category } = req.body;

    const resourceIndex = studyResources.findIndex((r) => r.id === id);

    if (resourceIndex === -1) {
      return res.status(404).json({
        success: false,
        message: "Resource not found",
      });
    }

    studyResources[resourceIndex] = {
      ...studyResources[resourceIndex],
      title: title || studyResources[resourceIndex].title,
      description: description || studyResources[resourceIndex].description,
      category: category || studyResources[resourceIndex].category,
    };

    res.json({
      success: true,
      message: "Resource updated successfully",
      data: studyResources[resourceIndex],
    });
  },

  // Delete resource
  deleteResource: (req, res) => {
    const { id } = req.params;
    const resourceIndex = studyResources.findIndex((r) => r.id === id);

    if (resourceIndex === -1) {
      return res.status(404).json({
        success: false,
        message: "Resource not found",
      });
    }

    studyResources.splice(resourceIndex, 1);

    res.json({
      success: true,
      message: "Resource deleted successfully",
    });
  },

  // Like a resource
  likeResource: (req, res) => {
    const { id } = req.params;
    const resource = studyResources.find((r) => r.id === id);

    if (!resource) {
      return res.status(404).json({
        success: false,
        message: "Resource not found",
      });
    }

    resource.likes += 1;

    res.json({
      success: true,
      message: "Resource liked!",
      data: { likes: resource.likes },
    });
  },

  // Get random quote
  getRandomQuote: (req, res) => {
    const randomIndex = Math.floor(Math.random() * quotes.length);
    const quote = quotes[randomIndex];

    res.json({
      success: true,
      data: quote,
    });
  },

  // Get all quotes
  getAllQuotes: (req, res) => {
    res.json({
      success: true,
      count: quotes.length,
      data: quotes,
    });
  },

  // Start study session
  startStudySession: (req, res) => {
    const { subject, duration } = req.body;

    if (!subject || !duration) {
      return res.status(400).json({
        success: false,
        message: "Please provide subject and duration",
      });
    }

    const session = {
      id: uuidv4(),
      subject,
      duration: parseInt(duration),
      startTime: new Date().toISOString(),
      status: "active",
    };

    studySessions.push(session);

    res.status(201).json({
      success: true,
      message: "Study session started!",
      data: session,
    });
  },

  // End study session
  endStudySession: (req, res) => {
    const { id } = req.params;
    const sessionIndex = studySessions.findIndex((s) => s.id === id);

    if (sessionIndex === -1) {
      return res.status(404).json({
        success: false,
        message: "Session not found",
      });
    }

    studySessions[sessionIndex].status = "completed";
    studySessions[sessionIndex].endTime = new Date().toISOString();

    // Calculate duration in minutes
    const start = new Date(studySessions[sessionIndex].startTime);
    const end = new Date(studySessions[sessionIndex].endTime);
    const durationMinutes = Math.round((end - start) / 60000);
    studySessions[sessionIndex].actualDuration = durationMinutes;

    res.json({
      success: true,
      message: "Study session completed!",
      data: studySessions[sessionIndex],
    });
  },

  // Get all sessions
  getSessions: (req, res) => {
    res.json({
      success: true,
      count: studySessions.length,
      data: studySessions,
    });
  },

  // Get study statistics
  getStats: (req, res) => {
    const totalResources = studyResources.length;
    const totalSessions = studySessions.length;
    const completedSessions = studySessions.filter(
      (s) => s.status === "completed",
    ).length;
    const totalLikes = studyResources.reduce((sum, r) => sum + r.likes, 0);

    const categories = {};
    studyResources.forEach((r) => {
      categories[r.category] = (categories[r.category] || 0) + 1;
    });

    res.json({
      success: true,
      data: {
        totalResources,
        totalSessions,
        completedSessions,
        totalLikes,
        categories,
        recentResources: studyResources.slice(0, 5),
      },
    });
  },
};

module.exports = studyController;
