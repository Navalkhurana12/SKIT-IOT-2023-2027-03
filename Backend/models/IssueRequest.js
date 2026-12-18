const mongoose = require("mongoose");

const IssueRequestSchema = new mongoose.Schema(
  {
    // User who requested the component
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },

    // User details snapshot
    name: {
      type: String,
      required: true,
      trim: true,
    },

    rollNo: {
      type: String,
      required: true,
      trim: true,
      uppercase: true,
    },

    phone: {
      type: String,
      required: true,
      trim: true,
    },

items: [
      {
        component: {
          type: mongoose.Schema.Types.ObjectId,
          ref: "Component",
          required: true,
        },

        componentName: {
          type: String,
          required: true,
          trim: true,
        },

        quantity: {
          type: Number,
          required: true,
          min: 1,
        },
      },
    ],

    // Request form details
    projectTitle: {
      type: String,
      trim: true,
      maxlength: 150,
    },

    teamMembers: [
      {
        name: { type: String, trim: true, maxlength: 80 },
        branch: { type: String, trim: true, maxlength: 60 },
        rollNo: { type: String, trim: true, maxlength: 30 },
        mobile: { type: String, trim: true, maxlength: 15 },
        email: { type: String, trim: true, maxlength: 100 },
      },
    ],

    // Why user needs the component
    reason: {
      type: String,
      required: true,
      trim: true,
    },

    // Request status
    status: {
      type: String,
      enum: ["pending", "approved", "rejected", "returned"],
      default: "pending",
    },

    // Request / approval information
    requestedAt: {
      type: Date,
      default: Date.now,
    },

    approvedAt: {
      type: Date,
    },

    approvedBy: {
      type: String,
    },

    rejectedAt: {
      type: Date,
    },

    rejectionReason: {
      type: String,
      trim: true,
    },

    // Issue information
    issuedAt: {
      type: Date,
    },

    dueDate: {
      type: Date,
    },

    // Return information
    returnedAt: {
      type: Date,
    },

    // Review after returning component
    review: {
      rating: {
        type: Number,
        min: 1,
        max: 5,
      },

      comment: {
        type: String,
        trim: true,
      },

      reviewedAt: {
        type: Date,
      },
    },
  },
  {
    timestamps: true,
  }
);

module.exports = mongoose.model("IssueRequest", IssueRequestSchema);