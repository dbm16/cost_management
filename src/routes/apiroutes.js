
const express = require('express');
const router = express.Router(); 

const {
	addcost, 
	report, 
	about, 
	adduser, 
} = require('../controllers/apicontroller');

router.get('/about', about);
router.get('/report', report);
router.post('/add', addcost);
router.post('/adduser', adduser);


module.exports = router;