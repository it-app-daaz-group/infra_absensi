const { User, WorkSchedule } = require('./models');
const bcrypt = require('bcryptjs');
require('dotenv').config();

const seed = async () => {
    try {
        // 1. Create Default Work Schedule
        const [schedule, createdSchedule] = await WorkSchedule.findOrCreate({
            where: { shift_name: 'Regular' },
            defaults: {
                start_time: '08:00:00',
                end_time: '17:00:00',
                late_tolerance_minutes: 15,
                is_default: true
            }
        });
        
        if (createdSchedule) console.log('✅ Created Default Schedule');
        else console.log('ℹ️ Default Schedule already exists');

        // 2. Create Admin User
        const hashedPassword = await bcrypt.hash('admin123', 8);
        const [admin, createdAdmin] = await User.findOrCreate({
            where: { username: 'admin' },
            defaults: {
                password: hashedPassword,
                role: 'admin'
            }
        });

        if (createdAdmin) console.log('✅ Created Admin User (user: admin, pass: admin123)');
        else console.log('ℹ️ Admin User already exists');

        process.exit(0);
    } catch (error) {
        console.error('❌ Seeding Failed:', error);
        process.exit(1);
    }
};

seed();
