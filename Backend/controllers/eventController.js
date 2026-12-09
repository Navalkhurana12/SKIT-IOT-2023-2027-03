
const mongoose = require("mongoose");
const Event = require("../models/Event");

// ======================================================
// CREATE EVENT (ADMIN)
// ======================================================

const createEvent = async (req, res) => {
  try {
    const {
      title,
      description,
      date,
      time,
      location,
      type,
    } = req.body;

    if (!title || !date || !time || !location) {
      return res.status(400).json({
        success: false,
        message: "Title, date, time and location are required",
      });
    }

    // Validate date
    const eventDate = new Date(date);

    if (isNaN(eventDate.getTime())) {
      return res.status(400).json({
        success: false,
        message: "Invalid event date",
      });
    }

    const event = await Event.create({
      title: title.trim(),
      description: description?.trim() || "",
      date: eventDate,
      time: time.trim(),
      location: location.trim(),
      type: type || "Other",
      isPublished: false,
    });

    return res.status(201).json({
      success: true,
      message: "Event created successfully",
      event,
    });
  } catch (error) {
    console.error("Create Event Error:", error);

    return res.status(500).json({
      success: false,
      message: "Server error while creating event",
    });
  }
};

// ======================================================
// GET PUBLISHED UPCOMING EVENTS (PUBLIC)
// ======================================================

const getPublishedEvents = async (req, res) => {
  try {
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const events = await Event.find({
      isPublished: true,
      date: { $gte: today },
    }).sort({
      date: 1,
    });

    return res.status(200).json({
      success: true,
      count: events.length,
      events,
    });
  } catch (error) {
    console.error("Get Published Events Error:", error);

    return res.status(500).json({
      success: false,
      message: "Server error while fetching events",
    });
  }
};

// ======================================================
// GET ALL EVENTS FOR ADMIN
// ======================================================

const getAllEventsForAdmin = async (req, res) => {
  try {
    const events = await Event.find().sort({
      date: 1,
    });

    return res.status(200).json({
      success: true,
      count: events.length,
      events,
    });
  } catch (error) {
    console.error("Get All Events Error:", error);

    return res.status(500).json({
      success: false,
      message: "Server error while fetching events",
    });
  }
};

// ======================================================
// UPDATE EVENT (ADMIN)
// ======================================================

const updateEvent = async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid event ID",
      });
    }

    const event = await Event.findById(id);

    if (!event) {
      return res.status(404).json({
        success: false,
        message: "Event not found",
      });
    }

    const {
      title,
      description,
      date,
      time,
      location,
      type,
    } = req.body;

    if (title !== undefined) {
      if (!title.trim()) {
        return res.status(400).json({
          success: false,
          message: "Title cannot be empty",
        });
      }

      event.title = title.trim();
    }

    if (description !== undefined) {
      event.description = description.trim();
    }

    if (date !== undefined) {
      const eventDate = new Date(date);

      if (isNaN(eventDate.getTime())) {
        return res.status(400).json({
          success: false,
          message: "Invalid event date",
        });
      }

      event.date = eventDate;
    }

    if (time !== undefined) {
      if (!time.trim()) {
        return res.status(400).json({
          success: false,
          message: "Time cannot be empty",
        });
      }

      event.time = time.trim();
    }

    if (location !== undefined) {
      if (!location.trim()) {
        return res.status(400).json({
          success: false,
          message: "Location cannot be empty",
        });
      }

      event.location = location.trim();
    }

    if (type !== undefined) {
      event.type = type;
    }

    await event.save();

    return res.status(200).json({
      success: true,
      message: "Event updated successfully",
      event,
    });
  } catch (error) {
    console.error("Update Event Error:", error);

    if (error.name === "ValidationError") {
      return res.status(400).json({
        success: false,
        message: error.message,
      });
    }

    return res.status(500).json({
      success: false,
      message: "Server error while updating event",
    });
  }
};

// ======================================================
// DELETE EVENT (ADMIN)
// ======================================================

const deleteEvent = async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid event ID",
      });
    }

    const event = await Event.findByIdAndDelete(id);

    if (!event) {
      return res.status(404).json({
        success: false,
        message: "Event not found",
      });
    }

    return res.status(200).json({
      success: true,
      message: "Event deleted successfully",
    });
  } catch (error) {
    console.error("Delete Event Error:", error);

    return res.status(500).json({
      success: false,
      message: "Server error while deleting event",
    });
  }
};

// ======================================================
// PUBLISH / UNPUBLISH EVENT (ADMIN)
// ======================================================

const updateEventPublishStatus = async (req, res) => {
  try {
    const { id } = req.params;
    const { isPublished } = req.body;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid event ID",
      });
    }

    if (typeof isPublished !== "boolean") {
      return res.status(400).json({
        success: false,
        message: "isPublished must be true or false",
      });
    }

    const event = await Event.findById(id);

    if (!event) {
      return res.status(404).json({
        success: false,
        message: "Event not found",
      });
    }

    event.isPublished = isPublished;

    await event.save();

    return res.status(200).json({
      success: true,
      message: isPublished
        ? "Event published successfully"
        : "Event unpublished successfully",
      event,
    });
  } catch (error) {
    console.error("Update Event Publish Status Error:", error);

    return res.status(500).json({
      success: false,
      message: "Server error while updating event status",
    });
  }
};

// ======================================================
// EXPORT
// ======================================================

module.exports = {
  createEvent,
  getPublishedEvents,
  getAllEventsForAdmin,
  updateEvent,
  deleteEvent,
  updateEventPublishStatus,
};
