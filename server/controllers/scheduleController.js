const WorkSchedule = require('../models/WorkSchedule');

// Get All Schedules
exports.getAllSchedules = async (req, res) => {
    try {
        const schedules = await WorkSchedule.findAll();
        res.status(200).json(schedules);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// Create Schedule
exports.createSchedule = async (req, res) => {
    try {
        const { shift_name, start_time, end_time, late_tolerance_minutes, is_default } = req.body;
        
        // If set as default, unset others
        if (is_default) {
            await WorkSchedule.update({ is_default: false }, { where: {} });
        }

        const newSchedule = await WorkSchedule.create({
            shift_name,
            start_time,
            end_time,
            late_tolerance_minutes,
            is_default
        });

        res.status(201).json(newSchedule);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// Update Schedule
exports.updateSchedule = async (req, res) => {
    try {
        const { id } = req.params;
        const { shift_name, start_time, end_time, late_tolerance_minutes, is_default } = req.body;

        const schedule = await WorkSchedule.findByPk(id);
        if (!schedule) {
            return res.status(404).json({ message: 'Jadwal tidak ditemukan' });
        }

        if (is_default) {
            await WorkSchedule.update({ is_default: false }, { where: {} });
        }

        await schedule.update({
            shift_name,
            start_time,
            end_time,
            late_tolerance_minutes,
            is_default
        });

        res.status(200).json(schedule);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// Delete Schedule
exports.deleteSchedule = async (req, res) => {
    try {
        const { id } = req.params;
        const schedule = await WorkSchedule.findByPk(id);
        
        if (!schedule) {
            return res.status(404).json({ message: 'Jadwal tidak ditemukan' });
        }

        await schedule.destroy();
        res.status(200).json({ message: 'Jadwal berhasil dihapus' });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};
