import mongoose from 'mongoose';

const contractSchema = new mongoose.Schema(
  {
    originalName: {
      type: String,
      required: true,
      trim: true,
    },
    mimeType: {
      type: String,
    },
    sizeBytes: {
      type: Number,
    },
    pageCount: {
      type: Number,
    },
    pagesExtracted: {
      type: Number,
    },
    characterCount: {
      type: Number,
    },
    textTruncated: {
      type: Boolean,
      default: false,
    },
    extraction: {
      type: mongoose.Schema.Types.Mixed,
      default: null,
    },
    sourcePages: {
      type: [
        {
          _id: false,
          pageNumber: { type: Number, required: true },
          text: { type: String, required: true },
        },
      ],
      default: undefined,
      select: false,
    },
    riskAnalysis: {
      type: mongoose.Schema.Types.Mixed,
      default: null,
    },
    tcoAnalysis: {
      type: mongoose.Schema.Types.Mixed,
      default: null,
    },
    aiProvider: {
      type: String,
      default: 'Google Gemini',
    },
    aiModel: {
      type: String,
    },
    analyzedAt: {
      type: Date,
      default: Date.now,
    },
  },
  {
    timestamps: true,
    minimize: false,
  }
);

const Contract =
  mongoose.models.Contract || mongoose.model('Contract', contractSchema);

export default Contract;
