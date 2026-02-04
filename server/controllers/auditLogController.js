const { AuditLog, User } = require('../models');
const { Op } = require('sequelize');

// Helper for pagination
const getPagination = (page, size) => {
    const limit = size ? +size : 10;
    const offset = page ? page * limit : 0;
    return { limit, offset };
};

const getPagingData = (data, page, limit) => {
    const { count: totalItems, rows: logs } = data;
    const currentPage = page ? +page : 0;
    const totalPages = Math.ceil(totalItems / limit);
    return { totalItems, logs, totalPages, currentPage };
};

exports.getAllLogs = async (req, res) => {
    try {
        const { page, size, entity, action, startDate, endDate } = req.query;
        const { limit, offset } = getPagination(page, size);
        
        let condition = {};
        
        if (entity) condition.entity = entity;
        if (action) condition.action = action;
        
        if (startDate && endDate) {
            condition.createdAt = {
                [Op.between]: [new Date(startDate), new Date(endDate)]
            };
        }

        const data = await AuditLog.findAndCountAll({
            where: condition,
            limit,
            offset,
            include: [{ 
                model: User, 
                attributes: ['username'] 
            }],
            order: [['createdAt', 'DESC']]
        });

        const response = getPagingData(data, page, limit);
        res.status(200).json(response);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};
