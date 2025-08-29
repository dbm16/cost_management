
require('dotenv').config();

const express = require('express');
const app = express();
const morgan = require('morgan'); 
const mongoose = require('mongoose'); 
const apiRoutes = require('./src/routes/apiroutes'); 
const port = 3000; 

mongoose
	.connect(process.env.MONGO_URI)
	.then(() => console.log('MongoDB connected.'))
	.catch((err) => console.error('MongoDB connection error:', err));

app.use(morgan('dev')); 
app.use(express.json()); 
app.use(express.urlencoded({ extended: false })); 

app.use((req, res, next) => {
	res.header('Access-Control-Allow-Origin', '*');
	res.header(
		'Access-Control-Allow-Headers',
		'Origin, X-Requested-With, Content-Type, Accept, Authorization'
	);
	// Pre-flight request handling for CORS
	if (req.method === 'OPTIONS') {
		res.header(
			'Access-Control-Allow-Methods',
			'PUT, POST, PATCH, DELETE, GET'
		);
		return res.status(200).json({});
	}
	next(); 
});

app.use('/api', apiRoutes);

app.use((req, res, next) => {
	const error = new Error('Not Found');
	error.status = 404;
	next(error); 
});

app.use((error, req, res, next) => {
	res.status(error.status || 500);
	res.json({
		error: {
			message: error.message, 
		},
	});
});


app.listen(port, () => {
	console.log(`Server listening on port ${port}`);
});
