const Department = require('../models/Department');

// Get All Departments
exports.getAllDepartments = async (req, res) => {
    try {
        const departments = await Department.findAll();
        res.status(200).json(departments);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// Create Department
exports.createDepartment = async (req, res) => {
    try {
        const { department_name, description } = req.body;

        const existingDept = await Department.findOne({ where: { department_name } });
        if (existingDept) {
            return res.status(400).json({ message: 'Departemen sudah ada' });
        }

        const department = await Department.create({
            department_name,
            description
        });

        res.status(201).json(department);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// Update Department
exports.updateDepartment = async (req, res) => {
    try {
        const { id } = req.params;
        const { department_name, description } = req.body;

        const department = await Department.findByPk(id);
        if (!department) {
            return res.status(404).json({ message: 'Departemen tidak ditemukan' });
        }

        await department.update({
            department_name,
            description
        });

        res.status(200).json(department);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// Delete Department
exports.deleteDepartment = async (req, res) => {
    try {
        const { id } = req.params;
        const department = await Department.findByPk(id);

        if (!department) {
            return res.status(404).json({ message: 'Departemen tidak ditemukan' });
        }

        await department.destroy();
        res.status(200).json({ message: 'Departemen berhasil dihapus' });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};
