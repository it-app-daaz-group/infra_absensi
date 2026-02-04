const LeaveRequest = require('../models/LeaveRequest');
const Employee = require('../models/Employee');

// Create Leave Request
exports.createLeaveRequest = async (req, res) => {
    try {
        const { employee_id, start_date, end_date, leave_type, reason } = req.body;

        const newRequest = await LeaveRequest.create({
            employee_id,
            start_date,
            end_date,
            leave_type,
            reason,
            status: 'pending'
        });

        res.status(201).json(newRequest);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// Get All Leave Requests (Admin/HR)
exports.getAllLeaveRequests = async (req, res) => {
    try {
        const requests = await LeaveRequest.findAll({
            include: [{
                model: Employee,
                attributes: ['full_name', 'department', 'position']
            }],
            order: [['createdAt', 'DESC']]
        });
        res.status(200).json(requests);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// Get My Leave Requests (User)
exports.getMyLeaveRequests = async (req, res) => {
    try {
        const { employeeId } = req.query; // Or from req.user
        
        const requests = await LeaveRequest.findAll({
            where: { employee_id: employeeId },
            order: [['createdAt', 'DESC']]
        });
        res.status(200).json(requests);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// Update Leave Status (Approve/Reject)
exports.updateLeaveStatus = async (req, res) => {
    try {
        const { id } = req.params;
        const { status } = req.body; // 'approved' or 'rejected'

        const request = await LeaveRequest.findByPk(id);
        if (!request) {
            return res.status(404).json({ message: 'Pengajuan tidak ditemukan' });
        }

        request.status = status;
        await request.save();

        res.status(200).json(request);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};
