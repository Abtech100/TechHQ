const express = require('express');
const controller = require('./contact.controller');
const { verifyAdmin } = require('../../middleware/auth');
const { validateContact, validateContactUpdate, validateIdParam, handleValidationErrors } = require('../../middleware/validation');

const router = express.Router();

router.post('/', validateContact, handleValidationErrors, controller.createContactMessage);
router.get('/', verifyAdmin, controller.getContactMessages);
router.patch('/:id', verifyAdmin, validateIdParam(), validateContactUpdate, handleValidationErrors, controller.updateContactMessage);

module.exports = router;
