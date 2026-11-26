const mongoose = require('mongoose');
const dotenv = require('dotenv');
const connectDB = require('./config/db');

// Models
const Department = require('./models/Department');
const Project = require('./models/Project');
const Complaint = require('./models/Complaint');
const User = require('./models/User');

// Dummy Data
const { dummyDepartments, dummyProjects, dummyComplaints } = require('./data/dummyData');

dotenv.config();

const seedData = async () => {
  try {
    console.log('🌱 Starting MahitiSetu Database Seeding...');
    await connectDB();

    // Clear existing data
    await Department.deleteMany({});
    await Project.deleteMany({});
    await Complaint.deleteMany({});

    console.log('🧹 Cleaned existing projects, departments, and complaints.');

    // 1. Insert Departments
    const createdDepts = await Department.insertMany(
      dummyDepartments.map((d) => ({
        ...d,
        _id: new mongoose.Types.ObjectId(d._id),
      }))
    );
    console.log(`✅ Seeded ${createdDepts.length} Government Departments.`);

    // Map department code to ObjectId
    const deptMap = {};
    createdDepts.forEach((d) => {
      deptMap[d.code] = d._id;
    });

    // 2. Insert Projects with mapped department IDs
    const projectsToInsert = dummyProjects.map((p) => ({
      ...p,
      _id: new mongoose.Types.ObjectId(p._id),
      department: deptMap[p.department.code] || createdDepts[0]._id,
    }));

    const createdProjects = await Project.insertMany(projectsToInsert);
    console.log(`✅ Seeded ${createdProjects.length} Public Development Projects.`);

    // Map project codes to ObjectId
    const projectMap = {};
    createdProjects.forEach((p) => {
      projectMap[p.projectCode] = p._id;
    });

    // 3. Insert Complaints
    const complaintsToInsert = dummyComplaints.map((c) => ({
      ...c,
      _id: new mongoose.Types.ObjectId(c._id),
      project: projectMap[c.project.projectCode] || createdProjects[0]._id,
      department: deptMap[c.department.code] || createdDepts[0]._id,
    }));

    const createdComplaints = await Complaint.insertMany(complaintsToInsert);
    console.log(`✅ Seeded ${createdComplaints.length} Citizen Grievance & Discrepancy Reports.`);

    console.log('\n🎉 MahitiSetu Demo Database Successfully Initialized!');
    process.exit(0);
  } catch (err) {
    console.error('❌ Seeding failed:', err.message);
    process.exit(1);
  }
};

seedData();

