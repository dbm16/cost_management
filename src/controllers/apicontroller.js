
const moment = require('moment');
const Cost = require('../models/costs'); 
const User = require('../models/users'); 
const mongoose = require('mongoose'); 
mongoose.Promise = global.Promise; 

module.exports = {
	/**
	 * @param {Object} req 
	 * @param {Object} res 
	 */
	addcost: async (req, res) => {
		try {
			const { user_id, description, category, sum } = req.body;
			let { year, month, day } = req.body;

			const currentDate = new Date();
			year = year || currentDate.getFullYear();
			month = month || currentDate.getMonth() + 1; 
			day = day || currentDate.getDate();

			
			const cost = new Cost({
				user_id,
				year,
				month,
				day,
				description,
				category,
				sum,
			});

			// Saving the new Cost instance to the database
			await cost.save();
			res.status(200).json({
				message: 'success',
				id: cost.id,
			});
		} catch (error) {
			console.error('Error adding cost:', error);
			res.status(500).json({
				message: 'Error adding cost',
				error: error.message,
			});
		}
	},

	/**
	 * @param {Object} req 
	 * @param {Object} res 
	 */
	report: async (req, res) => {
		
		const { user_id, month, year } = req.query;
		const parsedMonth = parseInt(month, 10); // Parsing month to integer
		const parsedYear = parseInt(year, 10); // Parsing year to integer

		try {
			// Defining the aggregation pipeline for grouping costs
			const pipeline = [
				{
					$match: {
						// Filtering documents by user_id, month, and year
						user_id: user_id,
						month: parsedMonth,
						year: parsedYear,
					},
				},
				{
					$group: {
						// Grouping results by category
						_id: '$category',
						costs: {
							// Aggregating cost details
							$push: {
								day: '$day',
								description: '$description',
								sum: '$sum',
							},
						},
					},
				},
				{
					$project: {
						_id: 0,
						category: '$_id',
						costs: 1,
					},
				},
			];

			const report = await Cost.aggregate(pipeline);

			let formattedReport = {
				food: [],
				health: [],
				housing: [],
				sport: [],
				education: [],
				transportation: [],
				other: [],
			};

			report.forEach((item) => {
				formattedReport[item.category] = item.costs;
			});
			
			res.status(200).json(formattedReport);
		} catch (error) {
			res.status(500).json({
				message: 'Error Report',
				error: error.message,
			});
		}
	},

	//3- about: GET: no Input
	/**
	 * @param {object} req
	 * @param {object} res 
	 */
	about: async (req, res) => {
		try {
			res.status(200).json([
				{
					firstname: 'Dor',
					lastname: 'Ben Moshe',
					id: '322809906',
					email: 'dorbenmoshe17@gmail.com',
				},
			
			]);
		} catch (error) {
			res.status(500).json({ message: 'Error on about section', error });
		}
	},



	//-- added method 1: add user

	/**
	 * Adds a new user to the database.
	 * This function is designed to handle the POST request to add a new user.
	 * It expects an ID, first name, last name, and birthday in the request body.
	 *
	 * @param {Object} req 
	 * @param {Object} res 
	 */
	adduser: async (req, res) => {
		try {
			const { id, first_name, last_name, birthday } = req.body;

			const parsedDate = moment(birthday, 'MMMM, Do, YYYY', true);

			if (!parsedDate.isValid()) {
				return res.status(400).json({
					message:
						'Invalid Date Format',
				});
			}

			const user = new User({
				first_name,
				last_name,
				id,
				birthday: parsedDate.toDate(), 
			});

			await user.save();

			res.status(200).json({ message: 'success' });
		} catch (error) {
			res.status(500).json({
				message: 'Error while adding an user',
				error: error.message, 
			});
		}
	},
};
