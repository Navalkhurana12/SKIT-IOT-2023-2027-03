
const Component = require("../models/Component");
const Project = require("../models/Project");
const Event = require("../models/Event");
const User = require("../models/User");

const getPublicStats = async (req, res) => {
  try {
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const [
      inventoryResult,
      activeProjects,
      upcomingEvents,
      registeredUsers,
    ] = await Promise.all([
      // Total quantity of inventory items
      Component.aggregate([
        {
          $group: {
            _id: null,
            total: { $sum: "$quantity" },
          },
        },
      ]),

      // Published projects
      Project.countDocuments({
        isPublished: true,
      }),

      // Published upcoming events
      Event.countDocuments({
        isPublished: true,
        date: { $gte: today },
      }),

      // Registered student users
      User.countDocuments({
        role: "user",
      }),
    ]);

    res.status(200).json({
      success: true,
      stats: {
        totalComponents: inventoryResult[0]?.total || 0,
        activeProjects,
        upcomingEvents,
        registeredUsers,
      },
    });
  } catch (error) {
    console.error("Get Public Stats Error:", error);

    res.status(500).json({
      success: false,
      message: "Failed to fetch public statistics",
    });
  }
};

module.exports = { getPublicStats };
