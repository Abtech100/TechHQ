const ContactMessage = require('./contact.model');
const { sendContactMessage } = require('../../services/email');
const { publicErrorMessage } = require('../../utils/errors');

exports.createContactMessage = async (req, res) => {
  try {
    const { name, email, requestType, organization, subject, message, consent } = req.body;
    if (consent !== true) return res.status(400).json({ status: 'error', message: 'Consent is required' });

    const contact = await ContactMessage.create({
      name,
      email,
      requestType,
      organization,
      subject,
      message,
      consent: true,
      sourceIp: req.ip
    });

    try {
      await sendContactMessage({ name, email, requestType, organization, subject, message });
    } catch (emailError) {
      console.error('Contact notification failed:', emailError.message);
    }

    res.status(201).json({ status: 'success', message: 'Your message has been received', data: { id: contact._id } });
  } catch (error) {
    res.status(500).json({ status: 'error', message: publicErrorMessage(error, 'Unable to send your message') });
  }
};

exports.getContactMessages = async (req, res) => {
  try {
    const page = Math.max(1, Number.parseInt(req.query.page, 10) || 1);
    const limit = Math.min(100, Math.max(1, Number.parseInt(req.query.limit, 10) || 25));
    const filter = req.query.status ? { status: req.query.status } : {};
    const [messages, total] = await Promise.all([
      ContactMessage.find(filter).sort({ createdAt: -1 }).skip((page - 1) * limit).limit(limit),
      ContactMessage.countDocuments(filter)
    ]);
    res.json({ status: 'success', data: { messages, pagination: { page, limit, total, pages: Math.ceil(total / limit) } } });
  } catch (error) {
    res.status(500).json({ status: 'error', message: publicErrorMessage(error, 'Unable to load contact messages') });
  }
};

exports.updateContactMessage = async (req, res) => {
  try {
    const contact = await ContactMessage.findByIdAndUpdate(
      req.params.id,
      { status: req.body.status },
      { new: true, runValidators: true }
    );
    if (!contact) return res.status(404).json({ status: 'error', message: 'Message not found' });
    res.json({ status: 'success', data: { message: contact } });
  } catch (error) {
    res.status(500).json({ status: 'error', message: publicErrorMessage(error, 'Unable to update contact message') });
  }
};
