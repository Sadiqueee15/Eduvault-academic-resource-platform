const mongoose = require('mongoose');

const downloadSchema = new mongoose.Schema({
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
  },
  resource: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Resource',
    required: true,
  },
  downloadedAt: {
    type: Date,
    default: Date.now,
  },
});

downloadSchema.index({ user: 1, downloadedAt: -1 });
downloadSchema.index({ resource: 1, downloadedAt: -1 });
downloadSchema.index({ downloadedAt: -1 });

const Download = mongoose.model('Download', downloadSchema);

module.exports = Download;
