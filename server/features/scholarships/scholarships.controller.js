const Scholarship = require('../../models/Scholarship');
const { signFileFields, signFileList, uploadFileToS3, hasValidSignature } = require('../../services/upload');
const cache = require('../../services/cache');
const { parsePagination, escapeRegex } = require('../../middleware/validation');
const { publicErrorMessage } = require('../../utils/errors');

const editableFields = ['title', 'description', 'fileUrl', 'fileKey', 'org', 'logo', 'amount', 'currency', 'type', 'status', 'featured', 'deadline', 'opened', 'region', 'field', 'tags', 'requirements', 'image', 'link'];
const pickEditableFields = source => Object.fromEntries(editableFields
  .filter(field => Object.prototype.hasOwnProperty.call(source, field))
  .map(field => [field, source[field]]));

function clearScholarshipCache() {
  cache.del('scholarships:public:');
}

exports.getAllScholarships = async (req, res) => {
  try {
    const cacheKey = `scholarships:public:${req.originalUrl}`;
    const cached = cache.get(cacheKey);
    if (cached) return res.status(200).json(cached);

    const { featured, status, region, field, minAmount, search } = req.query;
    const filter = {};
    
    if (featured === 'true') filter.featured = true;
    if (status) filter.status = status;
    if (region && region !== 'all') filter.region = region;
    if (field && field !== 'all') filter.field = field;
    if (minAmount) filter.amount = { $gte: Number(minAmount) };
    
    if (search) {
      filter.$or = [
        { title: { $regex: escapeRegex(search), $options: 'i' } },
        { org: { $regex: escapeRegex(search), $options: 'i' } },
        { tags: { $in: [new RegExp(escapeRegex(search), 'i')] } }
      ];
    }

    const pagination = parsePagination(req.query, { defaultLimit: 50 });
    const [scholarships, total] = await Promise.all([
      Scholarship.find(filter).sort({ deadline: 1 }).skip(pagination.skip).limit(pagination.limit),
      Scholarship.countDocuments(filter)
    ]);
    const payload = { status: 'success', data: { scholarships: await signFileList(scholarships, ['image', 'fileUrl']), pagination: { total, page: pagination.page, limit: pagination.limit, pages: Math.ceil(total / pagination.limit) } } };
    cache.set(cacheKey, payload, 60000);
    res.status(200).json(payload);
  } catch (error) {
    res.status(500).json({ status: 'error', message: publicErrorMessage(error, 'Failed to fetch scholarships') });
  }
};

exports.createScholarship = async (req, res) => {
  try {
    const data = pickEditableFields(req.body);
    if (req.file) {
      if (!hasValidSignature(req.file)) {
        return res.status(400).json({ status: 'error', message: 'Uploaded file content is invalid' });
      }
      const fileInfo = await uploadFileToS3(req.file.buffer, req.file.originalname, req.file.mimetype);
      data.fileUrl = fileInfo.key;
      data.fileKey = fileInfo.key;
    }
    const scholarship = new Scholarship(data);
    await scholarship.save();
    clearScholarshipCache();
    res.status(201).json({ status: 'success', data: { scholarship: await signFileFields(scholarship, ['image', 'fileUrl']) } });
  } catch (error) {
    if (error.name === 'ValidationError') {
      return res.status(400).json({ status: 'error', message: publicErrorMessage(error, 'Validation failed') });
    }
    res.status(500).json({ status: 'error', message: publicErrorMessage(error, 'Failed to create scholarship') });
  }
};

exports.updateScholarship = async (req, res) => {
  try {
    const scholarship = await Scholarship.findByIdAndUpdate(req.params.id, pickEditableFields(req.body), { new: true, runValidators: true });
    if (!scholarship) return res.status(404).json({ status: 'error', message: 'Scholarship not found' });
    clearScholarshipCache();
    res.status(200).json({ status: 'success', data: { scholarship: await signFileFields(scholarship, ['image', 'fileUrl']) } });
  } catch (error) {
    if (error.name === 'ValidationError') {
      return res.status(400).json({ status: 'error', message: publicErrorMessage(error, 'Validation failed') });
    }
    res.status(500).json({ status: 'error', message: publicErrorMessage(error, 'Failed to update scholarship') });
  }
};

exports.deleteScholarship = async (req, res) => {
  try {
    const scholarship = await Scholarship.findByIdAndDelete(req.params.id);
    if (!scholarship) return res.status(404).json({ status: 'error', message: 'Scholarship not found' });
    clearScholarshipCache();
    res.status(200).json({ status: 'success', message: 'Scholarship deleted' });
  } catch (error) {
    res.status(500).json({ status: 'error', message: publicErrorMessage(error, 'Failed to delete scholarship') });
  }
};

exports.trackClick = async (req, res) => {
  try {
    const scholarship = await Scholarship.findByIdAndUpdate(req.params.id, { $inc: { clicks: 1 } });
    if (!scholarship) return res.status(404).json({ status: 'error', message: 'Scholarship not found' });
    res.status(200).json({ status: 'success' });
  } catch (error) {
    res.status(500).json({ status: 'error', message: publicErrorMessage(error, 'Failed to track scholarship click') });
  }
};
