
const mongoose = require("mongoose");
const Project = require("../models/Project");

// 1. Create Project (Admin)
const createProject = async (req, res) => {
  try {
    const {
      title,
      description,
      status,
      icon,
      isFeatured,
    } = req.body;

    if (!title || !description) {
      return res.status(400).json({
        success: false,
        message: "Title and description are required",
      });
    }

    const project = await Project.create({
      title,
      description,
      status,
      icon,
      isFeatured: isFeatured ?? false,
      isPublished: false,
    });

    return res.status(201).json({
      success: true,
      message: "Project created successfully",
      project,
    });
  } catch (error) {
    console.error("Create Project Error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to create project",
    });
  }
};

// 2. Get Published + Featured Projects (Public)
const getPublishedFeaturedProjects = async (req, res) => {
  try {
    const projects = await Project.find({
      isPublished: true,
      isFeatured: true,
    }).sort({ createdAt: -1 });

    return res.status(200).json({
      success: true,
      count: projects.length,
      projects,
    });
  } catch (error) {
    console.error("Get Featured Projects Error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to fetch projects",
    });
  }
};

// 3. Get All Projects (Admin)
const getAllProjectsForAdmin = async (req, res) => {
  try {
    const projects = await Project.find().sort({ createdAt: -1 });

    return res.status(200).json({
      success: true,
      count: projects.length,
      projects,
    });
  } catch (error) {
    console.error("Get All Projects Error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to fetch projects",
    });
  }
};

// 4. Update Project (Admin)
const updateProject = async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid project ID",
      });
    }

    const allowedFields = [
      "title",
      "description",
      "status",
      "icon",
      "isFeatured",
    ];

    const updates = {};

    allowedFields.forEach((field) => {
      if (req.body[field] !== undefined) {
        updates[field] = req.body[field];
      }
    });

    const project = await Project.findByIdAndUpdate(
      id,
      { $set: updates },
      {
        new: true,
        runValidators: true,
      }
    );

    if (!project) {
      return res.status(404).json({
        success: false,
        message: "Project not found",
      });
    }

    return res.status(200).json({
      success: true,
      message: "Project updated successfully",
      project,
    });
  } catch (error) {
    console.error("Update Project Error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to update project",
    });
  }
};

// 5. Delete Project (Admin)
const deleteProject = async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid project ID",
      });
    }

    const project = await Project.findByIdAndDelete(id);

    if (!project) {
      return res.status(404).json({
        success: false,
        message: "Project not found",
      });
    }

    return res.status(200).json({
      success: true,
      message: "Project deleted successfully",
    });
  } catch (error) {
    console.error("Delete Project Error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to delete project",
    });
  }
};

// 6. Publish / Unpublish Project (Admin)
const updateProjectPublishStatus = async (req, res) => {
  try {
    const { id } = req.params;
    const { isPublished } = req.body;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid project ID",
      });
    }

    if (typeof isPublished !== "boolean") {
      return res.status(400).json({
        success: false,
        message: "isPublished must be true or false",
      });
    }

    const project = await Project.findByIdAndUpdate(
      id,
      { isPublished },
      { new: true, runValidators: true }
    );

    if (!project) {
      return res.status(404).json({
        success: false,
        message: "Project not found",
      });
    }

    return res.status(200).json({
      success: true,
      message: `Project ${isPublished ? "published" : "unpublished"} successfully`,
      project,
    });
  } catch (error) {
    console.error("Publish Project Error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to update publish status",
    });
  }
};

// 7. Feature / Unfeature Project (Admin)
const updateProjectFeaturedStatus = async (req, res) => {
  try {
    const { id } = req.params;
    const { isFeatured } = req.body;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid project ID",
      });
    }

    if (typeof isFeatured !== "boolean") {
      return res.status(400).json({
        success: false,
        message: "isFeatured must be true or false",
      });
    }

    const project = await Project.findByIdAndUpdate(
      id,
      { isFeatured },
      { new: true, runValidators: true }
    );

    if (!project) {
      return res.status(404).json({
        success: false,
        message: "Project not found",
      });
    }

    return res.status(200).json({
      success: true,
      message: `Project ${isFeatured ? "featured" : "unfeatured"} successfully`,
      project,
    });
  } catch (error) {
    console.error("Feature Project Error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to update featured status",
    });
  }
};

module.exports = {
  createProject,
  getPublishedFeaturedProjects,
  getAllProjectsForAdmin,
  updateProject,
  deleteProject,
  updateProjectPublishStatus,
  updateProjectFeaturedStatus,
};
