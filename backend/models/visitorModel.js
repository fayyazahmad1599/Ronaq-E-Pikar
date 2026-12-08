import mongoose from 'mongoose';

const visitorSchema = new mongoose.Schema(
  {
    visitorId: { type: String, required: true, unique: true, index: true },
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', default: null },
    ip: { type: String, default: '' },
    device: { type: String, default: 'Desktop' },
    browser: { type: String, default: 'Unknown' },
    userAgent: { type: String, default: '' },
    lastPage: { type: String, default: '/' },
    pagesVisited: [{ type: String }],
    referrer: { type: String, default: '' },
    visitCount: { type: Number, default: 1 },
    lastVisitAt: { type: Date, default: Date.now },
  },
  { timestamps: true }
);

const Visitor = mongoose.model('Visitor', visitorSchema);
export default Visitor;
